import { deliveryStreak, routeFor, shiftDay } from "@/lib/archive";

const weekday = (day: string, style: "short" | "long") =>
  new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: style });

type HouseState = "delivered" | "rain" | "missed" | "waiting";

const described: Record<HouseState, string> = {
  delivered: "delivered",
  rain: "rain day, streak kept",
  missed: "no delivery",
  waiting: "still to deliver",
};

const heights = [64, 78, 60, 70, 84, 62, 74];
const GROUND = 150;

function House({ state, x, height }: { state: HouseState; x: number; height: number }) {
  const top = GROUND - height;
  const lit = state === "delivered";
  const glass = lit ? "var(--sunrise)" : "var(--rule)";
  return (
    <g transform={`translate(${x} 0)`}>
      <path
        d={`M5 ${GROUND} V${top + 18} L30 ${top} L55 ${top + 18} V${GROUND} Z`}
        fill={lit ? "var(--ink)" : "var(--sheet)"}
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeDasharray={state === "waiting" ? "5 4" : undefined}
      />
      <rect x="13" y={top + 22} width="12" height="12" fill={glass} />
      <rect x="35" y={top + 22} width="12" height="12" fill={glass} />
      <rect x="24" y={GROUND - 19} width="12" height="19" fill={lit ? "var(--cobalt)" : "var(--rule)"} />
      {lit && <rect x="39" y={GROUND - 6} width="13" height="6" rx="3" fill="var(--sheet)" stroke="var(--ink)" />}
      {state === "rain" && (
        <path
          d={`M12 ${top - 22} l-4 11 M26 ${top - 28} l-4 11 M40 ${top - 24} l-4 11 M54 ${top - 18} l-4 11`}
          stroke="var(--cobalt)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

interface StreetPictureProps {
  days: string[];
  day: string;
  today: string;
  /** Share of today's round played, from 0 to 1. The sun climbs with it. */
  progress: number;
  complete: boolean;
}

/** The front page's photo: the last seven days as houses on the delivery route. */
export function StreetPicture({ days, day, today, progress, complete }: StreetPictureProps) {
  const upTo = days.filter((d) => d <= day);
  const { count, rainDays } = deliveryStreak(upTo, day);
  const route = routeFor(count);
  const week = Array.from({ length: 7 }, (_, i) => shiftDay(day, i - 6));
  const stateOf = (d: string): HouseState => {
    if (upTo.includes(d)) return "delivered";
    if (d === today) return "waiting";
    return rainDays.includes(d) ? "rain" : "missed";
  };

  return (
    <figure className="relative">
      {complete && (
        <p aria-hidden="true" className="absolute top-3 left-3 -rotate-6 border-4 border-cobalt bg-paper px-3 font-display text-2xl font-black text-cobalt">
          Round complete
        </p>
      )}
      <svg viewBox="0 0 420 156" aria-hidden="true" className="w-full border border-ink">
        <defs>
          <pattern id="sky-dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1" fill="var(--cobalt)" opacity="0.35" />
          </pattern>
          <pattern id="sun-dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="2.6" fill="var(--sunrise)" />
          </pattern>
        </defs>
        <rect width="420" height="156" fill="url(#sky-dots)" />
        <circle
          cx="300"
          cy="62"
          r="46"
          fill="url(#sun-dots)"
          className="street-sun"
          style={{ transform: `translateY(${Math.round((1 - progress) * 62)}px)` }}
        />
        {week.map((d, i) => (
          <House key={d} state={stateOf(d)} x={i * 60} height={heights[i]} />
        ))}
        <rect y={GROUND} width="420" height="6" fill="var(--ink)" />
      </svg>
      <div aria-hidden="true" className="mt-1 grid grid-cols-7 text-center text-sm text-ink-soft">
        {week.map((d) => (
          <span key={d} className={d === day ? "font-bold text-ink" : ""}>
            {weekday(d, "short")}
          </span>
        ))}
      </div>
      <ol className="sr-only">
        {week.map((d) => (
          <li key={d}>
            {weekday(d, "long")}: {described[stateOf(d)]}
          </li>
        ))}
      </ol>
      <figcaption className="mt-2 text-sm">
        <strong>
          {count === 0 ? "The street is waiting." : `${count} ${count === 1 ? "day" : "days"} delivered on the ${route.name}.`}
        </strong>{" "}
        {route.next && `${route.next.days} more to reach the ${route.next.name}. `}
        One missed day a week counts as rain.
      </figcaption>
    </figure>
  );
}
