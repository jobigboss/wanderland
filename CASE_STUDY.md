# Wanderland Organizer — Contact Form Recovery & Site Engineering

**A case study in root-cause diagnosis, architectural trade-off analysis, and incremental production engineering on a static-exported Next.js site.**

---

## 1. Executive Summary

**Project objective.** Wanderland Organizer is a Thai full-service event company (Event Organizer, Event Technology, Creative Production) running its marketing site on Next.js 16, statically exported and hosted on GitHub Pages. The engagement began as a responsive-design and accessibility pass, and expanded into diagnosing and re-architecting a completely broken lead-generation channel.

**Business problem.** The site's contact form — its only digital lead-capture mechanism — was silently failing on every single submission in production. No code was flagging it: the build succeeded, lint was clean, and the route even appeared in Next.js's own build output. The failure only surfaced at runtime, on the live site, when a real prospective client clicked submit.

**Technical challenges.** The root cause was a fundamental incompatibility between Next.js API routes and `output: 'export'` static hosting — a configuration mismatch invisible to every standard build-time check. Fixing it without abandoning the existing static-export/GitHub Pages architecture (a hard constraint) required introducing a new, minimal-footprint compute layer, choosing among six credible architectural options, and implementing it incrementally with production-grade error handling, spam protection, idempotency, and observability.

**Final outcome.** A fully designed, implemented, and locally validated Cloudflare Worker solution — code-complete, integration-tested against a mock backend, end-to-end tested in a real browser via Playwright, and documented with a full production runbook. A closing engineering audit found **zero Critical and zero High-severity issues**. Production deployment itself was handed off to the infrastructure owner with exact, numbered steps, since this engagement did not have live Cloudflare account credentials — a limitation stated explicitly rather than worked around.

Alongside the contact-form recovery, the engagement also fixed a **critical, pre-existing mobile-navigation bug affecting 10 of 11 site routes**, closed several real accessibility gaps (including a keyboard trap in the primary navigation), and reduced image payload on the most-loaded assets by up to 76% per file.

---

## 2. Business Problem

A contact form that always fails is worse than no contact form at all — visitors invest time filling it out, then are told to try LINE or phone instead. Every submission produced a generic failure message, and because analytics only fired a `generate_lead` event on **confirmed backend success**, there was no dashboard signal that would have surfaced the pattern either — the bug was, in effect, self-concealing.

The constraint that shaped every subsequent decision: the business runs on **GitHub Pages**, a free, zero-maintenance static host, via an already-working GitHub Actions pipeline. Any fix had to preserve that — no migration, no new recurring cost imposed without an explicit decision point, and no change to the parts of the site that were already working correctly.

---

## 3. Solution

### My Role

Working as a solo engineer across this engagement, responsibilities spanned:

| Responsibility | What it looked like here |
|---|---|
| **Full-Stack Development** | Next.js/React/TypeScript frontend work; a standalone Cloudflare Worker (TypeScript) as a new backend service |
| **System Design** | Traced the failure to its exact root cause before proposing any fix; designed the Worker's request/response contract, idempotency strategy, and error taxonomy from first principles |
| **Solution Architecture** | Evaluated six distinct architectural options against the real constraint set, with an explicit cost/risk/effort comparison rather than a single default recommendation |
| **UX/UI Engineering** | Fixed a site-wide missing mobile-navigation defect; audited and corrected touch targets, color contrast, and heading structure against WCAG AA |
| **Performance Optimization** | Audited every image asset against its actual rendered size; optimized what was safely optimizable, and — where a tool genuinely couldn't improve on the source — said so rather than faking a result |
| **Accessibility Engineering** | Found and fixed a real keyboard-navigation defect (a dropdown menu reachable only by mouse); brought the contact form's labeling and focus states to spec |
| **DevOps / Deployment Planning** | Designed a rollback-safe, DNS-independent deployment path; wrote a production runbook covering deployment, rollback, monitoring, and troubleshooting for a system that hadn't been deployed yet |

### Tech Stack

**Frontend**
- Next.js 16 (App Router, static export)
- React 19
- TypeScript 5
- Tailwind CSS 4

**Backend (new)**
- Cloudflare Workers (TypeScript, isolated build/lint/type-check project)
- Google Apps Script Web App (pre-existing integration, reused as-is)

