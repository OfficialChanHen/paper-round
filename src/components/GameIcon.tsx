import type { IconKind } from "@/data/games";
import type { ReactNode } from "react";

const square = (x: number, y: number, s: number, filled = false) => (
  <rect
    key={`${x}-${y}`}
    x={x}
    y={y}
    width={s}
    height={s}
    rx={1}
    fill={filled ? "currentColor" : "none"}
  />
);

const shapes: Record<IconKind, ReactNode> = {
  "letter-row": [3, 12.5, 22].map((x, i) => square(x, 12, 7, i === 1)),
  "four-groups": [
    [5, 5],
    [17, 5],
    [5, 17],
    [17, 17],
  ].map(([x, y], i) => square(x, y, 10, i === 0)),
  "word-search": (
    <>
      {[6, 13, 20].flatMap((y) => [6, 13, 20].map((x) => <circle key={`${x}${y}`} cx={x + 3} cy={y + 3} r={1.2} fill="currentColor" stroke="none" />))}
      <path d="M8 9 L16 16 L23 16 L23 23" strokeWidth={3} />
    </>
  ),
  hive: (
    <>
      <path d="M16 9 l6 3.5 v7 l-6 3.5 l-6 -3.5 v-7 z" fill="currentColor" />
      <path d="M16 2 l3 1.75 v3.5 M26 8 v4 M26 20 v4 M16 30 l-3 -1.75 M6 20 v4 M6 8 v4" />
    </>
  ),
  "four-boards": [
    [4, 4],
    [18, 4],
    [4, 18],
    [18, 18],
  ].map(([x, y]) => (
    <g key={`${x}${y}`}>
      <rect x={x} y={y} width={10} height={10} rx={1} />
      <path d={`M${x} ${y + 5} h10 M${x + 5} ${y} v10`} />
    </g>
  )),
  waffle: (
    <>
      <rect x={4} y={4} width={24} height={24} rx={2} />
      <path d="M4 12 h24 M4 20 h24 M12 4 v24 M20 4 v24" />
      {square(13, 13, 6, true)}
    </>
  ),
  "ranked-list": (
    <>
      <path d="M6 8 h20" strokeWidth={4} />
      <path d="M6 16 h14" strokeWidth={4} />
      <path d="M6 24 h8" strokeWidth={4} />
    </>
  ),
  equation: (
    <>
      <path d="M5 12 h8 M9 8 v8 M19 10 h8 M19 14 h8 M5 22 h8 M19 20 l8 4 M27 20 l-8 4" />
    </>
  ),
  dominoes: (
    <>
      <rect x={4} y={9} width={24} height={12} rx={2} />
      <path d="M16 9 v12" />
      <circle cx={10} cy={15} r={1.6} fill="currentColor" stroke="none" />
      <circle cx={20} cy={12.5} r={1.6} fill="currentColor" stroke="none" />
      <circle cx={24} cy={17.5} r={1.6} fill="currentColor" stroke="none" />
    </>
  ),
  crown: <path d="M5 23 L5 10 L11 16 L16 7 L21 16 L27 10 L27 23 Z" fill="currentColor" />,
  path: (
    <>
      <path d="M7 7 H25 V16 H7 V25 H25" strokeWidth={3} />
      <circle cx={7} cy={7} r={2.5} fill="currentColor" stroke="none" />
      <circle cx={25} cy={25} r={2.5} fill="currentColor" stroke="none" />
    </>
  ),
  magnifier: (
    <>
      <circle cx={13} cy={13} r={7} />
      <path d="M18 18 L27 27" strokeWidth={4} />
    </>
  ),
  dice: (
    <>
      <rect x={5} y={5} width={22} height={22} rx={4} />
      {[
        [11, 11],
        [21, 11],
        [16, 16],
        [11, 21],
        [21, 21],
      ].map(([cx, cy]) => (
        <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={1.8} fill="currentColor" stroke="none" />
      ))}
    </>
  ),
  silhouette: <path d="M7 10 L13 6 L19 8 L25 6 L26 14 L22 18 L23 25 L15 26 L12 21 L6 19 Z" fill="currentColor" />,
  globe: (
    <>
      <circle cx={16} cy={16} r={11} />
      <path d="M5 16 h22 M16 5 c-6 6 -6 16 0 22 c6 -6 6 -16 0 -22" />
    </>
  ),
  route: (
    <>
      <circle cx={7} cy={24} r={3} fill="currentColor" stroke="none" />
      <circle cx={25} cy={8} r={3} fill="currentColor" stroke="none" />
      <path d="M7 24 C7 14 25 18 25 8" strokeDasharray="3 3" />
    </>
  ),
  crate: (
    <>
      <path d="M4 11 L16 5 L28 11 L28 23 L16 29 L4 23 Z" />
      <path d="M4 11 L16 17 L28 11 M16 17 V29" />
    </>
  ),
  film: (
    <>
      <rect x={5} y={4} width={22} height={24} rx={2} />
      <path d="M10 4 v24 M22 4 v24 M10 16 h12" />
      <path d="M5 9 h5 M5 14 h5 M5 19 h5 M5 24 h5 M22 9 h5 M22 14 h5 M22 19 h5 M22 24 h5" />
    </>
  ),
  note: (
    <>
      <path d="M12 23 V7 L26 4 V20" />
      <circle cx={9} cy={23} r={3.5} fill="currentColor" stroke="none" />
      <circle cx={23} cy={20} r={3.5} fill="currentColor" stroke="none" />
    </>
  ),
  "grid-nine": [5, 13, 21].flatMap((y) => [5, 13, 21].map((x) => square(x, y, 6, x === 13 && y === 13))),
  depth: (
    <>
      <path d="M4 8 c4 -3 8 3 12 0 s8 3 12 0" />
      <path d="M16 12 V27 M11 22 L16 27 L21 22" strokeWidth={3} />
    </>
  ),
};

export function GameIcon({ kind, className }: { kind: IconKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {shapes[kind]}
    </svg>
  );
}
