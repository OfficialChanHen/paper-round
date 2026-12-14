import { GameIcon } from "@/components/GameIcon";
import { hostOf, type Game } from "@/data/games";

function accessLabel(game: Game): string | null {
  if (game.accessNote) return game.accessNote;
  if (game.requiresAccount) return "Sign-in required";
  return null;
}

export function GameCard({ game }: { game: Game }) {
  const host = hostOf(game.url);
  const access = accessLabel(game);

  return (
    <article className="flex w-full flex-col gap-4 rounded-md border border-rule bg-sheet p-5">
      <div className="flex items-start gap-4">
        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-cobalt-wash text-cobalt">
          <GameIcon kind={game.icon} className="size-8" />
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-[1.75rem] font-extrabold leading-none break-words">
            {game.name}
          </h3>
          <p className="mt-1 text-sm text-ink-soft">{game.publisher}</p>
        </div>
      </div>

      <p className="flex-1">{game.description}</p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">About {game.playMinutes} min</span>
          {access && (
            <span className="rounded-sm bg-caution-wash px-2 py-0.5 font-bold text-caution">
              {access}
            </span>
          )}
        </div>
        <a
          href={game.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Play ${game.name} on ${host} (opens in new tab)`}
          className="ml-auto flex min-h-12 min-w-28 items-center justify-center gap-2 rounded-full border-2 border-ink px-5 font-bold transition-colors duration-150 hover:border-sunrise hover:bg-sunrise hover:text-on-sunrise active:bg-sunrise-press"
        >
          Play
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
            <path d="M6 3 H3 V13 H13 V10 M9 3 H13 V7 M13 3 L7 9" />
          </svg>
        </a>
      </div>
    </article>
  );
}
