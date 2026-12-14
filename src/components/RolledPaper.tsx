// Plain SVG with inline colors so it also renders inside next/og images.
const lines = [
  [42, 84, 58],
  [42, 94, 50],
  [42, 104, 60],
  [42, 114, 44],
  [134, 84, 26],
  [134, 94, 22],
  [134, 104, 28],
  [134, 114, 18],
];

export function RolledPaper({ size = 200 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g transform="rotate(-34 100 100)">
        <rect x="26" y="70" width="148" height="60" rx="6" fill="#eef1f5" stroke="#13203a" strokeWidth="3" />
        {lines.map(([x, y, w]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height="4" rx="2" fill="#9aa5b8" />
        ))}
        <rect x="108" y="70" width="18" height="60" fill="#ffb400" stroke="#13203a" strokeWidth="3" />
        <ellipse cx="174" cy="100" rx="11" ry="30" fill="#dfe5ee" stroke="#13203a" strokeWidth="3" />
        <ellipse cx="174" cy="100" rx="6" ry="18" fill="none" stroke="#9aa5b8" strokeWidth="2" />
        <ellipse cx="174" cy="100" rx="2.5" ry="7" fill="none" stroke="#9aa5b8" strokeWidth="2" />
      </g>
    </svg>
  );
}
