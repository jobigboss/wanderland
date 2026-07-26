## Wanderland Organizer — Contact Form Recovery & Site Engineering

**Project:** Diagnosed and re-architected a completely broken lead-capture form on a statically-exported Next.js marketing site, alongside a full responsive/accessibility/performance engineering pass.

**Role:** Solo engineer — root cause analysis, solution architecture, implementation, QA, documentation

**Technologies:** Next.js 16, React 19, TypeScript, Tailwind CSS, Cloudflare Workers, Google Apps Script, GitHub Actions, Playwright

**Achievements**
- Root-caused a 100%-failure contact form bug invisible to standard CI by inspecting the actual build artifact
- Evaluated 6 architectural options; designed a standalone Cloudflare Worker fix with zero hosting migration
- Implemented the backend in 4 independently validated stages: skeleton, webhook integration, frontend wiring, hardening
- Built and empirically verified idempotency, spam-filtering, and timeout handling against a self-built mock backend
- Validated the flow end-to-end with Playwright across 8 real-browser scenarios (timeout, duplicate submit, spam, etc.)
- Fixed a site-wide mobile-navigation defect (10 of 11 routes) and a keyboard-inaccessible menu via a WCAG AA audit
- Reduced image payload 42–76% on optimized assets through manual, verified resizing within static-export limits

**Business Impact:** Diagnosed and resolved a lead-generation channel that had been silently failing on every submission, with a validated, production-ready fix and full deployment documentation.

**Engineering Highlights:** Final engineering audit across architecture, security, performance, and accessibility returned **zero critical or high-severity findings**. Deployment was explicitly and transparently handed off with a written runbook, since live infrastructure credentials were outside this engagement's scope — reported honestly rather than assumed complete.
