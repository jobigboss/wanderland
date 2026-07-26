# Contact Worker — Error Code Reference

Every non-success response from the Worker has the shape:

```json
{ "ok": false, "requestId": "…", "code": "…", "message": "…" }
```

`code` is the stable string from `ErrorCode` in `src/index.ts`. The `CWxxx` IDs
below are a short reference for logs, alerts, and this doc — they are **not**
sent in the response body; look up the incident by the `code` string you
actually see (in the JSON body or the `errorCode` field in structured logs),
then find it here.

| ID | `code` | HTTP | Meaning | Likely cause | Where to look | Action |
|---|---|---|---|---|---|---|
| CW001 | `INVALID_METHOD` | 405 | Request used a method other than `POST`/`OPTIONS` | Misconfigured client, a health-check bot hitting the wrong path, or someone probing the endpoint | `origin` + `userAgent` in the log line | Usually safe to ignore unless volume is high — see Rate limiting in the runbook |
| CW002 | `INVALID_CONTENT_TYPE` | 415 | `Content-Type` header wasn't `application/json` | Frontend bug, or a non-browser client sending the wrong header | Log line's `origin` | If `origin` matches the real site, check `ContactSection.tsx`'s fetch call didn't regress |
| CW003 | `INVALID_JSON` | 400 | Body didn't parse as valid JSON | Truncated request, proxy/CDN mangling the body, or a malformed direct API call | Log line only (body is never logged) | If frequent and `origin` is the real site, investigate network path between browser and Worker |
| CW004 | `PAYLOAD_TOO_LARGE` | 413 | Body exceeded 10KB (`MAX_PAYLOAD_BYTES`) | Abuse attempt, or a legitimate user pasting something huge into "รายละเอียดงาน" | Log line only | If legitimate submissions are being rejected, consider raising `MAX_PAYLOAD_BYTES` — that's a deliberate code change, not a config flip |
| CW005 | `VALIDATION_ERROR` | 400 | One or more of `name`/`phone`/`email`/`msg` missing or empty | Should be caught client-side first — server-side means client validation was bypassed (direct API call, or a client bug) | `message` lists exactly which fields | If `origin` is the real site, check `ContactSection.tsx` validation didn't regress |
| CW006 | `CONFIG_ERROR` | 500 | `GOOGLE_SHEETS_WEBHOOK_URL` secret isn't set for this environment | Deploy ran without setting the secret first | `environment` from `/health` tells you which one | Run `wrangler secret put GOOGLE_SHEETS_WEBHOOK_URL --env <env>` — see Runbook §Deployment |
| CW007 | `WEBHOOK_ERROR` | 502 | Apps Script webhook returned a non-2xx status, or was unreachable | Apps Script quota exceeded, script error, or the webhook URL has changed/expired | `wrangler tail`; cross-check Apps Script's own execution log if you have access | Verify the webhook URL is still valid; check Apps Script's quota (~20k requests/day on a consumer account, unconfirmed for this specific script) |
| CW008 | `TIMEOUT` | 504 | Apps Script didn't respond within the 8-second budget | Apps Script cold start, or it's genuinely overloaded | `wrangler tail` — every `TIMEOUT` log line shows `durationMs` close to 8000 | A single occurrence is normal (Apps Script cold starts happen); a *pattern* of timeouts means investigate Apps Script directly, not the Worker |
| CW009 | `SPAM_DETECTED` | 200 (stealth `ok:true`) | Honeypot field (`company`) was filled | A simple bot filled every input, including the hidden one | `errorCode: "SPAM_DETECTED"` in the structured log — this **never** appears in the actual HTTP response, by design | Rising volume of this in logs = spam is being correctly filtered, not a problem. If it stops appearing while spam is visibly landing in the Sheet, the honeypot is being bypassed — see Turnstile note below |
| CW010 | `RATE_LIMITED` | 429 | Reserved for a future in-Worker rate limiter | **Not currently triggered by any code path** — actual rate limiting is a Cloudflare dashboard rule, which returns its own response before the Worker even runs | Cloudflare dashboard → Security → Rate limiting rules | If you see this code in a log line, that's a genuine bug — the code exists but nothing should be raising it yet |
| CW011 | `INTERNAL_ERROR` | 500 | Anything unanticipated — the outer `try/catch` catching a real bug | A code path that wasn't tested, or a Workers-runtime edge case | `wrangler tail` at the exact `requestId`/`timestamp` | Treat as a real bug — file it, don't just retry. This code existing and firing means the "no unhandled exceptions" guarantee held, but something still needs fixing |

## Known gaps
- **Sophisticated bots bypass CW009.** The honeypot only stops bots that
  blindly fill every input without checking CSS. If spam starts appearing in
  the Google Sheet, the next step is Cloudflare Turnstile — a real addition
  requiring separate approval, not a config change.
- **CW006 vs. a truly missing endpoint are different failures.** If the
  frontend's `NEXT_PUBLIC_CONTACT_ENDPOINT` is unset or wrong, the browser
  never reaches the Worker at all — there's no Worker-side code or log for
  that case. Check the browser's network tab first if `wrangler tail` shows
  nothing during a reported failure.
