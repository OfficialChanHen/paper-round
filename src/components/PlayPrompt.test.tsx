import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PlayPrompt } from "@/components/PlayPrompt";
import { games } from "@/data/games";

const prompt = (slug: string) => {
  const game = games.find((g) => g.slug === slug)!;
  return renderToStaticMarkup(<PlayPrompt game={game} onMarkPlayed={() => {}} onPasteScore={() => {}} onDismiss={() => {}} />);
};

describe("PlayPrompt", () => {
  it("offers to paste a score for a game that has one", () => {
    expect(prompt("wordle")).toContain("Paste score");
  });

  it("only offers to tick off a game with no share result", () => {
    expect(prompt("spelling-bee")).toContain("Mark played");
    expect(prompt("spelling-bee")).not.toContain("Paste score");
  });
});
