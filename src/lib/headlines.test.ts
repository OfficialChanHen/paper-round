import { describe, expect, it } from "vitest";
import { byRank, headline, pageOf, scoreLabel } from "./headlines";
import type { Filed } from "./archive";

const r = (slug: string, outcome: Filed["outcome"], day = "2026-12-15"): Filed => ({ slug, day, puzzle: null, outcome });

describe("pageOf", () => {
  it("places results by how good they are for that game", () => {
    expect([2, 4, 6, "lost" as const].map((o) => pageOf(r("wordle", o)))).toEqual(["front", "two", "back", "correction"]);
    expect([0, 1, 3].map((o) => pageOf(r("connections", o)))).toEqual(["front", "two", "back"]);
  });
});

describe("scoreLabel", () => {
  it("uses each game's own measure", () => {
    expect(scoreLabel(r("wordle", 3))).toBe("3 of 6 guesses");
    expect(scoreLabel(r("quordle", 8))).toBe("8 of 9 guesses");
    expect(scoreLabel(r("connections", 0))).toBe("No mistakes");
    expect(scoreLabel(r("connections", 1))).toBe("1 mistake");
    expect(scoreLabel(r("strands", 2))).toBe("2 hints");
    expect(scoreLabel(r("wordle", "lost"))).toBe("Not solved");
  });
});

describe("headline", () => {
  it("names the game and stays the same for the same day", () => {
    const story = r("framed", 1);
    expect(headline(story)).toContain("Framed");
    expect(headline(story)).toBe(headline({ ...story }));
  });

  it("varies between days", () => {
    const days = Array.from({ length: 20 }, (_, i) => headline(r("wordle", 3, `2026-12-${i + 10}`)));
    expect(new Set(days).size).toBeGreaterThan(1);
  });
});

describe("byRank", () => {
  it("leads with the best story", () => {
    expect(byRank([r("wordle", "lost"), r("nerdle", 5), r("framed", 1)]).map((s) => s.slug)).toEqual(["framed", "nerdle", "wordle"]);
  });
});
