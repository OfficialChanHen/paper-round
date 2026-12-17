import { describe, expect, it } from "vitest";
import { ART_HEIGHT, ART_WIDTH, filmArt, hangingArt, routeArt, typeArt } from "./section-art";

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

describe("hangingArt", () => {
  const items = hangingArt();

  it("hangs digits and signs on strings of different lengths", () => {
    expect(new Set(items.map((i) => i.length)).size).toBeGreaterThan(4);
    expect(items.some((i) => /\d/.test(i.glyph))).toBe(true);
    expect(items.some((i) => /[+−×=÷]/.test(i.glyph))).toBe(true);
  });

  it("keeps every glyph inside the bar", () => {
    for (const item of items) expect(item.length + 14).toBeLessThanOrEqual(ART_HEIGHT);
    expect(items.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 80);
  });
});

describe("typeArt", () => {
  const sorts = typeArt();

  it("sets letters of several sizes on one baseline without overlapping", () => {
    expect(new Set(sorts.map((s) => s.size)).size).toBeGreaterThan(3);
    for (const [i, sort] of sorts.entries()) {
      if (i > 0) expect(sort.x).toBeGreaterThan(sorts[i - 1].x + sorts[i - 1].size * 0.5);
      expect(sort.size).toBeLessThanOrEqual(ART_HEIGHT - 6);
    }
    expect(sorts.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 80);
  });

  it("runs through the alphabet in order, capital then small letter", () => {
    expect(sorts.slice(0, 6).map((s) => s.char).join("")).toBe("AaBbCc");
    expect(sorts.map((s) => s.char).join("")).toContain("XxYyZz");
  });
});

describe("filmArt", () => {
  it("fills the strip with frames, each showing one of the four pictures", () => {
    const frames = filmArt();
    expect(frames.at(-1)!.x).toBeGreaterThan(ART_WIDTH - 60);
    expect(new Set(frames.map((f) => f.icon))).toEqual(new Set(["note", "camera", "ball", "question"]));
  });
});
