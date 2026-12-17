import { expect, test } from "@playwright/test";
import { visitAs } from "./helpers";

test("each group on the page fades in as a whole when it scrolls into view", async ({ page }) => {
  await visitAs(page, {});
  await expect(page.locator("[data-enter][data-reveal]")).toHaveCount(0);
  const last = page.locator("section[data-reveal-group]").last();
  await expect(last).toHaveAttribute("data-reveal", "hidden");
  const footer = page.locator("footer");
  await expect(footer).toHaveAttribute("data-reveal", "hidden");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).not.toHaveAttribute("data-reveal", /./);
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
