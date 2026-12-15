// Plain shapes with inline colors so it also renders inside next/og images.
const INK = "#13203a";
const GREY = "#a3a9b1";
const columns = [34, 82, 130];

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
        <rect x="120" y="53" width="42" height="42" fill="#dfe6f2" />
        <rect x="132" y="62" width="18" height="18" rx="9" fill="#ffb400" />
        <path d="M122 95 V82 L129 76 L136 82 V95 Z M137 95 V78 L145 71 L153 78 V95 Z M154 95 V84 L158 80 L162 84 V95 Z" fill={INK} />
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
