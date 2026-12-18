import { expect, test } from "@playwright/test";

const toggle = (page: import("@playwright/test").Page, name: string) => page.getByRole("switch", { name });

test("Settings lists Compact list before Cards", async ({ page }) => {
  await page.goto("/settings");
  const names = await page.getByRole("group", { name: "Layout" }).getByRole("radio").evaluateAll((els) => els.map((el) => el.closest("label")?.textContent ?? ""));
  expect(names[0]).toContain("Compact list");
  expect(names[1]).toContain("Cards");
});

test("larger text makes the text bigger, and is applied before the page paints on the next visit", async ({ page }) => {
  await page.goto("/settings");
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  const before = await size();
  await toggle(page, "Larger text").click();
  await expect(toggle(page, "Larger text")).toBeChecked();
  expect(await size()).toBeGreaterThan(before * 1.1);
  await page.reload({ waitUntil: "commit" });
  await page.waitForLoadState("domcontentloaded");
  expect(await page.evaluate(() => document.documentElement.dataset.text)).toBe("large");
});

test("reduce motion turns animation off even when the device allows it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/settings");
  await toggle(page, "Reduce motion").click();
  await expect(toggle(page, "Reduce motion")).toBeChecked();
  await page.goto("/");
  await page.locator('[data-board="ready"]').waitFor();
  await expect(page.locator("[data-reveal]")).toHaveCount(0);
  await expect(page.locator("[data-art]")).toHaveCount(0);
});

test("higher contrast darkens secondary text to the main ink", async ({ page }) => {
  await page.goto("/settings");
  const detail = page.locator(".text-ink-soft").first();
  const ink = await page.evaluate(() => getComputedStyle(document.body).color);
  expect(await detail.evaluate((el) => getComputedStyle(el).color)).not.toBe(ink);
  await toggle(page, "Higher contrast").click();
  await expect(toggle(page, "Higher contrast")).toBeChecked();
  expect(await detail.evaluate((el) => getComputedStyle(el).color)).toBe(ink);
});
