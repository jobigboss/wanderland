# Worklog — Wanderland Organizer (Next.js site)

## 2026-08-03 — System testing & bug fixes

**Objective:** Test the site to find errors and fix them completely, using specialized review agents.

**Actions taken:**

1. **Unblocked the production build.** `next build` was failing because `next/font/google` fetches the Prompt font from `fonts.googleapis.com` at build time, which is blocked in this environment (and would also break CI on any network-restricted runner). Switched to self-hosting the identical font via the `@fontsource/prompt` package (added as a real dependency): removed the `next/font/google` import from `app/layout.tsx`, added `@import` of the thai + latin weight files (300-800) to `app/globals.css`, and defined `--font-prompt` in `:root`. Each `@fontsource` CSS file carries its own `unicode-range`, so the browser still only downloads the subset it needs — same behavior as before, minus the build-time dependency on Google's servers. **Result:** `next build` now passes and produces all 14 static pages; the 12 font `.woff2` files are self-hosted in the export.

2. **Full verification suite — all green:** `tsc --noEmit` clean, `eslint` clean, `next build` clean.

3. **E2E smoke test (Playwright).** Wrote `tests/e2e-smoke-test.js` — a self-contained script (tiny static server + headless Chromium in one process) that loads all 11 routes and checks for navigation errors, console errors, page (JS) errors, and broken images, then exercises: contact-form validation (empty submit + invalid email), sticky-header scroll state, mobile menu open, and blog-carousel scroll buttons. **Result:** all 11 pages clean (no console/page errors, no broken images), and all four interaction checks pass. Added `npm run test:e2e` and `playwright` as a devDependency. (The two requests that "fail" under test — the Google Maps embed and a `HEAD /` prefetch — are environment/test-harness artifacts, not site bugs: the map needs external network, and the toy test server only implements GET.)

4. **Deep code review (specialized code-reviewer agent).** Full-codebase bug hunt across React correctness, TypeScript, accessibility, security, and the Cloudflare Worker, with Next 16 API behavior verified against `node_modules/next/dist/docs`. **Verdict: no P0/P1 bugs.** Confirmed-correct: async `params` handling on both dynamic routes, `useSearchParams` Suspense boundary in RouteTracker, no hydration/date mismatches, contact-form error handling has no silent failures, and the Worker validates fields + honeypot server-side, caps payload size, times out the upstream call, and uses an origin-allowlisted CORS (not `*`). Two real P2 gaps found and fixed (below).

5. **Fixed P2 — missing branded 404 page.** `notFound()` is called on both dynamic routes but there was no `app/not-found.tsx`, so bad URLs showed Next's bare unbranded default. Added `app/not-found.tsx`: styled Thai-language 404 with the site header/footer, "กลับหน้าแรก" and "ติดต่อเรา" links, and `robots: { index: false }`. Verified it renders into `out/404.html` with full branding.

6. **Fixed P2 — mobile menu focus management.** `components/SimpleHeader.tsx`: the hamburger menu revealed content without moving focus, and never returned focus on close. Added focus-into-menu on open, focus-restore-to-toggle on close (link click) and on Escape, plus `aria-controls`/`id` wiring and Escape-to-close. Verified via Playwright: focus lands in the menu on open, `aria-expanded` is correct, Escape closes and returns focus to the toggle button.

**Files created:** `app/not-found.tsx`, `tests/e2e-smoke-test.js`, `docs/Worklog.md` entry (this).

**Files modified:** `app/layout.tsx`, `app/globals.css`, `components/SimpleHeader.tsx`, `package.json` (added `@fontsource/prompt` dep, `playwright` devDep, `test:e2e` script).

**Result:** Production build passes, all quality gates green, all 11 routes + key interactions verified by automated browser tests, no P0/P1 bugs, two accessibility/UX gaps closed.

**Next recommended steps:** Run `npm run test:e2e` in CI (needs `npx playwright install chromium` on the runner). Consider promoting the smoke test to a proper Playwright test spec (`@playwright/test`) with assertions + retries if the suite grows. Remaining items from the earlier perf pass still stand (custom image loader, `metadataBase` + OG image once a production domain is chosen).

---

## 2026-08-03 — Performance audit & optimization pass

**Objective:** Audit the Next.js 16 / static-export site and improve performance (Core Web Vitals, bundle size, dead code).

**Actions taken:**

1. **Audit** (research-only, via subagent): read every file in `app/`, `components/`, `lib/`, config files; verified API behavior against `node_modules/next/dist/docs` (this Next.js version differs from training-data assumptions per `AGENTS.md`). Produced a prioritized P0/P1/P2 findings list.

