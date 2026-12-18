import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { visitAs } from "./helpers";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";

const bar = (page: Page) => page.getByRole("navigation", { name: "Quick navigation" });

/** Opened from the home screen: iOS sets navigator.standalone, others match the display-mode query. */
async function asHomeScreenApp(page: Page, how: "ios" | "display-mode") {
  await page.addInitScript((how) => {
    if (how === "ios") Object.defineProperty(navigator, "standalone", { value: true });
    else {
      const original = window.matchMedia.bind(window);
      window.matchMedia = (query: string) =>
        query.includes("display-mode: standalone")
          ? ({ matches: true, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false } as MediaQueryList)
          : original(query);
    }
  }, how);
}

test.describe("in a browser tab", () => {
  test.use({ userAgent: IPHONE });

  test("there is no app bar", async ({ page }) => {
    await visitAs(page, {});
    await page.waitForTimeout(300);
    await expect(bar(page)).toHaveCount(0);
  });
});

test.describe("in the iPhone home-screen app", () => {
  test.use({ userAgent: IPHONE });
  test.skip(({ isMobile }) => !isMobile, "Home-screen apps are a phone thing");

  test("a glass bar jumps between the main places and keeps clear of the page", async ({ page }) => {
    await asHomeScreenApp(page, "ios");
    await visitAs(page, {});
    await expect(bar(page)).toBeVisible();
    await expect(bar(page)).toHaveAttribute("data-style", "glass");
    const links = bar(page).getByRole("link");
    await expect(links).toHaveText(["Today", "Games", "Settings", "About"]);
    await expect(links.first()).toHaveAttribute("aria-current", "page");
    for (const box of await links.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()))) {
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
    const { violations } = await new AxeBuilder({ page }).include("nav[aria-label='Quick navigation']").withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const lastLink = page.locator("footer a").last();
    const [linkBottom, barTop] = await Promise.all([
      lastLink.evaluate((el) => el.getBoundingClientRect().bottom),
      bar(page).evaluate((el) => el.getBoundingClientRect().top),
    ]);
    expect(linkBottom).toBeLessThanOrEqual(barTop);

    await bar(page).getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(bar(page).getByRole("link", { name: "Settings" })).toHaveAttribute("aria-current", "page");
  });

  test("prompts that sit at the foot of the screen rise above the bar", async ({ page, context }) => {
    await asHomeScreenApp(page, "ios");
    await visitAs(page, {});
    const popup = context.waitForEvent("page");
    await page.getByRole("link", { name: /^Play Wordle/ }).click();
    await (await popup).close();
    for (const state of ["hidden", "visible"]) {
      await page.evaluate((state) => {
        Object.defineProperty(document, "visibilityState", { value: state, configurable: true });
        document.dispatchEvent(new Event("visibilitychange"));
      }, state);
    }
    const prompt = page.getByRole("region", { name: "Mark as played" });
    await expect(prompt).toBeVisible();
    const [promptBottom, barTop] = await Promise.all([
      prompt.evaluate((el) => el.getBoundingClientRect().bottom),
      bar(page).evaluate((el) => el.getBoundingClientRect().top),
    ]);
    expect(promptBottom).toBeLessThanOrEqual(barTop);
    await prompt.getByRole("button", { name: "Paste score" }).click({ trial: true });
  });

  test("the bar can be turned off in Settings, and stays off", async ({ page }) => {
    await asHomeScreenApp(page, "ios");
    await page.goto("/settings");
    const toggle = page.getByRole("switch", { name: "Quick navigation bar" });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect(bar(page)).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("switch", { name: "Quick navigation bar" })).not.toBeChecked();
    await expect(bar(page)).toHaveCount(0);
  });
});

test.describe("in the Android home-screen app", () => {
  test.use({ userAgent: ANDROID });
  test.skip(({ isMobile }) => !isMobile, "Home-screen apps are a phone thing");

  test("the bar is solid", async ({ page }) => {
    await asHomeScreenApp(page, "display-mode");
    await visitAs(page, {});
    await expect(bar(page)).toHaveAttribute("data-style", "solid");
  });
});
