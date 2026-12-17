"use client";

import { useState, useSyncExternalStore } from "react";
import { usePasteDesk } from "@/components/PasteDesk";
import { SharePaper } from "@/components/SharePaper";
import { StoryTag } from "@/components/StoryTag";
import { RoundLog } from "@/components/RoundLog";
import { games } from "@/data/games";
import { site } from "@/data/site";
import { deliveryStreak, emptyArchive, recordBook, type Filed } from "@/lib/archive";
import { makeEdition } from "@/lib/edition";
import { roundProgress } from "@/lib/daily-state";
import { formatValue, headline, nameOf, report, scoreLabel, shortScore, unitOf } from "@/lib/headlines";
import { prefersReducedMotion } from "@/lib/motion";
import { nextEdition } from "@/lib/round-log";
import { shareCard } from "@/lib/share-card";
import { useArchive, useDailyState } from "@/lib/store";

const slugs = games.map((game) => game.slug);
const BRIEFS = 3;
const RECORDS = 6;

const longDate = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

const shortDate = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

/** Matches the fold-up animation in globals.css. */
const FOLD_MS = 200;

function subscribeMinute(onChange: () => void) {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
}
const currentMinute = () => Math.floor(Date.now() / 60_000);

/** Time left until midnight, refreshed each minute. Null while the page is prerendered. */
function useNextEdition(): string | null {
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => null);
  return minute === null ? null : nextEdition(new Date(minute * 60_000));
}

type Fold = "closed" | "open" | "closing";

const strip = "min-h-12 rounded-full border-2 border-ink px-3 text-sm font-bold sm:px-5 sm:text-base hover:bg-ink hover:text-paper";
const turn = "grid size-11 place-items-center rounded-full hover:bg-ink hover:text-paper disabled:invisible";

function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function Stories({ stories, results, className }: { stories: Filed[]; results: Filed[]; className: string }) {
  return (
    <ul className={`news-columns ${className}`}>
      {stories.map((story) => (
        <li key={`${story.slug}${story.level ?? ""}`} className="py-4">
          <StoryTag result={story} results={results} />
          <h3 className="mt-2 font-display text-[1.75rem] font-black leading-[0.95]">{headline(story, results)}</h3>
          <p className="mt-2">{report(story, results)}</p>
        </li>
      ))}
    </ul>
  );
}

