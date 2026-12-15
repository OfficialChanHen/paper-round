import { beeRanks } from "./share-text";

interface Scale {
  /** One and many, such as ["guess", "guesses"]. */
  unit: [string, string];
  /** Scores at least this good make the front page, then page two. */
  front: number;
  two: number;
  higher?: boolean;
  outOf?: number;
  /** Wording for a score of zero. */
  zero?: string;
  kind?: "time" | "within" | "rank";
}

const guesses = (outOf: number, front: number, two: number): Scale => ({ unit: ["guess", "guesses"], outOf, front, two });
const time = (front: number, two: number): Scale => ({ unit: ["time", "time"], kind: "time", front, two });
const points = (front: number, two: number, outOf?: number): Scale => ({
  unit: ["point", "points"], higher: true, front, two, outOf,
});

const scales: Record<string, Scale> = {
  wordle: guesses(6, 3, 4),
  nerdle: guesses(6, 3, 4),
  quordle: guesses(9, 6, 8),
  worldle: guesses(6, 1, 3),
  flagle: guesses(6, 2, 4),
  tradle: guesses(6, 2, 4),
  framed: guesses(6, 1, 3),
  bandle: guesses(6, 2, 4),
  poeltl: guesses(8, 3, 5),
  globle: { unit: ["guess", "guesses"], front: 5, two: 10 },
  contexto: { unit: ["guess", "guesses"], front: 20, two: 60 },
  travle: { unit: ["extra guess", "extra guesses"], zero: "No extra guesses", front: 0, two: 2 },
  poople: { unit: ["extra step", "extra steps"], zero: "Shortest path", front: 0, two: 2 },
  connections: { unit: ["mistake", "mistakes"], zero: "No mistakes", front: 0, two: 1 },
  strands: { unit: ["hint", "hints"], zero: "No hints", front: 0, two: 2 },
  "spelling-bee": { unit: ["rank", "rank"], kind: "rank", front: 1, two: 3 },
  queens: time(60, 150),
  zip: time(20, 60),
  tango: time(45, 120),
  pips: time(120, 300),
  murdle: time(180, 420),
  "clues-by-sam": { unit: ["minute", "minutes"], kind: "within", front: 5, two: 12 },
  waffle: { unit: ["star", "stars"], higher: true, outOf: 5, front: 5, two: 3 },
  "bracket-city": points(95, 80, 100),
  "immaculate-grid": { unit: ["square", "squares"], higher: true, outOf: 9, front: 9, two: 7 },
  catfishing: points(8, 5, 10),
  timeguessr: points(42_000, 32_000, 50_000),
  chronophoto: points(4_000, 2_800, 5_000),
  krillion: points(350, 200, 700),
  rngdle: { unit: ["EP", "EP"], higher: true, front: 25_000, two: 5_000 },
};

const fallback: Scale = { unit: ["point", "points"], front: 1, two: 3 };

export const hasScale = (slug: string) => slug in scales;
export const scaleOf = (slug: string) => scales[slug] ?? fallback;

/** Below zero when a beats b. */
export const compareScores = (slug: string, a: number, b: number) => (scaleOf(slug).higher ? b - a : a - b);

export const bestOf = (slug: string, values: number[]) => [...values].sort((a, b) => compareScores(slug, a, b))[0];

/** The bare number, as used in tables and share text. */
export function formatValue(slug: string, value: number): string {
  const { kind } = scaleOf(slug);
  if (kind === "rank") return beeRanks[Math.round(value)] ?? "Unranked";
  if (kind === "time") {
    const seconds = Math.round(value);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }
  return value.toLocaleString("en-US", { maximumFractionDigits: value >= 100 ? 0 : 1 });
}
