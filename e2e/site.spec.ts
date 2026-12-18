import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { creator } from "../src/data/creator";
import { games } from "../src/data/games";
import { pages, visitAs, visitFull } from "./helpers";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme, reducedMotion: "reduce" } as object);

    for (const path of pages) {
      test(`${path} has no accessibility violations`, async ({ page }) => {
        await page.goto(path);
        if (path === "/") await page.locator('[data-board="ready"]').waitFor();
        const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
      });
    }

    test("the fullest day has no accessibility violations", async ({ page }) => {
      await visitFull(page);
      await page.getByRole("button", { name: /^Unfold/ }).click();
      const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
    });
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`with motion on, the front page has no accessibility violations once everything has faded in (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "no-preference" });
    await visitAs(page, {});
    for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 400) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(60);
    }
    // Groups hidden on this width (like the phone's progress row before a first tick) never need to fade in.
    await expect.poll(() => page.locator("[data-reveal]").evaluateAll((els) => els.filter((el) => el.getClientRects().length > 0).length)).toBe(0);
    const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  });
}

test("a chosen theme is kept on the next visit", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("radio", { name: /^Dark/ }).check();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("every game opens its official site in a new tab", async ({ page }) => {
  await visitAs(page, {});
  const links = await page.getByRole("link", { name: /^Play / }).evaluateAll((all) =>
    all.map((a) => ({ href: a.getAttribute("href"), target: a.getAttribute("target"), rel: a.getAttribute("rel") })),
  );
  expect(links.map((l) => l.href).sort()).toEqual(games.map((g) => g.url).sort());
  expect(links.every((l) => l.target === "_blank" && l.rel === "noopener noreferrer")).toBe(true);
});

test("the page embeds nothing, contacts no other site and logs no errors", async ({ page, baseURL }) => {
  const outside: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(baseURL!).origin) outside.push(r.url());
  });
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.locator('[data-board="ready"]').waitFor();
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("the footer credits the creator", async ({ page }) => {
  await page.goto("/about");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: creator.email })).toHaveAttribute("href", `mailto:${creator.email}`);
  for (const { label, href } of creator.links) {
    await expect(footer.getByRole("link", { name: `${label} (opens in new tab)` })).toHaveAttribute("href", href);
  }
});

test("security headers are sent", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
});
