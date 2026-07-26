export interface Env {
  ALLOWED_ORIGIN: string;
  DEBUG_MODE: string;
  ENVIRONMENT: string;
  GOOGLE_SHEETS_WEBHOOK_URL?: string;
}

/**
 * VALIDATION_ERROR was split per-cause on request from the broad code
 * Batch 1 shipped with. CONFIG_ERROR isn't in the requested list but is
 * kept — Batch 2 introduces the secret it exists to report on, and
 * dropping it would leave that failure mode with no code at all. Flagged
 * in the batch report in case omitting it was intentional.
 */
type ErrorCode =
  | "INVALID_METHOD"
  | "INVALID_CONTENT_TYPE"
  | "INVALID_JSON"
  | "PAYLOAD_TOO_LARGE"
  | "VALIDATION_ERROR"
  | "CONFIG_ERROR"
  | "WEBHOOK_ERROR"
  | "TIMEOUT"
  | "SPAM_DETECTED"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

type ContactResponse =
  | { ok: true; requestId: string }
  | { ok: false; requestId: string; code: ErrorCode; message: string };

/** Same four fields lib/contact.ts requires client-side. Duplicated here
 *  because this Worker is a separate deployable and cannot import from
 *  the Next.js app — see the Implementation Design doc, Analysis §3. */
const REQUIRED_FIELDS = ["name", "phone", "email", "msg"] as const;

/** Not a real form field. A frontend batch will add a hidden input with
 *  this name; humans never fill it, simple bots often do. Inert until
 *  then — an absent/empty field is just treated as "not spam" below. */
const HONEYPOT_FIELD = "company";

const MAX_PAYLOAD_BYTES = 10_000;
const WEBHOOK_TIMEOUT_MS = 8_000;
const IDEMPOTENCY_WINDOW_SECONDS = 60;

/** Bump on any meaningful behavior change. Surfaced via X-Worker-Version
 *  so a response can be traced back to the code that produced it. */
const WORKER_VERSION = "1.0.0";

function parseAllowedOrigins(env: Env): string[] {
  return (env.ALLOWED_ORIGIN ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function corsHeaders(requestOrigin: string | null, env: Env): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  if (requestOrigin && parseAllowedOrigins(env).includes(requestOrigin)) {
    headers["Access-Control-Allow-Origin"] = requestOrigin;
  }
  return headers;
}

function jsonResponse(
  body: ContactResponse,
  status: number,
  requestOrigin: string | null,
  env: Env,
  startedAt: number
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Worker-Version": WORKER_VERSION,
      "X-Request-Id": body.requestId,
      "X-Response-Time": `${Date.now() - startedAt}ms`,
      ...corsHeaders(requestOrigin, env),
    },
  });
}

function errorResponse(
  code: ErrorCode,
  message: string,
  status: number,
  requestId: string,
  requestOrigin: string | null,
  env: Env,
  startedAt: number
): Response {
  return jsonResponse({ ok: false, requestId, code, message }, status, requestOrigin, env, startedAt);
}

/** Reads the body while enforcing MAX_PAYLOAD_BYTES. Checks the declared
 *  Content-Length first (cheap, but spoofable), then re-checks the actual
 *  bytes read (authoritative) — a client can't bypass the cap by lying
 *  about Content-Length. */
async function readBodyWithLimit(request: Request, maxBytes: number): Promise<string | null> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength && Number(declaredLength) > maxBytes) {
    return null;
  }
  const buffer = await request.arrayBuffer();
  if (buffer.byteLength > maxBytes) {
    return null;
  }
  return new TextDecoder().decode(buffer);
}

