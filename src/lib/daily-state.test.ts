import { describe, expect, it } from "vitest";
import {
  forToday,
  localDay,
  msUntilMidnight,
  parseSaved,
  toggleFavorite,
  togglePlayed,
} from "./daily-state";

const empty = { playedOn: "", played: [], favorites: [] };

describe("localDay", () => {
  it("formats the local calendar date with zero padding", () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("msUntilMidnight", () => {
  it("counts down to the next local midnight", () => {
    expect(msUntilMidnight(new Date(2026, 11, 14, 23, 59, 0))).toBe(60_000);
  });
});

describe("parseSaved", () => {
  it("returns an empty state for missing data", () => {
    expect(parseSaved(null)).toEqual(empty);
  });

  it("returns an empty state for corrupt JSON", () => {
    expect(parseSaved("{not json")).toEqual(empty);
  });

  it("drops fields with the wrong shape and keeps valid ones", () => {
    const raw = JSON.stringify({ playedOn: 7, played: ["wordle", 3], favorites: "zip" });
    expect(parseSaved(raw)).toEqual({ playedOn: "", played: ["wordle"], favorites: [] });
  });
});

describe("forToday", () => {
  it("keeps played games from today", () => {
    const state = { playedOn: "2026-12-14", played: ["wordle"], favorites: ["zip"] };
    expect(forToday(state, "2026-12-14")).toEqual(state);
  });

  it("clears played games from an earlier day but keeps favorites", () => {
    const state = { playedOn: "2026-12-13", played: ["wordle"], favorites: ["zip"] };
    expect(forToday(state, "2026-12-14")).toEqual({
      playedOn: "2026-12-14",
      played: [],
      favorites: ["zip"],
    });
  });
});

describe("togglePlayed", () => {
  it("marks a game played for today", () => {
    expect(togglePlayed(empty, "wordle", "2026-12-14")).toEqual({
      playedOn: "2026-12-14",
      played: ["wordle"],
      favorites: [],
    });
  });

  it("unmarks a game that was already played today", () => {
    const state = { playedOn: "2026-12-14", played: ["wordle", "zip"], favorites: [] };
    expect(togglePlayed(state, "wordle", "2026-12-14").played).toEqual(["zip"]);
  });

  it("starts a fresh list when yesterday's games are still stored", () => {
    const state = { playedOn: "2026-12-13", played: ["wordle"], favorites: [] };
    expect(togglePlayed(state, "zip", "2026-12-14").played).toEqual(["zip"]);
  });
});

describe("toggleFavorite", () => {
  it("adds and removes a favorite", () => {
    const added = toggleFavorite(empty, "zip");
    expect(added.favorites).toEqual(["zip"]);
    expect(toggleFavorite(added, "zip").favorites).toEqual([]);
  });
});
