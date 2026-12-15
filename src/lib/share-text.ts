import { games } from "../data/games";

/** What the number counts, and whether high or low is better, depends on the game. See scales.ts. */
export type Outcome = number | "lost";

export interface ParsedResult {
  slug: string;
  puzzle: string | null;
  /** null when the game was recognized but no score could be read. */
  outcome: Outcome | null;
  /** Set for games that publish several puzzles a day at different levels. */
  level?: string;
}

interface Format {
  header: RegExp;
  read: (block: string, header: RegExpMatchArray) => Outcome | null;
  level?: (header: RegExpMatchArray) => string;
}

const digits = (text: string) => Number(text.replace(/\D/g, ""));

// "X" is how these games write a failed puzzle.
const secondGroup = (_: string, header: RegExpMatchArray): Outcome => (/x/i.test(header[2]) ? "lost" : Number(header[2]));
const points = (_: string, header: RegExpMatchArray): Outcome => digits(header[2]);

function readTime(text: string): number | null {
  const clock = text.replace(/️?⃣/gu, "").match(/(?:(\d+):)?(\d{1,2}):(\d{2})(?!\d)/);
  return clock ? Number(clock[1] ?? 0) * 3600 + Number(clock[2]) * 60 + Number(clock[3]) : null;
}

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

function readMurdle(block: string): Outcome | null {
  if (/[❌⬛]/u.test(block)) return "lost";
  return /[✅🟩]/u.test(block) ? readTime(block) : null;
}

// Clues by Sam gives either an exact time or "less than N minutes", so both become whole minutes.
function readClues(block: string): Outcome | null {
  const within = block.match(/less than (\d+) minutes?/i);
  if (within) return Number(within[1]);
  const seconds = readTime(block);
  return seconds === null ? null : Math.ceil(seconds / 60);
}

function readNumber(pattern: RegExp) {
  return (block: string): Outcome | null => {
    const found = block.match(pattern);
    return found ? digits(found[1]) : null;
  };
}

export const beeRanks = ["Queen Bee", "Genius", "Amazing", "Great", "Nice", "Solid", "Good", "Moving Up", "Good Start", "Beginner"];
const beeRank = "Queen Bee|Genius|Amazing|Great|Nice|Solid|Good Start|Good|Moving Up|Beginner";

function readBee(block: string): Outcome | null {
  const rank = block.match(new RegExp(`\\b(${beeRank})\\b`, "i"))?.[1].toLowerCase();
  const index = beeRanks.findIndex((name) => name.toLowerCase() === rank);
  return index >= 0 ? index : null;
}

// Each header starts its line, so a game mentioned mid-sentence or in trailing hashtags isn't a result.
const start = (pattern: string) => new RegExp(`^[^\\w\\n]*${pattern}`, "iu");
const linkedin = (name: string): Format => ({
  header: start(`${name}\\s+(?:#|n\\.|nr\\.|nº|第)\\s*([\\d,.]+)`),
  read: (block, header) => readTime(block.slice(header[0].length)),
});

