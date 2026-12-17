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

/** The wire the numbers hang from: hooked every span, sagging in between. */
export const WIRE_SPAN = 200;
const WIRE_TOP = 1;
const WIRE_SAG = 6;

export function wireAt(x: number): number {
  const t = (x % WIRE_SPAN) / WIRE_SPAN;
  return round(WIRE_TOP + WIRE_SAG * 4 * t * (1 - t));
}

/** A quadratic curve per span traces the same sag as wireAt. */
export function wirePath(): string {
  let d = `M0 ${WIRE_TOP}`;
  for (let x = 0; x < ART_WIDTH; x += WIRE_SPAN) d += ` Q${x + WIRE_SPAN / 2} ${WIRE_TOP + WIRE_SAG * 2} ${x + WIRE_SPAN} ${WIRE_TOP}`;
  return d;
}

export interface Hanging {
  x: number;
  /** Where the string meets the wire. */
  top: number;
  /** Length of the string the glyph hangs from. */
  length: number;
  glyph: string;
}

const glyphs = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "+", "−", "×", "=", "÷", "%"] as const;

/** Logic and numbers: digits and signs hanging from a wire like bunting. */
export function hangingArt(): Hanging[] {
  const rand = seeded(23);
  const items: Hanging[] = [];
  for (let x = 14; x < ART_WIDTH - 10; x += 30 + rand() * 18) {
    const at = round(x);
    items.push({ x: at, top: wireAt(at), length: Math.round(3 + rand() * 13), glyph: pick(rand, glyphs) });
  }
  return items;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Words: the alphabet in capitals, set solid as one line of type, long enough to cross the bar. */
export function typeArt(): { text: string; size: number } {
  return { text: ALPHABET.repeat(3), size: 30 };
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
