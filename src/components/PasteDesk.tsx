"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { isRecord, type Filed, type Filing } from "@/lib/archive";
import { byRank, headline, nameOf, pageNames, pageOf, scoreLabel } from "@/lib/headlines";
import { loadMotion, prefersReducedMotion } from "@/lib/motion";
import { parseShareText, scoredSlugs } from "@/lib/share-text";
import { fileParsed, isNews } from "@/lib/store";

const supported = scoredSlugs.map(nameOf).join(", ");

const names = (slugs: string[]) => new Intl.ListFormat("en").format(slugs.map(nameOf));

async function readClipboard(): Promise<string> {
  try {
    return await navigator.clipboard.readText();
  } catch {
    // Denied or unsupported: the text box still works.
    return "";
  }
}

export function usePasteDesk() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [filing, setFiling] = useState<Filing | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  function submit(value: string): boolean {
    const parsed = parseShareText(value);
    if (parsed.length === 0) return false;
    setFiling(fileParsed(parsed));
    setError("");
    setText("");
    return true;
  }

  async function open() {
    setFiling(null);
    setError("");
    setText("");
    const clipboard = readClipboard();
    const show = () => {
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    };
    // Show the box right away if the browser stops to ask for permission.
    let shown = false;
    const early = window.setTimeout(() => {
      shown = true;
      show();
    }, 150);
    const copied = await clipboard;
    window.clearTimeout(early);
    if (shown && !dialogRef.current?.open) return;
    if (isNews(parseShareText(copied))) submit(copied);
    show();
  }

  const close = () => dialogRef.current?.close();

  const dialog = (
    <dialog
      ref={dialogRef}
      aria-labelledby="paste-desk-title"
      onClick={(event) => event.target === event.currentTarget && close()}
      className="paste-desk m-auto w-[min(34rem,calc(100vw-2rem))] bg-transparent p-0 text-ink"
    >
      {filing ? (
        <Extra filing={filing} onClose={close} onMore={open} />
      ) : (
        <form
          className="news-card p-6 pt-8"
          onSubmit={(event) => {
            event.preventDefault();
            if (!submit(text)) setError("No game found in that text. Use the game's Share button, then paste here.");
          }}
        >
          <h2 id="paste-desk-title" className="font-display text-4xl font-black leading-none">
            Paste your results
          </h2>
          <label htmlFor="share-text" className="mt-4 block">
            Share text from one game or several
          </label>
          <textarea
            id="share-text"
            rows={6}
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-invalid={error !== ""}
            aria-describedby="share-text-help"
            className="mt-2 w-full rounded-md border-2 border-control bg-paper p-3 focus:border-cobalt"
          />
          <p id="share-text-help" role={error ? "alert" : undefined} className={`mt-2 text-sm ${error ? "font-bold text-caution" : "text-ink-soft"}`}>
            {error || `Scores are read for ${supported}. Other games are marked played.`}
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={close} className="min-h-12 rounded-full border-2 border-ink px-6 font-bold hover:bg-ink hover:text-paper">
              Cancel
            </button>
            <button type="submit" className="min-h-12 rounded-full bg-sunrise px-6 font-bold text-on-sunrise hover:bg-sunrise-press">
              Print it
            </button>
          </div>
        </form>
      )}
    </dialog>
  );

  return { open, dialog };
}

function Extra({ filing, onClose, onMore }: { filing: Filing; onClose: () => void; onMore: () => void }) {
  const paperRef = useRef<HTMLDivElement>(null);
  const [lead, ...rest] = byRank(filing.filed);
  const unscored = filing.played.filter((slug) => !filing.filed.some((r) => r.slug === slug));
  const frontPage = lead ? pageOf(lead) === "front" : false;

  // The old newsreel spin is saved for front-page results, so it stays a treat.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const paper = paperRef.current;
    let live = true;
    loadMotion().then(({ gsap }) => {
      if (!live) return;
      if (frontPage) {
        gsap.fromTo(paper, { scale: 0.05, rotate: -720 }, { scale: 1, rotate: 0, duration: 0.7, ease: "power2.out", clearProps: "transform" });
      } else {
        gsap.fromTo(paper, { y: 24, rotate: -2 }, { y: 0, rotate: 0, duration: 0.25, ease: "power2.out", clearProps: "transform" });
      }
    });
    return () => {
      live = false;
    };
  }, [frontPage]);

  return (
    <div ref={paperRef} className="news-card p-6 pt-8">
      {lead ? (
        <>
          <StoryTag result={lead} results={filing.archive.results} />
          <h2 id="paste-desk-title" className="mt-3 font-display text-[clamp(2.75rem,11vw,4.5rem)] font-black leading-[0.88] break-words">
            {headline(lead)}
          </h2>
          <p className="mt-4 text-lg">
            {nameOf(lead.slug)}: {scoreLabel(lead)}
          </p>
        </>
      ) : (
        <h2 id="paste-desk-title" className="font-display text-4xl font-black leading-none">
          {filing.played.length > 0 ? `${names(filing.played)} marked played` : "Old news"}
        </h2>
      )}
      {rest.length > 0 && (
        <ul className="mt-5 border-t border-rule">
          {rest.map((result) => (
            <li key={result.slug} className="flex items-baseline justify-between gap-4 border-b border-rule py-2">
              <span className="font-display text-xl font-extrabold">{headline(result)}</span>
              <span className="shrink-0 text-sm text-ink-soft">{scoreLabel(result)}</span>
            </li>
          ))}
        </ul>
      )}
      {lead && unscored.length > 0 && <p className="mt-4 text-ink-soft">Also marked played: {names(unscored)}.</p>}
      {!lead && unscored.length > 0 && <p className="mt-3 text-ink-soft">No score could be read from that text.</p>}
      {filing.repeats.length > 0 && (
        <p className="mt-4 text-ink-soft">
          Already in an earlier paper: {names(filing.repeats.map((r) => r.slug))}. Copy today&rsquo;s result to add it.
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" onClick={onClose} className="min-h-12 rounded-full bg-sunrise px-6 font-bold text-on-sunrise hover:bg-sunrise-press">
          Done
        </button>
        <button type="button" onClick={onMore} className="min-h-12 rounded-full border-2 border-ink px-6 font-bold hover:bg-ink hover:text-paper">
          Paste another
        </button>
        <Link href="/my-paper" onClick={onClose} className="flex min-h-12 items-center px-2 font-bold text-cobalt underline underline-offset-4">
          See my paper
        </Link>
      </div>
    </div>
  );
}

export function StoryTag({ result, results }: { result: Filed; results: Filed[] }) {
  const page = pageOf(result);
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
      <span className={page === "front" ? "bg-cobalt px-2 py-0.5 text-sheet" : page === "correction" ? "text-caution" : "text-ink-soft"}>
        {pageNames[page]}
      </span>
      {isRecord(results, result) && <span className="bg-sunrise px-2 py-0.5 text-on-sunrise">Personal best</span>}
    </p>
  );
}
