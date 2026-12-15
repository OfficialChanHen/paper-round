import { describe, expect, it } from "vitest";
import { shareCard } from "./share-card";
import { parseShareText } from "./share-text";
import { headline } from "./headlines";

describe("shareCard", () => {
  const wordle = { slug: "wordle", day: "2026-12-15", puzzle: "1", outcome: 3 };
  const framed = { slug: "framed", day: "2026-12-15", puzzle: "1", outcome: "lost" as const };
  const text = shareCard({
    stories: [framed, wordle],
    day: "2026-12-15",
    days: ["2026-12-12", "2026-12-13", "2026-12-15"],
    url: "https://paper-round.vercel.app",
  });

  it("prints the date, lead headline, scores, street and link", () => {
    expect(text).toBe(
      [
        "Paper Round, December 15",
        headline(wordle),
        "",
        "📰 Wordle 3/6",
        "❌ Framed X/6",
        "",
        "▫️▫️▫️🏠🏠🌧️🏠 3-day streak",
        "https://paper-round.vercel.app",
      ].join("\n"),
    );
  });

  it("leads with the special edition when the round is complete", () => {
    const base = { day: "2026-12-15", days: ["2026-12-15"], url: "https://x.test", complete: 30 };
    expect(shareCard({ ...base, stories: [wordle] }).split("\n").slice(0, 4)).toEqual([
      "Paper Round, December 15",
      "Full round delivered: all 30 games played",
      "",
      "📰 Wordle 3/6",
    ]);
    expect(shareCard({ ...base, stories: [] })).toBe(
      "Paper Round, December 15\nFull round delivered: all 30 games played\n\n▫️▫️▫️▫️▫️▫️🏠\nhttps://x.test",
    );
  });

  it("is never read back as a score", () => {
    expect(parseShareText(text)).toEqual([]);
  });
});
