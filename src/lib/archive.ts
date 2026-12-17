import { bestOf, compareScores, hasScale } from "./scales";
import type { Outcome, ParsedResult } from "./share-text";

export interface Filed {
  slug: string;
  day: string;
  puzzle: string | null;
  outcome: Outcome;
  level?: string;
}

/** Puzzles at different levels keep separate histories. */
const sameSeries = (a: { slug: string; level?: string }, b: { slug: string; level?: string }) =>
  a.slug === b.slug && a.level === b.level;

export interface Archive {
  results: Filed[];
  /** Days with at least one game played, scored or not. */
  days: string[];
  /** Finished rounds: the day, and how many games it had. */
  complete: Record<string, number>;
}

export const emptyArchive: Archive = { results: [], days: [], complete: {} };

const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

function isFiled(value: unknown): value is Filed {
  if (!value || typeof value !== "object") return false;
  const { slug, day, puzzle, outcome, level } = value as Record<string, unknown>;
  return (
    typeof slug === "string" &&
    hasScale(slug) &&
    isDay(day) &&
    (level === undefined || typeof level === "string") &&
    (puzzle === null || typeof puzzle === "string") &&
    (outcome === "lost" || (typeof outcome === "number" && Number.isFinite(outcome)))
  );
}

export function parseArchive(raw: string | null): Archive {
  try {
    const data = JSON.parse(raw ?? "null") as Partial<Record<keyof Archive, unknown>> | null;
    return {
      results: Array.isArray(data?.results) ? data.results.filter(isFiled) : [],
      days: Array.isArray(data?.days) ? data.days.filter(isDay) : [],
      complete: Object.fromEntries(
        Object.entries(data?.complete ?? {}).filter(([day, games]) => isDay(day) && Number.isInteger(games)),
      ),
    };
  } catch {
    return emptyArchive;
  }
}

export interface Filing {
  archive: Archive;
  filed: Filed[];
  /** Puzzles already filed on an earlier day, so old clipboard text can't count twice. */
  repeats: Filed[];
  played: string[];
}

export function fileResults(archive: Archive, parsed: ParsedResult[], today: string): Filing {
  const filed: Filed[] = [];
  const repeats: Filed[] = [];
  const played: string[] = [];
  for (const result of parsed) {
    const { slug, puzzle, outcome } = result;
    const repeat = archive.results.find((r) => sameSeries(r, result) && puzzle !== null && r.puzzle === puzzle && r.day !== today);
    if (repeat) {
      repeats.push(repeat);
      continue;
    }
    if (!played.includes(slug)) played.push(slug);
    if (outcome !== null) filed.push({ slug, day: today, puzzle, outcome, ...(result.level && { level: result.level }) });
  }
  const replaced = (r: Filed) => filed.some((f) => sameSeries(f, r) && f.day === r.day);
  return {
    archive: { ...archive, results: [...archive.results.filter((r) => !replaced(r)), ...filed] },
    filed,
    repeats,
    played,
  };
}

export function setDelivered(archive: Archive, day: string, delivered: boolean): Archive {
  if (archive.days.includes(day) === delivered) return archive;
  return { ...archive, days: delivered ? [...archive.days, day] : archive.days.filter((d) => d !== day) };
}

export function setComplete(archive: Archive, day: string, games: number | null): Archive {
  const complete = { ...archive.complete };
  if (games) complete[day] = games;
  else delete complete[day];
  return { ...archive, complete };
}

export function shiftDay(day: string, by: number): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + by)).toISOString().slice(0, 10);
}

/** Counts delivered days back from today. One missed day in any seven is forgiven as rain. */
export function deliveryStreak(days: string[], today: string): { count: number; rainDays: string[] } {
  const delivered = new Set(days);
  const rainDays: string[] = [];
  let count = 0;
  let day = delivered.has(today) ? today : shiftDay(today, -1);
  for (;;) {
    const lastRain = rainDays.at(-1);
    if (delivered.has(day)) {
      count += 1;
    } else if (delivered.has(shiftDay(day, -1)) && (!lastRain || shiftDay(lastRain, -7) >= day)) {
      rainDays.push(day);
    } else {
      return { count, rainDays };
    }
    day = shiftDay(day, -1);
  }
}

const routes = [
  { name: "Lane", from: 0 },
  { name: "Street", from: 7 },
  { name: "Avenue", from: 30 },
  { name: "Boulevard", from: 100 },
];

export function routeFor(streak: number): string {
  return routes.findLast((route) => streak >= route.from)!.name;
}

/** The route a streak reaches on this very day, so the paper can report the promotion. */
export function promotion(days: string[], day: string): string | null {
  if (!days.includes(day)) return null;
  const { count } = deliveryStreak(days.filter((d) => d <= day), day);
  return routes.find((route) => route.from > 0 && route.from === count)?.name ?? null;
}

const scores = (results: Filed[]) => results.map((r) => r.outcome).filter((o): o is number => o !== "lost");

export function isRecord(results: Filed[], result: Filed): boolean {
  if (result.outcome === "lost") return false;
  const earlier = results.filter((r) => sameSeries(r, result) && r.day < result.day);
  const solved = scores(earlier);
  return earlier.length >= 3 && solved.length > 0 && compareScores(result.slug, result.outcome, bestOf(result.slug, solved)) < 0;
}

export interface GameRecord {
  slug: string;
  level?: string;
  played: number;
  solved: number;
  best: number | null;
  average: number | null;
}

export function recordBook(results: Filed[]): GameRecord[] {
  return results
    .filter((r, index) => results.findIndex((other) => sameSeries(other, r)) === index)
    .map(({ slug, level }) => {
      const own = results.filter((r) => sameSeries(r, { slug, level }));
      const solved = scores(own);
      return {
        slug,
        ...(level && { level }),
        played: own.length,
        solved: solved.length,
        best: solved.length ? bestOf(slug, solved) : null,
        average: solved.length ? solved.reduce((sum, n) => sum + n, 0) / solved.length : null,
      };
    })
    .sort((a, b) => b.played - a.played);
}

/** False when everything parsed is already filed or ticked, as with text left on the clipboard. */
export function hasNews(archive: Archive, parsed: ParsedResult[], playedToday: string[], today: string): boolean {
  return parsed.some((result) => {
    const played = playedToday.includes(result.slug);
    if (result.outcome === null) return !played;
    const held = archive.results.find((r) => sameSeries(r, result) && r.puzzle === result.puzzle && result.puzzle !== null);
    return !held || (held.day === today && !played);
  });
}
