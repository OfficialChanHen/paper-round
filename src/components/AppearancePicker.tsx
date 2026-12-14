"use client";

import { RadioCards } from "@/components/RadioCards";
import { setTheme, useTheme, type Theme } from "@/lib/theme";

const swatch = (background: string) => (
  <span className="block size-9 rounded-full border border-control" style={{ background }} />
);

const options: { value: Theme; label: string; detail: string; visual: React.ReactNode }[] = [
  { value: "system", label: "System", detail: "Match your device", visual: swatch("linear-gradient(135deg, #f2f4f7 0 50%, #0f1829 50% 100%)") },
  { value: "light", label: "Light", detail: "Newsprint white", visual: swatch("#f2f4f7") },
  { value: "dark", label: "Dark", detail: "Before sunrise", visual: swatch("#0f1829") },
];

export function AppearancePicker() {
  return <RadioCards legend="Appearance" name="appearance" options={options} value={useTheme()} onChange={setTheme} />;
}
