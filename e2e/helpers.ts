import type { Page } from "@playwright/test";
import { games } from "../src/data/games";

export const pages = ["/", "/about", "/settings", "/privacy", "/terms", "/no-such-page"];
export const slugs = games.map((game) => game.slug);

/** Noon, so a slow run never crosses midnight. */
export const NOON = new Date("2026-12-15T12:00:00-05:00");
export const TODAY = "2026-12-15";

const scoreFor = (slug: string, i: number) => ({ slug, day: TODAY, puzzle: String(i), outcome: i % 7 === 0 ? "lost" : 1 + (i % 4) });

/** Saves a visitor's data before the first load. Reloads keep whatever the page saved since. */
export async function visitAs(
  page: Page,
  { played = [], scored = [], days, path = "/" }: { played?: string[]; scored?: string[]; days?: string[]; path?: string },
) {
  await page.clock.install({ time: NOON });
  await page.addInitScript(
    ([state, archive]) => {
      if (localStorage.getItem("paper-round:v1")) return;
      localStorage.setItem("paper-round:v1", state);
      localStorage.setItem("paper-round:archive:v1", archive);
    },
    [
      JSON.stringify({ playedOn: TODAY, played, favorites: [], hidden: [] }),
      JSON.stringify({ results: scored.map(scoreFor), days: days ?? (played.length ? [TODAY] : []), complete: {} }),
    ],
  );
  await page.goto(path);
  await page.locator('[data-board="ready"]').waitFor();
}

/** A round with every game played and scored: the longest the page ever gets. */
export const visitFull = (page: Page) =>
  visitAs(page, { played: slugs, scored: slugs.filter((slug) => slug !== "spelling-bee") });

export const playedBox = (page: Page, name: string) => page.getByRole("checkbox", { name: `Played ${name}`, exact: false });

export async function pasteScore(page: Page, text: string) {
  await page.getByRole("button", { name: "Paste a score" }).click();
  await page.getByRole("textbox", { name: "Share text from one game or several" }).fill(text);
  await page.getByRole("button", { name: "Print it" }).click();
}
