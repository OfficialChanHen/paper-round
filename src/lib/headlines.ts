import { games } from "../data/games";
import type { Filed } from "./archive";

export type Page = "front" | "two" | "back" | "correction";

export const pageNames: Record<Page, string> = {
  front: "Front page",
  two: "Page two",
  back: "Back page",
  correction: "Correction",
};

type Unit = "guess" | "mistake" | "hint";

interface Scale {
  unit: Unit;
  outOf?: number;
  /** Highest (worst) score that still makes the front page, then page two. */
  front: number;
  two: number;
}

const scales: Record<string, Scale> = {
  wordle: { unit: "guess", outOf: 6, front: 3, two: 4 },
  nerdle: { unit: "guess", outOf: 6, front: 3, two: 4 },
  quordle: { unit: "guess", outOf: 9, front: 6, two: 8 },
  worldle: { unit: "guess", outOf: 6, front: 1, two: 3 },
  framed: { unit: "guess", outOf: 6, front: 1, two: 3 },
  bandle: { unit: "guess", outOf: 6, front: 2, two: 4 },
  connections: { unit: "mistake", front: 0, two: 1 },
  strands: { unit: "hint", front: 0, two: 2 },
};

const fallback: Scale = { unit: "guess", front: 1, two: 3 };
const scaleOf = (slug: string) => scales[slug] ?? fallback;
const names = new Map(games.map((game) => [game.slug, game.name]));

export const nameOf = (slug: string) => names.get(slug) ?? slug;

export const unitOf = (slug: string) => ({ guess: "guesses", mistake: "mistakes", hint: "hints" })[scaleOf(slug).unit];

export function pageOf({ slug, outcome }: Filed): Page {
  if (outcome === "lost") return "correction";
  const { front, two } = scaleOf(slug);
  if (outcome <= front) return "front";
  return outcome <= two ? "two" : "back";
}

export function scoreLabel({ slug, outcome }: Filed): string {
  if (outcome === "lost") return "Not solved";
  const { unit, outOf } = scaleOf(slug);
  if (outOf) return `${outcome} of ${outOf} guesses`;
  if (outcome === 0) return unit === "hint" ? "No hints" : "No mistakes";
  return `${outcome} ${outcome === 1 ? unit : unitOf(slug)}`;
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

export function headline(result: Filed): string {
  const options = lines[pageOf(result)];
  return options[seed(result.day + result.slug) % options.length].replace("{game}", nameOf(result.slug));
}

const order: Page[] = ["front", "two", "back", "correction"];

export function byRank(results: Filed[]): Filed[] {
  return [...results].sort((a, b) => order.indexOf(pageOf(a)) - order.indexOf(pageOf(b)));
}
