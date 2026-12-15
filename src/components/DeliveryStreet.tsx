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

const heights = [64, 74, 60, 69, 78, 62, 71];

function House({ state, height }: { state: HouseState; height: number }) {
  const top = 100 - height;
  const lit = state === "delivered";
  return (
    <svg viewBox="0 0 60 104" aria-hidden="true" className="w-full">
      {state === "rain" && (
        <path d="M14 4 l-3 8 M28 2 l-3 8 M42 4 l-3 8 M52 10 l-3 8" stroke="var(--cobalt)" strokeWidth="2.5" strokeLinecap="round" />
      )}
      <path
        d={`M6 100 V${top + 14} L30 ${top - 4} L54 ${top + 14} V100 Z`}
        fill={lit ? "var(--ink)" : "var(--sheet)"}
        stroke="var(--ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeDasharray={state === "waiting" ? "5 4" : undefined}
      />
      <rect x="14" y={top + 17} width="12" height="12" fill={lit ? "var(--sunrise)" : "var(--rule)"} />
      <rect x="34" y={top + 17} width="12" height="12" fill={lit ? "var(--sunrise)" : "var(--rule)"} />
      <rect x="24" y="82" width="12" height="18" fill={lit ? "var(--cobalt)" : "var(--rule)"} />
      {lit && <rect x="38" y="94" width="14" height="6" rx="3" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />}
    </svg>
  );
}

export function DeliveryStreet({ days, today }: { days: string[]; today: string }) {
  const { count, rainDays } = deliveryStreak(days, today);
  const route = routeFor(count);
  const week = Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6));
  const stateOf = (day: string): HouseState => {
    if (days.includes(day)) return "delivered";
    if (day === today) return "waiting";
    return rainDays.includes(day) ? "rain" : "missed";
  };

  return (
    <section aria-labelledby="street-title" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="street-title" className="font-display text-3xl font-black sm:text-4xl">
          {count === 0 ? "Your street is waiting" : `${count} ${count === 1 ? "day" : "days"} delivered on the ${route.name}`}
        </h2>
        {route.next && (
          <p className="text-ink-soft">
            {route.next.days} more to reach the {route.next.name}
          </p>
        )}
      </div>
      <ol className="mt-4 grid grid-cols-7 items-end gap-1 border-b-4 border-ink sm:gap-4">
        {week.map((day, i) => (
          <li key={day}>
            <House state={stateOf(day)} height={heights[i]} />
            <span className="sr-only">
              {weekday(day, "long")}: {described[stateOf(day)]}
            </span>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="mt-2 grid grid-cols-7 gap-1 text-center text-sm text-ink-soft sm:gap-4">
        {week.map((day) => (
          <span key={day} className={day === today ? "font-bold text-ink" : ""}>
            {day === today ? "Today" : weekday(day, "short")}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm text-ink-soft">
        Play any game to deliver that day. One missed day a week counts as rain and keeps your streak.
      </p>
    </section>
  );
}
