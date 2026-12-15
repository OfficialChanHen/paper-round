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

  it("recognizes other games by name or link without inventing a score", () => {
    expect(one("Tradle #900 3/6")).toEqual({ slug: "tradle", puzzle: null, outcome: null });
    expect(one("I played https://contexto.me #700 and got it in 45 guesses.").slug).toBe("contexto");
    expect(one("https://www.nytimes.com/games/wordle/index.html").outcome).toBeNull();
  });

  it("ignores text that isn't a result", () => {
    expect(parseShareText("")).toEqual([]);
    expect(parseShareText("did you see the queens on tv? 4/6 stars")).toEqual([]);
  });
});
