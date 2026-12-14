import { ImageResponse } from "next/og";
import { games } from "@/data/games";

export const alt = "Paper Round: today's daily puzzle games in one place";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#13203a",
          color: "#f2f4f7",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, color: "#8fb2ff" }}>
          {`${games.length} daily web games, one morning round`}
        </div>
        <div style={{ display: "flex", fontSize: 168, fontWeight: 800, lineHeight: 0.9, color: "#ffb400" }}>
          Paper Round
        </div>
        <div style={{ display: "flex", fontSize: 32 }}>
          An independent directory. Every game plays on its own site.
        </div>
      </div>
    ),
    size,
  );
}
