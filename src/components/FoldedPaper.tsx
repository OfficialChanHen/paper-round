// Plain shapes with inline colors so it also renders inside next/og images.
const INK = "#13203a";
const GREY = "#a3a9b1";
const columns = [34, 82, 130];
/** Filled squares of the little crossword in the lead picture, as [column, row]. */
const crossword = [[0, 0], [4, 0], [2, 1], [5, 2], [0, 3], [3, 3], [1, 4], [5, 5], [2, 5]];

export function FoldedPaper({ size = 200 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g transform="rotate(5 100 100)">
        <rect x="24" y="22" width="152" height="162" fill="#c9cac6" />
      </g>
      <g transform="rotate(-4 100 100)">
        <rect x="26" y="18" width="150" height="164" fill="#d8d8d3" />
        <rect x="22" y="16" width="152" height="164" fill="#ebebe6" stroke={INK} strokeWidth="1.5" />
        <rect x="34" y="26" width="128" height="15" fill={INK} />
        <rect x="34" y="46" width="128" height="1.5" fill={INK} />
        <rect x="34" y="53" width="82" height="9" fill={INK} />
        <rect x="34" y="66" width="62" height="9" fill={INK} />
        {[82, 87, 92].map((y) => (
          <rect key={y} x="34" y={y} width={y === 92 ? 52 : 76} height="2" fill={GREY} />
        ))}
        <rect x="120" y="53" width="42" height="42" fill="#ffffff" stroke={INK} strokeWidth="1.2" />
        {crossword.map(([col, row]) => (
          <rect key={`${col}-${row}`} x={120 + col * 7} y={53 + row * 7} width="7" height="7" fill={INK} />
        ))}
        <path d="M127 53 V95 M134 53 V95 M141 53 V95 M148 53 V95 M155 53 V95 M120 60 H162 M120 67 H162 M120 74 H162 M120 81 H162 M120 88 H162" stroke={GREY} strokeWidth="0.6" />
        <rect x="22" y="99" width="152" height="1" fill="#bfc0bb" />
        <rect x="22" y="100" width="152" height="5" fill="#dededa" />
        {columns.map((x, col) => (
          <g key={x}>
            <rect x={x} y="112" width="36" height="5" fill={INK} />
            {[122, 127, 132, 137, 142, 147, 152, 157, 162, 167].map((y, row) => (
              <rect key={y} x={x} y={y} width={(row + col * 2) % 5 === 4 ? 22 : 34} height="2" fill={GREY} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
