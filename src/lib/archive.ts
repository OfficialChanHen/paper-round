import type { Outcome, ParsedResult } from "./share-text";

export interface Filed {
  slug: string;
  day: string;
  puzzle: string | null;
  outcome: Outcome;
}

export interface Archive {
  results: Filed[];
  /** Days with at least one game played, scored or not. */
  days: string[];
}

export const emptyArchive: Archive = { results: [], days: [] };

const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

function isFiled(value: unknown): value is Filed {
  if (!value || typeof value !== "object") return false;
  const { slug, day, puzzle, outcome } = value as Record<string, unknown>;
  return (
    typeof slug === "string" &&
    isDay(day) &&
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
  for (const { slug, puzzle, outcome } of parsed) {
    const repeat = archive.results.find((r) => r.slug === slug && puzzle !== null && r.puzzle === puzzle && r.day !== today);
    if (repeat) {
      repeats.push(repeat);
      continue;
    }
    played.push(slug);
    if (outcome !== null) filed.push({ slug, day: today, puzzle, outcome });
  }
  const replaced = (r: Filed) => filed.some((f) => f.slug === r.slug && f.day === r.day);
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

export function routeFor(streak: number): { name: string; next: { name: string; days: number } | null } {
  const index = routes.findLastIndex((route) => streak >= route.from);
  const next = routes[index + 1];
  return { name: routes[index].name, next: next ? { name: next.name, days: next.from - streak } : null };
}

const scores = (results: Filed[]) => results.map((r) => r.outcome).filter((o): o is number => o !== "lost");

export function isRecord(results: Filed[], result: Filed): boolean {
  if (result.outcome === "lost") return false;
  const earlier = results.filter((r) => r.slug === result.slug && r.day < result.day);
  return earlier.length >= 3 && result.outcome < Math.min(...scores(earlier));
}

export interface GameRecord {
  slug: string;
  played: number;
  solved: number;
  best: number | null;
  average: number | null;
}

export function recordBook(results: Filed[]): GameRecord[] {
  return [...new Set(results.map((r) => r.slug))]
    .map((slug) => {
      const own = results.filter((r) => r.slug === slug);
      const solved = scores(own);
      return {
        slug,
        played: own.length,
        solved: solved.length,
        best: solved.length ? Math.min(...solved) : null,
        average: solved.length ? solved.reduce((sum, n) => sum + n, 0) / solved.length : null,
      };
    })
    .sort((a, b) => b.played - a.played);
}

/** False when everything parsed is already filed or ticked, as with text left on the clipboard. */
export function hasNews(archive: Archive, parsed: ParsedResult[], playedToday: string[]): boolean {
  return parsed.some(({ slug, puzzle, outcome }) =>
    outcome === null
      ? !playedToday.includes(slug)
      : !archive.results.some((r) => r.slug === slug && r.puzzle === puzzle && puzzle !== null),
  );
}