2. **P0 — Image optimization.** `next.config.ts` uses `output: 'export'` + `images.unoptimized: true`, so `next/image` was serving full-size, unconverted JPEGs to every device (largest: `service-event-organizer.jpg` at 304K). Converted all 15 photo assets in `public/assets/` to WebP via `sharp` (resized heroes to max 1920px, blog cards to 900px, small service icons to 480px, quality 76). Total asset payload dropped from ~2.7MB to ~1.2MB (~55% reduction). Updated every reference (`lib/services.ts`, `lib/articles.ts`, `components/home/HeroSection.tsx`, `components/home/BlogCarousel.tsx`, `components/home/ServicesSection.tsx`, `app/about/page.tsx`, `app/service-end-to-end/page.tsx`) to point at the new `.webp` files, then deleted the original `.jpg` files and a stray `public/assets/.DS_Store`.
   - *Note for later:* `images.unoptimized: true` is still correct for static export, but Next's docs describe a better long-term pattern — a custom image `loader` pointing at a CDN/image service — for automatic responsive `srcset` generation. Not implemented this pass (needs an image-service decision); pre-optimized WebP is the interim fix.

3. **P0 — Dead code removal.** Deleted `app/api/contact/route.ts`. It used `POST`/`Request`, which Next's static-export docs say is unsupported (`output: 'export'` only supports `GET` route handlers), and `portfolio/CASE_STUDY.md` confirms the Cloudflare Worker migration (Phases 7-8) that replaced it is already complete — this was leftover, not still-needed rollback code. Updated the stale comment in `lib/analytics/events.ts` and the env-var documentation in `.env.local.example` to stop referencing the deleted route.

4. **P1 — Reduced client-side JS.**
   - `components/home/BlogCarousel.tsx`: was a full `"use client"` component just to support two scroll-nav buttons, shipping/hydrating all 5 card markup on the client for no reason. Split into a Server Component (renders the card list + copy, using the existing `TrackedLink` pattern for click analytics) and a new small client component `components/home/BlogTrack.tsx` that owns only the scroll ref and the two nav buttons.
   - `components/SimpleHeader.tsx`: the scroll listener fired a state update on every scroll event, wasn't marked `{ passive: true }`, and had no rAF throttling — real scroll-jank/INP cost on a fixed header. Added `requestAnimationFrame` throttling, `passive: true`, and a no-op guard when the scrolled state doesn't actually change.
   - `app/layout.tsx`: removed the unused `"200"` font weight from the `next/font/google` Prompt request (grepped the whole codebase — no `font-thin`/`font-extralight` usage anywhere), cutting one unnecessary font-file download per subset.

5. **P2 — Metadata.** Added `openGraph` and `twitter` metadata blocks to `app/layout.tsx` (title/description/site name/locale) for better social-share previews. Did not add `metadataBase`/OG image — no canonical production URL or dedicated OG image asset exists yet; flagging as a follow-up once those are decided.

**Files created:** `components/home/BlogTrack.tsx`, `public/assets/*.webp` (15 files), `docs/Worklog.md` (this file).

**Files modified:** `app/layout.tsx`, `app/about/page.tsx`, `app/service-end-to-end/page.tsx`, `components/SimpleHeader.tsx`, `components/home/BlogCarousel.tsx`, `components/home/HeroSection.tsx`, `components/home/ServicesSection.tsx`, `lib/articles.ts`, `lib/services.ts`, `lib/analytics/events.ts`, `.env.local.example`.

**Files deleted:** `app/api/contact/route.ts`, `public/assets/*.jpg` (15 originals), `public/assets/.DS_Store`.

**Verification:**
- `npx tsc --noEmit` — clean, no type errors.
- `npx eslint .` — clean, no lint errors.
- `npx next build` — **could not complete in this sandbox**: the build environment's network allowlist blocks `fonts.googleapis.com` (confirmed via direct `curl`, returns `403 blocked-by-allowlist`), which `next/font/google` needs to fetch the Prompt font at build time. This is an environment restriction, unrelated to the code changes (it would have blocked the build before this pass too). **Action needed from you:** run `npm run build` locally or in CI to get the final green build confirmation before deploying.

**Outstanding issues / recommendations for next session:**
- Run a real production build locally and confirm output in `out/` renders correctly, especially the blog carousel split and the header scroll behavior.
- Consider a custom `next/image` loader (CDN-backed) instead of `unoptimized: true` for automatic responsive images long-term.
- Decide on a canonical production domain to add `metadataBase` + a real OG share image.
- `components/SvcList.tsx` still uses a raw CSS `background-image` for a decorative icon instead of `next/image` — low priority, noted in the original audit but not changed (cosmetic/consistency only, not a real performance cost).
