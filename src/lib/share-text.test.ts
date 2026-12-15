import { describe, expect, it } from "vitest";
import { parseShareText } from "./share-text";

const one = (text: string) => {
  const found = parseShareText(text);
  expect(found).toHaveLength(1);
  return found[0];
};

describe("parseShareText", () => {
  it("reads Wordle, including grouped numbers and hard mode", () => {
    expect(one("Wordle 1,234 4/6*\n\n⬛🟨⬛⬛⬛\n🟩🟩🟩🟩🟩")).toEqual({ slug: "wordle", puzzle: "1234", outcome: 4 });
    expect(one("Wordle 1.234 X/6")).toEqual({ slug: "wordle", puzzle: "1234", outcome: "lost" });
  });

  it("counts Connections mistakes", () => {
    expect(one("Connections\nPuzzle #512\n🟨🟨🟨🟨\n🟦🟦🟪🟦\n🟩🟩🟩🟩\n🟦🟦🟦🟦\n🟪🟪🟪🟪")).toEqual({
      slug: "connections", puzzle: "512", outcome: 1,
    });
  });

  it("reads an unfinished Connections grid as lost", () => {
    expect(one("Connections\nPuzzle #500\n🟨🟩🟨🟨\n🟦🟦🟪🟦\n🟩🟨🟩🟩\n🟪🟪🟦🟪").outcome).toBe("lost");
  });

  it("does not file the Sports Edition as Connections", () => {
    expect(parseShareText("Connections: Sports Edition\nPuzzle #412\n🟨🟨🟨🟨")).toEqual([]);
  });

  it("counts Strands hints", () => {
    expect(one("Strands #713\n“On the menu”\n💡🔵🔵🟡\n🔵💡🔵")).toEqual({ slug: "strands", puzzle: "713", outcome: 2 });
    expect(one("Strands #713\n“On the menu”\n🔵🔵🟡🔵").outcome).toBe(0);
  });

  it("scores Quordle by its last solved board", () => {
    expect(one("🙂 Daily Quordle 1560\n5️⃣7️⃣\n4️⃣9️⃣\nm-w.com/games/quordle/")).toEqual({
      slug: "quordle", puzzle: "1560", outcome: 9,
    });
    expect(one("🙂 Daily Quordle 1491\n5️⃣7️⃣\n8️⃣🟥\nm-w.com/games/quordle/").outcome).toBe("lost");
  });

  it("reads Nerdle, Worldle and Bandle", () => {
    expect(one("nerdlegame 1034 4/6\n\n⬛🟪")).toEqual({ slug: "nerdle", puzzle: "1034", outcome: 4 });
    expect(
      one("#Worldle #1716 (03.10.2026) 4/6 (100%)\n🔥 Current Win Streak: 9 days\n🟩🟩🟩🟩🟩🎉\nhttps://worldle.teuteuf.fr"),
    ).toEqual({ slug: "worldle", puzzle: "1716", outcome: 4 });
    expect(
      one("Bandle #1180 x/6\n⬛⬛⬛⬛⬛⬛\nFound: 12/14 (85.7%)\n#Bandle #Heardle #Wordle \n\nhttps://bandle.app/"),
    ).toEqual({ slug: "bandle", puzzle: "1180", outcome: "lost" });
  });

  it("scores Framed by the position of the green frame", () => {
    const tail = "\n\nhttps://framed.wtf/\nFramed - The daily movie guessing game";
    expect(one(`Framed #1234\n🎥 🟥 🟥 🟩 ⬛ ⬛ ⬛${tail}`)).toEqual({ slug: "framed", puzzle: "1234", outcome: 3 });
    expect(one(`Framed #1234\n🎥 🟥 🟥 🟥 🟥 🟥 🟥${tail}`).outcome).toBe("lost");
  });

  it("splits several results pasted together", () => {
    const found = parseShareText("Wordle 1,234 3/6\n🟩🟩🟩🟩🟩\nFramed #9\n🎥 🟩 ⬛ ⬛ ⬛ ⬛ ⬛\r\nnerdlegame 77 5/6");
    expect(found.map((r) => [r.slug, r.outcome])).toEqual([["wordle", 3], ["framed", 1], ["nerdle", 5]]);
  });

  it("marks a game played by name or link when no score can be read", () => {
    expect(one("Tradle #900")).toEqual({ slug: "tradle", puzzle: null, outcome: null });
    expect(one("https://www.nytimes.com/games/wordle/index.html").outcome).toBeNull();
  });

  const samples: [string, string, string | null, number | "lost"][] = [
    ["#Tradle #761 5/6\n🟩🟩🟨⬜⬜\nhttps://games.oec.world/en/tradle", "tradle", "761", 5],
    ["#Flagle #773 (04.04.2024) X/6\n🟥🟥🟥\nhttps://www.flagle.io", "flagle", "773", "lost"],
    ["#waffle807 5/5\n\n🟩🟩🟩🟩🟩\n\n🔥 streak: 1\nwafflegame.net", "waffle", "807", 5],
    ["#waffle629 X/5\n\n💔 streak: 0\nwafflegame.net", "waffle", "629", "lost"],
    ["I played contexto.me #556 and got it in 57 guesses.\n\n🟩🟩 11", "contexto", "556", 57],
    ["Poople #423 6/5\n⬜⬜⬜⬜\n🟫🟫🟫🟫\n\nhttps://poople.io/", "poople", "423", 1],
    ["[Bracket City]\nApril 30, 2025\n\nhttps://www.theatlantic.com/games/bracket-city/\n\nRank: 💼 (Power Broker)\n❌ Wrong guesses: 4\n\nTotal Score: 92.0", "bracket-city", "april302025", 92],
    ["Queens #951 | 0:20 with no mistakes & no hints\nFirst 👑s: 🟥 🟪 🟧\nlnkd.in/queens.", "queens", "951", 20],
    ["Queens #561\n1:42 👑\nlnkd.in/queens.", "queens", "561", 102],
    ["Queens Nr. 323 | 0:58 und fehlerfrei\nlnkd.in/queens.", "queens", "323", 58],
    ["Zip #210 | 0:23 🏁\nWith 1 backtrack 🛑\nlnkd.in/zip.", "zip", "210", 23],
    ["Tango #380 | 0:58 and flawless 🌗\nlnkd.in/tango.", "tango", "380", 58],
    ["I solved the daily Clues by Sam (Sep 9th 2025) in 05:46\n🟩🟩🟩🟩\nhttps://cluesbysam.com", "clues-by-sam", "sep9th2025", 6],
    ["I solved the daily #CluesBySam, Oct 17th 2026 (Tricky), in less than 20 minutes\n🟩🟩🟡🟩", "clues-by-sam", "oct17th2026", 20],
    ["THE CASE OF THE PENCIL\nMurdle for 12/8/2023\n\n👤🔪🏡     🕰️\n✅✅✅     3️⃣:2️⃣0️⃣\n\n⚖️\n👤\n\nhttps://murdle.com", "murdle", "12/8/2023", 200],
    ["Murdle for 10/31/2023\n\n👤🔪🏡❓     🕰\n✅✅❌✅     3️⃣:1️⃣7️⃣\n\n⚖️\n❌\n\nhttps://murdle.com", "murdle", "10/31/2023", "lost"],
    ["🌎 Nov 10, 2026 🌍\n🔥 2 | Avg. Guesses: 9\n⬜⬜🟧🟨🟨🟨🟧🟧\n🟥🟩 = 10\n\nhttps://globle-game.com\n#globle", "globle", "nov102026", 10],
    ["#travle #484 +0 (Perfect)\n✅✅✅✅\nhttps://travle.earth", "travle", "484", 0],
    ["#travle #484 (4 away)\n🟧🟧🟥\nhttps://travle.earth", "travle", "484", "lost"],
    ["TimeGuessr #268 33,990/50,000\n🌎🟩⬛️⬛️ 📅🟩⬛⬛\nhttps://timeguessr.com", "timeguessr", "268", 33990],
    ["TimeGuessr #1222 — 41,561/50,000\n\n1️⃣ 🏆9,258 · 📅 4y · 🌍 1.4km", "timeguessr", "1222", 41561],
    ["Krillion #119 🦐\n265\n\n🦑🏮🐟⬛🦑⬛🐟\n\nhttps://krillion.io", "krillion", "119", 265],
    ["⚾️ Immaculate Grid 954 7/9:\nRarity: 412\n🟩🟩⬜️", "immaculate-grid", "954", 7],
    ["catfishing.net\n#831 - 8.5/10 🎉\n🐈🐈🐈🥚🐟", "catfishing", "831", 8.5],
    ["I got a score of 2952 on today's Chronophoto: 1/4/2024\nRound 1: 290 https://www.chronophoto.app/daily.html", "chronophoto", "1/4/2024", 2952],
    ["Poeltl #2 - 3/8\n\n⬛⬛🟩⬛🟨🟨⬛🟨", "poeltl", "2", 3],
    ["RNGdle 🎲 111883\n\n🟧 ANOMALY • Top 4%\n\n🟦 🏰 Contiguous Full House\n+13 more\n\n41 731 EP\nhttps://rngdle.com/", "rngdle", "111883", 41731],
  ];
  it.each(samples)("reads %j", (text, slug, puzzle, outcome) => {
    expect(one(text)).toEqual({ slug, puzzle, outcome });
  });

  it("ticks Spelling Bee without a score, because the game has no share result", () => {
    expect(one("Spelling Bee\nGenius 🐝\n142 points, 31 words")).toEqual({ slug: "spelling-bee", puzzle: null, outcome: null });
  });

  it("keeps each Pips level apart", () => {
    expect(parseShareText("Pips #88 Easy 🟢\n0:51\nPips #88 Hard 🔴\n12:40")).toEqual([
      { slug: "pips", puzzle: "88", outcome: 51, level: "Easy" },
      { slug: "pips", puzzle: "88", outcome: 760, level: "Hard" },
    ]);
  });

  it("prefers the newer puzzle when a game is pasted twice", () => {
    expect(one("Wordle 1,700 3/6\nWordle 1,701 5/6")).toEqual({ slug: "wordle", puzzle: "1701", outcome: 5 });
  });

  it("does not count Globle: Capitals as Globle", () => {
    expect(parseShareText("🌎 Nov 10, 2026 🌍\n🟥🟩 = 10\n\nhttps://globle-capitals.com")).toEqual([]);
  });

  it("ignores a Paper Round share, which may be someone else's", () => {
    expect(parseShareText("Paper Round, December 15\nWordle never saw it coming\n\n📰 Wordle 3/6")).toEqual([]);
  });

  it("ignores text that isn't a result", () => {
    expect(parseShareText("")).toEqual([]);
    expect(parseShareText("did you see the queens on tv? 4/6 stars")).toEqual([]);
  });
});
