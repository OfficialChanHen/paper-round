import { describe, expect, it } from "vitest";
import {
  deliveryStreak, emptyArchive, fileResults, hasNews, isRecord, parseArchive, promotion, recordBook, routeFor, setComplete, setDelivered, shiftDay,
  type Archive, type Filed,
} from "./archive";

const filed = (slug: string, day: string, puzzle: string | null, outcome: Filed["outcome"]): Filed => ({ slug, day, puzzle, outcome });
const withResults = (...results: Filed[]): Archive => ({ ...emptyArchive, results });

describe("parseArchive", () => {
  it("drops saved scores for games that no longer have one", () => {
    const raw = JSON.stringify({ results: [filed("spelling-bee", "2026-12-14", null, 1)], days: ["2026-12-14"] });
    expect(parseArchive(raw)).toEqual({ results: [], days: ["2026-12-14"], complete: {} });
  });

  it("survives missing and corrupt storage", () => {
    expect(parseArchive(null)).toEqual(emptyArchive);
    expect(parseArchive("{nope")).toEqual(emptyArchive);
  });

  it("keeps valid entries and drops malformed ones", () => {
    const good = filed("wordle", "2026-12-15", "12", 3);
    const raw = JSON.stringify({ results: [good, { slug: "wordle" }, null], days: ["2026-12-15", 4, "soon"], complete: { "2026-12-15": 30, soon: 3, "2026-12-14": "x" } });
    expect(parseArchive(raw)).toEqual({ results: [good], days: ["2026-12-15"], complete: { "2026-12-15": 30 } });
  });
});

describe("fileResults", () => {
  const today = "2026-12-15";

  it("files scores and marks every recognized game played", () => {
    const out = fileResults(emptyArchive, [
      { slug: "wordle", puzzle: "12", outcome: 3 },
      { slug: "tradle", puzzle: null, outcome: null },
    ], today);
    expect(out.archive.results).toEqual([filed("wordle", today, "12", 3)]);
    expect(out.filed).toEqual([filed("wordle", today, "12", 3)]);
    expect(out.played).toEqual(["wordle", "tradle"]);
  });

  it("replaces a result filed earlier the same day", () => {
    const out = fileResults(withResults(filed("wordle", today, "12", 5)), [{ slug: "wordle", puzzle: "12", outcome: 3 }], today);
    expect(out.archive.results).toEqual([filed("wordle", today, "12", 3)]);
  });

  it("does not file a puzzle again on a later day", () => {
    const before = withResults(filed("wordle", "2026-12-14", "12", 5));
    const out = fileResults(before, [{ slug: "wordle", puzzle: "12", outcome: 5 }], today);
    expect(out.archive).toEqual(before);
    expect(out.repeats).toEqual(before.results);
    expect(out.played).toEqual([]);
  });
});

describe("setDelivered", () => {
  it("adds a day once and removes it when nothing is played", () => {
    const once = setDelivered(setDelivered(emptyArchive, "2026-12-15", true), "2026-12-15", true);
    expect(once.days).toEqual(["2026-12-15"]);
    expect(setDelivered(once, "2026-12-15", false).days).toEqual([]);
  });
});

