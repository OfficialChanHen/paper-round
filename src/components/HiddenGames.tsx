"use client";

import { categories, games } from "@/data/games";
import { toggleHidden } from "@/lib/daily-state";
import { updateState, useDailyState } from "@/lib/store";

export function HiddenGames() {
  const saved = useDailyState();
  const hidden = new Set(saved?.hidden ?? []);

  return (
    <fieldset className="mt-10">
      <legend className="font-display text-[1.75rem] font-extrabold leading-tight">Games on your round</legend>
      <div className="mt-1 flex flex-wrap items-center gap-x-4">
        <p className="text-ink-soft">Unticked games are hidden from the home page and Surprise me.</p>
        {hidden.size > 0 && (
          <button
            type="button"
            onClick={() => updateState((state) => ({ ...state, hidden: [] }))}
            className="min-h-11 font-bold text-cobalt underline underline-offset-4"
          >
            Show all
          </button>
        )}
      </div>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <div key={category.id}>
            <h2 className="!mt-0 border-b-2 border-ink pb-1 !text-xl">{category.label}</h2>
            <ul className="!mt-2 !list-none !pl-0">
              {games
                .filter((game) => game.category === category.id)
                .map((game) => (
                  <li key={game.slug} className="!mt-0">
                    <label className="flex min-h-11 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        className="check"
                        checked={!hidden.has(game.slug)}
                        disabled={!saved}
                        onChange={() => updateState((state) => toggleHidden(state, game.slug))}
                      />
                      {game.name}
                    </label>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