function parseContactPayload(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function findMissingFields(payload: Record<string, unknown>): string[] {
  return REQUIRED_FIELDS.filter((field) => {
    const value = payload[field];
    return typeof value !== "string" || value.trim() === "";
  });
}

function isHoneypotFilled(payload: Record<string, unknown>): boolean {
  const value = payload[HONEYPOT_FIELD];
  return typeof value === "string" && value.trim() !== "";
}

/** Dedupe key material: only the fields that define "the same submission".
 *  Deliberately excludes the honeypot field and anything else incidental. */
async function computeContentHash(payload: Record<string, unknown>): Promise<string> {
  const material = REQUIRED_FIELDS.map((field) => String(payload[field] ?? "")).join("|");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(material));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function dedupeCacheKey(hash: string): Request {
  return new Request(`https://contact-worker.internal/dedupe/${hash}`);
}

/** Best-effort, not a strict lock — see Implementation Design, Idempotency
 *  Strategy. Sufficient for a human clicking a submit button; not a
 *  guarantee under true concurrent requests. */
async function isDuplicateSubmission(hash: string): Promise<boolean> {
  const match = await caches.default.match(dedupeCacheKey(hash));
  return match !== undefined;
}

/** Only called after a confirmed-successful webhook forward — see the
 *  batch report for why failed attempts are deliberately NOT deduped
 *  (a genuine failure must stay retryable). */
async function markSubmissionSeen(hash: string): Promise<void> {
  const marker = new Response("1", {
    headers: { "Cache-Control": `max-age=${IDEMPOTENCY_WINDOW_SECONDS}` },
  });
  await caches.default.put(dedupeCacheKey(hash), marker);
}

type WebhookResult = { ok: true } | { ok: false; code: "WEBHOOK_ERROR" | "TIMEOUT"; message: string };

/** Forwards to the same Google Apps Script webhook app/api/contact/route.ts
 *  already targets, with the same field shape (URL-encoded form data plus
 *  a "time" field). No retry — see Implementation Design, dimension 06. */
async function forwardToWebhook(payload: Record<string, unknown>, webhookUrl: string): Promise<WebhookResult> {
  const formData = new URLSearchParams();
  for (const [key, value] of Object.entries(payload)) {
    if (key === HONEYPOT_FIELD) continue;
    formData.append(key, String(value));
  }
  formData.append("time", new Date().toLocaleString("th-TH"));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: formData,
      signal: controller.signal,
    });
    if (!res.ok) {
      return { ok: false, code: "WEBHOOK_ERROR", message: "Upstream webhook rejected the request" };
    }
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, code: "TIMEOUT", message: "Upstream webhook did not respond in time" };
    }
    return { ok: false, code: "WEBHOOK_ERROR", message: "Upstream webhook unreachable" };
  } finally {
    clearTimeout(timeoutId);
  }
}

interface LogEntry {
  requestId: string;
  timestamp: string;
  durationMs: number;
  status: number;
  errorCode?: ErrorCode;
  origin: string | null;
  userAgent: string;
}

/** Never pass name/email/phone/msg to this — see Implementation Design,
 *  Observability §Log format. Structured, single-line JSON so wrangler
 *  tail output stays greppable. */
function logRequest(entry: LogEntry): void {
  console.log(JSON.stringify(entry));
}

function truncateUserAgent(userAgent: string | null): string {
  const MAX_LENGTH = 120;
  if (!userAgent) return "";
  return userAgent.length > MAX_LENGTH ? `${userAgent.slice(0, MAX_LENGTH)}…` : userAgent;
}

