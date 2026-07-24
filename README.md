# Wanderland Organizer — Web

Marketing website for Wanderland Organizer, a Thai full-service event company (Event Organizer, Event Technology, Creative Production).

## Getting Started

Requirements: Node.js, npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Documentation

There is no separate `docs/`, `knowledge/`, or `specs/` directory yet — all engineering conventions currently live in:

- [AGENTS.md](AGENTS.md) — required reading before writing code. This project runs a Next.js version with breaking changes from the version most tooling/training data assumes; consult `node_modules/next/dist/docs/` for the APIs actually available.
- [CLAUDE.md](CLAUDE.md) — AI-assistant instructions (imports `AGENTS.md`).

## Technologies

- [Next.js](https://nextjs.org) 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- ESLint 9 (`eslint-config-next`)

## Major Modules

- `app/` — routes: home, `about`, `article-1`…`article-5` (articles), `service-creative-production`, `service-end-to-end`, `service-event-organizer`, `service-event-technology`
- `components/` — shared UI (header/footer, hero, CTA banner, reveal-on-scroll, service list, article callouts)
- `components/home/` — homepage sections (hero, why-us, services, blog carousel, contact)
- `public/assets/` — images and icons

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve a production build |
| `npm run lint` | Lint the codebase |
| `/audit` (Claude Code) | Run type-check, lint, and build together and report errors |

## Status

Active early-stage development. Git history currently has a single commit (`Initial commit from Create Next App`); all pages, components, and assets are uncommitted work in progress. No CI, tests, or deployment configuration exist yet.
