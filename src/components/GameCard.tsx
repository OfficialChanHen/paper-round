"use client";

import { useEffect, useRef } from "react";
import { GameIcon } from "@/components/GameIcon";
import { hostOf, type Game, type Pattern } from "@/data/games";
import { loadMotion, prefersReducedMotion } from "@/lib/motion";

export function accessLabel(game: Game): string | null {
  if (game.accessNote) return game.accessNote;
  if (game.requiresAccount) return "Sign-in required";
  return null;
}

export interface GameItemProps {
  game: Game;
  pattern: Pattern;
  played: boolean;
  /** Today's filed result, such as "3 of 6 guesses". */
  score: string | null;
  favorite: boolean;
  onTogglePlayed: () => void;
  onToggleFavorite: () => void;
  onPlay: () => void;
}

export function GameCard({ game, pattern, played, score, favorite, onTogglePlayed, onToggleFavorite, onPlay }: GameItemProps) {
  const host = hostOf(game.url);
  const access = accessLabel(game);
  const tileRef = useRef<HTMLDivElement>(null);
  const userToggled = useRef(false);

  useEffect(() => {
    if (!played || !userToggled.current || prefersReducedMotion()) return;
    userToggled.current = false;
    loadMotion().then(({ gsap }) => {
      gsap.fromTo(
        tileRef.current,
        { scale: 1.5, rotate: -25, opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.28, ease: "back.out(2.5)", clearProps: "all" },
      );
    });
  }, [played]);

  return (
    <article data-played={played || undefined} className="news-card flex w-full flex-col gap-4 p-5 pt-8">
      <div aria-hidden="true" className={`card-band screen tile-${pattern}`} />
      <header className="flex items-start gap-4 border-b border-rule pb-4">
        <div
          ref={tileRef}
          className={`grid size-16 shrink-0 place-items-center border border-ink ${
            played ? "bg-cobalt text-sheet" : `tile tile-${pattern} text-cobalt`
          }`}
        >
          {played ? (
            <svg viewBox="0 0 32 32" aria-hidden="true" className="size-9" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 17 L14 23 L25 10" />
            </svg>
          ) : (
            <GameIcon kind={game.icon} className="size-9" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[2rem] font-black leading-[0.95] break-words">
            {game.name}
          </h3>
          <p className="mt-1.5 text-sm text-ink-soft">
            {score ? <strong className="text-cobalt">{score}</strong> : `${game.playMinutes} min play`}
            {!score && access && (
              <>
                , <span className="font-bold text-caution">{access}</span>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          aria-pressed={favorite}
          aria-label={`Favorite ${game.name}`}
          onClick={onToggleFavorite}
          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-soft transition-transform duration-100 active:scale-90 hover:bg-cobalt-wash hover:text-cobalt aria-pressed:text-cobalt"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill={favorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
            <path d="M12 3 L14.6 8.9 L21 9.5 L16.2 13.8 L17.6 20.1 L12 16.8 L6.4 20.1 L7.8 13.8 L3 9.5 L9.4 8.9 Z" />
          </svg>
        </button>
      </header>

      <div className="flex-1">
        <p className="lede">{game.description}</p>
        <p className="mt-2 text-sm text-ink-soft">By {game.publisher}</p>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-rule pt-4">
        <label className="flex min-h-12 cursor-pointer items-center gap-3 pr-2 font-bold">
          <input
            type="checkbox"
            checked={played}
            onChange={() => {
              userToggled.current = true;
              onTogglePlayed();
            }}
            className="check"
          />
          Played
          <span className="sr-only"> {game.name} today</span>
        </label>
        <a
          href={game.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Play ${game.name} on ${host} (opens in new tab)`}
          onClick={onPlay}
          className="group flex min-h-12 min-w-28 items-center justify-center gap-2 rounded-full border-2 border-ink px-5 font-bold transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.97] hover:border-sunrise hover:bg-sunrise hover:text-on-sunrise active:bg-sunrise-press"
        >
          Play
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
            <path d="M6 3 H3 V13 H13 V10 M9 3 H13 V7 M13 3 L7 9" />
          </svg>
        </a>
      </footer>
    </article>
  );
}
