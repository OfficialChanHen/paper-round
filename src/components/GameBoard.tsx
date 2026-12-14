"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { GameCard } from "@/components/GameCard";
import { categories, games, type Category, type Game } from "@/data/games";
import { toggleFavorite, togglePlayed } from "@/lib/daily-state";
import { loadMotion, motionIfReady, prefersReducedMotion, type FlipState } from "@/lib/motion";
import { matchesQuery } from "@/lib/search";
import { updateState, useDailyState } from "@/lib/store";

type Filter = Category | "all";

const labelOf = new Map(categories.map((c) => [c.id, c.label]));

interface Section {
  id: string;
  title: string;
  games: Game[];
}

export function GameBoard() {
  const saved = useDailyState();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [entered, setEntered] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const stampRef = useRef<HTMLParagraphElement>(null);
  const wasDone = useRef<boolean | null>(null);
  const pendingFlip = useRef<FlipState | null>(null);

  const played = new Set(saved?.played ?? []);
  const favorites = new Set(saved?.favorites ?? []);
  const unplayed = games.filter((game) => !played.has(game.slug));

  const visible = games.filter(
    (game) =>
      (filter === "all" || game.category === filter) &&
      matchesQuery({ ...game, categoryLabel: labelOf.get(game.category) ?? "" }, query),
  );
  const sections: Section[] = [
    { id: "favorites", title: "Favorites", games: visible.filter((g) => favorites.has(g.slug)) },
    ...categories.map((c) => ({
      id: c.id,
      title: c.label,
      games: visible.filter((g) => g.category === c.id && !favorites.has(g.slug)),
    })),
  ].filter((section) => section.games.length > 0);
  const filtering = query.trim() !== "" || filter !== "all";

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

  useLayoutEffect(() => {
    const state = pendingFlip.current;
    const motion = motionIfReady();
    pendingFlip.current = null;
    if (!state || !motion) return;
    motion.Flip.from(state, { targets: "[data-flip-id]", duration: 0.3, ease: "power2.inOut" });
  }, [saved]);

  function onToggleFavorite(slug: string) {
    pendingFlip.current = motionIfReady()?.Flip.getState("[data-flip-id]") ?? null;
    updateState((state) => toggleFavorite(state, slug));
  }

  function surpriseMe() {
    const pick = unplayed[Math.floor(Math.random() * unplayed.length)];
    window.open(pick.url, "_blank", "noopener,noreferrer");
  }

  function clearFilters() {
    setQuery("");
    setFilter("all");
    searchRef.current?.focus();
  }

  const playedCount = played.size;
  const allDone = saved !== null && unplayed.length === 0;
  const hydrated = saved !== null;

  // Celebrate only a round finished in this visit, not one restored from storage.
  useEffect(() => {
    const was = wasDone.current;
    wasDone.current = hydrated ? allDone : null;
    if (was !== false || !allDone || prefersReducedMotion()) return;
    loadMotion().then(({ gsap }) => {
      gsap.fromTo(
        stampRef.current,
        { scale: 2.2, rotate: -18, opacity: 0 },
        { scale: 1, rotate: -6, opacity: 1, duration: 0.35, ease: "back.out(1.8)" },
      );
    });
  }, [allDone, hydrated]);

  return (
    <div data-board={entered ? "ready" : "pending"}>
      <div className="flex flex-col gap-6 pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div className={`w-full max-w-md ${saved ? "" : "invisible"}`}>
          {allDone && (
            <p
              ref={stampRef}
              aria-hidden="true"
              className="mb-3 inline-block -rotate-6 rounded-md border-4 border-cobalt px-4 py-1 font-display text-3xl font-black text-cobalt"
            >
              Round complete
            </p>
          )}
          <p className="text-lg text-ink-soft" aria-live="polite">
            {allDone
              ? `All ${games.length} played today. New puzzles after midnight.`
              : `${playedCount} of ${games.length} played today`}
          </p>
          <div
            role="progressbar"
            aria-label="Games played today"
            aria-valuemin={0}
            aria-valuemax={games.length}
            aria-valuenow={playedCount}
            className="mt-2 h-3 overflow-hidden rounded-full bg-cobalt-wash"
          >
            <div
              className="h-full origin-left rounded-full bg-cobalt transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleX(${playedCount / games.length})` }}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={surpriseMe}
          disabled={allDone}
          className="flex min-h-14 shrink-0 items-center justify-center gap-3 rounded-full bg-sunrise px-7 text-lg font-bold text-on-sunrise transition-[background-color,transform] duration-150 hover:bg-sunrise-press active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-rule disabled:text-ink-soft"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" />
            <circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" />
            <circle cx="12" cy="12" r="1.3" fill="currentColor" />
          </svg>
          Surprise me
          <span className="sr-only"> (opens a random unplayed game in a new tab)</span>
        </button>
      </div>

      <div className="flex flex-col gap-4 border-y border-rule py-5 lg:flex-row lg:items-center">
        <div role="search" className="relative lg:w-80">
          <label htmlFor="game-search" className="sr-only">
            Search games
          </label>
          <input
            ref={searchRef}
            id="game-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setQuery("")}
            placeholder="Search games"
            autoComplete="off"
            className="min-h-12 w-full rounded-full border-2 border-control bg-sheet px-5 pr-12 placeholder:text-ink-soft focus:border-cobalt"
          />
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-rule px-1.5 text-sm text-ink-soft sm:block"
          >
            /
          </kbd>
        </div>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {[{ id: "all" as const, label: "All" }, ...categories].map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filter === option.id}
              onClick={() => setFilter(option.id)}
              className="min-h-11 rounded-full border-2 border-control px-4 font-bold text-ink-soft transition-transform duration-100 hover:border-ink hover:text-ink active:scale-[0.96] aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {filtering ? `${visible.length} games shown` : ""}
      </p>

      {sections.length === 0 && (
        <div className="py-16">
          <p className="font-display text-4xl font-extrabold">No games match</p>
          <p className="mt-2 text-ink-soft">Try a different word or category.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 min-h-12 rounded-full border-2 border-ink px-6 font-bold hover:border-sunrise hover:bg-sunrise hover:text-on-sunrise"
          >
            Clear search and filters
          </button>
        </div>
      )}

      {sections.map((section) => (
        <section key={section.id} aria-labelledby={`sec-${section.id}`} className="mt-12">
          <h2
            id={`sec-${section.id}`}
            className="mb-5 flex items-baseline justify-between gap-3 border-b-4 border-ink pb-2 font-display text-4xl font-black"
          >
            {section.title}
            <span className="font-sans text-base font-bold text-ink-soft">
              {section.games.length} {section.games.length === 1 ? "game" : "games"}
            </span>
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {section.games.map((game) => (
              <li key={game.slug} data-flip-id={game.slug} data-enter className="flex">
                <GameCard
                  game={game}
                  played={played.has(game.slug)}
                  favorite={favorites.has(game.slug)}
                  onTogglePlayed={() =>
                    updateState((state, today) => togglePlayed(state, game.slug, today))
                  }
                  onToggleFavorite={() => onToggleFavorite(game.slug)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
