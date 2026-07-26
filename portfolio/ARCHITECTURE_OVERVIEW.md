# Architecture Overview — Wanderland Organizer Contact Form

*Technical deep-dive for engineers reviewing or extending this system.*

## System Context

The production site is a **static export** (`output: 'export'` in `next.config.ts`) deployed to **GitHub Pages** via **GitHub Actions**. Static export produces plain HTML/CSS/JS with no server runtime — which means it cannot execute Next.js API routes at all. The contact form's backend logic is therefore implemented as a **standalone Cloudflare Worker**, deployed and versioned independently of the site.

## Before: The Broken State

```mermaid
flowchart LR
    Browser -->|"POST /api/contact"| Export["Next.js Static Export\n(output: 'export')"]
    Export -.->|"Route handler has no static\nrepresentation — silently dropped"| Missing[["❌ /out/api/ does not exist"]]
    Missing -->|"GitHub Pages serves 404.html"| Fail["res.json() throws\n(HTML parsed as JSON)"]
    Fail --> Browser
```

Confirmed by inspecting a fresh build's actual output directory — not inferred from source code. The build itself gives no warning; `next build`'s own route table lists the route as if it will work.

## After: Implemented Solution

```mermaid
flowchart LR
    Browser -->|GET pages| Pages["GitHub Pages\n(static site, unchanged)"]
    Browser -->|POST contact form| Worker["Cloudflare Worker\n(new, isolated project)"]
    Worker -->|"validated + forwarded\n8s timeout, no retry"| AppsScript["Google Apps Script\nWeb App (unchanged)"]
    AppsScript --> Sheet[("Google Sheet\n(unchanged)")]
    Worker -.->|"structured logs, no PII"| Tail["wrangler tail"]
```

## Request Flow

```mermaid
sequenceDiagram
    participant U as Browser
    participant W as Cloudflare Worker
    participant G as Google Apps Script

    U->>W: POST JSON (client already validated required fields)
    W->>W: Method check (POST/OPTIONS only)
    W->>W: Content-Type check (application/json)
    W->>W: Payload size check (~10KB cap, checked against declared and actual bytes)
    W->>W: Parse JSON, re-validate required fields server-side

    alt Honeypot field filled
        W-->>U: 200 { ok:true } — stealth response, never forwarded
    else Duplicate content hash (within 60s)
        W-->>U: 200 { ok:true } — deduped, never forwarded
    else Secret not configured
        W-->>U: 500 { ok:false, code:"CONFIG_ERROR" }
    else Valid, unique, configured
        W->>G: Forward (URL-encoded form data, 8s AbortController budget)
        alt Accepted (2xx)
            G-->>W: 2xx
            W->>W: Mark hash seen (idempotency cache write)
            W-->>U: 200 { ok:true, requestId }
        else No response within 8s
            W-->>U: 504 { ok:false, code:"TIMEOUT" }
        else Rejected or unreachable
            G-->>W: non-2xx / network error
            W-->>U: 502 { ok:false, code:"WEBHOOK_ERROR" }
        end
    end
```

Every branch is wrapped in an outer exception boundary that guarantees a valid JSON response even for an unanticipated failure (`INTERNAL_ERROR`) — this was verified empirically, not just asserted by code structure.

## Deployment Flow

```mermaid
flowchart TD
    A[Local validation:\ntsc, eslint, wrangler --dry-run] --> B{Cloudflare\ncredentials available?}
    B -->|No| Stop[["Deployment deferred\n— documented handoff, not executed"]]
    B -->|Yes| C[wrangler secret put\nGOOGLE_SHEETS_WEBHOOK_URL --env staging]
    C --> D[wrangler deploy --env staging]
    D --> E[Run full QA checklist\nagainst real staging URL]
    E -->|Pass| F[wrangler secret put ... --env production]
    F --> G[wrangler deploy --env production]
    G --> H[Set NEXT_PUBLIC_CONTACT_ENDPOINT\nGitHub Actions repository variable]
    H --> I[Push to main —\nexisting Pages workflow redeploys frontend]
```

**Current status: stopped at the credential gate.** Steps A were completed and validated in this engagement; B–I are documented in `workers/contact/docs/RUNBOOK.md` as the exact handoff for whoever holds the live Cloudflare account.

## Rollback Flow

