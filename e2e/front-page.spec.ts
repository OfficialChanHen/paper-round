import { expect, test } from "@playwright/test";
import { games } from "../src/data/games";
import { TODAY, visitAs } from "./helpers";

const paper = (page: import("@playwright/test").Page) => page.locator("#front-page");
async function openPaper(page: import("@playwright/test").Page) {
  const unfold = page.getByRole("button", { name: /^Unfold/ });
  if (await unfold.isVisible()) await unfold.click();
}

const week = (count: number) =>
  Array.from({ length: count }, (_, i) => new Date(Date.UTC(2026, 11, 15 - i)).toISOString().slice(0, 10));

test("the round reports what is happening today, not the rules", async ({ page }) => {
  await visitAs(page, { played: ["wordle"], days: ["2026-12-12", "2026-12-13", TODAY] });
  await openPaper(page);
  await expect(paper(page).getByText("Delivered today. Monday missed, streak kept.")).toBeVisible();
  await expect(paper(page).getByText(/counts as rain|more to reach/)).toHaveCount(0);
  await expect(page.locator(".round-log svg path")).toHaveCount(0);
});

test("an empty front page says how the day stands", async ({ page }) => {
  await visitAs(page, { played: ["wordle"] });
  await expect(page.getByRole("heading", { name: "Hold the front page" })).toBeVisible();
  await expect(paper(page).getByText(`1 of ${games.length} played, no scores pasted yet.`)).toBeVisible();
});

test("the folio counts down to the next edition", async ({ page }) => {
  await visitAs(page, { played: ["wordle"] });
  await expect(paper(page).getByText("12h 0m", { exact: false })).toBeVisible();
});

test("the paper stamps a milestone on the day the streak reaches it", async ({ page }) => {
  await visitAs(page, { played: ["wordle"], days: week(7) });
  await openPaper(page);
  await expect(paper(page).locator(".stamp", { hasText: "One week" })).toBeVisible();
  await expect(paper(page).getByText(/Lane|Street|Avenue/)).toHaveCount(0);
});

test("the streak shows the week as a row of papers", async ({ page }) => {
  await visitAs(page, { played: ["wordle"], days: ["2026-12-12", "2026-12-13", TODAY] });
  await openPaper(page);
  const papers = page.locator(".round-log [data-paper]");
  await expect(papers).toHaveCount(7);
  await expect(papers.last()).toHaveAttribute("data-paper", "delivered");
  await expect(papers.nth(5)).toHaveAttribute("data-paper", "rain");
  await expect(paper(page).getByText("days in a row")).toBeVisible();
});

test("unfolding opens the record book and folding puts it away", async ({ page }) => {
  await visitAs(page, { played: ["wordle"], scored: ["wordle"] });
  await page.getByRole("button", { name: /^Unfold/ }).click();
  await expect(page.getByRole("heading", { name: "Record book" })).toBeVisible();
  await page.getByRole("button", { name: /^Fold/ }).click();
  await expect(page.getByRole("heading", { name: "Record book" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Unfold/ })).toHaveAttribute("aria-expanded", "false");
});

test("the site can be added to a home screen", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "Paper Round", start_url: "/", display: "standalone" });
  const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes);
  expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
});
