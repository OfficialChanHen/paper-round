import { describe, expect, it } from "vitest";
import { games } from "../data/games";
import { byRank, formatValue, headline, pageOf, report, scoreLabel, shortScore } from "./headlines";
import { scoredSlugs } from "./share-text";
import { hasScale } from "./scales";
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

describe("every listed game", () => {
  it("has a share format and a scale, except Spelling Bee, which can't be shared", () => {
    const shareable = games.map((g) => g.slug).filter((slug) => slug !== "spelling-bee");
    expect([...scoredSlugs].sort()).toEqual(shareable.sort());
    expect(hasScale("spelling-bee")).toBe(false);
    expect(scoredSlugs.filter((slug) => !hasScale(slug))).toEqual([]);
  });
});

describe("other measures", () => {
  it("labels times, points and par", () => {
    expect(scoreLabel(r("queens", 102))).toBe("Solved in 1:42");
    expect(scoreLabel(r("clues-by-sam", 6))).toBe("Within 6 minutes");
    expect(scoreLabel(r("timeguessr", 41561))).toBe("41,561 of 50,000 points");
    expect(scoreLabel(r("poople", 0))).toBe("Shortest path");
    expect(scoreLabel(r("travle", 1))).toBe("1 extra guess");
    expect(scoreLabel({ ...r("pips", 51), level: "Easy" })).toBe("Solved in 0:51");
  });

  it("ranks high scores first where higher is better", () => {
    expect([48000, 35000, 9000].map((n) => pageOf(r("timeguessr", n)))).toEqual(["front", "two", "back"]);
  });

  it("shortens scores for share text", () => {
    expect(shortScore(r("wordle", 3))).toBe("3/6");
    expect(shortScore(r("wordle", "lost"))).toBe("X/6");
    expect(shortScore(r("connections", "lost"))).toBe("not solved");
    expect(shortScore(r("queens", 102))).toBe("1:42");
    expect(shortScore(r("strands", 2))).toBe("2 hints");
  });

  it("formats averages", () => {
    expect(formatValue("wordle", 4.25)).toBe("4.3");
    expect(formatValue("queens", 61.6)).toBe("1:02");
    expect(formatValue("rngdle", 1284)).toBe("1,284");
  });
});

describe("report", () => {
  const past = [4, 5, 3].map((n, i) => r("wordle", n, `2026-12-1${i}`));
  it("only states facts from the record", () => {
    const today = r("wordle", 2);
    expect(report(today, [...past, today])).toBe("2 of 6 guesses. A new personal best. Solved 4 of 4 so far.");
    const first = r("framed", "lost");
    expect(report(first, [first])).toBe("Not solved. The first result on file.");
  });
});

describe("headline", () => {
  it("names the game and stays the same for the same day", () => {
    const story = r("framed", 1);
    expect(headline(story)).toContain("Framed");
    expect(headline(story)).toBe(headline({ ...story }));
  });

  it("never repeats a line within one edition, and keeps earlier lines when stories are added", () => {
    const day = ["wordle", "nerdle", "quordle", "bandle", "flagle"].map((slug) => r(slug, 2));
    const printed = day.map((story) => headline(story, day).replace(/Wordle|Nerdle|Quordle|Bandle|Flagle/, "_"));
    expect(new Set(printed).size).toBe(5);
    expect(headline(day[1], day.slice(0, 2))).toBe(headline(day[1], day));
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
