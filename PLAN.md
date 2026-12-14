# Paper Round: plan

A static directory of daily web games. Every game links out to its official site. Spec: `project-prompt-daily-games.md`.

## Milestones
- [x] 0. Auth checks, repo, scaffold, first Vercel production deploy (stop for review)
- [x] 1. Tier 1: typed game list in `src/data/games.ts` (verified links), card grid, footer disclaimer, about/privacy/terms pages, a11y and meta baseline (favicon, OG, sitemap, robots), README
- [ ] 2. Tier 2: played-today (localStorage, resets at local midnight) with progress, favorites pinned first, category filter and search, Surprise me, GSAP motion with reduced-motion handling, light/dark from system
- [ ] 3. Tier 3: lazy R3F hero with static fallback, custom OG image, polish (empty states, 404), grow list toward 20
- [ ] 4. Final checks: build/lint/typecheck, grep for iframes, external fetches and logos, keyboard and contrast pass, final report

## Decisions
- **Name: Paper Round.** A newsstand / morning-paper-delivery theme: the site brings you the day's puzzles. It contains no game trademark and no "-dle" suffix, and a quick web search found no daily-games site using it.
- **Location:** `~/Programming/Web Development/paper-round`, as the user asked, not `~/projects/` as the prompt says.
- **Stack:** Next.js 16 (App Router, TS strict, Tailwind 4), npm. GSAP and R3F are added in tiers 2 and 3 when needed.
- **Fonts:** `next/font` self-hosts the fonts at build time, so the browser makes no requests to Google. The final typefaces are picked in tier 1.
- **Scaffold assets:** the default Next/Vercel SVGs and favicon were dropped (third-party logos).
- **Game list (20):** the NYT Mini was dropped because it's now paywalled for non-subscribers. Spelling Bee stays, marked "Subscription for full play". LinkedIn games are marked "Sign-in required". Krillion's official site is krillion.io. Each link was checked by hand once on 2026-12-14.
- **Publishers:** where the maker isn't clearly documented, the publisher is listed as "Independent" rather than guessed.
- **Design:** delivery-morning palette (newsprint white, navy ink, cobalt, marigold reserved for hover and primary actions), Big Shoulders for display and Atkinson Hyperlegible Next for body. Cards are grouped by category to keep the page in four chunks. The Play buttons are outlined so twenty of them don't flood the page with the accent.
- **CSP:** a static policy with `'unsafe-inline'` scripts (no nonces), so every page stays prerendered.
- **Known gap:** next/font has no metric overrides for either font, so the font swap may cause a small layout shift.
