"use client";

import { accessLabel, type GameItemProps } from "@/components/GameCard";
import { GameIcon } from "@/components/GameIcon";
import { hostOf } from "@/data/games";

export function GameRow({ game, played, score, favorite, onTogglePlayed, onToggleFavorite, onPlay }: GameItemProps) {
  const access = accessLabel(game);

  return (
    <article
      data-played={played || undefined}
      className="flex w-full items-center gap-1 border-b border-rule py-2 max-[359px]:gap-0 sm:gap-3"
    >
      <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
        <input type="checkbox" checked={played} onChange={onTogglePlayed} className="check" />
        <span className="sr-only">Played {game.name} today</span>
      </label>
      <div data-game-icon aria-hidden="true" className="grid size-9 shrink-0 place-items-center border border-ink bg-cobalt-wash text-cobalt mr-1.5 max-[359px]:size-8 sm:mr-0">
        <GameIcon kind={game.icon} className="size-6" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-2xl font-black leading-none break-words max-[359px]:text-lg">{game.name}</h3>
        <p className="text-sm text-ink-soft">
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
        className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft transition-transform duration-100 hover:bg-cobalt-wash hover:text-cobalt active:scale-90 aria-pressed:text-cobalt"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill={favorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
          <path d="M12 3 L14.6 8.9 L21 9.5 L16.2 13.8 L17.6 20.1 L12 16.8 L6.4 20.1 L7.8 13.8 L3 9.5 L9.4 8.9 Z" />
        </svg>
      </button>
      <a
        href={game.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Play ${game.name} on ${hostOf(game.url)} (opens in new tab)`}
        onClick={onPlay}
        className="flex min-h-11 shrink-0 items-center rounded-full border-2 border-ink px-4 font-bold max-[359px]:px-3 transition-[color,background-color,border-color,transform] duration-150 hover:border-sunrise hover:bg-sunrise hover:text-on-sunrise active:scale-[0.97]"
      >
        Play
      </a>
    </article>
  );
}