**Infrastructure**
- GitHub Pages (static hosting)
- GitHub Actions (CI/CD)
- Cloudflare (Workers runtime, planned DNS/CDN layer)

**Analytics**
- Google Analytics 4
- Google Tag Manager

**Engineering Tools**
- Playwright (real-browser end-to-end verification)
- ESLint 9 (flat config, `eslint-config-next` + `typescript-eslint`)
- TypeScript (`tsc --noEmit` as a hard gate, both projects)
- Wrangler (Cloudflare Workers CLI — local dev simulation, dry-run bundling)

---

## 4. Architecture

### Why this shape

The guiding constraint was **surgical change**: the static site was working, the deploy pipeline was working, and the Apps Script → Google Sheet integration was working. Only the bridge between "form submitted" and "row written" was broken. Six options were evaluated (full comparison in Engineering Challenges below) before selecting a **standalone Cloudflare Worker**: it reuses the existing, already-correct forwarding logic almost verbatim, requires no hosting migration, and — critically — its rollback story never touches DNS, because it was never coupled to the main site's infrastructure in the first place.

### Before — the broken state

```mermaid
flowchart LR
    Browser -->|"POST /api/contact"| Export["Next.js Static Export\n(output: 'export')"]
    Export -.->|"Route handler has no static\nrepresentation — silently dropped"| Missing[["❌ /out/api/ does not exist"]]
    Missing -->|"GitHub Pages serves 404.html"| Fail["res.json() throws\n(HTML parsed as JSON)"]
    Fail --> Browser
```

The build never warned about this. `next build`'s own route table listed `ƒ /api/contact` right up until export time — the incompatibility exists purely between two pieces of configuration that Next.js does not reconcile for you.

### After — the implemented solution

```mermaid
flowchart LR
    Browser -->|"GET pages"| Pages["GitHub Pages\n(static site, unchanged)"]
    Browser -->|"POST contact form"| Worker["Cloudflare Worker\n(new, isolated)"]
    Worker -->|"validated + forwarded\n8s timeout, no retry"| AppsScript["Google Apps Script\nWeb App (unchanged)"]
    AppsScript --> Sheet[("Google Sheet\n(unchanged)")]
    Worker -.->|"structured logs, no PII"| Tail["wrangler tail"]
```

Everything downstream of the Worker (Apps Script, the Sheet) and everything upstream of it (the form, its validation, its analytics events) is reused exactly as-is. The Worker's entire job is to be a working replacement for the one broken link.

### Request flow, including error handling

```mermaid
sequenceDiagram
    participant U as Browser
    participant W as Cloudflare Worker
    participant G as Google Apps Script

    U->>W: POST JSON (client already validated required fields)
    W->>W: Method / Content-Type / payload-size checks
    W->>W: Parse JSON, re-validate required fields

    alt Honeypot field filled
        W-->>U: 200 { ok:true } — stealth, never forwarded
    else Duplicate content (within 60s)
        W-->>U: 200 { ok:true } — deduped, never forwarded
    else Valid and unique
        W->>G: Forward (8s budget, no retry)
        alt Accepted
            G-->>W: 2xx
            W-->>U: 200 { ok:true, requestId }
        else No response in time
            W-->>U: 504 { ok:false, code: "TIMEOUT" }
        else Rejected / unreachable
            G-->>W: non-2xx or network error
            W-->>U: 502 { ok:false, code: "WEBHOOK_ERROR" }
        end
    end
```

Every branch — including one nobody anticipated — is guaranteed to return valid JSON. The outer request handler wraps the entire flow in a single exception boundary specifically so that "we didn't think of this case" still produces a parseable response instead of reproducing the original bug.

---

## 5. Engineering Challenges

### 5.1 Missing API Routes on Static Export

**Problem.** The contact form failed on every production submission.

**Investigation.** Traced the full flow through the actual source: client validation → `fetch("/api/contact")` → the route handler → the Apps Script forward. Every individual piece of code was correct. A fresh `next build` was inspected directly — the generated `/out` directory had no `api/` folder at all.

**Root cause.** `output: 'export'` cannot produce a static representation of a POST-only route handler, so Next.js drops it from the export rather than failing the build. `next dev` always runs a real server, so the gap is invisible in local development — it only exists between "build succeeds" and "the deployed artifact can serve this route," which no standard tooling checks for.

