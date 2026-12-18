# Paper Round

Paper Round is a morning stop for the daily puzzle games people play in a browser: Wordle, Connections, Worldle, Nerdle and more, on one page. It exists so your daily round doesn't depend on a folder of bookmarks.

**Live site:** https://paper-round.vercel.app

<p>
  <img src="docs/screenshots/phone-light.png" alt="The phone front page: today's paper with a Wordle headline, progress, search and the Favorites section" width="250">
  <img src="docs/screenshots/phone-dark-app.png" alt="The home-screen app in dark mode: the Words section under its bookshelf drawing, with the glass navigation bar at the bottom" width="250">
</p>

![The desktop front page: a six-day streak shown as a week of papers beside the day's headline and page-two stories](docs/screenshots/desktop-light.png)

## How to use it

- **Browse.** Games are grouped into sections: trivia and media, words, logic and numbers, and geography. Each card says roughly how long the game takes and whether it needs a sign-in or subscription.
- **Play.** Every Play button opens the game on its official site in a new tab. Nothing is hosted or embedded here. When you come back, Paper Round asks whether you finished, so you can tick it off in one tap.
- **Check off.** Tick "Played" on a card when you finish a game. The bar at the top counts your progress, and the list clears itself at your local midnight, when the folio's countdown to the next edition runs out.
- **Paste a score.** Use a game's own Share button, then press "Paste a score". Paper Round reads results from every game on the list except Spelling Bee, which has no share result, and takes several at once if you like.
- **Your front page.** Scores are printed as the day's newspaper at the top of the page. Unfold it for more stories and your record book, or page back through older papers. Your streak shows as the last seven papers on your doorstep; playing any game delivers that day, one missed day a week is forgiven, and milestones (a week, a month, 100 days, a year) get a stamp.
- **Special edition.** Finish every game on your round and the day's paper becomes a special edition, kept in your back issues.
- **Share.** Copy your day as text to paste into a chat, copy it as an image, or save the image.
- **Favorites.** Tap the star on a card to pin it to a Favorites section at the top.
- **Search and filter.** Type in the search box (press `/` to jump to it) or pick a category. The address bar keeps your filter, so you can bookmark a view like `?cat=words`.
- **Surprise me.** Opens a random game you haven't played today.
- **Home screen.** On a phone, add Paper Round to your home screen and it opens like an app, with a navigation bar at the bottom (glass on iPhone). A first visit shows how; Settings always has the steps and can turn the bar off.
- **Settings.** The gear in the header lets you pick light, dark or system appearance, switch between the compact one-line list (the default) and newspaper cards, turn on reduced motion, larger text or higher contrast, and hide games you never play.
- **Suggest a game.** Missing one? [Suggest it on GitHub](https://github.com/OfficialChanHen/paper-round/issues/new?template=suggest-a-game.yml).

Animations switch off if you've asked your device to reduce motion, or if you turn on Reduce motion in Settings.

## Development

Next.js 16, TypeScript, Tailwind CSS 4 and GSAP, with Vitest for logic and Playwright for what a visitor sees (phone first).

```sh
npm install
npm run dev          # http://localhost:3000
npm test             # unit tests
npm run build && npm run test:e2e
```

## Not affiliated

Paper Round is an independent directory. It is not affiliated with or endorsed by any publisher it links to, and all game names and trademarks belong to their owners. The game icons are generic drawings made for this site, and the descriptions are written here.

## Privacy

There are no accounts, cookies, analytics or trackers. Your played games, favorites, hidden games, display and accessibility settings, scores and delivery streak stay in your browser's local storage and are never sent anywhere. See the [privacy page](https://paper-round.vercel.app/privacy).

## License

The code is [MIT licensed](LICENSE). Game names belong to their publishers. The typefaces, Big Shoulders and Atkinson Hyperlegible Next, are used under the SIL Open Font License 1.1 (see `assets/fonts`).
