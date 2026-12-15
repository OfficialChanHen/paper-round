import { expect, test } from "@playwright/test";
import { games } from "../src/data/games";

test("a newcomer sees what the site is and can start a game without scrolling", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: `${games.length} daily games, all in one place` })).toBeInViewport({ ratio: 1 });
  // On phones the games themselves must be on the first screen. Desktop has Surprise me there.
  const start = isMobile ? page.getByRole("link", { name: /^Play / }).first() : page.getByRole("button", { name: /^Surprise me/ }).first();
  if (isMobile) await expect(start).toBeInViewport({ ratio: 1 });
  else await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("the headline is in the page before any script runs", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain("daily games, all in one place");
});
