"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Category } from "@/data/games";
import { prefersReducedMotion } from "@/lib/motion";
import { ART_HEIGHT, ART_WIDTH, FRAME, filmArt, floatArt, routeArt, routeProgress, wordArt, type FilmIcon, type WordIcon } from "@/lib/section-art";

const route = routeArt();
const along = routeProgress(route);
const floating = floatArt();
const words = wordArt();
const film = filmArt();

/** Each part starts its entrance a little later the further right it sits. */
const delay = (x: number) => ({ "--delay": `${Math.round((x / ART_WIDTH) * 260)}ms` }) as CSSProperties;

function Route() {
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
          fill={s.city ? "var(--paper)" : "currentColor"}
          stroke="currentColor"
          strokeWidth={s.city ? 2 : 0}
        />
      ))}
    </>
  );
}

function Floating() {
  return floating.map((f) => (
    <g key={f.x} className="art-drift" style={delay(f.x)}>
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

const wordPictures: Record<WordIcon, React.ReactNode> = {
  crossword: (
    <>
      <rect x="3" y="3" width="18" height="18" />
      <path d="M9 3 V21 M15 3 V21 M3 9 H21 M3 15 H21" />
      <rect x="9" y="3" width="6" height="6" fill="currentColor" />
      <rect x="3" y="15" width="6" height="6" fill="currentColor" />
      <rect x="15" y="9" width="6" height="6" fill="currentColor" />
    </>
  ),
  book: <path d="M12 6.5 C9.5 4.8 6.5 4.5 3 5 V19 C6.5 18.5 9.5 18.8 12 20.5 C14.5 18.8 17.5 18.5 21 19 V5 C17.5 4.5 14.5 4.8 12 6.5 Z M12 6.5 V20.5" />,
  pencil: (
    <>
      <path d="M15.5 4.5 L19.5 8.5 L8.5 19.5 L3.5 20.5 L4.5 15.5 Z" />
      <path d="M13.5 6.5 L17.5 10.5" />
    </>
  ),
  bubble: (
    <>
      <path d="M4 5 H20 V16 H11 L6.5 20 V16 H4 Z" />
      <path d="M7.5 9 H16.5 M7.5 12.5 H13.5" />
    </>
  ),
  quotes: (
    <path
      d="M4 11 C4 7.5 6 5.5 9 5 L9.5 6.8 C7.8 7.4 7 8.6 7 10 H10 V17 H4 Z M14 11 C14 7.5 16 5.5 19 5 L19.5 6.8 C17.8 7.4 17 8.6 17 10 H20 V17 H14 Z"
      fill="currentColor"
    />
  ),
  hive: (
    <path d="M8 3.5 L11.5 5.5 V9.5 L8 11.5 L4.5 9.5 V5.5 Z M16 3.5 L19.5 5.5 V9.5 L16 11.5 L12.5 9.5 V5.5 Z M12 11 L15.5 13 V17 L12 19 L8.5 17 V13 Z" />
  ),
  tiles: (
    <>
      <rect x="1.5" y="8.5" width="6" height="7" rx="1" />
      <rect x="9" y="8.5" width="6" height="7" rx="1" fill="currentColor" />
      <rect x="16.5" y="8.5" width="6" height="7" rx="1" />
    </>
  ),
  magnifier: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="M14.5 14.5 L20.5 20.5 M7.5 10 H12.5" />
    </>
  ),
};

function Words() {
  return words.map((w) => (
    <g key={w.x} transform={`translate(${w.x - 12} 8)`}>
      <g
        className="art-pop"
        style={{ ...delay(w.x), transformOrigin: `${w.x}px 20px` }}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {wordPictures[w.icon]}
      </g>
    </g>
  ));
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

function Film() {
  return (
    <g className="art-advance">
      <rect x={-FRAME} y="3" width={ART_WIDTH + FRAME * 2} height="34" fill="currentColor" />
      {Array.from({ length: (ART_WIDTH + FRAME * 2) / 8 }, (_, i) => -FRAME + i * 8 + 2).map((x) => (
        <g key={x} fill="var(--paper)">
          <rect x={x} y="6" width="4" height="3" rx="0.5" />
          <rect x={x} y="31" width="4" height="3" rx="0.5" />
        </g>
      ))}
      {[{ x: -FRAME, icon: film.at(-1)!.icon }, ...film].map((f) => (
        <g key={f.x}>
          <rect x={f.x + 4} y="11.5" width={FRAME - 8} height="17" fill="var(--paper)" />
          <g transform={`translate(${f.x + FRAME / 2 - 7} 13) scale(0.875)`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            {pictures[f.icon]}
          </g>
        </g>
      ))}
    </g>
  );
}

const art: Record<Category, () => React.ReactNode> = { geography: Route, logic: Floating, words: Words, trivia: Film };

interface SectionArtProps {
  kind: Category;
  className?: string;
  /** Moves once when it first scrolls into view. The faint copy behind the title stays still. */
  animate?: boolean;
}

export function SectionArt({ kind, className = "", animate = false }: SectionArtProps) {
  const ref = useRef<SVGSVGElement>(null);
  const Art = art[kind];

  // Set before paint so the drawing never shows finished and then restarts.
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!animate || !svg || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    // Time the drawing to the part on screen, so a phone sees the whole route arrive too.
    const shown = Math.min(1, svg.clientWidth / ((ART_WIDTH * svg.clientHeight) / ART_HEIGHT || ART_WIDTH));
    svg.style.setProperty("--draw", `${Math.round(800 / Math.max(shown, 0.1))}ms`);
    svg.dataset.art = "waiting";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      svg.dataset.art = "play";
      observer.disconnect();
    }, { threshold: 0.6 });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [animate]);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      preserveAspectRatio="xMinYMid slice"
      aria-hidden="true"
      focusable="false"
      data-section-art={animate ? kind : undefined}
      className={`block w-full overflow-hidden ${className}`}
    >
      <Art />
    </svg>
  );
}
