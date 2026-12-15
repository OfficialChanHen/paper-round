import { describe, expect, it } from "vitest";
import { bestOf, compareScores, formatValue, hasScale } from "./scales";

describe("compareScores", () => {
  it("puts the lower score first for guesses and times", () => {
    expect(compareScores("wordle", 2, 5)).toBeLessThan(0);
    expect(compareScores("queens", 90, 30)).toBeGreaterThan(0);
  });

  it("puts the higher score first for points", () => {
    expect(compareScores("timeguessr", 48_000, 9_000)).toBeLessThan(0);
  });
});

describe("bestOf", () => {
  it("picks the best by each game's own direction", () => {
    expect(bestOf("wordle", [5, 2, 4])).toBe(2);
    expect(bestOf("krillion", [265, 410, 90])).toBe(410);
  });

  it("leaves the list it was given alone", () => {
    const values = [5, 2, 4];
    bestOf("wordle", values);
    expect(values).toEqual([5, 2, 4]);
  });

  it("has no best without any scores", () => {
    expect(bestOf("wordle", [])).toBeUndefined();
  });
});

describe("formatValue", () => {
  it("pads seconds and runs past an hour in minutes", () => {
    expect(formatValue("zip", 5)).toBe("0:05");
    expect(formatValue("murdle", 3725)).toBe("62:05");
  });

  it("rounds a time up to the next minute instead of showing 60 seconds", () => {
    expect(formatValue("queens", 119.6)).toBe("2:00");
  });

  it("drops decimals from 100 up", () => {
    expect(formatValue("catfishing", 8.5)).toBe("8.5");
    expect(formatValue("krillion", 265.4)).toBe("265");
  });
});

it("knows which games have a score", () => {
  expect(hasScale("wordle")).toBe(true);
  expect(hasScale("no-such-game")).toBe(false);
});
