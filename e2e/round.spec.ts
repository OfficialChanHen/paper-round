import { expect, test } from "@playwright/test";
import { games } from "../src/data/games";
import { playedBox, slugs, visitAs } from "./helpers";

test("a ticked game survives a reload and clears at midnight", async ({ page }) => {
  await visitAs(page, {});
  await playedBox(page, "Wordle").check();
  await expect(page.getByText(`1 of ${games.length} played today`)).toBeVisible();
  await page.reload();
  await expect(playedBox(page, "Wordle")).toBeChecked();
  await page.clock.fastForward("12:01:00");
  await expect(playedBox(page, "Wordle")).not.toBeChecked();
});

test("a favorite moves to the top and stays there", async ({ page }) => {
  await visitAs(page, {});
  await page.getByRole("button", { name: "Favorite Tradle" }).click();
  const favorites = page.getByRole("region", { name: /^Favorites/ });
  await expect(favorites.getByRole("heading", { name: "Tradle" })).toBeVisible();
  await page.reload();
  await expect(favorites.getByRole("heading", { name: "Tradle" })).toBeVisible();
});

test("search and category live in the address, and clearing brings every game back", async ({ page }) => {
  await visitAs(page, { path: "/?cat=words" });
  await expect(page.getByRole("button", { name: "Words", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("searchbox", { name: "Search games" }).fill("zzzz");
  await expect(page).toHaveURL(/cat=words&q=zzzz/);
  await page.getByRole("button", { name: "Clear search and filters" }).click();
  await expect(page.getByRole("article")).toHaveCount(games.length);
  await expect(page).toHaveURL(/\/$/);
});

test("the slash key jumps to search", async ({ page }) => {
  await visitAs(page, {});
  await page.keyboard.press("/");
  await expect(page.getByRole("searchbox", { name: "Search games" })).toBeFocused();
});

test("Surprise me opens the one game left", async ({ page, context }) => {
  // Never load the real site: the suite must not send traffic to publishers.
  await context.route((url) => url.hostname === "krillion.io", (route) => route.fulfill({ body: "stub" }));
  await visitAs(page, { played: slugs.filter((slug) => slug !== "krillion") });
  const popup = context.waitForEvent("page");
  await page.getByRole("button", { name: /^Surprise me/ }).filter({ visible: true }).click();
  expect((await popup).url()).toContain("krillion.io");
});

test("a hidden game leaves the board and the count", async ({ page }) => {
  await visitAs(page, { played: ["zip"] });
  await page.getByRole("link", { name: "Settings" }).first().click();
  await page.getByRole("checkbox", { name: "Wordle", exact: true }).uncheck();
  await page.getByRole("link", { name: "Paper Round" }).first().click();
  await expect(page.getByText(`1 of ${games.length - 1} played today`)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Wordle", exact: true })).toHaveCount(0);
});

test("finishing the round prints the special edition", async ({ page }) => {
  await visitAs(page, { played: slugs.filter((slug) => slug !== "wordle") });
  await playedBox(page, "Wordle").check();
  await page.getByRole("button", { name: "Read it" }).click();
  await expect(page.getByRole("heading", { name: "Full round delivered" })).toBeInViewport();
  await expect(page.getByText(`All ${games.length} games played.`, { exact: false }).first()).toBeVisible();
});
