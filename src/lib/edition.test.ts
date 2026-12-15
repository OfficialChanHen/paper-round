import { describe, expect, it } from "vitest";
import type { Filed } from "./archive";
import { fitRows, makeEdition } from "./edition";
import { headline } from "./headlines";

const r = (slug: string, outcome: Filed["outcome"]): Filed => ({ slug, day: "2026-12-15", puzzle: null, outcome });

describe("makeEdition", () => {
  const stories = [r("framed", "lost"), r("wordle", 2), r("nerdle", 5)];

  it("leads a normal day with the best result", () => {
    const edition = makeEdition(stories);
    expect(edition.title).toBe(headline(stories[1], stories));
    expect(edition.summary).toBe("Wordle: 2 of 6 guesses");
    expect(edition.rest.map((s) => s.slug)).toEqual(["nerdle", "framed"]);
  });

  it("leads a finished round with the special edition and keeps every result below", () => {
    const edition = makeEdition(stories, 30);
    expect(edition.title).toBe("Full round delivered");
    expect(edition.summary).toBe("All 30 games played. 2 of 3 scores solved, 1 on the front page.");
    expect(edition.rest.map((s) => s.slug)).toEqual(["wordle", "nerdle", "framed"]);
  });

  it("prints a special edition without any scores", () => {
    expect(makeEdition([], 12)).toMatchObject({ title: "Full round delivered", summary: "All 12 games played.", rest: [] });
  });

  it("has no title before anything is filed", () => {
    expect(makeEdition([]).title).toBeNull();
  });
});

describe("fitRows", () => {
  it("gives up a row to say how many were left out", () => {
    expect(fitRows(4, 5)).toEqual({ shown: 4, more: 0 });
    expect(fitRows(5, 5)).toEqual({ shown: 5, more: 0 });
    expect(fitRows(29, 5)).toEqual({ shown: 4, more: 25 });
    expect(fitRows(3, 0)).toEqual({ shown: 0, more: 3 });
  });
});
