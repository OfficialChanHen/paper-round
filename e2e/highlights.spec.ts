import { expect, test, type Page } from "@playwright/test";
import { visitAs } from "./helpers";

/** Icon-only controls: a button or link whose only content is a drawing. */
function iconControls(page: Page) {
  return page.locator("a, button").filter({ has: page.locator("svg") }).filter({ hasNotText: /\S/ });
}

/** How far the hover fill and focus ring reach past the control's own box, in px. */
async function reach(page: Page, index: number) {
  return iconControls(page).nth(index).evaluate((el) => {
    const px = (v: string) => parseFloat(v) || 0;
    const own = getComputedStyle(el);
    const mark = getComputedStyle(el, "::before");
    const inset = mark.content === "none" ? 0 : px(mark.top);
    const ring = (s: CSSStyleDeclaration, at: number) => (s.outlineStyle === "none" ? -Infinity : px(s.outlineOffset) + px(s.outlineWidth) - at);
    const filled = (s: CSSStyleDeclaration) => !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor);
    return {
      fill: filled(own) ? 0 : filled(mark) ? -inset : -Infinity,
      ring: Math.max(ring(own, 0), ring(mark, inset)),
    };
  });
}

for (const path of ["/", "/settings"]) {
  test(`icon controls on ${path} keep their highlight inside their tap area`, async ({ page }) => {
    if (path === "/") await visitAs(page, {});
    else await page.goto(path);
    const count = await iconControls(page).count();
    expect(count).toBeGreaterThan(2);
    for (let i = 0; i < count; i++) {
      const control = iconControls(page).nth(i);
      if (!(await control.isVisible()) || (await control.isDisabled().catch(() => false))) continue;
      const name = (await control.getAttribute("aria-label")) ?? String(i);
      await control.scrollIntoViewIfNeeded();
      await control.hover();
      expect((await reach(page, i)).fill, `${name} hover fill`).toBeLessThanOrEqual(-4);
      await page.keyboard.press("Shift");
      await control.focus();
      expect((await reach(page, i)).ring, `${name} focus ring`).toBeLessThanOrEqual(0);
      await page.mouse.move(0, 0);
    }
  });
}
