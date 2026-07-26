# Contact Worker — Production Runbook

Covers deploying, rolling back, monitoring, and troubleshooting
`workers/contact` — the Cloudflare Worker that replaces the non-functional
`app/api/contact/route.ts` on the static-exported site. Background: see the
RCA & Solution Design and Implementation Design docs from earlier in this
project's history.

**This Worker requires a Cloudflare account with `wrangler` authenticated.**
Nothing in this repo can deploy itself — every command below is meant to be
run by a human (or CI, once that's wired up) with real credentials.

---

## 1. Deployment

### 1.1 One-time setup
```bash
cd workers/contact
npm install
npx wrangler login          # opens a browser, authorizes wrangler against your Cloudflare account
```

### 1.2 Set the secret (per environment)
The webhook URL is never committed. Get the real value from the project's
`.env.local` (`GOOGLE_SHEETS_WEBHOOK_URL`), then:
```bash
npx wrangler secret put GOOGLE_SHEETS_WEBHOOK_URL --env staging
npx wrangler secret put GOOGLE_SHEETS_WEBHOOK_URL --env production
```
Each command prompts for the value interactively — paste it, don't pass it
as a CLI argument (CLI arguments can end up in shell history).

### 1.3 Deploy to staging first
```bash
npx wrangler deploy --env staging
```
Note the URL wrangler prints (`https://wanderland-contact-staging.<your-subdomain>.workers.dev`
or similar). Run the **full QA checklist** (§4 below) against that URL before
going anywhere near production.

### 1.4 Deploy to production
Only after staging passes every item in §4:
```bash
npx wrangler deploy --env production
```
Note this URL too — it's what `NEXT_PUBLIC_CONTACT_ENDPOINT` needs to become.

### 1.5 Wire the frontend to the deployed Worker
This repo's `.github/workflows/nextjs.yml` was updated (Batch 4) to read
`NEXT_PUBLIC_CONTACT_ENDPOINT` from a **GitHub Actions repository variable**
(not a secret — it's a public URL) so the real value never has to be
hardcoded into source. Set it once:

```
GitHub repo → Settings → Secrets and variables → Actions → Variables tab
  → New repository variable
  Name:  NEXT_PUBLIC_CONTACT_ENDPOINT
  Value: https://wanderland-contact.<your-subdomain>.workers.dev   (the production URL from step 1.4)
```
The next push to `main` picks it up automatically — no separate deploy step
for the frontend.

### 1.6 Local dev / testing reference
```bash
npx wrangler dev --port 8787 --local   # simulates the Worker locally, no Cloudflare account traffic
```
`.dev.vars` (gitignored) can hold a local override, e.g. pointing
`GOOGLE_SHEETS_WEBHOOK_URL` at a mock server instead of the real Apps Script
endpoint — this is how every batch up to now was tested without touching
the real Google Sheet.

---

## 2. Rollback

Two independent layers, by design — see Implementation Design, Rollback
Strategy. Neither touches DNS.

### 2.1 Roll back the Worker only
```bash
npx wrangler deployments list --env production   # find the last known-good version ID
npx wrangler rollback <deployment-id> --env production
```
Takes effect in seconds — it repoints traffic to a previously-deployed
artifact, no rebuild.

### 2.2 Roll back the frontend only
```bash
git revert <commit-that-changed-the-fetch-url-or-endpoint-variable>
git push origin main
```
The existing GitHub Pages workflow redeploys automatically, same as any
other site change.

### 2.3 Verification checklist after any rollback
- [ ] Site loads normally at the production domain
- [ ] Contact form renders, client-side validation still fires
- [ ] If rolled back to the pre-Worker state: form shows the known
      "ส่งข้อมูลไม่สำเร็จ" failure — the documented prior behavior, not a new
      unknown one
- [ ] If only the Worker was rolled back: `wrangler tail --env production`
      shows the reverted version handling requests; one real test
      submission lands in the Sheet
- [ ] No new console errors on the live site
- [ ] GA4 `generate_lead` / `form_error` events fire as expected for the
      now-reverted behavior

---

## 3. Monitoring

### 3.1 Live tail (real-time, ad-hoc)
```bash
npx wrangler tail --env production --format pretty
```
Every log line is structured JSON — `requestId`, `timestamp`, `durationMs`,
`status`, `errorCode?`, `origin`, `userAgent`. No name/email/phone/message
content ever appears here — see `docs/ERROR_CODES.md` if a code shows up
that you don't recognize.

### 3.2 Cloudflare dashboard
Workers & Pages → `wanderland-contact` → Metrics gives request volume, error
rate, and CPU time for free, no setup. Useful for spotting a spike without
needing an active `wrangler tail` session running.

### 3.3 Health endpoint
```bash
curl https://wanderland-contact.<subdomain>.workers.dev/health
```
```json
{"ok":true,"service":"wanderland-contact","version":"1.0.0","environment":"production","timestamp":"…"}
```
Point an external uptime monitor (UptimeRobot, Cloudflare's own health
checks, etc.) at this — it's cheap, has no side effects, and confirms the
Worker is reachable and correctly configured for the environment it reports.
It does **not** call the Apps Script webhook, so a healthy `/health` response
doesn't guarantee the Sheet is reachable — only that the Worker itself is up.

### 3.4 The signal that actually matters
Cloudflare's own metrics tell you the Worker is running. They don't tell you
whether real leads are getting through. For that, watch the app's existing
GA4 events (`lib/analytics/events.ts`):
- `generate_lead` — fires only after the Worker confirms the webhook
  accepted the submission
- `form_error` — fires on validation failure *or* backend failure,
  distinguished by the `reason` param

**In the first week after going live, this ratio is the thing to watch.**
A sudden shift toward `form_error` means something's wrong even if
`/health` looks fine.

---

## 4. QA Checklist (run against staging before production, and again after production)

| # | Scenario | How to trigger | Expected |
|---|---|---|---|
| 1 | Worker responds | `curl <url>/health` | `200`, correct JSON shape |
| 2 | Success | Submit the real form with valid data | Success banner; row appears in the real Google Sheet |
| 3 | Validation error | Submit with a required field empty | Inline error, no network call |
| 4 | Webhook error | Temporarily misconfigure or use a known-bad secret (staging only) | `502 WEBHOOK_ERROR` |
| 5 | Timeout | Not easily triggerable against the real Apps Script — rely on the mocked-webhook test already run in Batch 2/3 as evidence this path works; don't manufacture an artificial 8s delay against production infrastructure | — |
| 6 | Honeypot | Set `input[name=company]`'s value via devtools/JS before submit | Stealth success shown; **no new row in the Sheet** |
| 7 | Duplicate submit | Submit identical content twice within 60s | Both show success in the UI; **only one row in the Sheet** |
| 8 | CORS | Submit from the real production origin | Succeeds. Attempt a cross-origin POST from an unrelated page/origin — browser blocks it before the request completes |
| 9 | GA4 events | Complete scenario 2 | `generate_lead` fires in GA4/GTM real-time view; scenario 3 fires `form_error` with `reason: "validation"` |

Scenario 4 and 5 are the two that need care in a real environment — don't
intentionally break the real webhook secret against production. Do them
against **staging only**, or rely on the local mocked-webhook evidence
already gathered in Batches 2–3 as sufficient coverage for production.

---

## 5. Troubleshooting

| Symptom | First check | Likely cause |
|---|---|---|
| Form always fails, `wrangler tail` shows nothing | Browser devtools Network tab — is the request even leaving the browser? | `NEXT_PUBLIC_CONTACT_ENDPOINT` is unset/wrong at build time — check the GitHub Actions repo variable (§1.5) and confirm the build actually picked it up |
| Form always fails, `wrangler tail` shows `CONFIG_ERROR` | `/health`'s `environment` field | Secret wasn't set for that environment — redo §1.2 |
| Form always fails, `wrangler tail` shows `WEBHOOK_ERROR` | Apps Script execution log, if you have access | Webhook URL rotated/expired, or Apps Script itself is erroring |
| Intermittent `TIMEOUT` | `durationMs` on those log lines (should be ~8000) | Apps Script cold starts — a pattern (not a one-off) means investigate the script itself |
| CORS errors in browser console, request never reaches the Worker | The `Origin` header the browser is actually sending vs. `ALLOWED_ORIGIN` in `wrangler.toml` | Production domain doesn't match what's configured — this was flagged as an assumption in the design doc and needs confirming against the real GitHub Pages custom-domain setting |
| Duplicate rows appearing in the Sheet | Time between the two submissions | If >60s apart, that's expected — the idempotency window is intentionally short (see Implementation Design, Idempotency Strategy) |
| Spam rows appearing in the Sheet | Whether they're identical-content bulk submissions (bypassing honeypot) or varied (bypassing entirely) | A bot that renders JS and fills every field bypasses the honeypot by design — next step is Cloudflare Turnstile, a separate approval |
