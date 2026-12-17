/** A phone acting out the steps on a loop: open the menu, pick Add to Home Screen, and the icon lands. */

const X = 8;
const W = 84;

function Page() {
  return (
    <>
      <rect x={X + 6} y="28" width={W - 12} height="9" rx="1" fill="var(--ink)" />
      <rect x={X + 6} y="41" width={W - 12} height="1.5" fill="var(--ink)" />
      {[48, 53, 58, 66, 71, 76, 81].map((y, i) => (
        <rect key={y} x={X + 6} y={y} width={i % 3 === 2 ? 40 : W - 12} height="2.5" rx="1" fill="var(--rule)" />
      ))}
    </>
  );
}

function Tap({ cx, cy, className }: { cx: number; cy: number; className: string }) {
  return <circle cx={cx} cy={cy} r="9" fill="none" stroke="var(--cobalt)" strokeWidth="2.5" className={`install-tap ${className}`} style={{ transformOrigin: `${cx}px ${cy}px` }} />;
}

function Row({ y, chosen, label }: { y: number; chosen?: boolean; label: number }) {
  return (
    <g>
      {chosen && <rect x={X + 4} y={y - 6} width={W - 8} height="13" rx="3" fill="var(--sunrise)" />}
      <rect x={X + 8} y={y - 3.5} width="7" height="7" rx="2" fill="none" stroke="var(--ink)" strokeWidth="1.3" />
      <rect x={X + 19} y={y - 1.2} width={label} height="2.5" rx="1" fill="var(--ink)" opacity={chosen ? 1 : 0.45} />
    </g>
  );
}

function HomeScreen() {
  const slots = Array.from({ length: 12 }, (_, i) => ({ x: X + 9 + (i % 4) * 18, y: 26 + Math.floor(i / 4) * 22 }));
  return (
    <>
      {slots.slice(0, 9).map((s) => (
        <rect key={`${s.x}-${s.y}`} x={s.x} y={s.y} width="12" height="12" rx="3.5" fill="var(--rule)" />
      ))}
      <g className="install-icon" style={{ transformOrigin: `${slots[9].x + 6}px ${slots[9].y + 6}px` }}>
        <rect x={slots[9].x - 1} y={slots[9].y - 1} width="14" height="14" rx="4" fill="#13203a" />
        <path d={`M${slots[9].x + 3.5} ${slots[9].y + 3} h4.5 a2.4 2.4 0 0 1 0 4.8 h-2 v3 h-2.5 z`} fill="#ffb400" />
      </g>
    </>
  );
}

export function InstallIllustration({ platform }: { platform: "ios" | "android" }) {
  const ios = platform === "ios";
  return (
    <svg viewBox="0 0 100 150" aria-hidden="true" className="install-phone mx-auto block h-40 w-auto">
      <rect x="4" y="2" width="92" height="146" rx="16" fill="var(--ink)" />
      <rect x={X} y="6" width={W} height="138" rx="12" fill="var(--paper)" />
      <clipPath id="install-screen">
        <rect x={X} y="6" width={W} height="138" rx="12" />
      </clipPath>
      <g clipPath="url(#install-screen)">
        <g className="install-scene install-scene-a">
          <rect x={X + 6} y="13" width={ios ? W - 12 : W - 22} height="8" rx="4" fill="var(--rule)" />
          <Page />
          {ios ? (
            <>
              <rect x={X} y="124" width={W} height="20" fill="var(--sheet)" />
              {[18, 33, 48, 63, 76].map((x) =>
                x === 48 ? (
                  <path key={x} d="M46 131 H44.5 V138 H51.5 V131 H50 M48 127 V134 M45.8 129 L48 127 L50.2 129" fill="none" stroke="var(--cobalt)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <rect key={x} x={x - 2.5} y="130" width="5" height="5" rx="1" fill="var(--control)" />
                ),
              )}
              <Tap cx={48} cy={132} className="install-tap-a" />
            </>
          ) : (
            <>
              {[13.5, 17, 20.5].map((y) => (
                <circle key={y} cx={X + W - 8} cy={y} r="1.3" fill="var(--ink)" />
              ))}
              <Tap cx={X + W - 8} cy={17} className="install-tap-a" />
            </>
          )}
        </g>
        <g className="install-scene install-scene-b">
          <Page />
          {ios ? (
            <g className="install-sheet-up">
              <rect x={X} y="70" width={W} height="80" rx="10" fill="var(--sheet)" />
              <rect x={X + W / 2 - 8} y="74" width="16" height="2.5" rx="1.2" fill="var(--rule)" />
              <Row y={88} label={40} />
              <Row y={104} label={48} chosen />
              <Row y={120} label={34} />
              <Tap cx={X + W / 2} cy={104} className="install-tap-b" />
            </g>
          ) : (
            <g className="install-menu-down" style={{ transformOrigin: `${X + W - 6}px 12px` }}>
              <rect x={X + 22} y="12" width={W - 26} height="62" rx="4" fill="var(--sheet)" stroke="var(--rule)" />
              <Row y={24} label={30} />
              <Row y={40} label={38} chosen />
              <Row y={56} label={26} />
              <Tap cx={X + 50} cy={40} className="install-tap-b" />
            </g>
          )}
        </g>
        <g className="install-scene install-scene-c">
          <HomeScreen />
        </g>
      </g>
    </svg>
  );
}
