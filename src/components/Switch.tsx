"use client";

import { useId } from "react";

interface SwitchProps {
  label: string;
  detail: string;
  /** Null until saved choices are read, so the switch never flips after load. */
  checked: boolean | null;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, detail, checked, onChange }: SwitchProps) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked ?? false}
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-detail`}
      disabled={checked === null}
      onClick={() => onChange(!checked)}
      className="flex min-h-14 w-full max-w-md items-center justify-between gap-4 rounded-lg border-2 border-control bg-sheet px-4 py-3 text-left hover:border-ink"
    >
      <span>
        <span id={`${id}-label`} className="block font-bold">
          {label}
        </span>
        <span id={`${id}-detail`} className="block text-sm text-ink-soft">
          {detail}
        </span>
      </span>
      <span aria-hidden="true" className="switch-track">
        <span className="switch-knob" />
      </span>
    </button>
  );
}
