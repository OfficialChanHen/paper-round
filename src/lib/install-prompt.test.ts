import { describe, expect, it } from "vitest";
import { noOffers, parseInstallMemory, platformOf, recordOffer, shouldOffer } from "./install-prompt";

const ready = { memory: noOffers, today: "2026-12-15", daysPlayed: 2, phone: true, standalone: false };

describe("shouldOffer", () => {
  it("always offers to a first-time visitor on a phone, played or not", () => {
    expect(shouldOffer({ ...ready, daysPlayed: 0 })).toBe(true);
    expect(shouldOffer({ ...ready, daysPlayed: 1 })).toBe(true);
  });

  it("offers a second time only to someone who has played on two different days", () => {
    const once = recordOffer(noOffers, "2026-11-01");
    expect(shouldOffer({ ...ready, memory: once, daysPlayed: 1 })).toBe(false);
    expect(shouldOffer({ ...ready, memory: once, daysPlayed: 2 })).toBe(true);
  });

  it("never offers on a computer or inside the installed app", () => {
    expect(shouldOffer({ ...ready, phone: false })).toBe(false);
    expect(shouldOffer({ ...ready, standalone: true })).toBe(false);
    expect(shouldOffer({ ...ready, memory: { ...noOffers, installed: true } })).toBe(false);
  });

  it("waits two weeks between offers and stops after the second", () => {
    const once = recordOffer(noOffers, "2026-12-01");
    expect(shouldOffer({ ...ready, memory: once, today: "2026-12-14" })).toBe(false);
    expect(shouldOffer({ ...ready, memory: once, today: "2026-12-15" })).toBe(true);
    const twice = recordOffer(once, "2026-12-15");
    expect(shouldOffer({ ...ready, memory: twice, today: "2027-06-01" })).toBe(false);
  });
});

describe("parseInstallMemory", () => {
  it("reads what was saved and survives damaged data", () => {
    const saved = recordOffer(noOffers, "2026-12-01");
    expect(parseInstallMemory(JSON.stringify(saved))).toEqual(saved);
    expect(parseInstallMemory("{not json")).toEqual(noOffers);
    expect(parseInstallMemory(JSON.stringify({ offers: "two", lastOffer: 5, installed: "yes" }))).toEqual(noOffers);
    expect(parseInstallMemory(null)).toEqual(noOffers);
  });
});

describe("platformOf", () => {
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";
  const ipad = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15";
  const android = "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";

  it("tells iPhones and iPads from Android phones", () => {
    expect(platformOf(iphone, 5, false)).toBe("ios");
    expect(platformOf(ipad, 5, false)).toBe("ios");
    expect(platformOf(ipad, 0, false)).toBe("other");
    expect(platformOf(android, 5, false)).toBe("android");
  });

  it("prefers the browser's own install button when it offers one", () => {
    expect(platformOf(android, 5, true)).toBe("prompt");
  });
});
