import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { playedBox, visitAs } from "./helpers";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
const offer = (page: import("@playwright/test").Page) => page.getByRole("dialog", { name: "Keep the paper on your home screen" });

test.describe("on a phone", () => {
  test.use({ userAgent: IPHONE });
  test.skip(({ isMobile }) => !isMobile, "The offer is only for phones");

  test("a returning player is shown how to add the site, once, after ticking a game", async ({ page }) => {
    await visitAs(page, { days: ["2026-12-14"] });
    await playedBox(page, "Wordle").check();
    await expect(offer(page)).toBeVisible();
    await expect(offer(page).getByText("Add to Home Screen").first()).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
    await page.getByRole("button", { name: "Got it" }).click();
    await expect(offer(page)).toBeHidden();

    await page.reload();
    await page.locator('[data-board="ready"]').waitFor();
    await playedBox(page, "Connections").check();
    await page.waitForTimeout(1500);
    await expect(offer(page)).toBeHidden();
  });

  test("a first-day visitor is left alone", async ({ page }) => {
    await visitAs(page, {});
    await playedBox(page, "Wordle").check();
    await page.waitForTimeout(1500);
    await expect(offer(page)).toBeHidden();
  });
});

test("computers never see the offer", async ({ page, isMobile }) => {
  test.skip(isMobile, "Desktop only");
  await visitAs(page, { days: ["2026-12-14"] });
  await playedBox(page, "Wordle").check();
  await page.waitForTimeout(1500);
  await expect(offer(page)).toBeHidden();
});

test("Settings always explains how to add the site to a home screen", async ({ page }) => {
  await page.goto("/settings");
  const section = page.getByRole("region", { name: "Home screen" });
  await expect(section.getByText("Add to Home Screen").first()).toBeVisible();
  await expect(section.getByText(/Add to home screen|Install app/).first()).toBeVisible();
});
