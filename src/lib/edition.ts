import type { Filed } from "./archive";
import { byRank, headline, nameOf, pageOf, scoreLabel } from "./headlines";

export interface Edition {
  /** null when nothing has been filed and the round isn't finished. */
  title: string | null;
  summary: string;
  /** The single result the title is about. A special edition covers the whole round instead. */
  lead: Filed | null;
  rest: Filed[];
}

/** Pass the number of games when the day's round was finished to print the special edition. */
export function makeEdition(stories: Filed[], complete?: number): Edition {
  const ranked = byRank(stories);
  if (complete) {
    const solved = stories.filter((s) => s.outcome !== "lost").length;
    const front = stories.filter((s) => pageOf(s) === "front").length;
    const scores = stories.length > 0 ? ` ${solved} of ${stories.length} scores solved, ${front} on the front page.` : "";
    return { title: "Full round delivered", summary: `All ${complete} games played.${scores}`, lead: null, rest: ranked };
  }
  const [lead, ...rest] = ranked;
  if (!lead) return { title: null, summary: "", lead: null, rest: [] };
  return { title: headline(lead, stories), summary: `${nameOf(lead.slug, lead.level)}: ${scoreLabel(lead)}`, lead, rest };
}

export function fitRows(total: number, room: number): { shown: number; more: number } {
  if (total <= room) return { shown: total, more: 0 };
  const shown = Math.max(0, room - 1);
  return { shown, more: total - shown };
}
