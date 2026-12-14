# Project: Daily Games Hub

Follow your global instructions (CLAUDE.md). This prompt adds the project specifics.

## Objective
Build and deploy a modern, expressive website that collects popular daily web games (Wordle, Connections and similar) in one place. Each game links out to its official site. Think of what Armor Games, Miniclip and Coolmath Games did for Flash games, but with a current, distinctive visual design instead of their dated look.

The site should be fast and fun to use as a daily launchpad: open it, see today's games, play each on its official site, and come back.

## Budget
Finish within about 80% of a single 5-hour usage window. You can't measure this exactly, so:
- Build in the tiers below, in order. Don't start a tier until the one before it is deployed and working.
- If your environment shows usage, check it at each milestone. If you're past roughly 60%, finish the current tier, push, and write the final report.
- Be lean with tokens as described in CLAUDE.md.

## Accounts and setup
You have access to my GitHub account, my WSL filesystem and my Vercel account through the CLIs and MCP tools.
1. Check auth: `gh auth status` and `vercel whoami` (or the Vercel MCP). If either fails, stop and tell me.
2. Choose the site name (see Branding), then create a **public** repo under **OfficialChanHen** named in kebab-case after the site, and clone it into `~/projects/` in WSL (create the folder if missing). `gh repo create OfficialChanHen/<name> --public --clone` works.
3. Scaffold the app, commit, push.
4. Create a Vercel project linked to the GitHub repo so every push to `main` deploys automatically. Confirm the first production deploy succeeds before building features.

## Tech stack
Preferred, but you may add or drop pieces if you have a good reason (note it in Decisions):
- **Next.js** (App Router, TypeScript, static output wherever possible)
- **Tailwind CSS**
- **GSAP** for animation
- **React Three Fiber** (with drei if useful) for 3D
- **Vercel** for hosting (Hobby plan, which is meant for non-commercial use and fits this project)

**Backend:** none. My Supabase projects are used up. Keep the game list as a typed static data file and store per-user state in `localStorage`. In the final report, explain what a real backend would add (see Final report).

## Legal rules (must follow)
1. **Outbound links only.** Every "Play" action is a normal link to the game's official URL, opening in a new tab with `rel="noopener noreferrer"`. No `<iframe>`, no embedding, no recreating any game, and no scraped puzzle data.
2. **No automated fetching.** The site must not fetch, scrape or proxy anything from the game sites, including puzzle numbers, stats, images or favicons. While building, a single manual check that each link resolves is fine.
3. **Names, not logos.** Use game names in plain text only to identify the game. Don't use official logos, favicons, artwork, brand colors as identity, or anything that suggests affiliation. Design your own generic icons (simple SVGs, for example a letter grid for word games or a globe for geography).
4. **Disclaimer.** Show a short disclaimer in the footer of every page and on a dedicated page: the site is an independent directory, not affiliated with or endorsed by any linked publisher, and all trademarks belong to their owners.
5. **Non-commercial.** No ads, paywalls, sign-ups or sponsorships. Don't build branding that trades on another company's trademark.
6. **Your own words.** Write all game descriptions yourself. Don't copy publisher copy.
7. **Privacy and terms.** Add a privacy page (what's stored in localStorage, that nothing is sent to a server, no tracking) and a terms/disclaimer page. Don't add analytics unless they're cookieless, and disclose them if you do.

## Game list
Include about 10 to 20 of the most-played daily web games, spread across categories. Candidates to research and verify (don't treat this list as accurate; drop any that are dead, renamed or behind a hard paywall, and add better ones you find):
- **Word:** Wordle, Connections, Strands, Spelling Bee, Quordle, Waffle, Squaredle, Contexto
- **Logic and numbers:** Nerdle, The Mini Crossword, Pips, LinkedIn's Queens/Tango/Zip
- **Geography:** Worldle, Globle, Travle, Tradle
- **Trivia and media:** Framed, Bandle, Costcodle, Immaculate Grid
- Others I mentioned or that you find: Krillion and similar

For each game, store in `src/data/games.ts` (typed):
- `name`, `publisher`, official `url`
- `category`, a one-line description in your own words, rough play time
- `requiresAccount` and `freeTier` flags (for example, some NYT games need a subscription for full access; LinkedIn games need a login)
- `lastVerified` date

Prefer each game's official home URL over deep links.

## Product spec
**Tier 1: ship it (must finish)**
- Repo, scaffold, Vercel deploy with auto-deploy from `main`
- Home page with a responsive grid of game cards: your own icon, name, publisher, description, category tag, play time, account/subscription badge, and an accessible "Play" link (for example `aria-label="Play Wordle on nytimes.com (opens in new tab)"`)
- Footer disclaimer, privacy page, terms/disclaimer page, about page
- Accessibility and meta baseline from CLAUDE.md
- README (see below)

**Tier 2: make it useful**
- "Played today" check-off per game, stored in localStorage and reset at the user's local midnight, with a progress indicator (for example 4/12 done)
- Favorites that pin to the top
- Category filter and text search, keyboard friendly
- "Surprise me" button that opens a random unplayed game
- GSAP entrance and interaction animations, all disabled or reduced under `prefers-reduced-motion`
- Light and dark mode that follows the system setting

**Tier 3: make it memorable**
- React Three Fiber hero element tied to the theme. It's decorative (`aria-hidden`), lazy-loaded after the main content, paused when off-screen, replaced with a static fallback under reduced motion or without WebGL, and must not hurt the page's load performance noticeably
- Custom Open Graph image
- Polish: micro-interactions, empty states, loading, 404 page
- Grow the list toward 20 if quality allows

## Branding and design
- Pick the name and visual theme yourself. They must connect (for example an arcade, newsstand or morning-ritual concept). Avoid names that contain or imitate a game trademark (no "-dle" names, nothing with "Wordle" or "NYT"). Do a quick web search to avoid an obvious clash with an existing site.
- Aim for modern and expressive, not a generic SaaS template: a strong type pairing, a confident color system, playful motion that stays out of the way. Use the frontend-design skill if available.
- Mobile first. The main use is a quick daily visit on a phone.

## README
Written for visitors and users, not developers:
- What the site is and why it exists
- Live link
- How to use it (browse, play, check off, favorites, filters, surprise me)
- The non-affiliation disclaimer and a note on privacy (local storage only)
- License

No setup or "run it locally" instructions.

## Commits
Group commits logically, for example: scaffold, data model and game list, layout and cards, legal pages, played-today and favorites, filters and search, animations, 3D hero, accessibility pass, docs. Push at the end of each tier.

## Definition of done
- Production URL works, and pushes to `main` deploy automatically
- `next build`, lint and typecheck pass with no errors
- Every game link opens the correct official page in a new tab
- No iframes, no external fetches to game sites, no third-party logos (confirm with a quick grep)
- Keyboard-only navigation works; reduced motion is respected; contrast meets AA
- Legal and privacy pages exist and the footer disclaimer is on every page

## Final report additions
Besides the standard report from CLAUDE.md, include:
- The final game list with categories
- The name and theme you chose and why
- **Backend advantages:** what a proper backend (for example Supabase) would add, such as syncing played/favorites across devices, accounts, streaks and stats, community suggestions for new games, an admin panel to edit the list without redeploying, and scheduled link-health checks. For each, note the privacy and legal implications it would bring
