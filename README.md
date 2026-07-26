# Wanderland Organizer — Web

Marketing website for Wanderland Organizer, a Thai full-service event company (Event Organizer, Event Technology, Creative Production), plus the Cloudflare Worker that runs its contact form.

The site is a statically exported Next.js app (`output: 'export'`) on GitHub Pages, which cannot execute server-side API routes. `workers/contact/` is a separate, independently deployed service that provides the contact-form backend the static export can't. See [`CASE_STUDY.md`](CASE_STUDY.md) for why this exists.

## Getting Started

Requirements: Node.js, npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To exercise the contact form locally, also run the Worker (`workers/contact/`) and point `NEXT_PUBLIC_CONTACT_ENDPOINT` at it — see [`workers/contact/docs/RUNBOOK.md`](workers/contact/docs/RUNBOOK.md) §1.6 and [`.env.local.example`](.env.local.example) for the required variables.

## Documentation

| Doc | Covers |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | Required reading before writing code — this project runs a Next.js version with breaking changes from what most tooling/training data assumes |
| [`CLAUDE.md`](CLAUDE.md) | AI-assistant instructions (imports `AGENTS.md`) |
| [`CASE_STUDY.md`](CASE_STUDY.md) | Why the Worker exists — root cause analysis, architecture decisions, trade-offs |
| [`workers/contact/docs/RUNBOOK.md`](workers/contact/docs/RUNBOOK.md) | Worker deployment, rollback, monitoring, troubleshooting |
| [`workers/contact/docs/ERROR_CODES.md`](workers/contact/docs/ERROR_CODES.md) | Worker error code reference |
| [`portfolio/ARCHITECTURE_OVERVIEW.md`](portfolio/ARCHITECTURE_OVERVIEW.md) | Full system architecture, diagrams, design decisions |

`.env.local.example` documents every environment variable — don't duplicate that list here; it goes stale.

## Technologies Used

- [Next.js](https://nextjs.org) 16 (App Router, static export) · React 19 · TypeScript 5 · Tailwind CSS 4
- Cloudflare Workers (contact-form backend) · Google Apps Script (Sheet integration)
- GitHub Pages + GitHub Actions (hosting/CI) · Google Analytics 4 / Tag Manager

## Major Modules

- `app/` — routes: `/`, `/about`, `/service-end-to-end`, `/services/[slug]`, `/articles/[slug]`; `app/api/contact/route.ts` is a legacy handler that cannot run on static export (kept for reference — see `CASE_STUDY.md`)
- `components/` — shared UI (headers, footer, hero, CTA banner, reveal-on-scroll, service list)
- `components/home/` — homepage sections, including the contact form
- `lib/` — site config, content data (`articles.ts`, `services.ts`), contact validation, analytics event types
- `public/assets/` — images and icons
- `workers/contact/` — standalone Cloudflare Worker project (own `package.json`/`tsconfig`/`eslint` config); see its `docs/` for operation

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the site's dev server |
| `npm run build` | Production build (static export to `out/`) |
| `npm run start` | Serve a production build |
| `npm run lint` | Lint the site |
| `npx tsc --noEmit` | Type-check the site |
| `/audit` (Claude Code) | Run type-check, lint, and build together and report errors |
| `cd workers/contact && npm run typecheck` | Type-check the Worker |
| `cd workers/contact && npm run lint` | Lint the Worker |
| `cd workers/contact && npm run build` | Dry-run bundle the Worker (no deploy) |
| `cd workers/contact && npx wrangler dev --port 8787 --local` | Run the Worker locally |

## Status

Site is live on GitHub Pages, deployed automatically on push to `main` via GitHub Actions. The Cloudflare Worker is implemented and locally validated (unit-level and end-to-end) but **not yet deployed** — no live Cloudflare credentials were available when it was built. Until it's deployed and `NEXT_PUBLIC_CONTACT_ENDPOINT` is set, the contact form will not accept submissions. Full status and next steps: `CASE_STUDY.md` and `workers/contact/docs/RUNBOOK.md`.
