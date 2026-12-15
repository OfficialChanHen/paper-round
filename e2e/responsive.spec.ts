import { expect, test, type Page } from "@playwright/test";
import { pages, visitAs, visitFull } from "./helpers";

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Buttons and stand-alone links. Links inside a sentence are exempt, as in WCAG 2.5.8. */
const smallTargets = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("button, header a, footer a, article a, article label, .creator-button")]
      .filter((el) => el.checkVisibility() && !el.closest("footer p"))
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 1 && (box.height < 43.5 || box.width < 43.5))
      .map(({ el, box }) => `${el.getAttribute("aria-label") ?? el.textContent} (${Math.round(box.width)}x${Math.round(box.height)})`),
  );

for (const path of pages) {
  test(`${path} never scrolls sideways and has finger-sized controls`, async ({ page }) => {
    await page.goto(path);
    if (path === "/") await page.locator('[data-board="ready"]').waitFor();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(await smallTargets(page)).toEqual([]);
  });
}

test("the fullest day still fits, folded and unfolded", async ({ page }) => {
  await visitFull(page);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: /^Unfold/ }).click();
  await page.getByRole("button", { name: /^Show all \d+ records/ }).click();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test("phones open on the compact list and wider screens on cards", async ({ page, viewport }) => {
  await visitAs(page, {});
  const row = await page.getByRole("article").first().boundingBox();
  if (viewport!.width < 640) expect(row!.height).toBeLessThan(110);
  else expect(row!.height).toBeGreaterThan(150);
});
