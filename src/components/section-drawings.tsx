import type { CSSProperties } from "react";
import type { Category } from "@/data/games";
import { filmArt, floatArt, routeArt, routeProgress, SHELF, shelfArt, type Book, type FilmIcon } from "@/lib/section-art";

/** The section drawings as plain SVG parts, shared by the page headings and the share image. */

export interface ArtProps {
  /** Width of the drawing in its own units, matched to the box it fills so nothing is cut off. */
  width: number;
  /** Fill for holes and city rings; a plain color where CSS variables don't resolve (share images). */
  paper?: string;
}

/** Each part starts its entrance a little later the further right it sits. */
const delay = (x: number, width: number) => ({ "--delay": `${Math.round((x / width) * 260)}ms` }) as CSSProperties;

function Route({ width, paper = "var(--paper)" }: ArtProps) {
  const route = routeArt(width);
  const along = routeProgress(route);
  return (
    <>
      <polyline
        className="art-draw"
        pathLength={1}
        points={route.map((s) => `${s.x},${s.y}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {route.map((s, i) => (
        <circle
          key={s.x}
          className="art-stop"
          style={{ "--at": along[i], transformOrigin: `${s.x}px ${s.y}px` } as CSSProperties}
          cx={s.x}
          cy={s.y}
          r={s.city ? 4.5 : 2.5}
          fill={s.city ? paper : "currentColor"}
          stroke="currentColor"
          strokeWidth={s.city ? 2 : 0}
        />
      ))}
    </>
  );
}

function Floating({ width }: ArtProps) {
  return floatArt(width).map((f) => (
    <g key={f.x} className="art-drift" style={delay(f.x, width)}>
      <text
        x={f.x}
        y={f.y}
        transform={`rotate(${f.rotate} ${f.x} ${f.y - f.size * 0.35})`}
        textAnchor="middle"
        fill="currentColor"
        className="font-display"
        fontSize={f.size}
        fontWeight="900"
      >
        {f.glyph}
      </text>
    </g>
  ));
}

function Shelf({ width }: ArtProps) {
  const { top, base, board } = SHELF;
  const shelf = shelfArt(width);
  const groups = new Map<number, Book[]>();
  for (const book of shelf.books) groups.set(book.group, [...(groups.get(book.group) ?? []), book]);
  return (
    <>
      <g fill="currentColor">
        <rect x={0} y={top - 2.5} width={width} height={2.5} />
        <rect x={0} y={base} width={width} height={3.5} />
        {[...shelf.bays.map((bay) => bay.x), width - board].map((x) => (
          <rect key={x} x={x} y={top - 2.5} width={board} height={base - top + 6} />
        ))}
      </g>
      {[...groups.entries()].map(([group, books]) => (
        <g key={group} className="art-drift" style={delay(books[0].x, width)} fill="currentColor" fillOpacity={0.3} stroke="currentColor" strokeWidth={1.2}>
          {books.map((b, i) => (
            <g key={i} transform={b.rotate ? `rotate(${b.rotate} ${b.pivot[0]} ${b.pivot[1]})` : undefined}>
              <rect x={b.x + 0.6} y={b.y + 0.6} width={b.width - 1.2} height={b.height - 1.2} />
              {b.pose !== "lying" && b.height > 22 && (b.group + i) % 2 === 0 && (
                <path d={`M${b.x + 0.6} ${b.y + 4} H${b.x + b.width - 0.6} M${b.x + 0.6} ${b.y + 6.5} H${b.x + b.width - 0.6}`} strokeWidth={0.8} />
              )}
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

const pictures: Record<FilmIcon, React.ReactNode> = {
  note: (
    <>
      <path d="M6 12 V3.5 L13 2 V10" />
      <circle cx="4.4" cy="12" r="1.8" fill="currentColor" />
      <circle cx="11.4" cy="10" r="1.8" fill="currentColor" />
    </>
  ),
  camera: (
    <>
      <rect x="2" y="5" width="12" height="8" rx="1" />
      <circle cx="8" cy="9" r="2.4" />
      <path d="M5.5 5 L6.6 3 H9.4 L10.5 5" />
    </>
  ),
  ball: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M2.5 8 H13.5 M8 2.5 V13.5 M4 4 Q8 8 4 12 M12 4 Q8 8 12 12" />
    </>
  ),
  question: (
    <>
      <path d="M5.5 6 A2.5 2.5 0 1 1 9 8.3 C8.2 8.7 8 9.3 8 10" />
      <circle cx="8" cy="12.6" r="0.9" fill="currentColor" />
    </>
  ),
};

function Film({ width, paper = "var(--paper)" }: ArtProps) {
  const { frame, frames } = filmArt(width);
  const holes = Array.from({ length: Math.floor((width + frame - 4) / 8) }, (_, i) => -frame + i * 8 + 2);
  return (
    <g className="art-advance" style={{ "--frame": `${frame}px` } as CSSProperties}>
      <rect x={-frame} y="3" width={width + frame} height="34" fill="currentColor" />
      {holes.map((x) => (
        <g key={x} fill={paper}>
          <rect x={x} y="6" width="4" height="3" rx="0.5" />
          <rect x={x} y="31" width="4" height="3" rx="0.5" />
        </g>
      ))}
      {[{ x: -frame, icon: frames.at(-1)!.icon }, ...frames].map((f) => (
        <g key={f.x}>
          <rect x={f.x + 4} y="11.5" width={frame - 8} height="17" fill={paper} />
          <g transform={`translate(${f.x + frame / 2 - 7} 13) scale(0.875)`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            {pictures[f.icon]}
          </g>
        </g>
      ))}
    </g>
  );
}

export const art: Record<Category, (props: ArtProps) => React.ReactNode> = { geography: Route, logic: Floating, words: Shelf, trivia: Film };
