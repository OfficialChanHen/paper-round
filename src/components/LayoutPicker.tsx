"use client";

import { RadioCards } from "@/components/RadioCards";
import { setView, type View } from "@/lib/daily-state";
import { updateState, useDailyState } from "@/lib/store";
import { useView } from "@/lib/view";

const icon = (rows: boolean) => (
  <svg viewBox="0 0 32 32" className="size-8 text-ink" fill="none" stroke="currentColor" strokeWidth={2}>
    {rows ? (
      <path d="M5 8 H27 M5 16 H27 M5 24 H27" strokeLinecap="round" />
    ) : (
      <>
        <rect x="4" y="5" width="10" height="22" />
        <rect x="18" y="5" width="10" height="22" />
      </>
    )}
  </svg>
);

const options: { value: View; label: string; detail: string; visual: React.ReactNode }[] = [
  { value: "cards", label: "Cards", detail: "Newspaper columns", visual: icon(false) },
  { value: "list", label: "Compact list", detail: "One line per game", visual: icon(true) },
];

export function LayoutPicker() {
  const saved = useDailyState();
  const view = useView(saved);
  return (
    <RadioCards
      legend="Layout"
      name="layout"
      options={options}
      value={saved ? view : null}
      onChange={(view) => updateState((state) => setView(state, view))}
    />
  );
}
