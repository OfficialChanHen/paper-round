import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { RolledPaper } from "@/components/RolledPaper";

export const alt = "Paper Round: daily web puzzles, one morning round";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "assets/fonts");
const display = readFile(join(fontDir, "BigShoulders-Black.ttf"));
const body = readFile(join(fontDir, "AtkinsonHyperlegibleNext-Regular.ttf"));

const SUN = 460;
const STEP = 18;
const dots: { x: number; y: number; r: number }[] = [];
for (let y = STEP / 2; y < SUN; y += STEP) {
  for (let x = STEP / 2; x < SUN; x += STEP) {
    const r = 6.5 * (1 - Math.hypot(x - SUN / 2, y - SUN / 2) / (SUN / 2));
    if (r > 0.8) dots.push({ x, y, r });
  }
}

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          padding: "64px 72px",
          background: "#13203a",
          color: "#f2f4f7",
          fontFamily: "Atkinson",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, color: "#8fb2ff" }}>Daily web puzzles, one morning round</div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Big Shoulders",
              fontSize: 210,
              lineHeight: 0.82,
            }}
          >
            <span>Paper</span>
            <span>Round</span>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#a9b6cc" }}>
            An independent directory. Every game plays on its own site.
          </div>
        </div>
        <div style={{ display: "flex", position: "absolute", right: 56, top: 70, width: SUN, height: SUN }}>
          {dots.map((d) => (
            <div
              key={`${d.x}-${d.y}`}
              style={{
                position: "absolute",
                left: d.x - d.r,
                top: d.y - d.r,
                width: d.r * 2,
                height: d.r * 2,
                borderRadius: 999,
                background: "#ffb400",
              }}
            />
          ))}
          <div style={{ display: "flex", position: "absolute", left: 30, top: 30 }}>
            <RolledPaper size={400} />
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Big Shoulders", data: await display, weight: 900, style: "normal" },
        { name: "Atkinson", data: await body, weight: 400, style: "normal" },
      ],
    },
  );
}
