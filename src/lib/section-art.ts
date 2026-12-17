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

/** Shelf lines: the underside of the top board, the top of the shelf, and how thick an upright is. */
export const SHELF = { top: 4, base: 36, board: 3 };

export interface Book {
  pose: "upright" | "lying" | "leaning";
  x: number;
  y: number;
  width: number;
  height: number;
  /** Degrees, turned about the pivot. */
  rotate: number;
  pivot: [number, number];
  bay: number;
  group: number;
}

const between = (rand: () => number, low: number, high: number) => round(low + rand() * (high - low));

/** Words: a bookcase across the bar, its bays filled with runs, piles and leaning books. */
export function shelfArt(): { bays: { x: number; width: number }[]; books: Book[] } {
  const rand = seeded(7);
  const { base, board } = SHELF;
  const bays: { x: number; width: number }[] = [];
  for (let x = 0; x < ART_WIDTH; ) {
    const width = Math.round(between(rand, 130, 180));
    bays.push({ x, width });
    x += width;
  }

  const books: Book[] = [];
  let group = 0;
  const upright = (x: number, width: number, height: number, bay: number): Book => ({
    pose: "upright", x, y: base - height, width, height, rotate: 0, pivot: [x, base], bay, group,
  });

  bays.forEach((bay, b) => {
    const end = bay.x + bay.width - 2;
    let cursor = bay.x + board + between(rand, 2, 8);
    let last: "upright" | "lying" | null = null;
    for (;;) {
      if (last === "upright" && rand() < 0.7) {
        const support = books.at(-1)!;
        const angle = Math.round(between(rand, 14, 24));
        const a = (angle * Math.PI) / 180;
        const count = rand() < 0.6 ? 2 : 3;
        const lean: Book[] = [];
        let pivot = 0;
        for (let i = 0; i < count; i++) {
          const width = between(rand, 4, 7);
          let height = between(rand, 18, 28);
          if (i === 0) {
            height = Math.min(height, Math.floor((support.height - 1) / Math.cos(a)));
            pivot = support.x + support.width + height * Math.sin(a);
          } else pivot += lean[i - 1].width / Math.cos(a);
          lean.push({ pose: "leaning", x: pivot, y: base - height, width, height, rotate: -angle, pivot: [pivot, base], bay: b, group });
        }
        const right = pivot + lean.at(-1)!.width * Math.cos(a);
        if (right <= end) {
          books.push(...lean);
          group++;
          cursor = right + between(rand, 4, 12);
          last = null;
          continue;
        }
      }

      if (last !== "lying" && rand() < 0.35) {
        const count = 2 + Math.floor(rand() * 3);
        const pile = Array.from({ length: count }, () => ({ length: between(rand, 18, 30), thick: between(rand, 4, 6), shift: between(rand, -3, 3) }));
        const lefts = pile.map((p) => p.shift - p.length / 2);
        const left = Math.min(...lefts);
        const right = Math.max(...pile.map((p, i) => lefts[i] + p.length));
        if (cursor + right - left > end) break;
        let top = base;
        pile.forEach((p, i) => {
          top -= p.thick;
          const x = round(cursor + lefts[i] - left);
          books.push({ pose: "lying", x, y: top, width: p.length, height: p.thick, rotate: 0, pivot: [x, base], bay: b, group });
        });
        group++;
        cursor += right - left + between(rand, 4, 12);
        last = "lying";
        continue;
      }

      const count = 3 + Math.floor(rand() * 4);
      const run: Book[] = [];
      let x = cursor;
      for (let i = 0; i < count; i++) {
        const book = upright(x, between(rand, 4, 8), between(rand, 18, 30), b);
        x = round(x + book.width);
        book.x = round(book.x);
        run.push(book);
      }
      if (x > end) break;
      books.push(...run);
      group++;
      cursor = x;
      last = "upright";
      if (rand() < 0.5) {
        cursor += between(rand, 4, 12);
      }
    }
  });
  return { bays, books };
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
