import { describe, expect, it } from "vitest";
import { categories, games, hostOf } from "./games";

const unique = (values: string[]) => new Set(values).size === values.length;

describe("the game list", () => {
  it("has no duplicate slugs, names or links", () => {
    expect(unique(games.map((g) => g.slug))).toBe(true);
    expect(unique(games.map((g) => g.name))).toBe(true);
    expect(unique(games.map((g) => g.url))).toBe(true);
  });

  it("puts at least one game in every category", () => {
    for (const { id } of categories) expect(games.some((g) => g.category === id), id).toBe(true);
  });

  it.each(games)("$name is complete", (game) => {
    expect(new URL(game.url).protocol).toBe("https:");
    expect(categories.map((c) => c.id)).toContain(game.category);
    expect(game.publisher.trim()).not.toBe("");
    expect(game.publisher).not.toMatch(/independent|unknown/i);
    expect(game.description).toMatch(/\.$/);
    expect(game.playMinutes).toBeGreaterThan(0);
    expect(game.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

it("shows a game's host without www", () => {
  expect(hostOf("https://www.nytimes.com/games/wordle/index.html")).toBe("nytimes.com");
});