async function handleContactRequest(
  request: Request,
  env: Env,
  requestId: string,
  requestOrigin: string | null,
  startedAt: number
): Promise<Response> {
  const userAgent = truncateUserAgent(request.headers.get("user-agent"));
  const log = (status: number, errorCode?: ErrorCode) =>
    logRequest({
      requestId,
      timestamp: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
      status,
      errorCode,
      origin: requestOrigin,
      userAgent,
    });

  if (request.method !== "POST") {
    log(405, "INVALID_METHOD");
    return errorResponse("INVALID_METHOD", "Method not allowed", 405, requestId, requestOrigin, env, startedAt);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    log(415, "INVALID_CONTENT_TYPE");
    return errorResponse(
      "INVALID_CONTENT_TYPE",
      "Content-Type must be application/json",
      415,
      requestId,
      requestOrigin,
      env,
      startedAt
    );
  }

  const raw = await readBodyWithLimit(request, MAX_PAYLOAD_BYTES);
  if (raw === null) {
    log(413, "PAYLOAD_TOO_LARGE");
    return errorResponse("PAYLOAD_TOO_LARGE", "Request body too large", 413, requestId, requestOrigin, env, startedAt);
  }

  const payload = parseContactPayload(raw);
  if (payload === null) {
    log(400, "INVALID_JSON");
    return errorResponse("INVALID_JSON", "Malformed JSON body", 400, requestId, requestOrigin, env, startedAt);
  }

  const missing = findMissingFields(payload);
  if (missing.length > 0) {
    log(400, "VALIDATION_ERROR");
    return errorResponse(
      "VALIDATION_ERROR",
      `Missing required field(s): ${missing.join(", ")}`,
      400,
      requestId,
      requestOrigin,
      env,
      startedAt
    );
  }

  if (isHoneypotFilled(payload)) {
    // Stealth: looks identical to success so a bot has no signal to adapt to.
    log(200, "SPAM_DETECTED");
    return jsonResponse({ ok: true, requestId }, 200, requestOrigin, env, startedAt);
  }

  const hash = await computeContentHash(payload);
  if (await isDuplicateSubmission(hash)) {
    log(200);
    return jsonResponse({ ok: true, requestId }, 200, requestOrigin, env, startedAt);
  }

  if (!env.GOOGLE_SHEETS_WEBHOOK_URL) {
    log(500, "CONFIG_ERROR");
    return errorResponse(
      "CONFIG_ERROR",
      "Worker is not configured correctly",
      500,
      requestId,
      requestOrigin,
      env,
      startedAt
    );
  }

  const result = await forwardToWebhook(payload, env.GOOGLE_SHEETS_WEBHOOK_URL);
  if (!result.ok) {
    log(result.code === "TIMEOUT" ? 504 : 502, result.code);
    return errorResponse(
      result.code,
      result.message,
      result.code === "TIMEOUT" ? 504 : 502,
      requestId,
      requestOrigin,
      env,
      startedAt
    );
  }

  await markSubmissionSeen(hash);
  log(200);
  return jsonResponse({ ok: true, requestId }, 200, requestOrigin, env, startedAt);
}

function handleHealthCheck(env: Env, requestId: string, requestOrigin: string | null, startedAt: number): Response {
  const body = {
    ok: true,
    service: "wanderland-contact",
    version: WORKER_VERSION,
    environment: env.ENVIRONMENT || "unknown",
    timestamp: new Date().toISOString(),
  };
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Worker-Version": WORKER_VERSION,
      "X-Request-Id": requestId,
      "X-Response-Time": `${Date.now() - startedAt}ms`,
      ...corsHeaders(requestOrigin, env),
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const startedAt = Date.now();
    let requestId = "unknown";
    try {
      requestId = crypto.randomUUID();
      const requestOrigin = request.headers.get("origin");

      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: {
            "X-Worker-Version": WORKER_VERSION,
            "X-Request-Id": requestId,
            "X-Response-Time": `${Date.now() - startedAt}ms`,
            ...corsHeaders(requestOrigin, env),
          },
        });
      }

      const { pathname } = new URL(request.url);
      if (request.method === "GET" && pathname === "/health") {
        return handleHealthCheck(env, requestId, requestOrigin, startedAt);
      }

      return await handleContactRequest(request, env, requestId, requestOrigin, startedAt);
    } catch {
      const requestOrigin = request.headers.get("origin");
      logRequest({
        requestId,
        timestamp: new Date().toISOString(),
        durationMs: Date.now() - startedAt,
        status: 500,
        errorCode: "INTERNAL_ERROR",
        origin: requestOrigin,
        userAgent: truncateUserAgent(request.headers.get("user-agent")),
      });
      return errorResponse("INTERNAL_ERROR", "Unexpected error", 500, requestId, requestOrigin, env, startedAt);
    }
  },
};
