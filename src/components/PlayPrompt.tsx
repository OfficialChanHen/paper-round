"use client";

import type { Game } from "@/data/games";

interface PlayPromptProps {
  game: Game;
  onMarkPlayed: () => void;
  onPasteScore?: () => void;
  onDismiss: () => void;
}

export function PlayPrompt({ game, onMarkPlayed, onPasteScore, onDismiss }: PlayPromptProps) {
  return (
    <div
      role="region"
      aria-label="Mark as played"
      className="play-prompt fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-md bg-ink p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-paper shadow-lg"
    >
      <p role="status" className="min-w-40 flex-1 font-bold">
        Finished {game.name}?
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onDismiss}
          className="min-h-11 rounded-full border-2 border-paper px-4 font-bold hover:bg-paper hover:text-ink"
        >
          Not yet
        </button>
        <button
          type="button"
          onClick={onMarkPlayed}
          className={
            onPasteScore
              ? "min-h-11 rounded-full border-2 border-paper px-4 font-bold hover:bg-paper hover:text-ink"
              : "min-h-11 rounded-full bg-sunrise px-4 font-bold text-on-sunrise hover:bg-sunrise-press"
          }
        >
          Mark played
        </button>
        {onPasteScore && (
          <button
            type="button"
            onClick={onPasteScore}
            className="min-h-11 rounded-full bg-sunrise px-4 font-bold text-on-sunrise hover:bg-sunrise-press"
          >
            Paste score
          </button>
        )}
      </div>
    </div>
  );
}
