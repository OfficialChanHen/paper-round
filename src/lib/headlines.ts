import { games } from "../data/games";
import { isRecord, type Filed } from "./archive";
import { compareScores, formatValue, scaleOf } from "./scales";

export type Page = "front" | "two" | "back" | "correction";

export const pageNames: Record<Page, string> = {
  front: "Front page",
  two: "Page two",
  back: "Back page",
  correction: "Correction",
};

const names = new Map(games.map((game) => [game.slug, game.name]));

export const nameOf = (slug: string, level?: string) => `${names.get(slug) ?? slug}${level ? ` ${level}` : ""}`;

export { formatValue } from "./scales";

export const unitOf = (slug: string) => scaleOf(slug).unit[1];

export function pageOf({ slug, outcome }: Filed): Page {
  if (outcome === "lost") return "correction";
  const { front, two } = scaleOf(slug);
  if (compareScores(slug, outcome, front) <= 0) return "front";
  return compareScores(slug, outcome, two) <= 0 ? "two" : "back";
}

export function scoreLabel({ slug, outcome }: Filed): string {
  if (outcome === "lost") return "Not solved";
  const { unit, outOf, zero, kind } = scaleOf(slug);
  const value = formatValue(slug, outcome);
  if (kind === "rank") return value;
  if (kind === "time") return `Solved in ${value}`;
  if (outOf) return `${value} of ${outOf.toLocaleString("en-US")} ${unit[1]}`;
  if (outcome === 0 && zero) return zero;
  const counted = `${value} ${unit[outcome === 1 ? 0 : 1]}`;
  return kind === "within" ? `Within ${counted}` : counted;
}

export function shortScore(result: Filed): string {
  const { outOf, kind, higher } = scaleOf(result.slug);
  if (result.outcome === "lost") return outOf && !higher ? `X/${outOf}` : "not solved";
  if (outOf) return `${formatValue(result.slug, result.outcome)}/${outOf.toLocaleString("en-US")}`;
  if (kind === "time" || kind === "rank") return formatValue(result.slug, result.outcome);
  const label = scoreLabel(result);
  return label.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());
}

/** The short write-up under a headline. Every sentence is a fact from the saved results. */
export function report(result: Filed, results: Filed[]): string {
  const upTo = results.filter((r) => r.slug === result.slug && r.level === result.level && r.day <= result.day);
  const sentences = [`${scoreLabel(result)}.`];
  if (isRecord(results, result)) sentences.push("A new personal best.");
  if (upTo.length <= 1) sentences.push("The first result on file.");
  else sentences.push(`Solved ${upTo.filter((r) => r.outcome !== "lost").length} of ${upTo.length} so far.`);
  return sentences.join(" ");
}

const lines: Record<Page, string[]> = {
  front: [
    "{game} never saw it coming",
    "{game} folds before breakfast",
    "Local genius dismantles {game}",
    "{game} stunned by early knockout",
    "Witnesses describe {game} rout",
  ],
  two: [
    "{game} handled without fuss",
    "Steady hand settles {game}",
    "{game} wrapped up in good time",
    "Calm scenes as {game} is solved",
  ],
  back: [
    "{game} solved, eventually",
    "{game} put up a fight",
    "Long morning ends in {game} win",
    "Relief as {game} finally cracks",
  ],
  correction: [
    "{game} wins this round",
    "{game} remains at large",
    "{game} gets away with it",
    "Rematch called after {game} upset",
  ],
};

// The day and game pick the line, so a story keeps its headline every time it's shown.
function seed(text: string): number {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}

/** Pass the saved results so stories filed on the same day don't share a line. */
export function headline(result: Filed, results: Filed[] = []): string {
  const page = pageOf(result);
  const options = lines[page];
  const pick = (r: Filed) => seed(r.day + r.slug + (r.level ?? "")) % options.length;
  const isSame = (r: Filed) => r.slug === result.slug && r.level === result.level;

  // Lines are handed out in filing order, so adding a story never rewrites an earlier one.
  const taken = new Set<number>();
  const sameDay = results.filter((r) => r.day === result.day && pageOf(r) === page);
  for (const story of [...sameDay.slice(0, Math.max(0, sameDay.findIndex(isSame))), result]) {
    if (taken.size === options.length) taken.clear();
    let line = pick(story);
    while (taken.has(line)) line = (line + 1) % options.length;
    taken.add(line);
    if (story === result) return options[line].replace("{game}", nameOf(result.slug, result.level));
  }
  return options[0].replace("{game}", nameOf(result.slug, result.level));
}

const order: Page[] = ["front", "two", "back", "correction"];

export function byRank(results: Filed[]): Filed[] {
  return [...results].sort((a, b) => order.indexOf(pageOf(a)) - order.indexOf(pageOf(b)));
}
