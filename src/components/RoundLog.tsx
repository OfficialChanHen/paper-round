import { deliveryStreak, promotion, routeFor } from "@/lib/archive";
import { roundNews, weekdayName, weekRoute, type Stop, type StopState } from "@/lib/round-log";

const shortWeekday = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });

const described: Record<StopState, string> = {
  delivered: "delivered",
  rain: "missed, streak kept",
  missed: "missed",
  waiting: "not delivered yet",
};

const STEP = 60;
const Y = 14;
const x = (i: number) => STEP / 2 + i * STEP;

function Segment({ from, stop }: { from: number; stop: Stop }) {
  const props = { x1: x(from) + 10, x2: x(from + 1) - 10, y1: Y, y2: Y, strokeLinecap: "round" as const };
  if (stop.joined) return <line {...props} x1={x(from)} x2={x(from + 1)} stroke="var(--ink)" strokeWidth="6" />;
  return <line {...props} stroke="var(--rule)" strokeWidth="2" />;
}

function StopMark({ stop, i, current }: { stop: Stop; i: number; current: boolean }) {
  const cx = x(i);
  switch (stop.state) {
    case "delivered":
      return <circle cx={cx} cy={Y} r={current ? 10 : 8} fill={current ? "var(--sunrise)" : "var(--ink)"} stroke="var(--ink)" strokeWidth="3" />;
    case "rain":
      return <circle cx={cx} cy={Y} r="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3" />;
    case "waiting":
      return <circle cx={cx} cy={Y} r="9" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" strokeDasharray="4 3.2" />;
    default:
      return <circle cx={cx} cy={Y} r="3.5" fill="var(--control)" />;
  }
}

interface RoundLogProps {
  days: string[];
  day: string;
  today: string;
  /** Share of today's round played, from 0 to 1. The sun climbs with it. */
  progress: number;
  complete: boolean;
}

/** The front page's weather box: the streak, and the last seven days as stops on the route. */
export function RoundLog({ days, day, today, progress, complete }: RoundLogProps) {
  const { count } = deliveryStreak(days.filter((d) => d <= day), day);
  const stops = weekRoute(days, day, today);
  const promoted = promotion(days, day);
  const news = roundNews(stops, day, today);

  return (
    <figure className="round-log relative border-t-4 border-b border-ink">
      <div className="relative flex flex-wrap items-end gap-x-3 gap-y-2 overflow-hidden pt-2 pb-3">
        <span
          aria-hidden="true"
          className="halftone-sun absolute -right-6 -bottom-16 size-40 sm:size-44"
          style={{ "--progress": progress } as React.CSSProperties}
        />
        <p className="relative font-display text-[5.5rem] leading-[0.78] font-black tabular-nums">{count}</p>
        <p className="relative pb-1 font-display text-2xl leading-[0.95] font-extrabold">
          {count === 1 ? "day" : "days"} on
          <br />
          {promoted ? (
            <span className="stamp mt-1 inline-block">
              <span className="sr-only">promoted today to </span>the {promoted}
            </span>
          ) : (
            <>the {routeFor(count)}</>
          )}
        </p>
        {complete && (
          <p aria-hidden="true" className="stamp relative ml-auto self-start">
            Round complete
          </p>
        )}
      </div>
      <svg viewBox={`0 0 ${STEP * 7} 28`} aria-hidden="true" className="block w-full">
        {stops.slice(1).map((stop, i) => (
          <Segment key={stop.day} from={i} stop={stop} />
        ))}
        {stops.map((stop, i) => (
          <StopMark key={stop.day} stop={stop} i={i} current={stop.day === day} />
        ))}
      </svg>
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-sm text-ink-soft">
        {stops.map((stop) => (
          <span key={stop.day} className={stop.day === day ? "font-bold text-ink" : ""}>
            {shortWeekday(stop.day)}
          </span>
        ))}
      </div>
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
