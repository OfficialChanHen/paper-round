# Paper Round: plan

A static directory of daily web games. Every game links out to its official site. This file describes the site as it is now. How to work on it is in `AGENTS.md`.

## Milestones
- [x] 0. Auth checks, repo, scaffold, first Vercel production deploy (stop for review)
- [x] 1. Tier 1: typed game list in `src/data/games.ts` (verified links), card grid, footer disclaimer, about/privacy/terms pages, a11y and meta baseline (favicon, OG, sitemap, robots), README
- [x] 2. Tier 2: played-today (localStorage, resets at local midnight) with progress, favorites pinned first, category filter and search, Surprise me, GSAP motion with reduced-motion handling, light/dark from system
- [x] 3. Tier 3: hero, custom OG image, polish (empty states, 404), grow the list
- [x] 4. Final checks: build/lint/typecheck, grep for iframes, external fetches and logos, keyboard and contrast pass, final report
- [x] 5. Score pasting, the daily front page, sharing and the special edition
- [x] 6. Test suites in the repo: unit (Vitest) and browser (Playwright)
- [x] 7. Paper redesign: 3D unfold, the round box instead of the street, present-tense copy, category textures, daily-return features

## Decisions
- **Name: Paper Round.** A newsstand / morning-paper-delivery theme: the site brings you the day's puzzles. It contains no game trademark and no "-dle" suffix, and a quick web search found no daily-games site using it.
- **Stack:** Next.js 16 (App Router, TS strict, Tailwind 4), npm, GSAP for motion. No 3D.
- **Fonts:** Big Shoulders and Atkinson Hyperlegible Next. `next/font` self-hosts them at build time, so the browser makes no requests to Google.
- **Scaffold assets:** the default Next/Vercel SVGs and favicon were dropped (third-party logos).
- **Game list (30):** in `src/data/games.ts`. The NYT Mini was left out because it's paywalled for non-subscribers. Spelling Bee is marked "Subscription for full play", and LinkedIn games "Sign-in required". Krillion's official site is krillion.io and Poople's is poople.io; other sites copy them. Each link is checked by hand once.
- **Publishers:** credits for the independent games come from the owner (Waffle Games, Daysdash, Nerdlegame, Ad Artis Oy, Trainwreck Labs, Teuteuf, Framed, Bandle). Krillion is credited as "Krillion" rather than its creator's personal handle.
- **Newspaper cards:** each card is a clipped column with a heavy and thin top rule, square corners, a "By …" byline, a halftone "photo" tile, a drop-cap lede and "N min play". Section headings sit on a heavy rule with the count right-aligned.
- **Design:** delivery-morning palette (newsprint white, navy ink, cobalt, marigold reserved for hover and primary actions), Big Shoulders for display and Atkinson Hyperlegible Next for body. Cards are grouped by category to keep the page in four chunks. The Play buttons are outlined so thirty of them don't flood the page with the accent.
- **CSP:** a static policy with `'unsafe-inline'` scripts (no nonces), so every page stays prerendered.
- **Known gap:** next/font has no metric overrides for either font, so the font swap may cause a small layout shift.
- **State:** played games and favorites live in one localStorage key, read through `useSyncExternalStore`. The pure logic (midnight reset, toggles, tolerant parsing) is in `src/lib/daily-state.ts` with Vitest tests, and search parsing is in `src/lib/search.ts`. A timer plus a visibility re-check clears "played" at local midnight. If storage is blocked, it falls back to memory.
- **Played check-off is manual.** Opening a game doesn't mean finishing it, so Play doesn't tick anything.
- **Surprise me** picks from all unplayed games, ignoring the current filter, and doesn't mark the game played.
- **Motion:** GSAP and Flip are loaded lazily after hydration and used for one entrance stagger, a check-mark stamp when a game is marked played, and Flip when a card moves to or from Favorites. Cards are hidden only while GSAP loads (with a 2s CSS fallback and a noscript override), and never under reduced motion.
- **@types/node bumped to 24** to match the Node 24 runtime and satisfy Vitest 5's peer range.
- **Hero:** the day's newspaper is the hero. An earlier 3D scene was removed because it didn't match the flat artwork.
- **OG image legal check:** it shows only Paper Round's own name and art, with no game names, logos or publisher colors, so it doesn't imply affiliation. Big Shoulders and Atkinson Hyperlegible Next are both SIL OFL 1.1, which allows embedding them and redistributing the files with the license, and images made with them aren't bound by it. Static TTFs are committed in `assets/fonts` with their OFL texts, because next/og can't read the variable woff2 files. They're only read at build time, and the site makes no requests to Google.
- **Extra theme elements:** the halftone sunrise (hero, OG, 404, the round box), the folded-paper art, rubber stamps ("Round complete", a promoted route name), and the "Off the route" 404 page.
- **Credit rule for independent games:** check the game's FAQ, about or contact page for the creator; if none is named, credit the game itself. RNGdle has no FAQ or contact page, and neither its about nor its privacy page names anyone, so it's credited as "RNGdle". It's filed under Logic and numbers (one random-number roll a day, scored on its patterns).
- **Appearance setting:** the header gear leads to `/settings` (System, Light, Dark). The choice is saved in localStorage and applied as `data-theme` on `<html>` by a tiny inline script in `<head>` before first paint, so there's no flash. Tokens use CSS `light-dark()`, so both themes come from one token list and the attribute only sets `color-scheme`. The boot script sits in `theme-boot.ts`, separate from the React hook, so the server layout can import it.
- **Tier 4 results (2026-12-14):** lint, typecheck, 19 unit tests and the build all pass. The 29-check browser suite passes locally and in production. axe-core (WCAG 2.2 AA plus best practices) is clean on all 6 pages in light and dark at 390px and 1280px. The keyboard pass shows a logical tab order with visible focus everywhere. All 30 token contrast pairs meet AA. Lighthouse mobile on production scores 100 in every category (LCP 0.9s, TBT 10ms, CLS 0.007), so the font-fallback shift risk is negligible. Greps found no iframes, no fetches and no third-party logos. Removed the deprecated `interest-cohort` from Permissions-Policy, which logged a warning on every page.
- **Post-launch batch (visual 1-6, features 1, 3, 5, 8):**
  - Played cards get a "read" paper tone and a folded corner, sized to fit inside the card padding so it never covers the Play button.
  - Section headings open with a drop cap.
  - The empty and all-hidden states reuse the paper art.
  - Checkboxes and radios are custom-drawn (`.check`, `.radio`) so they match in dark mode.
  - Every width opens on the compact list until the visitor picks cards in Settings. It isn't a toolbar control, because it's a set-once preference (Hick's law). Each row runs checkbox, icon, name, favorite, Play. Below 360px the row drops its gaps and sets names at 18px, so no name breaks mid-word.
  - The "Finished X?" prompt appears only after the page was actually hidden following a Play or Surprise click, then visible again.
  - Search and category live in the URL (`?cat=&q=`) through `useSyncExternalStore` over `location.search` with `replaceState`, so pages stay static. Parsing is in the tested `url-state.ts`.
  - Hidden games and the layout share the one localStorage key. `roundProgress` excludes hidden games from the total.
  - "Suggest a game" is a GitHub issue form (`.github/ISSUE_TEMPLATE/suggest-a-game.yml`), linked from About and the no-results state.
- **Scores from share text (2026-12-15):**
  - Only text the visitor pastes is read, in the browser. Links are matched as strings and never opened, so the no-fetching rule holds. Only game, puzzle number, score and date are stored, never the pasted grid.
  - Parsers are in `src/lib/share-text.ts`, one format per game. Formats came from public samples. Spelling Bee has no share result, so it has no parser or scale and is ticked by hand. Scores saved for it earlier are dropped on load.
  - History lives in its own localStorage key (`paper-round:archive:v1`), because the main key resets at midnight. No backend is needed unless scores should sync between devices.
  - A puzzle number already filed on an earlier day is not filed again.
  - Results are ranked Front page, Page two, Back page or Correction, with per-game thresholds in `src/lib/scales.ts`. The newsreel spin (700ms) runs only for front-page results.
  - The streak counts days with any game played. One missed day in seven is forgiven, with no nagging or notifications. The share text marks delivered days with 📰.
- **Everything on the front page (2026-12-15):**
  - The My paper page was merged into the home page, and `/my-paper` redirects there. The paper starts folded so the games stay close, and the record book sits below the fold.
  - Newsprint keeps fixed light colors in dark mode. `light-dark()` values are compiled at the root, so `.newspaper` must set every color it uses. axe can't measure contrast over the texture, so check it separately.
  - `src/lib/scales.ts` holds each game's unit, direction (high or low is better) and headline thresholds. Pips keeps a separate record for each level.
  - Text that starts with "Paper Round, " is never read as a score, because it may be a friend's.
  - On phones the folded paper is cut to a headline and one line, and the street waits behind Unfold, so games show on the first screen. Newcomers (nothing saved yet) see what the site is instead of a date and buttons. That headline is in the static HTML.
- **Special edition (2026-12-15):** finishing the round (hidden games excluded) prints it, with or without scores. The archive stores the day and game count in `complete`, so it survives into back issues. Only the lead and three stories get headlines; the rest are a compact score list, and the record book shows six rows until expanded. That keeps a 30-game day readable.
- **Tests (2026-12-15):** unit tests sit beside the code in `src`. Browser tests are in `e2e` and run at phone, small phone, tablet and desktop sizes, phone first. They cover the first visit, layout on every page, the round, scores, links, accessibility in both themes and security headers. They block or never make requests to game sites. `BASE_URL=https://paper-round.vercel.app npm run test:e2e` runs them against production.
- **Creator links:** the email is written out in full. LinkedIn and GitHub use their official logos from the Bootstrap set in `react-icons` (MIT), in one color and only to link to the creator's profiles. Portfolio uses a drawn globe. LinkedIn's games keep generic icons, so nothing suggests affiliation.
- **Paper redesign (2026-12-17):**
  - **The round box** replaced the row of houses, which read as clip art. It works like a newspaper weather box: the streak as a large numeral over the halftone sun (which still rises with today's progress), the route name (Lane, Street, Avenue, Boulevard), and the last seven days as stops on a transit-style line. Unbroken days, rain days included, join into one heavy line. The logic is in `src/lib/round-log.ts`.
  - **Copy says what is happening now.** Rules and what-ifs were removed ("One missed day a week counts as rain", "N more to reach the Avenue", "New puzzles after midnight", the paste how-to). The box says "Delivered today." or "Not delivered yet today." and names any rain day ("Monday missed, streak kept."). An empty front page says how many games are played. The paste how-to stays in the paste dialog's error message.
  - **Unfolding** is a 3D concertina: each hidden panel swings down from its crease toward the reader, 70ms apart, with a shadow that lifts as it opens, and folds back up (200ms, ease-in) before it unmounts. On wider screens only the below-the-fold panel moves. A folded paper shows a rounded fold along its bottom edge. `.newspaper` clips sideways overflow, because a panel mid-swing is wider than the page and made phones zoom out. Reduced motion skips all of it.
  - **Categories** keep the one-ink palette, and each section header has its own drawing in the bar under the heavy rule: a film strip with music, photo, ball and question frames (Trivia and media), a type specimen of letter pairs (Words), digits and signs hanging on strings (Logic and numbers), and a route zigzagging between stops and cities (Geography). The same drawing sits enlarged at 7% behind the title. Each bar plays once when its section scrolls into view (strip advances, type drops in, numbers swing, route draws), never under reduced motion. Layouts come from a seeded generator in `src/lib/section-art.ts`, so they never change between visits. Rows, cards, icon tiles and filters carry no category marking. Below 360px the bar is shorter, so a game still shows on the first screen.
  - **Daily return:** the folio counts down to the next edition (local midnight). The day a streak reaches a new route, the route name is stamped "promoted". A web app manifest and PNG icons (`public/icon-192.png`, `public/icon-512.png`, `src/app/apple-icon.png`, rendered from `icon.svg`) let visitors add the site to a home screen. There's no service worker, since install doesn't need offline support. Nothing new is stored.

