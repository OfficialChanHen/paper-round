import { expect, test } from "@playwright/test";
import { visitAs } from "./helpers";

test("rows further down rise into place as they scroll into view", async ({ page }) => {
  await visitAs(page, {});
  const last = page.locator("[data-enter]").last();
  await expect(last).toHaveAttribute("data-reveal", "hidden");
  await last.scrollIntoViewIfNeeded();
  await expect(last).not.toHaveAttribute("data-reveal", "hidden");
  await expect(last).not.toHaveAttribute("data-reveal", /./);
});

test("the geography route reaches its stops one after another", async ({ page }) => {
  await visitAs(page, {});
  const delays = await page.locator('[data-section-art="geography"] .art-stop').evaluateAll((stops) =>
    stops.map((stop) => parseFloat(getComputedStyle(stop).animationDelay)),
  );
  expect(delays[0]).toBe(0);
  for (let i = 1; i < delays.length; i++) expect(delays[i]).toBeGreaterThan(delays[i - 1]);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" } as object);

  test("nothing waits to be revealed", async ({ page }) => {
    await visitAs(page, {});
    await expect(page.locator("[data-reveal]")).toHaveCount(0);
  });
});
