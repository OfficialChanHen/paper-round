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

test("every width opens on the compact list", async ({ page }) => {
  await visitAs(page, {});
  const row = await page.getByRole("article").first().boundingBox();
  expect(row!.height).toBeLessThan(110);
});

test("a row shows its checkbox, then the game's icon, then its name", async ({ page }) => {
  await visitAs(page, {});
  const row = page.getByRole("article").first();
  const box = await row.getByRole("checkbox").boundingBox();
  const icon = await row.locator("[data-game-icon]").boundingBox();
  const name = await row.getByRole("heading").boundingBox();
  expect(box!.x).toBeLessThan(icon!.x);
  expect(icon!.x).toBeLessThan(name!.x);
});

test("each section title carries its own drawing, and rows carry none", async ({ page }) => {
  await visitAs(page, {});
  for (const kind of ["trivia", "words", "logic", "geography"]) {
    await expect(page.locator(`h2 [data-section-art="${kind}"]`)).toHaveCount(1);
  }
  await expect(page.locator("article svg[data-section-art]")).toHaveCount(0);
});

test("a section's drawing plays once it scrolls into view", async ({ page }) => {
  await visitAs(page, {});
  const art = page.locator('[data-section-art="geography"]');
  await expect(art).toHaveAttribute("data-art", "waiting");
  await art.scrollIntoViewIfNeeded();
  await expect(art).toHaveAttribute("data-art", "play");
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" } as object);

  test("section drawings stay still", async ({ page }) => {
    await visitAs(page, {});
    await expect(page.locator('[data-section-art="geography"]')).not.toHaveAttribute("data-art", /./);
  });
});

test("section drawings are laid out for their own width, so nothing is cut off on the right", async ({ page }) => {
  await visitAs(page, {});
  const fits = await page.locator("[data-section-art]").evaluateAll((svgs) =>
    svgs.map((svg) => {
      const box = (svg as SVGSVGElement).viewBox.baseVal;
      const shown = (box.height * svg.clientWidth) / svg.clientHeight;
      return { kind: svg.getAttribute("data-section-art"), off: Math.abs(box.width - shown) };
    }),
  );
  expect(fits.length).toBe(4);
  for (const fit of fits) expect(fit.off, fit.kind!).toBeLessThan(1.5);
});
