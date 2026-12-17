import { describe, expect, it } from "vitest";
import { ART_HEIGHT, ART_WIDTH, filmArt, floatArt, routeArt, routeProgress, wordArt } from "./section-art";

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

describe("wordArt", () => {
  const icons = wordArt();

  it("lines up every word-puzzle picture, never the same one twice in a row", () => {
    expect(new Set(icons.map((i) => i.icon))).toEqual(
      new Set(["crossword", "book", "pencil", "bubble", "quotes", "hive", "tiles", "magnifier"]),
    );
    for (let i = 1; i < icons.length; i++) expect(icons[i].icon).not.toBe(icons[i - 1].icon);
  });

  it("spaces them evenly across the bar", () => {
    const gaps = new Set(icons.slice(1).map((icon, i) => icon.x - icons[i].x));
    expect(gaps.size).toBe(1);
    expect(icons.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 80);
  });
});

describe("filmArt", () => {
  it("fills the strip with frames, each showing one of the four pictures", () => {
    const frames = filmArt();
    expect(frames.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 60);
    expect(new Set(frames.map((f) => f.icon))).toEqual(new Set(["note", "camera", "ball", "question"]));
  });
});
