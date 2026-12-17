export type Category = "words" | "logic" | "geography" | "trivia";

export type IconKind =
  | "letter-row"
  | "four-groups"
  | "word-search"
  | "hive"
  | "four-boards"
  | "waffle"
  | "ranked-list"
  | "equation"
  | "dominoes"
  | "crown"
  | "path"
  | "magnifier"
  | "dice"
  | "silhouette"
  | "globe"
  | "route"
  | "crate"
  | "film"
  | "note"
  | "grid-nine"
  | "depth"
  | "ladder"
  | "brackets"
  | "sun-moon"
  | "flag"
  | "clock-pin"
  | "hook"
  | "camera"
  | "ball"
  | "deduction-grid";

export interface Game {
  slug: string;
  name: string;
  publisher: string;
  url: string;
  category: Category;
  description: string;
  playMinutes: number;
  requiresAccount: boolean;
  freeTier: boolean;
  accessNote?: string;
  icon: IconKind;
  lastVerified: string;
}

/** Each category's print texture: halftone photos, ruled lines, graph paper and map contours. */
export type Pattern = "dots" | "lines" | "grid" | "waves";

export const categories: { id: Category; label: string; pattern: Pattern }[] = [
  { id: "trivia", label: "Trivia and media", pattern: "dots" },
  { id: "words", label: "Words", pattern: "lines" },
  { id: "logic", label: "Logic and numbers", pattern: "grid" },
  { id: "geography", label: "Geography", pattern: "waves" },
];

const verified = "2026-12-14";

