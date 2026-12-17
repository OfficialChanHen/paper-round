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

/** How far along the route line each stop sits, as a share of its whole length. */
export function routeProgress(stops: RouteStop[]): number[] {
  const legs = stops.map((s, i) => (i ? Math.hypot(s.x - stops[i - 1].x, s.y - stops[i - 1].y) : 0));
  const total = legs.reduce((sum, leg) => sum + leg, 0);
  let walked = 0;
  return legs.map((leg) => Math.round(((walked += leg) / total) * 1000) / 1000);
}

export interface Floating {
  x: number;
  /** Baseline of the glyph. */
  y: number;
  rotate: number;
  size: number;
  glyph: string;
}

const glyphs = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "+", "−", "×", "=", "÷", "%"] as const;

/** Logic and numbers: digits and signs scattered loose at slight angles. */
export function floatArt(): Floating[] {
  const rand = seeded(23);
  const items: Floating[] = [];
  for (let x = 14; x < ART_WIDTH - 10; x += 34 + rand() * 20) {
    const size = pick(rand, [14, 17, 20]);
    const top = size * 0.75;
    items.push({
      x: round(x),
      y: round(top + 2 + rand() * (ART_HEIGHT - top - 6)),
      rotate: Math.round(-18 + rand() * 36),
      size,
      glyph: pick(rand, glyphs),
    });
  }
  return items;
}

export type WordIcon = "crossword" | "book" | "pencil" | "bubble" | "quotes" | "hive" | "tiles" | "magnifier";

const wordIcons: WordIcon[] = ["crossword", "book", "pencil", "bubble", "quotes", "hive", "tiles", "magnifier"];

export const WORD_STEP = 60;

/** Words: a tidy row of word-puzzle pictures, like a printer's ornament line. */
export function wordArt(): { x: number; icon: WordIcon }[] {
  const rand = seeded(41);
  const order: WordIcon[] = [];
  while (order.length * WORD_STEP < ART_WIDTH) {
    const pass = [...wordIcons];
    // Fisher-Yates, so the order is the same wherever it runs (sort with a random comparator isn't).
    for (let i = pass.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pass[i], pass[j]] = [pass[j], pass[i]];
    }
    if (pass[0] === order.at(-1)) pass.push(pass.shift()!);
    order.push(...pass);
  }
  return order.slice(0, Math.ceil((ART_WIDTH - 24) / WORD_STEP)).map((icon, i) => ({ x: 24 + i * WORD_STEP, icon }));
}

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
