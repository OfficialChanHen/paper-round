"use client";

import { setTheme, useTheme, type Theme } from "@/lib/theme";

const options: { value: Theme; label: string; detail: string }[] = [
  { value: "system", label: "System", detail: "Match your device" },
  { value: "light", label: "Light", detail: "Newsprint white" },
  { value: "dark", label: "Dark", detail: "Before sunrise" },
];

const swatch: Record<Theme, string> = {
  system: "linear-gradient(135deg, #f2f4f7 0 50%, #0f1829 50% 100%)",
  light: "#f2f4f7",
  dark: "#0f1829",
};

export function AppearancePicker() {
  const theme = useTheme();

  return (
    <fieldset className="mt-10">
      <legend className="font-display text-[1.75rem] font-extrabold leading-tight">Appearance</legend>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-16 cursor-pointer items-center gap-4 rounded-md border-2 border-control bg-sheet p-4 hover:border-ink has-[:checked]:border-cobalt has-[:checked]:bg-cobalt-wash has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-cobalt"
          >
            <input
              type="radio"
              name="appearance"
              value={option.value}
              checked={theme === option.value}
              onChange={() => setTheme(option.value)}
              className="size-5 shrink-0 accent-[var(--cobalt)] focus-visible:outline-none"
            />
            <span
              aria-hidden="true"
              className="size-9 shrink-0 rounded-full border border-control"
              style={{ background: swatch[option.value] }}
            />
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