const formats: Record<string, Format> = {
  wordle: { header: start("Wordle\\s+#?(\\d[\\d,.\\s]*?)\\s+([1-6X])/6"), read: secondGroup },
  connections: { header: start("Connections\\s*\\n\\s*Puzzle\\s*#?\\s*([\\d,.]+)"), read: readConnections },
  strands: { header: start("Strands\\s+#([\\d,.]+)"), read: readStrands },
  "spelling-bee": {
    header: start(`(?:Spelling Bee\\s*\\n()|I got to (?:${beeRank}) in today['’]s Spelling Bee())`),
    read: readBee,
  },
  quordle: { header: start("Daily Quordle\\s+#?([\\d,.]+)"), read: readQuordle },
  waffle: { header: start("waffle\\s*#?([\\d,.]+)\\s+([0-5X])/5"), read: secondGroup },
  contexto: {
    header: start("(?:I played )?contexto(?:\\.me)?\\s+#([\\d,.]+)"),
    read: (block) => (/gave up/i.test(block) ? "lost" : readNumber(/(\d+) guess/i)(block)),
  },
  poople: {
    header: start("Poople\\s+#?([\\d,.]+)\\s+(\\d+)\\s*/\\s*(\\d+)"),
    read: (_, header) => Math.max(0, Number(header[2]) - Number(header[3])),
  },
  "bracket-city": {
    header: start("Bracket City\\]?\\s*\\n\\s*([A-Z][a-z]+ \\d{1,2}, \\d{4})"),
    read: (block) => {
      const total = block.match(/Total Score:\s*(\d+(?:\.\d+)?)/i);
      return total ? Number(total[1]) : null;
    },
  },
  nerdle: { header: start("nerdlegame\\s+#?([\\d,.]+)\\s+([1-6X])/6"), read: secondGroup },
  pips: {
    header: start("Pips\\s+#([\\d,.]+)\\s+(Easy|Medium|Hard)"),
    read: (block, header) => readTime(block.slice(header[0].length)),
    level: (header) => header[2][0].toUpperCase() + header[2].slice(1).toLowerCase(),
  },
  queens: linkedin("Queens"),
  zip: linkedin("Zip"),
  tango: linkedin("Tango"),
  "clues-by-sam": {
    header: start("(?:I solved (?:the daily )?)?#?Clues ?By ?Sam[^\\w\\n]+([A-Z][a-z]{2,8} \\d{1,2}(?:st|nd|rd|th)? \\d{4})"),
    read: readClues,
  },
  rngdle: { header: start("RNGdle\\s*🎲\\s*([\\d,.]+)"), read: readNumber(/^[^\S\n]*(\d[\d ,.  ]*?)\s*EP\b/mu) },
  murdle: { header: start("Murdle for (\\d{1,2}/\\d{1,2}/\\d{4})"), read: readMurdle },
  worldle: { header: start("Worldle\\s+#?([\\d,.]+)\\s+(?:\\([^)]*\\)\\s+)?([1-6X])/6"), read: secondGroup },
  // Globle: Capitals uses the same layout, so the link has to be Globle's own.
  globle: {
    header: start("🌎\\s*([A-Z][a-z]+ \\d{1,2}, \\d{4})\\s*🌍(?=(?:(?!🌎)[\\s\\S])*globle-game\\.com)"),
    read: readNumber(/=\s*(\d+)/),
  },
  travle: {
    header: start("travle\\s+#([\\d,.]+)\\s+(?:\\+(\\d+)|\\(\\d+ )"),
    read: (_, header) => (header[2] === undefined ? "lost" : Number(header[2])),
  },
  tradle: { header: start("Tradle\\s+#?([\\d,.]+)\\s+([1-6X])/6"), read: secondGroup },
  flagle: { header: start("Flagle\\s+#?([\\d,.]+)\\s+(?:\\([^)]*\\)\\s+)?([1-6X])/6"), read: secondGroup },
  timeguessr: { header: start("TimeGuessr\\s+#?([\\d,.]+)[^\\w\\n]+([\\d,.]+)/50[,.]?000"), read: points },
  krillion: { header: start("Krillion\\s+#([\\d,.]+)"), read: readNumber(/^\s*(\d{1,3})(?:\s*pts)?\s*$/im) },
  framed: { header: start("Framed\\s+#([\\d,.]+)"), read: readFramed },
  bandle: { header: start("Bandle\\s+#?([\\d,.]+)\\s+([1-6X])/6"), read: secondGroup },
  "immaculate-grid": { header: start("Immaculate Grid\\s+#?([\\d,.]+)\\s+(\\d)/9"), read: secondGroup },
  catfishing: {
    header: start("Catfishing(?:\\.net)?\\s+#([\\d,.]+)\\s+(?:-\\s*)?(\\d+(?:\\.\\d)?)/10"),
    read: secondGroup,
  },
  chronophoto: {
    header: start("I got a score of ([\\d,.]+) on today['’]s Chronophoto:?[^\\S\\n]*([^\\n]*)"),
    read: (_, header) => digits(header[1]),
  },
  poeltl: { header: start("Poeltl\\s+#?([\\d,.]+)\\s+(?:-\\s*)?([1-8X])/8"), read: secondGroup },
};

export const scoredSlugs = Object.keys(formats);

/** The puzzle's own number or date, kept in one spelling so the same puzzle always matches. */
function puzzleId(slug: string, header: RegExpMatchArray): string | null {
  const id = slug === "chronophoto" ? header[2] : header[1];
  if (!id) return null;
  if (/[a-z]/i.test(id)) return id.toLowerCase().replace(/[^a-z0-9]/g, "");
  return id.includes("/") ? id.trim() : id.replace(/\D/g, "");
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Links are only compared as text. Nothing here ever opens one.
const mentions = games.map((game) => ({
  slug: game.slug,
  name: new RegExp(`^[^\\w\\n]*${escape(game.name)}\\s*(?:#|\\d|$)`, "iu"),
  link: game.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/(index\.html)?$/, "").toLowerCase(),
}));

const SHARE_LINES = 16;

function gameOnLine(lines: string[], index: number): { slug: string; header: boolean } | null {
  const line = lines[index];
  if (line.trim() === "") return null;
  const ahead = lines.slice(index, index + SHARE_LINES).join("\n");
  const scored = scoredSlugs.find((slug) => formats[slug].header.test(ahead));
  if (scored) return { slug: scored, header: true };
  const mention = mentions.find(({ name, link }) => name.test(line) || line.toLowerCase().includes(link));
  return mention ? { slug: mention.slug, header: false } : null;
}

const isBetterCopy = (next: ParsedResult, held: ParsedResult) =>
  next.outcome !== null && (held.outcome === null || Number(next.puzzle) > Number(held.puzzle));

export function parseShareText(text: string): ParsedResult[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  // Our own share text can come from a friend, so it never counts as a result.
  if (lines.some((line) => /^\s*Paper Round, /.test(line))) return [];

  const blocks: { slug: string; lines: string[] }[] = [];
  lines.forEach((line, index) => {
    const game = gameOnLine(lines, index);
    const current = blocks.at(-1);
    if (game && (game.header || game.slug !== current?.slug)) blocks.push({ slug: game.slug, lines: [line] });
    else current?.lines.push(line);
  });

  const found = new Map<string, ParsedResult>();
  const scoredGames = new Set<string>();
  for (const { slug, lines: blockLines } of blocks) {
    const block = blockLines.join("\n");
    const format = formats[slug];
    const header = block.match(format.header);
    const result: ParsedResult = {
      slug,
      puzzle: header ? puzzleId(slug, header) : null,
      outcome: header ? format.read(block, header) : null,
    };
    if (header && format.level) result.level = format.level(header);
    const key = `${slug} ${result.level ?? ""}`;
    const held = found.get(key);
    if (!held ? header || !scoredGames.has(slug) : isBetterCopy(result, held)) found.set(key, result);
    scoredGames.add(slug);
  }
  return [...found.values()];
}
