import { deliveryStreak, shiftDay, type Filed } from "./archive";
import { byRank, headline, nameOf, pageOf, shortScore, type Page } from "./headlines";

interface Card {
  stories: Filed[];
  day: string;
  days: string[];
  url: string;
  /** Number of games, when the round was finished. */
  complete?: number;
}

const marks: Record<Page, string> = { front: "📰", two: "📄", back: "🗞️", correction: "❌" };

/** A spoiler-free summary to paste into a chat. */
export function shareCard({ stories, day, days, url, complete }: Card): string {
  const ranked = byRank(stories);
  const date = new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
  const upTo = days.filter((d) => d <= day);
  const { count, rainDays } = deliveryStreak(upTo, day);
  const street = Array.from({ length: 7 }, (_, i) => shiftDay(day, i - 6))
    .map((d) => (upTo.includes(d) ? "📰" : rainDays.includes(d) ? "🌧️" : "▫️"))
    .join("");
  return [
    `Paper Round, ${date}`,
    complete ? `Full round delivered: all ${complete} games played` : headline(ranked[0], stories),
    ...(ranked.length > 0 ? [""] : []),
    ...ranked.map((story) => `${marks[pageOf(story)]} ${nameOf(story.slug, story.level)} ${shortScore(story)}`),
    "",
    count > 1 ? `${street} ${count}-day streak` : street,
    url,
  ].join("\n");
}