```mermaid
flowchart LR
    subgraph Worker rollback
        W1[wrangler deployments list\n--env production] --> W2[wrangler rollback\n&lt;deployment-id&gt;]
        W2 --> W3[Effective in seconds\nno DNS change]
    end
    subgraph Frontend rollback
        F1[git revert &lt;commit&gt;] --> F2[git push origin main]
        F2 --> F3[Existing GitHub Pages workflow\nredeploys automatically]
    end
```

The two rollback paths are independent by design — a bad Worker deploy can never take the main site down, and reverting the frontend's one-line endpoint reference never touches the Worker.

## Monitoring Flow

```mermaid
flowchart TD
    Req[Incoming request] --> Log[Structured JSON log line:\nrequestId, timestamp, durationMs,\nstatus, errorCode, origin, userAgent]
    Log --> Tail["wrangler tail\n(real-time, ad hoc)"]
    Req --> Health["GET /health\n(uptime monitor target)"]
    Req --> GA["GA4 events:\ngenerate_lead on confirmed success,\nform_error on any failure"]
    GA --> Ratio["The metric that actually matters:\ngenerate_lead : form_error ratio"]
```

`/health` confirms the Worker is *reachable and correctly configured* — it does not call the downstream webhook, so a healthy response doesn't guarantee leads are actually landing in the Sheet. That's why the GA4 ratio, not infrastructure metrics alone, is documented as the primary signal to watch after deployment.

---

## Design Decisions

| Decision | Chosen approach | Rejected alternative(s) | Why |
|---|---|---|---|
| Where does the fix live? | Standalone Cloudflare Worker | Full Vercel migration, self-hosted Node server, Cloudflare Pages Functions | Smallest blast radius; reuses existing correct logic; no hosting migration required |
| How to prevent duplicate submissions? | Content hash (SHA-256 of required fields) + Workers Cache API, 60s TTL | Client-generated request ID; server-issued one-time token | Zero new frontend fields or round-trips; no new provisioned infrastructure (reuses a platform primitive instead of a KV namespace) |
| When to write the dedupe marker? | Only after a **confirmed successful** webhook forward | Write on every attempt, including failures | A failed attempt must stay retryable — deduping failures risks silently dropping a legitimate resubmission |
| Should the Worker retry a timed-out call? | No automatic retry | Retry once on timeout | A timeout can't distinguish "never received" from "received but slow to acknowledge" — a naive retry risks a duplicate row in the lead-tracking Sheet |
| How to handle spam? | Honeypot field, stealth `ok:true` response | CAPTCHA/Turnstile immediately | Zero new dependency or user friction; explicitly documented as a partial measure, with Turnstile scoped as a deliberate future upgrade requiring separate approval |
| How is the frontend told the Worker's URL? | `NEXT_PUBLIC_CONTACT_ENDPOINT`, sourced from a GitHub Actions **repository variable** | Hardcoded URL in source | The value doesn't exist until deployment; a repo variable lets it be set without a code change, and it's public information regardless (the Worker's URL isn't sensitive) |

## Trade-offs (Stated Explicitly)

- **Idempotency is best-effort, not a strict lock.** Under true concurrent requests, a narrow race could theoretically let two duplicate submissions both pass the dedupe check before either's cache write is visible. A Durable Object–backed lock would close this gap but is disproportionate complexity for a low-volume contact form — stated as an accepted limitation, not hidden.
- **CORS is not a security boundary.** It's a browser-side courtesy that stops other websites from silently using a visitor's browser against this endpoint — it does nothing to stop a direct, non-browser request. Real protection is the combination of payload limits, method/content-type validation, and rate limiting (the last of which is still pending real Cloudflare account configuration).
- **The honeypot stops simple bots only.** A bot that renders JavaScript and fills every visible-in-DOM field bypasses it. This is documented as a known gap with a specific, deferred upgrade path (Turnstile), not presented as complete spam protection.
- **Static export still has no custom security headers.** GitHub Pages doesn't allow custom response headers on the main site. Since the domain was confirmed (via a live request during the final audit) to already be Cloudflare-proxied, zone-level header rules are a realistic future fix without a hosting migration.

## Future Improvements

1. Execute the deferred deployment (staging → production) once live Cloudflare credentials are available
2. Configure Cloudflare rate limiting at the account/dashboard level
3. Add Cloudflare Turnstile for stronger bot protection (separate approval)
4. Add zone-level security headers now that Cloudflare-proxying is confirmed
5. Formalize the Playwright E2E suite as a committed, CI-runnable test script
6. Evaluate a full migration to a platform with native Next.js server support (e.g., Vercel) to remove the static-export constraint entirely and unlock native image optimization
