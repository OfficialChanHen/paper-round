import { describe, expect, it } from "vitest";
import { parseAccess } from "./access";

describe("parseAccess", () => {
  it("reads saved choices and starts everything off when nothing is saved", () => {
    expect(parseAccess(null)).toEqual({ reduceMotion: false, largeText: false, moreContrast: false });
    expect(parseAccess(JSON.stringify({ reduceMotion: true, largeText: true, moreContrast: false }))).toEqual({
      reduceMotion: true,
      largeText: true,
      moreContrast: false,
    });
  });

  it("survives damaged data", () => {
    expect(parseAccess("{broken")).toEqual({ reduceMotion: false, largeText: false, moreContrast: false });
    expect(parseAccess(JSON.stringify({ reduceMotion: "yes", largeText: 1 }))).toEqual({ reduceMotion: false, largeText: false, moreContrast: false });
  });
});
