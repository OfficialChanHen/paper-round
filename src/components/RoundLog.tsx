import { deliveryStreak, milestone } from "@/lib/archive";
import { roundNews, weekdayName, weekRoute, type Stop, type StopState } from "@/lib/round-log";

const shortWeekday = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });

const described: Record<StopState, string> = {
  delivered: "delivered",
  rain: "missed, streak kept",
  missed: "missed",
  waiting: "not delivered yet",
};

const lines = [23, 26.5, 30, 33.5];

/** One day's paper: printed when delivered, blank when the streak was kept without it. */
function Paper({ state, current }: { state: StopState; current: boolean }) {
  const outline = {
    delivered: { fill: "var(--sheet)", stroke: "var(--ink)" },
    rain: { fill: "var(--sheet)", stroke: "var(--ink)" },
    waiting: { fill: "none", stroke: "var(--ink)" },
    missed: { fill: "none", stroke: "var(--rule)" },
  }[state];
  return (
    <svg viewBox="0 0 30 40" aria-hidden="true" className="block w-full">
      <rect
        x="0.75"
        y="0.75"
        width="28.5"
        height="38.5"
        {...outline}
        strokeWidth={current ? 1.8 : 1.2}
        strokeDasharray={state === "waiting" ? "2.6 2" : undefined}
      />
      {state === "delivered" && (
        <>
          <rect x="3.5" y="3.5" width="23" height="4.5" fill={current ? "var(--sunrise)" : "var(--ink)"} />
          <rect x="3.5" y="10" width="23" height="0.8" fill="var(--ink)" />
          <rect x="3.5" y="13" width="19" height="2.6" fill="var(--ink)" />
          <rect x="3.5" y="17" width="13" height="2.6" fill="var(--ink)" />
          {lines.map((y) => (
            <g key={y} fill="var(--control)">
              <rect x="3.5" y={y} width="10.5" height="1.2" />
              <rect x="16" y={y} width="10.5" height="1.2" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

const onRound = (stop?: Stop) => stop?.state === "delivered" || stop?.state === "rain";

interface RoundLogProps {
  days: string[];
  day: string;
  today: string;
  complete: boolean;
}

/** The streak: how many days in a row, and the last seven as a row of papers on the doorstep. */
export function RoundLog({ days, day, today, complete }: RoundLogProps) {
  const { count } = deliveryStreak(days.filter((d) => d <= day), day);
  const stops = weekRoute(days, day, today);
  const reached = milestone(days, day);
  const news = roundNews(stops, day, today);

  return (
    <figure className="round-log border-t-4 border-b border-ink">
      <div className="flex flex-wrap items-end gap-x-3 gap-y-2 pt-2 pb-4">
        <p className="font-display text-[5.5rem] leading-[0.78] font-black tabular-nums">{count}</p>
        <p className="pb-1 font-display text-2xl leading-[0.95] font-extrabold">
          {count === 1 ? "day" : "days"}{" "}
          <br />
          in a row
        </p>
        <div className="ml-auto flex flex-col items-end gap-2 self-start">
          {reached && <p className="stamp">{reached}</p>}
          {complete && (
            <p aria-hidden="true" className="stamp">
              Round complete
            </p>
          )}
        </div>
      </div>
      <ol aria-hidden="true" className="grid grid-cols-7 gap-2">
        {stops.map((stop, i) => {
          const current = stop.day === day;
          const back = onRound(stop) && stop.joined;
          const ahead = onRound(stop) && stops[i + 1]?.joined;
          return (
            <li key={stop.day} data-paper={stop.state} className="relative flex flex-col items-center">
              <Paper state={stop.state} current={current} />
              <span
                className={`mt-1.5 block h-[3px] self-stretch ${onRound(stop) ? "bg-ink" : ""} ${back ? "-ml-1" : "ml-[15%]"} ${ahead ? "-mr-1" : "mr-[15%]"}`}
              />
              <span className={`mt-1 text-sm ${current ? "font-bold text-ink" : "text-ink-soft"}`}>{shortWeekday(stop.day)}</span>
            </li>
          );
        })}
      </ol>
      <ol className="sr-only">
        {stops.map((stop) => (
          <li key={stop.day}>
            {weekdayName(stop.day)}: {described[stop.state]}
          </li>
        ))}
      </ol>
      {news && <figcaption className="py-2 text-sm font-bold">{news}</figcaption>}
    </figure>
  );
}
