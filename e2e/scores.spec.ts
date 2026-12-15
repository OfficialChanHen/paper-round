import { expect, test } from "@playwright/test";
import { pasteScore, playedBox, visitAs } from "./helpers";

const wordle = "Wordle 1,701 3/6\n\n⬛🟨⬛⬛⬛\n🟩🟩🟩🟩🟩";

test("pasting several results prints them and ticks each game", async ({ page }) => {
  await visitAs(page, { played: ["zip"] });
  await pasteScore(page, `${wordle}\n\nFramed #900\n🎥 🟥 🟩 ⬛ ⬛ ⬛ ⬛\n\nhttps://framed.wtf`);
  await page.keyboard.press("Escape");
  await expect(playedBox(page, "Wordle")).toBeChecked();
  await expect(playedBox(page, "Framed")).toBeChecked();
  await expect(page.getByRole("article").filter({ hasText: "Wordle" }).first()).toContainText("3 of 6 guesses");
});

test("Spelling Bee can be ticked but never gets a score", async ({ page }) => {
  await visitAs(page, { played: ["zip"] });
  await pasteScore(page, "Spelling Bee\nGenius");
  await page.keyboard.press("Escape");
  await expect(playedBox(page, "Spelling Bee")).toBeChecked();
  await expect(page.getByRole("article").filter({ hasText: "Spelling Bee" })).not.toContainText("Genius");
});

test("text that isn't a result says what to do", async ({ page }) => {
  await visitAs(page, { played: ["zip"] });
  await pasteScore(page, "hello there");
  await expect(page.getByRole("alert").filter({ hasText: "No game found" })).toBeVisible();
});

test("the paper can be copied as text and downloaded as an image", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await visitAs(page, { played: ["wordle"], scored: ["wordle"] });
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await page.getByRole("button", { name: "Copy text" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("Paper Round, December 15");
  expect(copied).toContain("Wordle");
  await expect(page.getByRole("button", { name: "Send or save image" })).toBeEnabled();
});
