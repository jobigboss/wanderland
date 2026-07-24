import { NextResponse } from "next/server";
import { CONTACT_REQUIRED_FIELDS } from "@/lib/contact";

/**
 * Proxies the contact form to the Google Sheets webhook server-side.
 *
 * This exists because the client used to call the webhook directly with
 * `mode: "no-cors"`, which makes the response opaque — the UI showed
 * "success" for every submit attempt regardless of whether the backend
 * actually accepted it. Routing through a same-origin API route lets us
 * read the real status and keeps the webhook URL out of the client bundle.
 */
export async function POST(request: Request) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error("GOOGLE_SHEETS_WEBHOOK_URL is not configured");
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const fields = body as Record<string, unknown>;
  for (const field of CONTACT_REQUIRED_FIELDS) {
    if (!String(fields[field] ?? "").trim()) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
  }

  const formData = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, String(value));
  }
  formData.append("time", new Date().toLocaleString("th-TH"));

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: formData,
    });
    return NextResponse.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
