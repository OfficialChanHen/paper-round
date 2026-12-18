import { describe, expect, it } from "vitest";
import {
  forToday,
  roundProgress,
  setView,
  setAppBar,
  showsAppBar,
  toggleHidden,
  localDay,
  msUntilMidnight,
  parseSaved,
  toggleFavorite,
  togglePlayed,
} from "./daily-state";

const empty = { playedOn: "", played: [], favorites: [], hidden: [], view: null };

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
    expect(parseSaved(raw)).toEqual({ ...empty, played: ["wordle"] });
  });
});

describe("forToday", () => {
  it("keeps played games from today", () => {
    const state = { ...empty, playedOn: "2026-12-14", played: ["wordle"], favorites: ["zip"] };
    expect(forToday(state, "2026-12-14")).toEqual(state);
  });

  it("clears played games from an earlier day but keeps favorites", () => {
    const state = { ...empty, playedOn: "2026-12-13", played: ["wordle"], favorites: ["zip"], hidden: ["zip"], view: "list" as const };
    expect(forToday(state, "2026-12-14")).toEqual({ ...state, playedOn: "2026-12-14", played: [] });
  });
});

describe("togglePlayed", () => {
  it("marks a game played for today", () => {
    expect(togglePlayed(empty, "wordle", "2026-12-14")).toEqual({
      ...empty,
      playedOn: "2026-12-14",
      played: ["wordle"],
    });
  });

  it("unmarks a game that was already played today", () => {
    const state = { ...empty, playedOn: "2026-12-14", played: ["wordle", "zip"] };
    expect(togglePlayed(state, "wordle", "2026-12-14").played).toEqual(["zip"]);
  });

  it("starts a fresh list when yesterday's games are still stored", () => {
    const state = { ...empty, playedOn: "2026-12-13", played: ["wordle"] };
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

describe("parseSaved preferences", () => {
  it("keeps a valid layout and hidden list", () => {
    const raw = JSON.stringify({ view: "list", hidden: ["zip"] });
    expect(parseSaved(raw)).toMatchObject({ view: "list", hidden: ["zip"] });
  });

  it("falls back to cards for an unknown layout", () => {
    expect(parseSaved(JSON.stringify({ view: "grid" })).view).toBeNull();
    expect(parseSaved(JSON.stringify({ view: "cards" })).view).toBe("cards");
  });
});

describe("toggleHidden", () => {
  it("hides and shows a game", () => {
    const hidden = toggleHidden(empty, "zip");
    expect(hidden.hidden).toEqual(["zip"]);
    expect(toggleHidden(hidden, "zip").hidden).toEqual([]);
  });
});

describe("setView", () => {
  it("switches the layout", () => {
    expect(setView(empty, "list").view).toBe("list");
  });
});

describe("app bar preference", () => {
  it("is on unless turned off, and survives odd saved values", () => {
    expect(showsAppBar(parseSaved(null))).toBe(true);
    expect(showsAppBar(parseSaved(JSON.stringify({ appBar: "no" })))).toBe(true);
    expect(showsAppBar(parseSaved(JSON.stringify({ appBar: false })))).toBe(false);
  });

  it("turns off and back on", () => {
    const off = setAppBar(empty, false);
    expect(showsAppBar(off)).toBe(false);
    expect(showsAppBar(setAppBar(off, true))).toBe(true);
  });
});

describe("roundProgress", () => {
  const slugs = ["wordle", "zip", "globle"];

  it("counts played games out of the shown games", () => {
    const state = { ...empty, played: ["wordle"] };
    expect(roundProgress(state, slugs)).toEqual({ played: 1, total: 3, done: false });
  });

  it("leaves hidden games out of the total and the played count", () => {
    const state = { ...empty, played: ["wordle", "zip"], hidden: ["zip"] };
    expect(roundProgress(state, slugs)).toEqual({ played: 1, total: 2, done: false });
  });

  it("is done when every shown game is played", () => {
    const state = { ...empty, played: ["wordle", "globle"], hidden: ["zip"] };
    expect(roundProgress(state, slugs).done).toBe(true);
  });

  it("is not done when every game is hidden", () => {
    const state = { ...empty, hidden: slugs };
    expect(roundProgress(state, slugs)).toEqual({ played: 0, total: 0, done: false });
  });
});
