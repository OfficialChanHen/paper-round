import { describe, expect, it } from "vitest";
import { ART_HEIGHT, ART_WIDTH, filmArt, hangingArt, routeArt, routeProgress, typeArt, wireAt } from "./section-art";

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

describe("hangingArt", () => {
  const items = hangingArt();

  it("hangs digits and signs on strings of different lengths", () => {
    expect(new Set(items.map((i) => i.length)).size).toBeGreaterThan(4);
    expect(items.some((i) => /\d/.test(i.glyph))).toBe(true);
    expect(items.some((i) => /[+−×=÷]/.test(i.glyph))).toBe(true);
  });

  it("ties every string to the wire and keeps every glyph inside the bar", () => {
    for (const item of items) {
      expect(item.top).toBeCloseTo(wireAt(item.x), 1);
      expect(item.top + item.length + 16).toBeLessThanOrEqual(ART_HEIGHT);
    }
    expect(items.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 80);
  });

  it("lets the wire sag between its hooks", () => {
    expect(wireAt(0)).toBe(1);
    expect(wireAt(100)).toBeGreaterThan(wireAt(20));
  });
});

describe("typeArt", () => {
  it("sets the alphabet in capitals, in order, with nothing between the letters", () => {
    const { text } = typeArt();
    expect(text.startsWith("ABCDEFGHIJKLMNOPQRSTUVWXYZABC")).toBe(true);
    expect(text).toMatch(/^[A-Z]+$/);
    expect(text.length).toBeGreaterThan(70);
  });
});

describe("filmArt", () => {
  it("fills the strip with frames, each showing one of the four pictures", () => {
    const frames = filmArt();
    expect(frames.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 60);
    expect(new Set(frames.map((f) => f.icon))).toEqual(new Set(["note", "camera", "ball", "question"]));
  });
});
