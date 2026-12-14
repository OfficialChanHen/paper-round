import { describe, expect, it } from "vitest";
import { matchesQuery, normalize } from "./search";

const wordle = {
  name: "Wordle",
  publisher: "The New York Times",
  description: "Six tries to find one five-letter word.",
  categoryLabel: "Words",
};

describe("normalize", () => {
  it("lowercases, trims, collapses spaces and strips accents", () => {
    expect(normalize("  Wórdle   GAME ")).toBe("wordle game");
  });
});

describe("matchesQuery", () => {
  it("matches everything for an empty or blank query", () => {
    expect(matchesQuery(wordle, "   ")).toBe(true);
  });

  it("matches a name regardless of case and accents", () => {
    expect(matchesQuery(wordle, "WÓRD")).toBe(true);
  });

  it("matches the publisher, description and category", () => {
    expect(matchesQuery(wordle, "new york")).toBe(true);
    expect(matchesQuery(wordle, "five-letter")).toBe(true);
    expect(matchesQuery(wordle, "words")).toBe(true);
  });

  it("requires every word of the query to match somewhere", () => {
    expect(matchesQuery(wordle, "times word")).toBe(true);
    expect(matchesQuery(wordle, "times globe")).toBe(false);
  });

  it("ignores punctuation typed around words", () => {
    expect(matchesQuery(wordle, '"wordle!"')).toBe(true);
  });
});
