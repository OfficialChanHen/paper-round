"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Category } from "@/data/games";
import { prefersReducedMotion } from "@/lib/motion";
import { ART_HEIGHT, ART_WIDTH, FRAME, filmArt, hangingArt, routeArt, routeProgress, typeArt, wirePath, type FilmIcon } from "@/lib/section-art";

const route = routeArt();
const along = routeProgress(route);
const hanging = hangingArt();
const type = typeArt();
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

function Hanging() {
  return (
    <>
      <path d={wirePath()} fill="none" stroke="currentColor" strokeWidth="2" />
      {hanging.map((h) => (
        <g key={h.x} className="art-swing" style={{ ...delay(h.x), transformOrigin: `${h.x}px ${h.top}px` }}>
          <line x1={h.x} x2={h.x} y1={h.top} y2={h.top + h.length} stroke="currentColor" strokeWidth="1.6" />
          <text x={h.x} y={h.top + h.length + 15} textAnchor="middle" fill="currentColor" className="font-display" fontSize="17" fontWeight="900">
            {h.glyph}
          </text>
        </g>
      ))}
    </>
  );
}

function Type() {
  return (
    <text className="art-type font-display" x="2" y="32" fill="currentColor" fontSize={type.size} fontWeight="900" letterSpacing="1">
      {type.text}
    </text>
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

const art: Record<Category, () => React.ReactNode> = { geography: Route, logic: Hanging, words: Type, trivia: Film };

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
