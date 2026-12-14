import { describe, expect, it } from "vitest";
import { buildSearch, parseFilters } from "./url-state";

const ids = ["trivia", "words", "logic", "geography"];

describe("parseFilters", () => {
  it("reads a category and query", () => {
    expect(parseFilters("?cat=words&q=new%20york", ids)).toEqual({ cat: "words", q: "new york" });
  });

  it("accepts a category in any case", () => {
    expect(parseFilters("?cat=Geography", ids).cat).toBe("geography");
  });

  it("ignores an unknown category", () => {
    expect(parseFilters("?cat=sports", ids)).toEqual({ cat: "all", q: "" });
  });

  it("defaults to everything for an empty search", () => {
    expect(parseFilters("", ids)).toEqual({ cat: "all", q: "" });
  });
});

describe("buildSearch", () => {
  it("returns an empty string when nothing is filtered", () => {
    expect(buildSearch({ cat: "all", q: "  " })).toBe("");
  });

  it("encodes the category and query", () => {
    expect(buildSearch({ cat: "words", q: "new york" })).toBe("?cat=words&q=new+york");
  });
});
