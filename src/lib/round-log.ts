import { deliveryStreak, shiftDay } from "./archive";
import { msUntilMidnight } from "./daily-state";

export type StopState = "delivered" | "rain" | "missed" | "waiting";

export interface Stop {
  day: string;
  state: StopState;
  /** True when the route line runs unbroken from the stop before. */
  joined: boolean;
}

const onRound = (state: StopState) => state === "delivered" || state === "rain";

/** The seven days ending on the edition being read, as stops on the delivery route. */
export function weekRoute(days: string[], day: string, today: string): Stop[] {
  const upTo = days.filter((d) => d <= day);
  const { rainDays } = deliveryStreak(upTo, day);
  const states = Array.from({ length: 7 }, (_, i) => {
    const d = shiftDay(day, i - 6);
    const state: StopState = upTo.includes(d) ? "delivered" : d === today ? "waiting" : rainDays.includes(d) ? "rain" : "missed";
    return { day: d, state };
  });
  return states.map((stop, i) => ({ ...stop, joined: i > 0 && onRound(stop.state) && onRound(states[i - 1].state) }));
}

export const weekdayName = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: "long" });

/** What the route says right now, in the present tense. */
export function roundNews(stops: Stop[], day: string, today: string): string {
  const news: string[] = [];
  if (day === today) news.push(stops.at(-1)?.state === "delivered" ? "Delivered today." : "Not delivered yet today.");
  for (const stop of stops.filter((s) => s.state === "rain")) news.push(`${weekdayName(stop.day)} missed, streak kept.`);
  return news.join(" ");
}

export function nextEdition(now: Date): string {
  const minutes = Math.max(1, Math.ceil(msUntilMidnight(now) / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}
