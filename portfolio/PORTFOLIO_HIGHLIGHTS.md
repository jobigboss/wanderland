# Portfolio Highlights — Wanderland Organizer Contact Form Recovery

### Project Snapshot
A production-breaking, silently-failing contact form on a statically-exported Next.js site was diagnosed to its exact root cause and fixed with a standalone Cloudflare Worker — designed, implemented, and validated across four independently reviewed batches, with zero critical or high-severity findings at final audit.

### Tech Stack
**Next.js 16 · React 19 · TypeScript · Tailwind CSS · Cloudflare Workers · Google Apps Script · GitHub Pages · GitHub Actions · Playwright**

### Architecture
```mermaid
flowchart LR
    Browser -->|GET| Pages["GitHub Pages\n(static)"]
    Browser -->|POST| Worker["Cloudflare Worker\n(new)"]
    Worker --> AppsScript["Google Apps Script"]
    AppsScript --> Sheet[("Google Sheet")]
```
Independently deployable from the main site — zero DNS coupling, instant rollback on either side.

### Key Challenges
- **Invisible production bug:** static export silently drops API routes; no build, lint, or CI signal ever flagged it
- **Hard hosting constraint:** the fix had to preserve the existing GitHub Pages pipeline — no migration
- **New public attack surface:** a formerly same-origin endpoint needed CORS, spam protection, and idempotency it never had to consider before

### Engineering Achievements
- Root-caused the failure by inspecting the actual build artifact, not just source code
- Compared **6 architectural options** on cost, risk, and reuse before choosing
- Shipped in **4 independently validated batches**, catching a self-introduced test bug along the way
- Proved — empirically, not just by code review — that every Worker response is valid JSON and no exception can escape unhandled
- Fixed a **site-wide mobile navigation defect** (10 of 11 routes) and a real **keyboard-accessibility trap**, found during audit passes
- Reduced optimizable image payload by **42–76% per file**

### Final Outcome
| Metric | Result |
|---|---|
| End-to-end test scenarios passing | 8 / 8 |
| Critical / High audit findings | 0 / 0 |
| Overall production-readiness score | 88% |
| Deployment status | Code-complete, validated, **handed off** — not yet live (no production credentials available in this engagement) |

*Full case study, architecture doc, and interview notes available on request.*