/** The rest of the day's results, set small like the sports scores. */
function Scores({ stories }: { stories: Filed[] }) {
  return (
    <section aria-labelledby="more-scores">
      <h2 id="more-scores" className="font-display text-3xl font-black sm:text-4xl">
        More scores
      </h2>
      <ul className="mt-3 gap-x-8 border-t-2 border-ink sm:columns-2 lg:columns-3">
        {stories.map((story) => (
          <li key={`${story.slug}${story.level ?? ""}`} className="flex break-inside-avoid items-baseline justify-between gap-3 border-b border-rule py-1.5">
            <span className="font-display text-lg font-extrabold">{nameOf(story.slug, story.level)}</span>
            <span className={`text-right tabular-nums ${story.outcome === "lost" ? "font-bold text-caution" : ""}`}>{shortScore(story)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FrontPage() {
  const filed = useArchive();
  const saved = useDailyState();
  const desk = usePasteDesk();
  const [chosen, setChosen] = useState<string | null>(null);
  const [fold, setFold] = useState<Fold>("closed");
  const unfolded = fold !== "closed";
  const countdown = useNextEdition();
  const [allRecords, setAllRecords] = useState(false);

  const archive = filed?.archive ?? emptyArchive;
  const today = filed?.today ?? "2026-01-01";
  const editions = [...new Set([...archive.results.map((r) => r.day), ...Object.keys(archive.complete), today])].sort();
  const day = chosen && editions.includes(chosen) ? chosen : today;
  const index = editions.indexOf(day);
  const records = recordBook(archive.results);
  const round = saved ? roundProgress(saved, slugs) : null;
  const complete = day === today ? (round?.done ? round.total : undefined) : archive.complete[day];
  const stories = archive.results.filter((r) => r.day === day);
  const edition = makeEdition(stories, complete);
  const { lead, rest } = edition;
  const progress = day !== today ? 1 : round && round.total ? round.played / round.total : 0;
  // True before hydration too, so the first paint already says what the site is.
  const newcomer = archive.results.length === 0 && archive.days.length === 0;
  const issue = archive.days.filter((d) => d <= day).length;

  function toggleFold() {
    if (fold === "closed") return setFold("open");
    if (fold === "closing") return;
    if (prefersReducedMotion()) return setFold("closed");
    setFold("closing");
    setTimeout(() => setFold("closed"), FOLD_MS);
  }

  return (
    <div id="front-page" className="paper-stack mt-4 sm:mt-10">
      <div
        data-special={complete ? "" : undefined}
        data-folded={newcomer || unfolded ? undefined : records.length ? "" : "phone"}
        className="newspaper px-5 pt-4 pb-5 sm:px-10 sm:pt-8 sm:pb-9">
        <h1 className="text-center font-display pb-[0.08em] text-[clamp(2.5rem,12.4vw,7.5rem)] font-black leading-[0.95] whitespace-nowrap">
          The Daily Round
        </h1>
        <div data-loading={filed ? undefined : ""} data-fold={fold} className="paper-body">
          <div
            className={`mt-2 flex min-h-11 items-center justify-between gap-3 border-y-[3px] border-double border-ink sm:mt-3 sm:min-h-12 ${
              newcomer ? "max-sm:hidden" : ""
            } ${filed ? "" : "invisible"}`}
          >
            <p className="flex-1 text-sm whitespace-nowrap sm:text-base max-[359px]:hidden">{issue > 0 ? `No. ${issue}` : "First edition"}</p>
            <div className="flex items-center">
              {editions.length > 1 && (
                <button type="button" aria-label="Older paper" onClick={() => setChosen(editions[index - 1])} disabled={index === 0} className={turn}>
                  <Chevron d="M15 5 L8 12 L15 19" />
                </button>
              )}
              <p aria-live="polite" className="text-sm font-bold whitespace-nowrap sm:text-base">
                <span className="sm:hidden">{shortDate(day)}</span>
                <span className="max-sm:hidden">{longDate(day)}</span>
              </p>
              {editions.length > 1 && (
                <button type="button" aria-label="Newer paper" onClick={() => setChosen(editions[index + 1])} disabled={index === editions.length - 1} className={turn}>
                  <Chevron d="M9 5 L16 12 L9 19" />
                </button>
              )}
            </div>
            <p className="flex-1 text-right text-sm whitespace-nowrap sm:text-base">
              {day === today && countdown && (
                <>
                  <span className="max-sm:sr-only">Next edition in </span>
                  <span className="sm:hidden" aria-hidden="true">Next </span>
                  {countdown}
                </>
              )}
            </p>
          </div>

          <div className="grid gap-x-8 gap-y-6 pt-3 sm:pt-5 lg:grid-cols-[1.45fr_1fr]">
            {lead ? (
              <div>
                <StoryTag result={lead} results={archive.results} />
                <h2 className="mt-2 font-display text-4xl sm:mt-3 sm:text-[clamp(2.75rem,8vw,5.25rem)] font-black leading-[0.87] break-words">
                  {headline(lead, archive.results)}
                </h2>
                <p className="mt-2 sm:mt-4 sm:text-lg">
                  <strong>{nameOf(lead.slug, lead.level)}.</strong> <span className="sm:hidden">{scoreLabel(lead)}</span>
                  <span className="max-sm:hidden">{report(lead, archive.results)}</span>
                </p>
              </div>
            ) : complete ? (
              <div>
                <p className="flex text-sm font-bold">
                  <span className="bg-sunrise px-2 py-0.5 text-on-sunrise">Special edition</span>
                </p>
                <h2 className="mt-2 font-display text-4xl font-black leading-[0.87] sm:mt-3 sm:text-[clamp(2.75rem,8vw,5.25rem)]">
                  {edition.title}
                </h2>
                <p className="mt-2 sm:mt-4 sm:text-lg">
                  {edition.summary}
                </p>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-4xl font-black leading-[0.9] sm:text-[clamp(2.75rem,8vw,5.25rem)] sm:leading-[0.87]">
                  {newcomer ? `${games.length} daily games, all in one place` : "Hold the front page"}
                </h2>
                <p className="mt-2 max-w-[45ch] sm:mt-4 sm:text-lg">
                  {newcomer
                    ? "Wordle, Connections and more, each on its official site."
                    : round?.played
                      ? `${round.played} of ${round.total} played, no scores pasted yet.`
                      : "No games played yet today."}
                </p>
              </div>
            )}
            <div style={{ "--i": 0 } as React.CSSProperties} className={`fold-panel phone-only crease-phone ${unfolded ? "" : "max-sm:hidden"} ${filed ? "" : "invisible"}`}>
              <RoundLog days={archive.days} day={day} today={today} progress={progress} complete={!!complete} />
            </div>
          </div>

          {rest.length > 0 && (
            <Stories
              stories={rest.slice(0, BRIEFS)}
              results={archive.results}
              className={`fold-panel phone-only mt-6 border-t-2 border-ink ${unfolded ? "" : "max-sm:hidden"}`}
            />
          )}

          {unfolded && records.length > 0 && (
            <div id="below-the-fold" className="fold-panel below-the-fold">
              {rest.length > BRIEFS && <Scores stories={rest.slice(BRIEFS)} />}
              <section aria-labelledby="records" className="mt-6">
                <h2 id="records" className="font-display text-3xl font-black sm:text-4xl">
                  Record book
                </h2>
                <table className="mt-3 w-full border-t-2 border-ink text-left">
                  <thead className="text-sm text-ink-soft">
                    <tr className="border-b border-ink">
                      <th scope="col" className="py-2">Game</th>
                      <th scope="col" className="py-2 text-right">Best</th>
                      <th scope="col" className="py-2 text-right">Average</th>
                      <th scope="col" className="py-2 text-right">Solved</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {(allRecords ? records : records.slice(0, RECORDS)).map((record) => (
                      <tr key={`${record.slug}${record.level ?? ""}`} className="border-b border-rule">
                        <th scope="row" className="py-2">
                          <span className="block font-display text-xl font-black leading-none">{nameOf(record.slug, record.level)}</span>
                          <span className="text-sm font-normal text-ink-soft">{unitOf(record.slug)}</span>
                        </th>
                        <td className="py-2 text-right text-lg font-bold">{record.best === null ? "None" : formatValue(record.slug, record.best)}</td>
                        <td className="py-2 text-right">{record.average === null ? "None" : formatValue(record.slug, record.average)}</td>
                        <td className="py-2 text-right">
                          {record.solved} of {record.played}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {records.length > RECORDS && (
                  <button type="button" aria-expanded={allRecords} onClick={() => setAllRecords(!allRecords)} className="mt-2 min-h-11 font-bold text-cobalt underline underline-offset-4">
                    {allRecords ? "Show fewer records" : `Show all ${records.length} records`}
                  </button>
                )}
              </section>
            </div>
          )}

          <div
            className={`mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-3 ${newcomer ? "max-sm:hidden" : ""} ${filed ? "" : "invisible"}`}
          >
            <button
              type="button"
              onClick={() => {
                setChosen(null);
                desk.open();
              }}
              className="min-h-12 rounded-full bg-ink px-3.5 text-sm font-bold whitespace-nowrap sm:px-6 sm:text-base text-sheet hover:bg-cobalt"
            >
              Paste a score
            </button>
            {!newcomer && (
              <button type="button" aria-expanded={fold === "open"} aria-controls={unfolded ? "below-the-fold" : undefined} onClick={toggleFold} className={`${strip} ${records.length === 0 ? "sm:hidden" : ""}`}>
                {fold === "open" ? "Fold" : "Unfold"}
                <span className="max-sm:sr-only"> the paper</span>
              </button>
            )}
              {edition.title && (
                <SharePaper
                  text={shareCard({ stories, day, days: archive.days, url: site.url, complete })}
                  edition={edition}
                  date={longDate(day)}
                  streak={deliveryStreak(archive.days.filter((d) => d <= day), day).count}
                  host={new URL(site.url).host}
                  className={strip}
                />
              )}
          </div>
        </div>
      </div>
      {desk.dialog}
    </div>
  );
}
