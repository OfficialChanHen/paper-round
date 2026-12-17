/** Drawings for the section header bars, laid out once from a fixed seed so every visit looks the same. */

export const ART_WIDTH = 1200;
export const ART_HEIGHT = 40;

/** A small seeded random generator (mulberry32). */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 10) / 10;
const pick = <T,>(rand: () => number, items: readonly T[]) => items[Math.floor(rand() * items.length)];

export interface RouteStop {
  x: number;
  y: number;
  city: boolean;
}

/** Geography: a route zigzagging between stops, every few of them a city. */
export function routeArt(): RouteStop[] {
  const rand = seeded(11);
  const stops: RouteStop[] = [];
  for (let x = 10, i = 0; x < ART_WIDTH - 10; x += 34 + rand() * 38, i++) {
    const y = i % 2 ? 24 + rand() * 10 : 6 + rand() * 10;
    stops.push({ x: round(x), y: round(y), city: i % 4 === 2 });
  }
  return stops;
}

export interface Hanging {
  x: number;
  /** Length of the string the glyph hangs from. */
  length: number;
  glyph: string;
}

const glyphs = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "+", "−", "×", "=", "÷", "%"] as const;

/** Logic and numbers: digits and signs hanging from the rule like bunting. */
export function hangingArt(): Hanging[] {
  const rand = seeded(23);
  const items: Hanging[] = [];
  for (let x = 14; x < ART_WIDTH - 10; x += 30 + rand() * 18) {
    items.push({ x: round(x), length: Math.round(3 + rand() * 19), glyph: pick(rand, glyphs) });
  }
  return items;
}

export interface Sort {
  x: number;
  size: number;
  heavy: boolean;
  char: string;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Words: the alphabet as a type specimen, capital and small letter in pairs of different sizes and weights. */
export function typeArt(): Sort[] {
  const rand = seeded(37);
  const sorts: Sort[] = [];
  for (let x = 4, i = 0; x < ART_WIDTH - 10; i++) {
    const size = pick(rand, [16, 20, 26, 32]);
    const heavy = rand() > 0.45;
    const width = size * (heavy ? 0.6 : 0.62);
    const capital = ALPHABET[i % ALPHABET.length];
    for (const char of [capital, capital.toLowerCase()]) {
      sorts.push({ x: round(x), size, heavy, char });
      x += width + 1;
    }
    x += 8 + rand() * 8;
  }
  return sorts;
}

/** Baseline for the type, leaving room for g, j, p, q and y to hang below. */
export const TYPE_BASELINE = 31;

export type FilmIcon = "note" | "camera" | "ball" | "question";

export const FRAME = 48;

/** Trivia and media: a film strip whose frames hold music, photos, sport and questions. */
export function filmArt(): { x: number; icon: FilmIcon }[] {
  const rand = seeded(5);
  const icons: FilmIcon[] = ["note", "camera", "ball", "question"];
  const frames: { x: number; icon: FilmIcon }[] = [];
  let last: FilmIcon | null = null;
  for (let x = 0; x < ART_WIDTH; x += FRAME) {
    const icon: FilmIcon = pick(rand, icons.filter((i) => i !== last));
    frames.push({ x, icon });
    last = icon;
  }
  return frames;
}
