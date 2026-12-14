"use client";

import type { ReactNode } from "react";

interface Option<T extends string> {
  value: T;
  label: string;
  detail: string;
  visual: ReactNode;
}

interface RadioCardsProps<T extends string> {
  legend: string;
  name: string;
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
}

export function RadioCards<T extends string>({ legend, name, options, value, onChange }: RadioCardsProps<T>) {
  return (
    <fieldset className="mt-10">
      <legend className="font-display text-[1.75rem] font-extrabold leading-tight">{legend}</legend>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-16 cursor-pointer items-center gap-4 rounded-md border-2 border-control bg-sheet p-4 hover:border-ink has-[:checked]:border-cobalt has-[:checked]:bg-cobalt-wash has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-cobalt"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="radio focus-visible:outline-none"
            />
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center">
              {option.visual}
            </span>
            <span>
              <span className="block font-bold">{option.label}</span>
              <span className="block text-sm text-ink-soft">{option.detail}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
