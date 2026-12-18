import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { art } from "@/components/section-drawings";
import { categories, games } from "@/data/games";
import { ART_HEIGHT, floatArt } from "@/lib/section-art";

export const alt = "Paper Round: today's daily web puzzles, in one round";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "assets/fonts");
const display = readFile(join(fontDir, "BigShoulders-Black.ttf"));
const body = readFile(join(fontDir, "AtkinsonHyperlegibleNext-Regular.ttf"));

const PAPER = "#f2f4f7";
const INK = "#13203a";
const SOFT = "#4a5670";
const HEAD = { width: 540, height: 104 };
// The headings' drawings, laid out for the box they fill like on the site.
const ART_UNITS = (ART_HEIGHT * HEAD.width) / HEAD.height;
const SCALE = HEAD.height / ART_HEIGHT;

/** The scattered numbers as text boxes: the image renderer can't draw SVG text. */
function Numbers() {
  return floatArt(ART_UNITS).map((f) => (
    <div
      key={f.x}
      style={{
        position: "absolute",
        display: "flex",
        left: (f.x - f.size) * SCALE,
        top: (f.y - f.size * 0.8) * SCALE,
        width: f.size * 2 * SCALE,
        justifyContent: "center",
        fontFamily: "Big Shoulders",
        fontSize: f.size * SCALE,
        lineHeight: 1,
        transform: `rotate(${f.rotate}deg)`,
      }}
    >
      {f.glyph}
    </div>
  ));
}

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: "56px 64px", background: PAPER, color: INK, fontFamily: "Atkinson" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, paddingRight: 48 }}>
          <div style={{ display: "flex", fontSize: 30, color: SOFT }}>The daily puzzle round</div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Big Shoulders", fontSize: 196, lineHeight: 0.84 }}>
            <span>Paper</span>
            <span>Round</span>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: SOFT, lineHeight: 1.35 }}>
            {games.length} daily web games, each played on its official site.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: HEAD.width }}>
          {categories.map((category) => {
            const Art = art[category.id];
            return (
              <div key={category.id} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", position: "relative", height: HEAD.height, alignItems: "flex-end" }}>
                  {category.id === "logic" ? (
                    <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: HEAD.width, height: HEAD.height, opacity: 0.14 }}>
                      <Numbers />
                    </div>
                  ) : (
                    <svg
                      width={HEAD.width}
                      height={HEAD.height}
                      viewBox={`0 0 ${ART_UNITS} ${ART_HEIGHT}`}
                      color={INK}
                      style={{ position: "absolute", left: 0, top: 0, opacity: 0.14 }}
                    >
                      <Art width={ART_UNITS} paper={PAPER} />
                    </svg>
                  )}
                  <div style={{ display: "flex", alignItems: "baseline", fontFamily: "Big Shoulders", fontSize: 50, lineHeight: 1, paddingBottom: 8 }}>
                    <span style={{ fontSize: 74 }}>{category.label[0]}</span>
                    <span>{category.label.slice(1)}</span>
                  </div>
                </div>
                <div style={{ display: "flex", height: 5, background: INK }} />
              </div>
            );
          })}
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
