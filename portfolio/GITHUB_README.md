# Wanderland Organizer — Web

Marketing site for Wanderland Organizer, a Thai full-service event company (Event Organizer, Event Technology, Creative Production), plus a Cloudflare Worker that restores contact-form functionality broken by static export.

> This is a proposed rewrite of the repository `README.md`, produced as part of a portfolio package. It has not replaced the live file yet.

---

## Project Overview

The site is a **statically exported Next.js app hosted on GitHub Pages**. That architecture is fast, free, and simple — but it cannot run server-side API routes, which silently broke the contact form in production. This repository now includes both the static site and a small, independently deployable **Cloudflare Worker** (`workers/contact/`) that replaces the broken endpoint without requiring a hosting migration.

---

## Features

- Fully responsive marketing site (11 routes: home, about, service detail pages, article pages, end-to-end service page), verified across 320px–1920px and both orientations
- WCAG AA–reviewed accessibility: heading hierarchy, color contrast, keyboard navigation, and touch targets audited and corrected
- Optimized image delivery within the constraints of static export (`next/image`, unoptimized mode, manually right-sized assets)
- Google Analytics 4 / Google Tag Manager integration, gated on submission outcome (not optimistic UI state)
- A working, spam-resistant, idempotent **contact form backend** running on Cloudflare Workers

---

## Architecture

```mermaid
flowchart LR
    Browser -->|GET pages| Pages["GitHub Pages\n(static site)"]
    Browser -->|POST contact form| Worker["Cloudflare Worker\nworkers/contact/"]
    Worker -->|validated + forwarded\n8s timeout, no retry| AppsScript["Google Apps Script\nWeb App"]
    AppsScript --> Sheet[("Google Sheet")]
    Worker -.->|structured logs, no PII| Tail["wrangler tail"]
```

The static site and the Worker are **independently deployable**. The site's GitHub Actions pipeline is unaware the Worker exists; the frontend only knows the Worker's URL via a public environment variable. See `portfolio/ARCHITECTURE_OVERVIEW.md` for the full design rationale, sequence diagrams, and trade-offs.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router, static export), React 19, TypeScript 5, Tailwind CSS 4 |
| Contact-form backend | Cloudflare Workers (TypeScript, isolated project) |
| Downstream integration | Google Apps Script Web App → Google Sheets |
| Hosting / CI | GitHub Pages, GitHub Actions |
| Analytics | Google Analytics 4 via Google Tag Manager |
| Tooling | ESLint 9, TypeScript, Wrangler, Playwright (ad hoc E2E validation) |

---

## Local Development

### Site
```bash
npm install
npm run dev        # http://localhost:3000
```

### Contact Worker
```bash
cd workers/contact
npm install
npx wrangler dev --port 8787 --local   # local simulator, no Cloudflare account traffic
```
Point the site's `NEXT_PUBLIC_CONTACT_ENDPOINT` (in `.env.local`) at `http://localhost:8787` to test the two together locally.

---

## Environment Variables

### Site (`.env.local`, see `.env.local.example`)
| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_GTM_ID` | No | Enables GTM/GA4; analytics no-ops when unset |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Yes, for a working contact form | Public URL of the deployed Cloudflare Worker. Baked into the client bundle at build time — must be a `NEXT_PUBLIC_` var to be readable in the browser. |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Legacy | Only read by `app/api/contact/route.ts`, which cannot run on static export (see Architecture). Kept for reference until the Worker is confirmed stable in production. |

### Worker (`workers/contact/.dev.vars` locally; `wrangler secret put` / `wrangler.toml` vars in deployed environments)
| Variable | Type | Purpose |
|---|---|---|
| `GOOGLE_SHEETS_WEBHOOK_URL` | Secret | The real forwarding destination — never committed |
| `ALLOWED_ORIGIN` | Var | CORS allowlist, comma-separated |
| `DEBUG_MODE` | Var | Declared per environment; not yet consumed by any code path (open item) |
| `ENVIRONMENT` | Var | Surfaced via `/health` for environment identification |

---

## Deployment

**Site:** push to `main` → `.github/workflows/nextjs.yml` builds and deploys to GitHub Pages automatically. Unmodified by the Worker's addition.

**Worker:** deployed independently via Wrangler, staging before production:
```bash
cd workers/contact
npx wrangler secret put GOOGLE_SHEETS_WEBHOOK_URL --env staging
npx wrangler deploy --env staging
# run the QA checklist in workers/contact/docs/RUNBOOK.md
npx wrangler secret put GOOGLE_SHEETS_WEBHOOK_URL --env production
npx wrangler deploy --env production
```
Then set the `NEXT_PUBLIC_CONTACT_ENDPOINT` GitHub Actions **repository variable** to the production Worker URL.

**Status:** the Worker is code-complete and locally validated but has not yet been deployed to a live Cloudflare account. Full step-by-step instructions: `workers/contact/docs/RUNBOOK.md`.

---

## Project Structure

```
app/                        # Next.js App Router routes
  api/contact/route.ts      # Legacy handler — cannot run on static export, kept for reference
components/                 # Shared UI (headers, footers, hero, CTA, reveal-on-scroll)
components/home/            # Homepage sections, including the contact form
lib/                        # Site config, content data, analytics event types
public/assets/              # Images and icons
workers/contact/            # Standalone Cloudflare Worker project
  src/index.ts               # Worker source
  docs/RUNBOOK.md            # Deployment, rollback, monitoring, troubleshooting
  docs/ERROR_CODES.md        # Stable error-code reference (CW001–CW011)
  wrangler.toml               # Per-environment configuration
portfolio/                  # This portfolio package
```

---

## Testing

There is no committed automated test suite (no `npm test` script exists in either `package.json` today). Quality was enforced through:
- `tsc --noEmit` and `eslint` as hard gates on **both** projects (site and Worker), run before every change
- `next build` / `wrangler deploy --dry-run` as build-correctness gates
- Ad hoc **Playwright** end-to-end testing during development — 8 real-browser scenarios covering the contact form (success, validation error, webhook error, timeout, network failure, duplicate submission, honeypot, misconfiguration) — not currently committed as a repo script
- An integration test harness against a self-authored mock webhook server, used to verify timeout, retry, and idempotency behavior without touching the real Google Sheet

Formalizing the Playwright suite as a committed, CI-runnable test script is an open item — see Roadmap.

---

## Monitoring

- `GET /health` on the Worker returns service, version, environment, and timestamp
- `wrangler tail` gives real-time structured JSON logs (`requestId`, `timestamp`, `durationMs`, `status`, `errorCode`, `origin`, truncated `userAgent`) — submitted form content is never logged
- The signal that matters most: the ratio of `generate_lead` to `form_error` GA4 events, since `generate_lead` only fires on confirmed backend success

Full guide: `workers/contact/docs/RUNBOOK.md`.

---

## Roadmap

| Item | Status |
|---|---|
| Deploy the Worker to staging and production | **Deferred** — requires live Cloudflare credentials not available during this engagement |
| Configure Cloudflare rate limiting | **Deferred** — dashboard-level, needs live account access |
| Add Cloudflare Turnstile for stronger bot protection | **Recommended**, not implemented — separate approval needed |
| Zone-level security headers (CSP, `X-Frame-Options`) | **Recommended** — the domain is already Cloudflare-proxied, so this is achievable without a hosting migration |
| Refresh this README against the current architecture | **In progress** — this file |
| Full migration to a platform with native Next.js server support (e.g., Vercel) | **Recommended long-term**, not started — would remove the static-export workaround entirely |
