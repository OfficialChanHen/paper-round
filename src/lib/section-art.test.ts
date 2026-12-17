import { describe, expect, it } from "vitest";
import { ART_HEIGHT, ART_WIDTH, filmArt, floatArt, routeArt, routeProgress, SHELF, shelfArt, type Book } from "./section-art";

const inside = (x: number, y: number) => x >= 0 && x <= ART_WIDTH && y >= 0 && y <= ART_HEIGHT;

describe("routeArt", () => {
  const stops = routeArt();

  it("draws the same route on every visit", () => {
    expect(routeArt()).toEqual(stops);
  });

  it("zigzags across the whole bar", () => {
    expect(stops[0].x).toBeLessThan(40);
    expect(stops.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 80);
    for (const [i, stop] of stops.entries()) {
      expect(inside(stop.x, stop.y)).toBe(true);
      if (i > 0) expect(Math.sign(stop.y - ART_HEIGHT / 2)).not.toBe(Math.sign(stops[i - 1].y - ART_HEIGHT / 2));
    }
  });

  it("marks some stops as cities", () => {
    expect(stops.filter((s) => s.city).length).toBeGreaterThan(3);
  });
});

describe("routeProgress", () => {
  it("says how far along the line each stop sits, from 0 at the first to 1 at the last", () => {
    const stops = [{ x: 0, y: 0, city: false }, { x: 3, y: 4, city: false }, { x: 13, y: 4, city: false }];
    expect(routeProgress(stops)).toEqual([0, 0.333, 1]);
  });
});

describe("floatArt", () => {
  const items = floatArt();

  it("scatters digits and signs at different angles", () => {
    expect(items.some((i) => /\d/.test(i.glyph))).toBe(true);
    expect(items.some((i) => /[+−×=÷]/.test(i.glyph))).toBe(true);
    expect(new Set(items.map((i) => i.rotate)).size).toBeGreaterThan(5);
    expect(items.every((i) => Math.abs(i.rotate) <= 20)).toBe(true);
  });

  it("keeps every glyph inside the bar and across its width", () => {
    for (const item of items) {
      expect(item.y - item.size * 0.75).toBeGreaterThanOrEqual(0);
      expect(item.y).toBeLessThanOrEqual(ART_HEIGHT);
    }
    expect(items.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 80);
  });
});

describe("shelfArt", () => {
  const { bays, books } = shelfArt();
  const corners = (b: Book) => {
    const a = (b.rotate * Math.PI) / 180;
    const [px, py] = b.pivot;
    return [
      [b.x, b.y],
      [b.x + b.width, b.y],
      [b.x, b.y + b.height],
      [b.x + b.width, b.y + b.height],
    ].map(([x, y]) => [px + (x - px) * Math.cos(a) - (y - py) * Math.sin(a), py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a)]);
  };

  it("builds the same shelf on every visit", () => {
    expect(shelfArt()).toEqual({ bays, books });
  });

  it("encloses the whole bar in bays with a board at each end", () => {
    expect(bays[0].x).toBe(0);
    expect(bays.at(-1)!.x + bays.at(-1)!.width).toBeGreaterThanOrEqual(ART_WIDTH);
    for (let i = 1; i < bays.length; i++) expect(bays[i].x).toBe(bays[i - 1].x + bays[i - 1].width);
    expect(bays.length).toBeGreaterThan(3);
  });

  it("stands every book on the shelf or on the pile below it, inside its bay and under the top board", () => {
    for (const book of books) {
      const points = corners(book);
      const ys = points.map(([, y]) => y);
      const xs = points.map(([x]) => x);
      const onShelf = book.pose !== "lying" || books.find((other) => other.group === book.group) === book;
      if (onShelf) expect(Math.max(...ys)).toBeCloseTo(SHELF.base, 1);
      else expect(Math.max(...ys)).toBeLessThan(SHELF.base);
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(SHELF.top);
      const bay = bays[book.bay];
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(bay.x + SHELF.board - 0.01);
      expect(Math.max(...xs)).toBeLessThanOrEqual(bay.x + bay.width + 0.01);
    }
  });

  it("mixes upright, stacked and leaning books", () => {
    expect(books.some((b) => b.pose === "upright")).toBe(true);
    expect(books.some((b) => b.pose === "lying")).toBe(true);
    expect(books.some((b) => b.pose === "leaning")).toBe(true);
  });

  it("keeps books together in groups that never overlap", () => {
    const groups = Map.groupBy(books, (b) => b.group);
    expect([...groups.values()].some((g) => g.length >= 3)).toBe(true);
    const spans = [...groups.values()].map((g) => {
      const xs = g.flatMap((b) => corners(b).map(([x]) => x));
      return [Math.min(...xs), Math.max(...xs)];
    });
    spans.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < spans.length; i++) expect(spans[i][0]).toBeGreaterThanOrEqual(spans[i - 1][1] - 0.01);
  });

  it("puts upright books in a run spine to spine and lying books one on another", () => {
    for (const g of Map.groupBy(books, (b) => b.group).values()) {
      for (let i = 1; i < g.length; i++) {
        if (g[i].pose === "upright") expect(g[i].x).toBeCloseTo(g[i - 1].x + g[i - 1].width, 5);
        if (g[i].pose === "lying") expect(g[i].y + g[i].height).toBeCloseTo(g[i - 1].y, 5);
      }
    }
  });

  it("shows every pose and a closed bay in the stretch a phone can see", () => {
    const seen = books.filter((b) => b.x < 240);
    expect(new Set(seen.map((b) => b.pose))).toEqual(new Set(["upright", "lying", "leaning"]));
    expect(bays[1].x).toBeLessThan(200);
  });

  it("leans books together at one angle against an upright book", () => {
    const leaning = Map.groupBy(books.filter((b) => b.pose === "leaning"), (b) => b.group);
    for (const g of leaning.values()) {
      expect(g.length).toBeGreaterThanOrEqual(2);
      expect(new Set(g.map((b) => b.rotate)).size).toBe(1);
      const support = books[books.indexOf(g[0]) - 1];
      expect(support.pose).toBe("upright");
      const [top] = corners(g[0]).sort((a, b) => a[0] - b[0]);
      expect(top[0]).toBeCloseTo(support.x + support.width, 5);
      expect(top[1]).toBeGreaterThanOrEqual(support.y);
    }
  });
});

describe("filmArt", () => {
  it("fills the strip with frames, each showing one of the four pictures", () => {
    const frames = filmArt();
    expect(frames.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 60);
    expect(new Set(frames.map((f) => f.icon))).toEqual(new Set(["note", "camera", "ball", "question"]));
  });
});