export const games: Game[] = [
  {
    slug: "wordle",
    name: "Wordle",
    publisher: "The New York Times",
    url: "https://www.nytimes.com/games/wordle/index.html",
    category: "words",
    description: "Six tries to find one five-letter word, with colored hints after each guess.",
    playMinutes: 3,
    requiresAccount: false,
    freeTier: true,
    icon: "letter-row",
    lastVerified: verified,
  },
  {
    slug: "connections",
    name: "Connections",
    publisher: "The New York Times",
    url: "https://www.nytimes.com/games/connections",
    category: "words",
    description: "Sort sixteen words into four hidden groups before you make four mistakes.",
    playMinutes: 5,
    requiresAccount: false,
    freeTier: true,
    icon: "four-groups",
    lastVerified: verified,
  },
  {
    slug: "strands",
    name: "Strands",
    publisher: "The New York Times",
    url: "https://www.nytimes.com/games/strands",
    category: "words",
    description: "A themed word search where one long word stretches across the whole board.",
    playMinutes: 5,
    requiresAccount: false,
    freeTier: true,
    icon: "word-search",
    lastVerified: verified,
  },
  {
    slug: "spelling-bee",
    name: "Spelling Bee",
    publisher: "The New York Times",
    url: "https://www.nytimes.com/puzzles/spelling-bee",
    category: "words",
    description: "Build as many words as you can from seven letters, always using the center one.",
    playMinutes: 10,
    requiresAccount: false,
    freeTier: true,
    accessNote: "Subscription for full play",
    icon: "hive",
    lastVerified: verified,
  },
  {
    slug: "quordle",
    name: "Quordle",
    publisher: "Merriam-Webster",
    url: "https://www.merriam-webster.com/games/quordle/",
    category: "words",
    description: "Solve four five-letter words at once, with nine guesses shared across all four.",
    playMinutes: 6,
    requiresAccount: false,
    freeTier: true,
    icon: "four-boards",
    lastVerified: verified,
  },
  {
    slug: "waffle",
    name: "Waffle",
    publisher: "Waffle Games",
    url: "https://wafflegame.net/",
    category: "words",
    description: "Swap letters around a waffle-shaped grid until all six words read correctly.",
    playMinutes: 5,
    requiresAccount: false,
    freeTier: true,
    icon: "waffle",
    lastVerified: verified,
  },
  {
    slug: "contexto",
    name: "Contexto",
    publisher: "Daysdash",
    url: "https://contexto.me/",
    category: "words",
    description: "Guess the secret word. Every guess is ranked by how close it is in meaning.",
    playMinutes: 5,
    requiresAccount: false,
    freeTier: true,
    icon: "ranked-list",
    lastVerified: verified,
  },
  {
    slug: "poople",
    name: "Poople",
    publisher: "Poople",
    url: "https://poople.io/",
    category: "words",
    description: "Turn a four-letter word into POOP, changing one letter at a time, in as few steps as you can.",
    playMinutes: 3,
    requiresAccount: false,
    freeTier: true,
    icon: "ladder",
    lastVerified: verified,
  },
  {
    slug: "bracket-city",
    name: "Bracket City",
    publisher: "The Atlantic",
    url: "https://www.theatlantic.com/games/bracket-city/",
    category: "words",
    description: "Solve clues nested inside clues until a sentence about this day in history appears.",
    playMinutes: 8,
    requiresAccount: false,
    freeTier: true,
    icon: "brackets",
    lastVerified: verified,
  },
  {
    slug: "nerdle",
    name: "Nerdle",
    publisher: "Nerdlegame",
    url: "https://nerdlegame.com/",
    category: "logic",
    description: "Find the hidden eight-character equation, one valid sum at a time.",
    playMinutes: 4,
    requiresAccount: false,
    freeTier: true,
    icon: "equation",
    lastVerified: verified,
  },
  {
    slug: "pips",
    name: "Pips",
    publisher: "The New York Times",
    url: "https://www.nytimes.com/games/pips",
    category: "logic",
    description: "Place dominoes on a board so every colored region meets its rule.",
    playMinutes: 5,
    requiresAccount: false,
    freeTier: true,
    icon: "dominoes",
    lastVerified: verified,
  },
  {
    slug: "queens",
    name: "Queens",
    publisher: "LinkedIn",
    url: "https://www.linkedin.com/games/queens",
    category: "logic",
    description: "One queen per row, column and color zone, and no two may touch.",
    playMinutes: 3,
    requiresAccount: true,
    freeTier: true,
    icon: "crown",
    lastVerified: verified,
  },
  {
    slug: "zip",
    name: "Zip",
    publisher: "LinkedIn",
    url: "https://www.linkedin.com/games/zip",
    category: "logic",
    description: "Draw one line through the numbered dots in order, filling every cell.",
    playMinutes: 2,
    requiresAccount: true,
    freeTier: true,
    icon: "path",
    lastVerified: verified,
  },
  {
    slug: "clues-by-sam",
    name: "Clues by Sam",
    publisher: "Ad Artis Oy",
    url: "https://cluesbysam.com/",
    category: "logic",
    description: "Work out who is innocent and who is guilty from a grid of people and their clues.",
    playMinutes: 10,
    requiresAccount: false,
    freeTier: true,
    icon: "magnifier",
    lastVerified: verified,
  },
  {
    slug: "rngdle",
    name: "RNGdle",
    publisher: "RNGdle",
    url: "https://www.rngdle.com/",
    category: "logic",
    description: "One roll a day for a random number up to a million, scored on the patterns it hides.",
    playMinutes: 1,
    requiresAccount: false,
    freeTier: true,
    icon: "dice",
    lastVerified: verified,
  },
  {
    slug: "tango",
    name: "Tango",
    publisher: "LinkedIn",
    url: "https://www.linkedin.com/games/tango",
    category: "logic",
    description: "Fill the grid with suns and moons, balanced in every row and column.",
    playMinutes: 3,
    requiresAccount: true,
    freeTier: true,
    icon: "sun-moon",
    lastVerified: verified,
  },
  {
    slug: "murdle",
    name: "Murdle",
    publisher: "G. T. Karber",
    url: "https://murdle.com/",
    category: "logic",
    description: "A daily murder mystery. Cross off suspects, weapons and rooms until one story fits.",
    playMinutes: 5,
    requiresAccount: false,
    freeTier: true,
    icon: "deduction-grid",
    lastVerified: verified,
  },
  {
    slug: "worldle",
    name: "Worldle",
    publisher: "Teuteuf",
    url: "https://worldle.teuteuf.fr/",
    category: "geography",
    description: "Name the country from its outline. Misses tell you the distance and direction.",
    playMinutes: 3,
    requiresAccount: false,
    freeTier: true,
    icon: "silhouette",
    lastVerified: verified,
  },
  {
    slug: "globle",
    name: "Globle",
    publisher: "Trainwreck Labs",
    url: "https://globle-game.com/",
    category: "geography",
    description: "Find the mystery country on a globe that warms up as your guesses get closer.",
    playMinutes: 4,
    requiresAccount: false,
    freeTier: true,
    icon: "globe",
    lastVerified: verified,
  },
  {
    slug: "travle",
    name: "Travle",
    publisher: "Teuteuf",
    url: "https://travle.earth/",
    category: "geography",
    description: "Connect two countries by naming the shortest chain of neighbors between them.",
    playMinutes: 5,
    requiresAccount: false,
    freeTier: true,
    icon: "route",
    lastVerified: verified,
  },
  {
    slug: "tradle",
    name: "Tradle",
    publisher: "OEC",
    url: "https://oec.world/en/games/tradle",
    category: "geography",
    description: "Identify the country from a chart of what it sells to the rest of the world.",
    playMinutes: 4,
    requiresAccount: false,
    freeTier: true,
    icon: "crate",
    lastVerified: verified,
  },
  {
    slug: "flagle",
    name: "Flagle",
    publisher: "Flagle",
    url: "https://www.flagle.io/",
    category: "geography",
    description: "Name the country from its flag in six tries, then try bonus rounds on shape and capital.",
    playMinutes: 3,
    requiresAccount: false,
    freeTier: true,
    icon: "flag",
    lastVerified: verified,
  },
  {
    slug: "timeguessr",
    name: "TimeGuessr",
    publisher: "TimeGuessr",
    url: "https://timeguessr.com/",
    category: "geography",
    description: "Place five historic photos on the map and guess the year each one was taken.",
    playMinutes: 6,
    requiresAccount: false,
    freeTier: true,
    icon: "clock-pin",
    lastVerified: verified,
  },
  {
    slug: "krillion",
    name: "Krillion",
    publisher: "Krillion",
    url: "https://krillion.io/",
    category: "trivia",
    description: "Seven quick trivia prompts where the rarest correct answers score the most.",
    playMinutes: 4,
    requiresAccount: false,
    freeTier: true,
    icon: "depth",
    lastVerified: verified,
  },
  {
    slug: "framed",
    name: "Framed",
    publisher: "Framed",
    url: "https://framed.wtf/",
    category: "trivia",
    description: "Name the movie from single frames, with a new still after every wrong guess.",
    playMinutes: 3,
    requiresAccount: false,
    freeTier: true,
    icon: "film",
    lastVerified: verified,
  },
  {
    slug: "bandle",
    name: "Bandle",
    publisher: "Bandle",
    url: "https://bandle.app/",
    category: "trivia",
    description: "Guess the song as the band joins in, one instrument at a time.",
    playMinutes: 3,
    requiresAccount: false,
    freeTier: true,
    icon: "note",
    lastVerified: verified,
  },
  {
    slug: "immaculate-grid",
    name: "Immaculate Grid",
    publisher: "Sports Reference",
    url: "https://www.sports-reference.com/immaculate-grid/",
    category: "trivia",
    description: "Fill a three-by-three grid with baseball players who fit both the row and column.",
    playMinutes: 8,
    requiresAccount: false,
    freeTier: true,
    icon: "grid-nine",
    lastVerified: verified,
  },
  {
    slug: "catfishing",
    name: "Catfishing",
    publisher: "Catfishing",
    url: "https://catfishing.net/",
    category: "trivia",
    description: "Guess the Wikipedia article from nothing but the list of categories it sits in.",
    playMinutes: 5,
    requiresAccount: false,
    freeTier: true,
    icon: "hook",
    lastVerified: verified,
  },
  {
    slug: "chronophoto",
    name: "Chronophoto",
    publisher: "Chronophoto",
    url: "https://www.chronophoto.app/",
    category: "trivia",
    description: "Five photographs a day. Guess the year each was taken, scored by how close you get.",
    playMinutes: 3,
    requiresAccount: false,
    freeTier: true,
    icon: "camera",
    lastVerified: verified,
  },
  {
    slug: "poeltl",
    name: "Poeltl",
    publisher: "NBPA",
    url: "https://poeltl.nbpa.com/",
    category: "trivia",
    description: "Find the mystery NBA player in eight guesses using team, position, height and age hints.",
    playMinutes: 4,
    requiresAccount: false,
    freeTier: true,
    icon: "ball",
    lastVerified: verified,
  },
];

export function hostOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}
