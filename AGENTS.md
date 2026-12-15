# Paper Round: guide for agents

A static directory of daily web games. Read `PLAN.md` first: it records every decision and why.

## Two rules that come first
1. **Test first.** Start every feature, fix or behavior change with a failing test, see it fail for the right reason, then write the code. A bug fix starts with a test that reproduces the bug.
2. **Mobile first.** Design, build and test at 390 by 664px first, then check 320, 768 and 1280px. Nothing scrolls sideways, controls are at least 44 by 44px, and games are visible on the first phone screen.

## Commands
- `npm test`: unit tests (Vitest), in `src` beside the code
- `npm run test:e2e`: browser tests (Playwright), in `e2e`. Builds and starts the site itself on port 3123. First time: `npx playwright install chromium`
- `npm run check`: lint, types, unit and browser tests. Run it before every commit

## Where things are
- `src/data/games.ts`: the game list
- `src/lib`: pure logic and saved state. `share-text.ts` reads pasted results, `scales.ts` says how good each score is, `store.ts` is the only file that writes played games and scores to localStorage
- `src/components`, `src/app`: the interface

## Limits that must hold
- Link out only. Never fetch, scrape, embed or copy anything from a game's site, in the app or in tests.
- Use game names in plain text only. No logos, artwork or brand colors from games or publishers. The LinkedIn and GitHub logos are used only for the creator's profile links, never on LinkedIn's games.
- No backend, accounts, trackers, ads or cookies. If what's stored changes, update the privacy page in the same commit.
- Read saved data tolerantly. Old or damaged data must never break the page.
- To add a game: an entry in `games.ts` with its real publisher, a generic icon, and a parser and scale built from a real share sample.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
