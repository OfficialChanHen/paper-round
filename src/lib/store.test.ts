import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { games } from "../data/games";
import { togglePlayed, toggleHidden } from "./daily-state";
import type { ParsedResult } from "./share-text";

const KEY = "paper-round:v1";
const ARCHIVE_KEY = "paper-round:archive:v1";
const today = "2026-12-15";
const wordle: ParsedResult = { slug: "wordle", puzzle: "1701", outcome: 3 };

let saved: Map<string, string>;
let store: typeof import("./store");

const state = () => JSON.parse(saved.get(KEY)!);
const archive = () => JSON.parse(saved.get(ARCHIVE_KEY)!);

/** A browser's storage, or one that refuses every call as some private modes do. */
async function openPage({ blocked = false } = {}) {
  const refuse = () => {
    throw new Error("Storage is blocked");
  };
  vi.resetModules();
  vi.stubGlobal("window", {
    localStorage: blocked
      ? { getItem: refuse, setItem: refuse }
      : { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => saved.set(k, v) },
  });
  store = await import("./store");
}

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 15, 9) });
  saved = new Map();
  await openPage();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("pasting a score", () => {
  it("ticks the game, saves the score and delivers the day", () => {
    store.fileParsed([wordle]);
    expect(state().played).toEqual(["wordle"]);
    expect(archive().results).toEqual([{ ...wordle, day: today }]);
    expect(archive().days).toEqual([today]);
  });

  it("ticks the game again after it was unticked", () => {
    store.fileParsed([wordle]);
    store.updateState((s, day) => togglePlayed(s, "wordle", day));
    expect(store.isNews([wordle])).toBe(true);
    store.fileParsed([wordle]);
    expect(state().played).toEqual(["wordle"]);
  });

  it("does not tick today's game for a puzzle saved on an earlier day", () => {
    store.fileParsed([wordle]);
    vi.setSystemTime(new Date(2026, 11, 16, 9));
    const filing = store.fileParsed([wordle]);
    expect(filing.repeats).toHaveLength(1);
    expect(state().played).toEqual([]);
  });
});

describe("ticking games", () => {
  const tick = (slug: string) => store.updateState((s, day) => togglePlayed(s, slug, day));

  it("takes the delivery back when the only game is unticked", () => {
    tick("zip");
    expect(archive().days).toEqual([today]);
    tick("zip");
    expect(archive().days).toEqual([]);
  });

  it("records a finished round, leaving out hidden games", () => {
    const [hidden, ...round] = games.map((g) => g.slug);
    store.updateState((s) => toggleHidden(s, hidden));
    round.forEach(tick);
    expect(archive().complete).toEqual({ [today]: round.length });
    tick(round[0]);
    expect(archive().complete).toEqual({});
  });

  it("starts an empty round the next day and keeps the streak", () => {
    tick("zip");
    vi.setSystemTime(new Date(2026, 11, 16, 9));
    tick("wordle");
    expect(state().played).toEqual(["wordle"]);
    expect(archive().days).toEqual([today, "2026-12-16"]);
  });
});

it("still remembers the visit when storage is blocked", async () => {
  await openPage({ blocked: true });
  store.fileParsed([wordle]);
  expect(store.isNews([wordle])).toBe(false);
});

it("clears scores without clearing today's ticks", () => {
  store.fileParsed([wordle]);
  store.clearArchive();
  expect(archive()).toEqual({ results: [], days: [], complete: {} });
  expect(state().played).toEqual(["wordle"]);
});
