import { games } from "../data/games";

/** Lower is better. What the number counts (guesses, mistakes, hints) depends on the game. */
export type Outcome = number | "lost";

export interface ParsedResult {
  slug: string;
  puzzle: string | null;
  /** null when the game was recognized but no score could be read. */
  outcome: Outcome | null;
}

interface Format {
  header: RegExp;
  read: (block: string, header: RegExpMatchArray) => Outcome | null;
}

const outOfSix = (_: string, header: RegExpMatchArray): Outcome | null => {
  const score = header[2];
  if (!score) return null;
  return /x/i.test(score) ? "lost" : Number(score);
};

const CONNECTIONS_COLORS = new Set(["🟨", "🟩", "🟦", "🟪"]);

function readConnections(block: string): Outcome | null {
  const rows = block
    .split("\n")
    .map((line) => Array.from(line).filter((char) => CONNECTIONS_COLORS.has(char)))
    .filter((row) => row.length === 4);
  if (rows.length === 0) return null;
  const solved = rows.filter((row) => new Set(row).size === 1).length;
  return solved === 4 ? rows.length - solved : "lost";
}

function readStrands(block: string): Outcome | null {
  if (!/[🔵🟡]/u.test(block)) return null;
  return block.match(/💡/gu)?.length ?? 0;
}

function readQuordle(block: string): Outcome | null {
  const boards = block.match(/[1-9]️?⃣|🟥/gu) ?? [];
  if (boards.length !== 4) return null;
  return boards.includes("🟥") ? "lost" : Math.max(...boards.map((board) => Number(board[0])));
}

function readFramed(block: string): Outcome | null {
  const frames: string[] = block.match(/🎥(.*)/u)?.[1].match(/[🟥🟩⬛⬜]/gu) ?? [];
  const solvedAt = frames.indexOf("🟩");
  if (solvedAt >= 0) return solvedAt + 1;
  return frames.includes("🟥") ? "lost" : null;
}

// Each header starts its line, so a game mentioned mid-sentence or in trailing hashtags isn't a result.
const formats: Record<string, Format> = {
  wordle: { header: /^[^\w\n]*Wordle\s+#?(\d[\d,.\s]*?)\s+([1-6X])\/6/iu, read: outOfSix },
  connections: { header: /^[^\w\n]*Connections\s*\n\s*Puzzle\s*#?\s*([\d,.]+)/iu, read: readConnections },
  strands: { header: /^[^\w\n]*Strands\s+#?([\d,.]+)/iu, read: readStrands },
  quordle: { header: /^[^\w\n]*Daily Quordle\s+#?([\d,.]+)/iu, read: readQuordle },
  nerdle: { header: /^[^\w\n]*nerdlegame\s+#?([\d,.]+)\s+([1-6X])\/6/iu, read: outOfSix },
  worldle: { header: /^[^\w\n]*Worldle\s+#?([\d,.]+)\s+(?:\([^)]*\)\s+)?([1-6X])\/6/iu, read: outOfSix },
  framed: { header: /^[^\w\n]*Framed\s+#([\d,.]+)/iu, read: readFramed },
  bandle: { header: /^[^\w\n]*Bandle\s+#?([\d,.]+)\s+([1-6X])\/6/iu, read: outOfSix },
};

export const scoredSlugs = Object.keys(formats);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Links are only compared as text. Nothing here ever opens one.
const mentions = games.map((game) => ({
  slug: game.slug,
  name: new RegExp(`^\\W*${escape(game.name)}\\s*(?:#|\\d|$)`, "iu"),
  link: game.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/(index\.html)?$/, "").toLowerCase(),
}));

function gameOnLine(lines: string[], index: number): string | null {
  const rest = `${lines[index]}\n${lines[index + 1] ?? ""}`;
  const scored = scoredSlugs.find((slug) => formats[slug].header.test(rest) && lines[index].trim() !== "");
  if (scored) return scored;
  const line = lines[index];
  return mentions.find(({ name, link }) => name.test(line) || line.toLowerCase().includes(link))?.slug ?? null;
}

export function parseShareText(text: string): ParsedResult[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: { slug: string; lines: string[] }[] = [];
  lines.forEach((line, index) => {
    const slug = gameOnLine(lines, index);
    const current = blocks.at(-1);
    if (slug && slug !== current?.slug) blocks.push({ slug, lines: [line] });
    else current?.lines.push(line);
  });

  const found = new Map<string, ParsedResult>();
  for (const { slug, lines: blockLines } of blocks) {
    const block = blockLines.join("\n");
    const header = formats[slug] ? block.match(formats[slug].header) : null;
    const result: ParsedResult = {
      slug,
      puzzle: header ? header[1].replace(/\D/g, "") : null,
      outcome: header ? formats[slug].read(block, header) : null,
    };
    const earlier = found.get(slug);
    if (!earlier || (earlier.outcome === null && result.outcome !== null)) found.set(slug, result);
  }
  return [...found.values()];
}
