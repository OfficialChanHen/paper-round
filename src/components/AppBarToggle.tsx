"use client";

import { setAppBar, showsAppBar } from "@/lib/daily-state";
import { updateState, useDailyState } from "@/lib/store";

export function AppBarToggle() {
  const saved = useDailyState();
  const on = saved ? showsAppBar(saved) : true;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby="app-bar-label"
      aria-describedby="app-bar-detail"
      disabled={!saved}
      onClick={() => updateState((state) => setAppBar(state, !on))}
      className="group mt-8 flex min-h-14 w-full max-w-md items-center justify-between gap-4 rounded-lg border-2 border-control bg-sheet px-4 py-3 text-left hover:border-ink"
    >
      <span>
        <span id="app-bar-label" className="block font-bold">
          Quick navigation bar
        </span>
        <span id="app-bar-detail" className="block text-sm text-ink-soft">
          Shown at the bottom of the home-screen app.
        </span>
      </span>
      <span aria-hidden="true" className="switch-track">
        <span className="switch-knob" />
      </span>
    </button>
  );
}
