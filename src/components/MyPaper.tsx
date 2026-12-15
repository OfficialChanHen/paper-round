"use client";

import { useState } from "react";
import { DeliveryStreet } from "@/components/DeliveryStreet";
import { PaperArt } from "@/components/PaperArt";
import { StoryTag, usePasteDesk } from "@/components/PasteDesk";
import { site } from "@/data/site";
import { deliveryStreak, recordBook } from "@/lib/archive";
import { byRank, headline, nameOf, scoreLabel, unitOf } from "@/lib/headlines";
import { drawFrontPage, shareOrSave } from "@/lib/share-image";
import { useArchive } from "@/lib/store";

const longDate = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

const outlined =
  "min-h-12 rounded-full border-2 border-ink px-5 font-bold hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:border-rule disabled:bg-transparent disabled:text-ink-soft";

export function MyPaper() {
  const filed = useArchive();
  const desk = usePasteDesk();
  const [chosen, setChosen] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  if (!filed) return <div className="min-h-dvh" />;

  const { archive, today } = filed;
  const editions = [...new Set([...archive.results.map((r) => r.day), today])].sort();
  const day = chosen && editions.includes(chosen) ? chosen : today;
  const index = editions.indexOf(day);
  const stories = byRank(archive.results.filter((r) => r.day === day));
  const [lead, ...rest] = stories;
  const records = recordBook(archive.results);

  async function share() {
    try {
      const streak = day === today ? deliveryStreak(archive.days, today).count : 0;
      const file = await drawFrontPage(stories, longDate(day), streak, new URL(site.url).host);
      setNotice((await shareOrSave(file)) === "saved" ? "Image saved to your downloads." : "");
    } catch {
      setNotice("This browser couldn't make the image. A screenshot works too.");
    }
  }

  function turnTo(step: number) {
    setChosen(editions[index + step]);
    setNotice("");
  }

  return (
    <>
      <article aria-labelledby="edition" className="news-card mt-8 p-5 pt-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink pb-4">
          <h2 id="edition" aria-live="polite" className="text-lg font-bold">
            {longDate(day)}
          </h2>
          {editions.length > 1 && (
            <div className="flex gap-2">
              <button type="button" onClick={() => turnTo(-1)} disabled={index === 0} className={outlined}>
                Older
              </button>
              <button type="button" onClick={() => turnTo(1)} disabled={index === editions.length - 1} className={outlined}>
                Newer
              </button>
            </div>
          )}
        </div>

        {lead ? (
          <>
            <div className="pt-6">
              <StoryTag result={lead} results={archive.results} />
              <h3 className="mt-4 font-display text-[clamp(3.25rem,11vw,8rem)] font-black leading-[0.86] break-words">
                {headline(lead)}
              </h3>
              <p className="mt-5 text-xl">
                {nameOf(lead.slug)}: {scoreLabel(lead)}
              </p>
            </div>
            {rest.length > 0 && (
              <ul className="mt-8 grid gap-x-8 border-t-4 border-ink sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((story) => (
                  <li key={story.slug} className="border-b border-rule py-5">
                    <StoryTag result={story} results={archive.results} />
                    <h3 className="mt-2 font-display text-3xl font-black leading-[0.95]">{headline(story)}</h3>
                    <p className="mt-2 text-ink-soft">
                      {nameOf(story.slug)}: {scoreLabel(story)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <div className="flex items-center justify-between gap-6 pt-6">
            <div>
              <h3 className="font-display text-5xl font-black leading-[0.9] sm:text-7xl">Hold the front page</h3>
              <p className="mt-4 max-w-[45ch]">
                Finish a game, press its Share button, then paste the result here to print today&rsquo;s first story.
              </p>
            </div>
            <PaperArt className="hidden size-44 sm:block" />
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setChosen(null);
              desk.open();
            }}
            className="min-h-12 rounded-full bg-sunrise px-6 font-bold text-on-sunrise hover:bg-sunrise-press"
          >
            Paste a score
          </button>
          {lead && (
            <button type="button" onClick={share} className={outlined}>
              Share this paper
            </button>
          )}
          <p role="status" className="text-ink-soft">
            {notice}
          </p>
        </div>
      </article>

      <DeliveryStreet days={archive.days} today={today} />

      {records.length > 0 && (
        <section aria-labelledby="records" className="mt-14">
          <h2 id="records" className="font-display text-3xl font-black sm:text-4xl">
            Record book
          </h2>
          <table className="mt-4 w-full border-t-4 border-ink text-left">
            <thead className="text-sm text-ink-soft">
              <tr className="border-b border-ink">
                <th scope="col" className="py-2">Game</th>
                <th scope="col" className="py-2 text-right">Best</th>
                <th scope="col" className="py-2 text-right">Average</th>
                <th scope="col" className="py-2 text-right">Solved</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {records.map((record) => (
                <tr key={record.slug} className="border-b border-rule">
                  <th scope="row" className="py-3">
                    <span className="block font-display text-2xl font-black leading-none">{nameOf(record.slug)}</span>
                    <span className="text-sm font-normal text-ink-soft">{unitOf(record.slug)}</span>
                  </th>
                  <td className="py-3 text-right text-xl font-bold">{record.best ?? "None"}</td>
                  <td className="py-3 text-right">{record.average?.toFixed(1) ?? "None"}</td>
                  <td className="py-3 text-right">
                    {record.solved} of {record.played}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {desk.dialog}
    </>
  );
}
