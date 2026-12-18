"use client";

import { Switch } from "@/components/Switch";
import { setAppBar, showsAppBar } from "@/lib/daily-state";
import { updateState, useDailyState } from "@/lib/store";

export function AppBarToggle() {
  const saved = useDailyState();
  return (
    <div className="mt-8">
      <Switch
        label="Quick navigation bar"
        detail="Shown at the bottom of the home-screen app."
        checked={saved ? showsAppBar(saved) : null}
        onChange={(on) => updateState((state) => setAppBar(state, on))}
      />
    </div>
  );
}
