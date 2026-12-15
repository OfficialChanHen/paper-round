"use client";

import { clearArchive, useArchive } from "@/lib/store";

export function ClearScores() {
  const filed = useArchive();
  const empty = !filed || (filed.archive.results.length === 0 && filed.archive.days.length === 0);

  function clear() {
    if (window.confirm("Clear every saved score and your delivery streak? This can't be undone.")) clearArchive();
  }

  return (
    <section aria-labelledby="clear-scores">
      <h2 id="clear-scores">Score history</h2>
      <p className="text-ink-soft">
        {empty ? "No scores or deliveries saved yet." : "Saved only in this browser."}
      </p>
      <button
        type="button"
        onClick={clear}
        disabled={empty}
        className="mt-4 min-h-12 rounded-full border-2 border-caution px-6 font-bold text-caution hover:bg-caution hover:text-paper disabled:cursor-not-allowed disabled:border-rule disabled:bg-transparent disabled:text-ink-soft"
      >
        Clear score history
      </button>
    </section>
  );
}