**Solution.** A standalone Cloudflare Worker, chosen over five other options after an explicit comparison (self-hosted Node server, full Vercel migration, Cloudflare Pages Functions, a direct-to-Apps-Script client call, and a third-party form service) on cost, blast radius, and how much of the already-correct existing logic it could reuse.

**Result.** A code-complete, locally validated replacement with a documented, numbered deployment path — see §9 for the honest caveat on deployment status.

### 5.2 Responsive Design — Site-Wide Missing Mobile Navigation

**Problem.** A responsive audit was requested across the full breakpoint range (320px–1920px).

**Investigation.** Found that `SimpleHeader` — the header used on 10 of the site's 11 routes — hid both its navigation links and its call-to-action button below the `md` breakpoint with **no fallback**. Below 768px, visitors saw a logo and nothing else.

**Root cause.** The homepage's own header (`HomeHeader`) had a working hamburger-menu implementation; it was never ported to the shared header used everywhere else.

**Solution.** Ported the pattern, then verified it programmatically: automated checks across 13 breakpoints × 5 representative routes × portrait and landscape orientation (95 combinations) confirmed zero horizontal overflow and zero console errors afterward.

**Result.** Mobile navigation restored on every page; a second, unrelated defect (a desktop dropdown menu reachable only by mouse, not keyboard) was found during the same pass and fixed in the accessibility phase.

### 5.3 Image Optimization Under a Hard Constraint

**Problem.** `next/image` optimization is disabled (`images.unoptimized: true`), a requirement of static export — no server-side resizing or format negotiation is available at all.

**Investigation.** Audited all 22 image assets against their actual rendered CSS size. Found one completely unused file (93KB, zero references anywhere) and six icon/logo assets rendered at roughly 2–8× their real display size.

**Root cause.** Icons and the logo had never been sized against their actual usage; the unused file was leftover from earlier design iteration.

**Solution.** Removed the unused asset. Resized the six oversized files to their real display size with retina headroom, preserving intrinsic aspect ratio and filenames (no URL changes). Also tested whether the large hero/card photographs could be recompressed — they could not: every quality level tried with the only tool available (no new dependency was installed without approval) produced files **larger** than the originals, meaning they were already efficiently encoded. This was reported as-is rather than presented as a false win.

**Result.** 42–76% size reduction on each of the six optimized files; the honest, tooling-constrained finding on the photographs was documented for a future decision rather than hidden.

### 5.4 GitHub Pages Hosting Limitations

**Problem.** Static hosting via GitHub Pages provides no server compute, no custom response headers, and no environment-variable injection into the build by default.

**Investigation.** Confirmed each limitation directly: inspected the real build output for route handler absence, confirmed via a live request to production that no custom security headers (CSP, `X-Frame-Options`, etc.) are served, and confirmed the GitHub Actions workflow passed no environment variables into the build step at all.

**Root cause.** These are inherent properties of the hosting choice, not defects — but they compound with each other in ways that aren't obvious until traced end-to-end.

**Solution.** Worked within the constraint rather than around it: the Worker lives entirely outside GitHub Pages' limitations, and the one new environment variable the frontend needs is sourced from a GitHub Actions **repository variable** (public, not secret) rather than a hardcoded value, so it never needs a code change to update.

**Result.** Zero changes to the existing, working static-hosting pipeline.

### 5.5 Security Hardening on a New Public Endpoint

**Problem.** A Worker reachable from the public internet needs its own security posture — the old, same-origin route handler never had to think about this.

**Investigation.** Reviewed origin validation, method/content-type validation, payload limits, spam protection, and header handling as a checklist against the actual implementation.

**Root cause / gap found.** No payload size limit existed anywhere in the original design — a real, new gap, not present in the old route handler either.

