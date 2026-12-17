"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useView } from "@/lib/view";
import { GameCard } from "@/components/GameCard";
import { GameRow } from "@/components/GameRow";
import { InstallOffer } from "@/components/InstallOffer";
import { PaperArt } from "@/components/PaperArt";
import { PlayPrompt } from "@/components/PlayPrompt";
import { usePasteDesk } from "@/components/PasteDesk";
import { SectionArt } from "@/components/SectionArt";
import { categories, games, type Category, type Game } from "@/data/games";
import { site } from "@/data/site";
import { roundProgress, toggleFavorite, togglePlayed } from "@/lib/daily-state";
import { loadMotion, motionIfReady, prefersReducedMotion, type FlipState } from "@/lib/motion";
import { scoreLabel, shortScore } from "@/lib/headlines";
import { matchesQuery } from "@/lib/search";
import { updateState, useArchive, useDailyState } from "@/lib/store";
import { setUrlFilters, useUrlFilters } from "@/lib/url-filters";

const labelOf = new Map(categories.map((c) => [c.id, c.label]));
const slugs = games.map((game) => game.slug);
const pickRandom = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

interface Section {
  id: string;
  title: string;
  /** Favorites mixes categories, so it has no drawing. */
  kind?: Category;
  games: Game[];
}

function Dice({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" />
      <circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function GameBoard() {
  const saved = useDailyState();
  const filed = useArchive();
  const desk = usePasteDesk();
  const filters = useUrlFilters();
  const [entered, setEntered] = useState(false);
  const [promptSlug, setPromptSlug] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [wasDone, setWasDone] = useState<boolean | null>(null);
  const [finished, setFinished] = useState(false);
  const pendingFlip = useRef<FlipState | null>(null);
  const pendingPlay = useRef<string | null>(null);
  const leftPage = useRef(false);

  const played = new Set(saved?.played ?? []);
  const favorites = new Set(saved?.favorites ?? []);
  const hidden = new Set(saved?.hidden ?? []);
  const scores = new Map<string, string>();
  for (const result of filed?.archive.results ?? []) {
    if (result.day !== filed?.today) continue;
    const label = result.level ? `${result.level} ${shortScore(result)}` : scoreLabel(result);
    const earlier = scores.get(result.slug);
    scores.set(result.slug, earlier ? `${earlier}, ${label}` : label);
  }
  const view = useView(saved);
  const progress = saved ? roundProgress(saved, slugs) : null;
  const shown = games.filter((game) => !hidden.has(game.slug));
  const unplayed = shown.filter((game) => !played.has(game.slug));

  const visible = shown.filter(
    (game) =>
      (filters.cat === "all" || game.category === filters.cat) &&
      matchesQuery({ ...game, categoryLabel: labelOf.get(game.category) ?? "" }, filters.q),
  );
  const sections: Section[] = [
    { id: "favorites", title: "Favorites", games: visible.filter((g) => favorites.has(g.slug)) },
    ...categories.map((c) => ({
      id: c.id,
      title: c.label,
      kind: c.id,
      games: visible.filter((g) => g.category === c.id && !favorites.has(g.slug)),
    })),
  ].filter((section) => section.games.length > 0);
  const filtering = filters.q.trim() !== "" || filters.cat !== "all";
  const allDone = progress?.done ?? false;
  const promptGame = games.find((g) => g.slug === promptSlug && !played.has(g.slug));

  useEffect(() => {
    loadMotion()
      .then(({ gsap }) => {
        if (prefersReducedMotion()) return;
        return gsap
          .fromTo(
            "[data-enter]",
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", stagger: { amount: 0.4 }, clearProps: "transform" },
          )
          .then();
      })
      .catch(() => {})
      .finally(() => setEntered(true));
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      const typing =
        target instanceof Element && target.closest("input, textarea, select, [contenteditable]");
      if (event.key !== "/" || typing) return;
      event.preventDefault();
      searchRef.current?.focus();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Ask "Finished?" only after the visitor actually left for the game and came back.
  useEffect(() => {
    function onVisibility() {
      if (!pendingPlay.current) return;
      if (document.visibilityState === "hidden") {
        leftPage.current = true;
      } else if (leftPage.current) {
        setPromptSlug(pendingPlay.current);
        pendingPlay.current = null;
        leftPage.current = false;
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useLayoutEffect(() => {
    const state = pendingFlip.current;
    const motion = motionIfReady();
    pendingFlip.current = null;
    if (!state || !motion) return;
    motion.Flip.from(state, { targets: "[data-flip-id]", duration: 0.3, ease: "power2.inOut" });
  }, [saved]);

  // Announce only a round finished in this visit, not one restored from storage.
  const doneNow = saved ? allDone : null;
  if (doneNow !== wasDone) {
    setWasDone(doneNow);
    setFinished(wasDone === false && doneNow === true);
  }

  function readSpecial() {
    setFinished(false);
    document.getElementById("front-page")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function onToggleFavorite(slug: string) {
    pendingFlip.current = motionIfReady()?.Flip.getState("[data-flip-id]") ?? null;
    updateState((state) => toggleFavorite(state, slug));
  }

  function onPlay(slug: string) {
    pendingPlay.current = slug;
    leftPage.current = false;
    setPromptSlug(null);
  }

  function markPlayed(slug: string) {
    if (!played.has(slug)) updateState((state, today) => togglePlayed(state, slug, today));
    setPromptSlug(null);
  }

  function surpriseMe() {
    const pick = pickRandom(unplayed);
    onPlay(pick.slug);
    window.open(pick.url, "_blank", "noopener,noreferrer");
  }

  function clearFilters() {
    setUrlFilters({ cat: "all", q: "" });
    searchRef.current?.focus();
  }

  const playedCount = progress?.played ?? 0;
  const total = progress?.total ?? shown.length;

  return (
    <div data-board={entered ? "ready" : "pending"}>
      <div className={`flex flex-col gap-6 pt-4 pb-3 sm:pt-10 sm:pb-10 sm:flex-row sm:items-end sm:justify-between ${playedCount === 0 ? "max-sm:hidden" : ""}`}>
        <div className={`w-full max-w-md ${saved ? "" : "invisible"}`}>
          <p className="text-sm text-ink-soft sm:text-lg" aria-live="polite">
            {allDone
              ? `All ${total} played today.`
              : `${playedCount} of ${total} played today`}
          </p>
          <div
            role="progressbar"
            aria-label="Games played today"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={playedCount}
            className="mt-1 h-2 overflow-hidden sm:mt-2 sm:h-3 rounded-full bg-cobalt-wash"
          >
            <div
              className="h-full origin-left rounded-full bg-cobalt transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleX(${total ? playedCount / total : 0})` }}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={surpriseMe}
          disabled={unplayed.length === 0}
          className="flex min-h-14 shrink-0 items-center justify-center gap-3 max-sm:hidden rounded-full bg-sunrise px-7 text-lg font-bold text-on-sunrise transition-[background-color,transform] duration-150 hover:bg-sunrise-press active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-rule disabled:text-ink-soft"
        >
          <Dice className="size-6" />
          Surprise me
          <span className="sr-only"> (opens a random unplayed game in a new tab)</span>
        </button>
      </div>

      <div className={`flex flex-col gap-3 sm:mt-0 sm:gap-4 sm:border-y sm:border-rule sm:py-5 lg:flex-row lg:items-center ${playedCount === 0 ? "mt-5" : ""}`}>
        <div className="flex gap-2 lg:w-80">
          <div role="search" className="relative min-w-0 flex-1">
            <label htmlFor="game-search" className="sr-only">
              Search games
            </label>
            <input
              ref={searchRef}
              id="game-search"
              type="search"
              value={filters.q}
              onChange={(event) => setUrlFilters({ ...filters, q: event.target.value })}
              onKeyDown={(event) => event.key === "Escape" && setUrlFilters({ ...filters, q: "" })}
              placeholder="Search games"
              autoComplete="off"
              className="min-h-12 w-full rounded-full border-2 border-control bg-sheet px-4 sm:px-5 sm:pr-12 placeholder:text-ink-soft focus:border-cobalt"
            />
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-rule px-1.5 text-sm text-ink-soft sm:block"
            >
              /
            </kbd>
          </div>
          <button
            type="button"
            onClick={surpriseMe}
            disabled={unplayed.length === 0}
            className="flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-sunrise px-4 font-bold text-on-sunrise active:scale-[0.97] disabled:bg-rule disabled:text-ink-soft sm:hidden"
          >
            <Dice className="size-5" />
            Surprise me
            <span className="sr-only"> (opens a random unplayed game in a new tab)</span>
          </button>
        </div>
        <div role="group" aria-label="Filter by category" className="category-strip flex gap-2 sm:flex-wrap">
          {[{ id: "all", label: "All" }, ...categories].map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filters.cat === option.id}
              onClick={() => setUrlFilters({ ...filters, cat: option.id })}
              className="min-h-11 shrink-0 rounded-full border-2 border-control px-4 font-bold text-ink-soft transition-transform duration-100 hover:border-ink hover:text-ink active:scale-[0.96] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {option.label}
            </button>
          ))}
        </div>
        {hidden.size > 0 && (
          <p className="text-sm text-ink-soft lg:ml-auto">
            {hidden.size} hidden.{" "}
            <Link href="/settings" className="underline underline-offset-4 hover:text-ink">
              Manage in Settings
            </Link>
          </p>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {filtering ? `${visible.length} games shown` : ""}
      </p>

      {sections.length === 0 && (
        <div className="flex flex-col-reverse items-start gap-6 py-16 sm:flex-row sm:items-center sm:justify-between">
          {shown.length === 0 ? (
            <div>
              <p className="font-display text-4xl font-extrabold">Every game is hidden</p>
              <Link
                href="/settings"
                className="mt-6 inline-flex min-h-12 items-center rounded-full border-2 border-ink px-6 font-bold hover:border-sunrise hover:bg-sunrise hover:text-on-sunrise"
              >
                Choose games in Settings
              </Link>
            </div>
          ) : (
            <div>
              <p className="font-display text-4xl font-extrabold">No games match</p>
              <p className="mt-2 text-ink-soft">
                Try a different word or category, or{" "}
                <a
                  href={`${site.repo}/issues/new?template=suggest-a-game.yml`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-ink"
                >
                  suggest a game<span className="sr-only"> (opens in new tab)</span>
                </a>
                .
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 min-h-12 rounded-full border-2 border-ink px-6 font-bold hover:border-sunrise hover:bg-sunrise hover:text-on-sunrise"
              >
                Clear search and filters
              </button>
            </div>
          )}
          <PaperArt className="size-32 sm:size-44" />
        </div>
      )}

      {sections.map((section) => (
        <section key={section.id} aria-labelledby={`sec-${section.id}`} className="mt-6 sm:mt-12">
          <h2
            id={`sec-${section.id}`}
            className="relative isolate flex items-baseline gap-3 pb-2 font-display text-3xl font-black sm:text-4xl"
          >
            {section.kind && (
              <SectionArt kind={section.kind} animate className="section-backdrop absolute inset-x-0 bottom-0 -z-10 h-16 sm:h-24" />
            )}
            <span className="section-title">{section.title}</span>
            <span className="ml-auto font-sans text-base font-bold whitespace-nowrap text-ink-soft">
              {section.games.length} {section.games.length === 1 ? "game" : "games"}
            </span>
          </h2>
          <div className="section-band mb-2 sm:mb-5" />
          <ul className={view === "list" ? "flex flex-col" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
            {section.games.map((game) => {
              const props = {
                game,
                played: played.has(game.slug),
                score: scores.get(game.slug) ?? null,
                favorite: favorites.has(game.slug),
                onTogglePlayed: () =>
                  updateState((state, today) => togglePlayed(state, game.slug, today)),
                onToggleFavorite: () => onToggleFavorite(game.slug),
                onPlay: () => onPlay(game.slug),
              };
              return (
                <li key={game.slug} data-flip-id={game.slug} data-enter className="flex">
                  {view === "list" ? <GameRow {...props} /> : <GameCard {...props} />}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {promptGame && (
        <PlayPrompt
          game={promptGame}
          onMarkPlayed={() => markPlayed(promptGame.slug)}
          onPasteScore={desk.open}
          onDismiss={() => setPromptSlug(null)}
        />
      )}
      {finished && (
        <div
          role="region"
          aria-label="Special edition"
          className="play-prompt fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-md bg-ink p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-paper shadow-lg"
        >
          <p role="status" className="min-w-40 flex-1 font-bold">
            Round complete. The special edition is out.
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setFinished(false)} className="min-h-11 rounded-full border-2 border-paper px-4 font-bold hover:bg-paper hover:text-ink">
              Later
            </button>
            <button type="button" onClick={readSpecial} className="min-h-11 rounded-full bg-sunrise px-4 font-bold text-on-sunrise hover:bg-sunrise-press">
              Read it
            </button>
          </div>
        </div>
      )}
      <InstallOffer
        played={saved?.played.length ?? 0}
        days={filed?.archive.days ?? []}
        today={saved && filed ? filed.today : null}
      />
      {desk.dialog}
    </div>
  );
}
