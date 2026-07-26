# Portfolio Summary — Wanderland Organizer: Contact Form Recovery & Site Engineering

*For recruiters, hiring managers, and technical decision-makers.*

## Project Overview

Wanderland Organizer is a Thai full-service event company running its marketing site on Next.js 16, statically exported and hosted on GitHub Pages. This engagement began as a responsive-design and accessibility review and expanded into diagnosing and resolving a completely broken lead-generation channel — the site's contact form was silently failing on every production submission.

## Business Problem

The contact form was the business's only digital lead-capture mechanism, and it had been failing on **100% of submissions** with no error signal anywhere in the standard build/lint/CI pipeline. Because the app's own analytics only fired a "lead generated" event on confirmed backend success, there wasn't even a dashboard trend to notice — the failure was effectively invisible until traced deliberately.

## My Role

Solo engineer, end-to-end:
- **Diagnosis** — traced the failure to its exact mechanism by inspecting the real build artifact, not just the source code
- **Solution architecture** — compared six credible fix options against real constraints (cost, blast radius, hosting migration) before recommending one
- **Implementation** — built the chosen fix (a Cloudflare Worker) in four independently reviewed batches
- **Quality assurance** — integration and end-to-end testing against a self-built mock backend and a real browser
- **Documentation & handoff** — production runbook, error-code reference, and an explicit deployment handoff since live infrastructure credentials weren't available in this engagement

## Technologies Used

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Cloudflare Workers · Google Apps Script · GitHub Pages · GitHub Actions · Google Analytics 4 / Tag Manager · Playwright · ESLint · Wrangler

## Key Engineering Challenges

1. **A silent, build-invisible production failure.** `output: 'export'` (Next.js static export) cannot serve API routes at all — the route handler was dropped from the build with zero warning, and `next dev` never exposed the gap since it always runs a real server.
2. **A hard hosting constraint.** Any fix had to preserve the existing, working GitHub Pages + GitHub Actions pipeline — no migration was in scope for this phase.
3. **A site-wide accessibility defect.** The shared page header hid mobile navigation on 10 of 11 routes with no fallback — found during an unrelated responsive audit.
4. **Designing a new public endpoint safely.** A previously same-origin-only integration now needed CORS, spam protection, payload limits, and idempotency it never had to consider before.

## Solution

A standalone **Cloudflare Worker** replacing the broken route handler, chosen over five alternatives (self-hosted Node server, full platform migration, Cloudflare Pages Functions, a direct third-party form service, a direct-to-backend client call) for reusing the existing, correct forwarding logic with the smallest possible blast radius. Implemented incrementally — skeleton, backend integration, frontend wiring, production hardening — each batch validated before the next began.

## Results

| Area | Outcome |
|---|---|
| Responsive coverage | 95 breakpoint/route/orientation combinations tested — 0 overflow, 0 console errors |
| Accessibility | Real keyboard-navigation defect found and fixed; 2 failing WCAG AA contrast pairs corrected via computed ratios |
| Image performance | 42–76% size reduction on 6 optimized assets; 1 unused asset (93KB) removed |
| Error handling | 11 distinct, stable error codes; backward-compatible response contract throughout |
| End-to-end testing | 8/8 real-browser scenarios passing (Playwright) |
| Final engineering audit | **0 Critical, 0 High** issues; overall readiness score 88% |

**Status:** Code-complete, integration-tested, and end-to-end validated. Production deployment was handed off with an exact, numbered runbook — this environment did not have live Cloudflare account credentials, and that limitation is stated explicitly rather than worked around.

## Technical Achievements

- Diagnosed a production-breaking bug invisible to standard tooling by inspecting the actual deployed artifact
- Designed and documented a six-option architectural comparison before committing to a fix
- Built a guarantee — *every response is valid JSON, no exception escapes unhandled* — and proved it empirically, not just by code review
- Designed an idempotency strategy adding zero new frontend surface area and zero new infrastructure, by reusing a platform primitive creatively
- Caught and transparently corrected a bug in the test automation itself rather than let a misleading result stand

## Lessons Learned

Confirming failures by direct inspection — a fresh build's output, a live HTTP request — rather than trusting prior assumptions caught real issues (including resolving a previously-unverified CORS-origin assumption during the final audit). Splitting implementation into small, independently reviewable batches made it possible to catch a self-introduced testing bug before it affected later results. The main improvement for next time: keeping project documentation (like `README.md`) updated *during* each phase rather than treating it as final cleanup.