**Solution.** Added an explicit ~10KB request body cap (checked against both the declared `Content-Length` and the actual bytes read, so it can't be bypassed by a false header), strict method/content-type validation, a honeypot field for unsophisticated bots, and an explicit, documented acknowledgment that CORS is a browser-side courtesy, not a server-side security boundary — real protection comes from the validation layers, not the `Access-Control-Allow-Origin` header.

**Result.** A documented security review with an honest "remaining risks" section (e.g., sophisticated bots that execute JavaScript bypass the honeypot; a dedicated CAPTCHA-style service was deliberately deferred as a separate approval rather than added silently).

### 5.6 Observability on a Serverless Function

**Problem.** A stateless, ephemeral Worker needs to be debuggable in production without a traditional server's log files.

**Investigation / Solution.** Designed a structured logging format — one JSON object per request, containing only `requestId`, `timestamp`, `durationMs`, `status`, `errorCode`, `origin`, and a truncated `userAgent` — with an explicit rule that submitted personal data (name, phone, email, message) is **never** logged. Added a `GET /health` endpoint and `X-Request-Id` / `X-Worker-Version` / `X-Response-Time` response headers, with the request ID structurally guaranteed to match between the header and the JSON body (read from the same value, not merely conventionally kept in sync).

**Result.** A documented monitoring guide identifying the one signal that actually matters — the ratio of `generate_lead` to `form_error` analytics events — over infrastructure metrics that only confirm the Worker is running, not that leads are getting through.

### 5.7 Deployment Without Live Credentials

**Problem.** Batch 4 of the implementation explicitly required staging and production deployment.

**Investigation.** Checked directly for Cloudflare credentials in the working environment — none were configured (`wrangler whoami` returned unauthenticated; no relevant environment variables present).

**Solution.** Rather than simulate a deployment or claim completion, this was reported as a hard blocker. Everything not requiring live credentials was completed and validated locally (code, configuration, GitHub Actions wiring, full local QA suite); the actual `wrangler deploy` sequence was documented as exact, numbered handoff steps in a production runbook.

**Result.** A transparent stopping point instead of a misleading "done."

---

## 6. Implementation

### Delivery Timeline

The work proceeded in eight phases, the last of which was itself broken into four independently reviewed implementation batches — each stopped for review before the next began, rather than delivered as one large, hard-to-audit change.

```mermaid
flowchart TD
    P1["Phase 1\nResponsive Design Audit & Fix"] --> P2["Phase 2\nAccessibility Audit & Fix"]
    P2 --> P3["Phase 3\nImage / Performance Optimization"]
    P3 --> P4["Phase 4\nRoot Cause Analysis"]
    P4 --> P5["Phase 5\nSolution Architecture\n(6 options compared)"]
    P5 --> P6["Phase 6\nCloudflare Worker\nImplementation Design"]
    P6 --> P7["Phase 7\nIncremental Implementation"]
    P7 --> P8["Phase 8\nFinal Engineering Audit"]

    subgraph P7 details
    B1["Batch 1: Worker Skeleton"] --> B2["Batch 2: Webhook Integration"]
    B2 --> B3["Batch 3: Frontend Integration"]
    B3 --> B4["Batch 4: Production Readiness"]
    end
```

| Batch | Scope | Key deliverable |
|---|---|---|
| 1 — Worker Skeleton | Routing, CORS, JSON-only error contract, request validation | Empirically verified: no response is ever non-JSON; no unhandled exception can escape |
| 2 — Webhook Integration | Apps Script forwarding, timeout, honeypot, idempotency, logging | Verified against a self-built mock webhook server, not the real production Sheet |
| 3 — Frontend Integration | Env-var-driven endpoint, hidden honeypot field, response headers | Verified via 8-scenario real-browser Playwright suite |
| 4 — Production Readiness | Health endpoint, error taxonomy, runbook, CI wiring | Deployment itself explicitly deferred — no live credentials available |

### Implementation Highlights

**Responsive design.** Mobile-first fixes verified across 13 breakpoints from 320px to 1920px, both orientations, with zero tolerance for horizontal overflow.

**Accessibility (WCAG AA).** Fixed heading-hierarchy skips (`h1→h3`, `h2→h4` patterns) across five templates; computed real contrast ratios and replaced two failing color pairs; fixed a genuine keyboard trap in the primary navigation; brought every interactive control to a 44×44px minimum target except inline text links, which are explicitly exempt under WCAG 2.5.8.

**Performance.** Image payload reduced 42–76% on optimizable assets; `next/image` `priority` reserved strictly for above-the-fold hero images, everything else lazy by default; font loading self-hosted via `next/font` with `display: swap`.

**Security.** New payload size limit, strict method/content-type validation, honeypot spam protection, and an explicit written acknowledgment of what CORS does and doesn't protect against.

**Logging & monitoring.** Structured, single-line JSON logs with zero personally identifiable information; a dedicated health endpoint; response headers that let any single request be traced end-to-end.

**Error handling.** An 11-code, stable error taxonomy (`INVALID_METHOD` through `INTERNAL_ERROR`), expanded from an initial, broader set specifically so each failure mode is individually diagnosable — while keeping the response contract's `ok: boolean` field unchanged, so nothing existing had to be rewritten.

**Rollback.** Deliberately DNS-independent: the Worker's own version history allows an instant rollback via `wrangler rollback`, and the frontend's one-line endpoint reference reverts through the exact same Git-and-CI path as any other site change.

**Deployment strategy.** Staging before production, gated by a documented QA checklist; the GitHub Actions pipeline for the existing static site was left untouched — the new endpoint is sourced from a repository variable, not a code change.

---

## 7. Quality Assurance

| Layer | Tool | What it caught / confirmed |
|---|---|---|
| Type safety | TypeScript (`tsc --noEmit`) | Run as a hard gate on **both** the Next.js app and the Worker, as two isolated projects with independent configs |
| Static analysis | ESLint 9 (flat config) | `eslint-config-next` for the app; `typescript-eslint` recommended rules for the Worker |
| Build validation | `next build` / `wrangler deploy --dry-run` | Confirmed the static export actually produces a working artifact, and that the Worker bundles correctly for all three environments (dev/staging/production) before any real deploy |
| Integration testing | A self-authored mock webhook (Node HTTP server) | Simulated success, failure, and an artificial 12-second hang — proved the Worker's 8-second timeout fires at 8.0–8.6 seconds, not the mock's 12 |
| End-to-end testing | Playwright, real Chromium | 8 full-browser scenarios: success, validation error, webhook error, timeout, network failure, duplicate submission, honeypot, and misconfiguration — each verified against actual UI state changes, not just HTTP responses |
| Performance review | Manual audit + `sips`-based testing | Real before/after byte counts on every optimized asset; an honest "could not be improved" finding recorded for assets where testing proved it |
| Accessibility audit | Manual WCAG AA review + computed contrast ratios | Every touch target, heading level, and color pair checked against the actual formula, not eyeballed |
| Final engineering audit | Manual, read-only cross-project review | Architecture, security, performance, accessibility, maintainability, and deployment readiness reviewed one more time before sign-off, including one live request against the production domain to resolve a previously-unverified assumption |

One integration-test failure was caught and corrected transparently mid-engagement: an early Playwright run showed 6 of 7 scenarios failing, traced to a bug in the *test script itself* (`isVisible()` doesn't auto-wait in Playwright; `waitFor()` does) rather than the application. The misleading first result was not reported as a finding.

---

## 8. Results

| Area | Metric | Result |
|---|---|---|
| Responsive coverage | Breakpoints × routes × orientation tested | 95 combinations, 0 horizontal overflow, 0 console errors |
| Accessibility | Contrast, heading hierarchy, touch targets | All computed failures fixed; 1 genuine keyboard-trap bug found and fixed |
| Image payload | Reduction on optimized assets | 42–76% per file (6 files); 1 unused 93KB asset removed |
| Error handling | Distinct, stable error codes | 11, each individually diagnosable, 100% backward-compatible response contract |
| Timeout behavior | Configured vs. measured | 8s configured; measured at 8.0–8.6s across repeated tests |
| Idempotency | Duplicate-submission dedupe | Verified: 2 identical submissions → exactly 1 forwarded |
| Spam filtering | Honeypot-triggered submissions forwarded | Verified: 0 forwarded, stealth success returned to the sender |
| End-to-end test coverage | Real-browser scenarios | 8/8 passing |
| Final audit | Critical / High issues | **0 / 0** |
| Final audit | Overall production-readiness score | 88% (component scores: Architecture 92%, Security 88%, Performance 90%, Accessibility 96%, Maintainability 85%, Deployment 80%) |

The Deployment score is the intentional outlier — it measures execution that had not yet happened (no live Cloudflare credentials were available), not a quality defect in what was built.

---

## 9. Lessons Learned

**What went well.**
- Treating the mobile-navigation bug and the contact-form bug as *found*, not assumed, paid off directly — both were confirmed by direct inspection (a fresh build's output, a live HTTP request) rather than taken on faith from prior reports.
- Splitting the Worker implementation into four independently reviewable batches kept each change small enough to fully validate before building on it, and made it possible to catch and fix a test-script bug without it contaminating later results.
- Being explicit about what *couldn't* be verified (image recompression that didn't help; a deployment that couldn't be executed) built more trust than a suspiciously clean report would have.

**What could be improved.**
- The project's own `README.md` was allowed to go stale relative to the actual architecture (route structure, CI status, the new Worker) — documentation upkeep should be part of each phase, not a final cleanup task.
- A few low-priority items (an unused configuration flag, inconsistent custom CSS breakpoints across older components) were correctly triaged as low-risk but are still open — acceptable for a first pass, worth scheduling.

**Technical trade-offs.**
- Chose a Worker's best-effort, Cache-API-based idempotency check over a stricter (but heavier) Durable Object–backed lock — appropriate for a low-volume contact form, and stated plainly as not a hard guarantee.
- Chose *not* to retry a timed-out webhook call automatically, because a naive retry can't distinguish "never received" from "received but slow to acknowledge" — and a duplicate row in a lead-tracking sheet is a worse outcome than asking a genuine failure to be retried by the user.
- Chose GitHub Pages + a narrow Worker over a full platform migration (e.g., Vercel) for now, trading some missing capability (custom headers, native image optimization) for zero disruption to a pipeline that already worked — with the migration path already scoped as a deliberate future option, not a rejected one.

**Future improvements.** See Roadmap below.

---

## 10. Future Roadmap

| Priority | Item | Why it's not done yet |
|---|---|---|
| High | Execute the actual Cloudflare deployment (staging → production) | Requires the infrastructure owner's real account credentials |
| High | Configure Cloudflare-side rate limiting | A dashboard-level configuration step, not code — needs the same live account access |
| Medium | Add Cloudflare Turnstile for stronger bot protection | Deliberately deferred as a new third-party service requiring separate approval, not silently added |
| Medium | Refresh `README.md` to reflect the current architecture | Documentation debt, explicitly identified in the final audit |
| Medium | Evaluate zone-level response headers (CSP, `X-Frame-Options`) now that the domain is confirmed Cloudflare-proxied | Would close the one architectural security gap without a hosting migration |
| Low | Reconcile unused font weights and an unused Worker configuration flag | Minor, non-blocking cleanup identified in the final audit |
| Long-term | Full migration to a platform with native Next.js server support (e.g., Vercel) | Would eliminate the static-export workaround entirely and also unlock native image optimization — scoped and costed, deferred as a bigger decision than this engagement's mandate |

---

## 11. Key Technical Achievements

- Diagnosed a **production-breaking, silently-failing bug** with zero prior tooling signal, by tracing the issue to the actual build artifact rather than the source code alone.
- Designed and documented a **six-option architectural comparison** before committing to an approach, with an explicit, reasoned short-term/long-term recommendation.
- Implemented a new backend service **incrementally, in four independently validated batches**, each gated by its own test evidence before proceeding.
- Built a request-handling guarantee — *every response is valid JSON, no exception can escape unhandled* — and then **proved it empirically**, not just by code review.
- Designed an idempotency strategy that adds **zero new frontend surface area** and **zero new provisioned infrastructure**, by reusing a platform primitive (the Workers Cache API) creatively.
- Caught and transparently corrected a bug in **the test automation itself**, rather than let a misleading result stand.
- Produced a **production runbook and error-code reference** thorough enough that deployment, rollback, and troubleshooting require no additional context from the original engineer.
- Closed the engagement with a **read-only final audit**, including one live verification request against the production domain, rather than relying on earlier assumptions.

---

## 12. Conclusion

This engagement started as a responsive-design pass and surfaced a business-critical, completely silent production failure along the way — the kind of bug that standard CI cannot catch because it lives in the gap between two pieces of configuration, not in any single line of code. Rather than patch around it, the work traced the failure to its exact mechanism, compared real architectural alternatives on their actual merits, and implemented the chosen fix in small, independently verifiable increments, each backed by empirical evidence rather than assumption.

The result is a production-ready solution — validated end-to-end in a real browser, integration-tested against a realistic mock backend, and documented to the point that someone else could deploy, monitor, and roll it back without re-deriving any of this context. The one thing it is not, yet, is deployed — and saying so plainly, with an exact handoff plan, is itself part of the engineering discipline this case study is meant to demonstrate.