describe("deliveryStreak", () => {
  it("crosses month ends", () => {
    expect(shiftDay("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("counts consecutive days and waits for today", () => {
    const days = ["2026-12-12", "2026-12-13", "2026-12-14"];
    expect(deliveryStreak(days, "2026-12-15")).toEqual({ count: 3, rainDays: [] });
    expect(deliveryStreak([...days, "2026-12-15"], "2026-12-15").count).toBe(4);
  });

  it("forgives one missed day as rain without counting it", () => {
    expect(deliveryStreak(["2026-12-12", "2026-12-13", "2026-12-15"], "2026-12-15")).toEqual({
      count: 3, rainDays: ["2026-12-14"],
    });
  });

  it("ends at a second miss within seven days", () => {
    expect(deliveryStreak(["2026-12-11", "2026-12-13", "2026-12-15"], "2026-12-15").count).toBe(2);
  });

  it("forgives again once seven days have passed", () => {
    const days = ["2026-12-06", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-15"];
    expect(deliveryStreak(days, "2026-12-15")).toEqual({ count: 8, rainDays: ["2026-12-14", "2026-12-07"] });
  });

  it("ends at two missed days in a row", () => {
    expect(deliveryStreak(["2026-12-12"], "2026-12-15").count).toBe(0);
  });
});

describe("routeFor", () => {
  it("names the route a streak has reached", () => {
    expect(routeFor(0)).toBe("Lane");
    expect(routeFor(6)).toBe("Lane");
    expect(routeFor(7)).toBe("Street");
    expect(routeFor(100)).toBe("Boulevard");
  });
});

describe("promotion", () => {
  const run = (from: string, length: number) => Array.from({ length }, (_, i) => shiftDay(from, i));

  it("names the new route on the day the streak reaches it", () => {
    expect(promotion(run("2026-12-09", 7), "2026-12-15")).toBe("Street");
  });

  it("is quiet the day before and the day after", () => {
    expect(promotion(run("2026-12-09", 6), "2026-12-14")).toBeNull();
    expect(promotion(run("2026-12-09", 8), "2026-12-16")).toBeNull();
  });

  it("is quiet until that day is delivered", () => {
    expect(promotion(run("2026-12-08", 7), "2026-12-15")).toBeNull();
  });

  it("never promotes to the first route", () => {
    expect(promotion(["2026-12-15"], "2026-12-15")).toBeNull();
  });
});

describe("records", () => {
  const history = [
    filed("wordle", "2026-12-11", "1", 4), filed("wordle", "2026-12-12", "2", "lost"), filed("wordle", "2026-12-13", "3", 5),
  ];

  it("calls a personal best only after three earlier results", () => {
    const best = filed("wordle", "2026-12-14", "4", 3);
    expect(isRecord([...history, best], best)).toBe(true);
    expect(isRecord([...history.slice(1), best], best)).toBe(false);
    const tie = filed("wordle", "2026-12-14", "4", 4);
    expect(isRecord([...history, tie], tie)).toBe(false);
  });

  it("summarizes each game", () => {
    expect(recordBook(history)).toEqual([{ slug: "wordle", played: 3, solved: 2, best: 4, average: 4.5 }]);
  });

  it("treats higher as better where the game does", () => {
    const rounds = [30000, 41000, 35000].map((n, i) => filed("timeguessr", `2026-12-1${i}`, String(i), n));
    expect(recordBook(rounds)[0].best).toBe(41000);
    const best = filed("timeguessr", "2026-12-14", "9", 42000);
    const worse = filed("timeguessr", "2026-12-14", "9", 20000);
    expect(isRecord([...rounds, best], best)).toBe(true);
    expect(isRecord([...rounds, worse], worse)).toBe(false);
  });

  it("keeps Pips levels in separate records and filings", () => {
    const today = "2026-12-15";
    const easy = { slug: "pips", puzzle: "88", outcome: 51, level: "Easy" };
    const hard = { slug: "pips", puzzle: "88", outcome: 760, level: "Hard" };
    const { archive } = fileResults(fileResults(emptyArchive, [easy], today).archive, [hard], today);
    expect(recordBook(archive.results).map((r) => [r.level, r.best])).toEqual([["Easy", 51], ["Hard", 760]]);
    expect(parseArchive(JSON.stringify(archive)).results).toEqual(archive.results);
  });

  it("has no best for a game never solved", () => {
    expect(recordBook([history[1]])[0]).toMatchObject({ best: null, average: null });
  });
});

describe("hasNews", () => {
  const today = "2026-12-15";
  const archive = withResults(filed("wordle", today, "12", 3), filed("framed", "2026-12-14", "9", 1));

  it("spots stale clipboard text", () => {
    expect(hasNews(archive, [{ slug: "wordle", puzzle: "12", outcome: 3 }], ["wordle"], today)).toBe(false);
    expect(hasNews(archive, [{ slug: "framed", puzzle: "9", outcome: 1 }], [], today)).toBe(false);
    expect(hasNews(archive, [{ slug: "tradle", puzzle: null, outcome: null }], ["tradle"], today)).toBe(false);
    expect(hasNews(archive, [], [], today)).toBe(false);
  });

  it("accepts a new puzzle or a game not yet played", () => {
    expect(hasNews(archive, [{ slug: "framed", puzzle: "10", outcome: 2 }], ["framed"], today)).toBe(true);
    expect(hasNews(archive, [{ slug: "tradle", puzzle: null, outcome: null }], [], today)).toBe(true);
  });

  it("accepts today's result again when its game was unticked", () => {
    expect(hasNews(archive, [{ slug: "wordle", puzzle: "12", outcome: 3 }], [], today)).toBe(true);
  });
});

describe("setComplete", () => {
  it("remembers how many games a finished round had, and forgets it when a game is unticked", () => {
    const done = setComplete(emptyArchive, "2026-12-15", 30);
    expect(done.complete).toEqual({ "2026-12-15": 30 });
    expect(setComplete(done, "2026-12-15", null).complete).toEqual({});
  });
});
