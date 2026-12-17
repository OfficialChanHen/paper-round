import type { ReactNode } from "react";

const glyph = "inline-block size-5 -mt-0.5 align-middle";

export function ShareGlyph() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={glyph} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 7.5 H5.5 V17 H14.5 V7.5 H13 M10 2.5 V12 M6.8 5.5 L10 2.5 L13.2 5.5" />
    </svg>
  );
}

function AddGlyph() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={glyph} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      <rect x="3" y="3" width="14" height="14" rx="3.5" />
      <path d="M10 6.8 V13.2 M6.8 10 H13.2" />
    </svg>
  );
}

function MenuGlyph() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={glyph} fill="currentColor">
      <circle cx="10" cy="4.5" r="1.7" />
      <circle cx="10" cy="10" r="1.7" />
      <circle cx="10" cy="15.5" r="1.7" />
    </svg>
  );
}

const steps: Record<"ios" | "android", ReactNode[]> = {
  ios: [
    <>
      Tap <strong>Share</strong> <ShareGlyph />
    </>,
    <>
      Choose <strong>Add to Home Screen</strong> <AddGlyph />
    </>,
    <>
      Tap <strong>Add</strong>
    </>,
  ],
  android: [
    <>
      Tap the <strong>menu</strong> <MenuGlyph />
    </>,
    <>
      Choose <strong>Add to home screen</strong> or <strong>Install app</strong>
    </>,
    <>
      Tap <strong>Install</strong>
    </>,
  ],
};

export function InstallSteps({ platform }: { platform: "ios" | "android" }) {
  return (
    <ol className="install-steps flex flex-col gap-3">
      {steps[platform].map((step, i) => (
        <li key={i} className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-lg font-black">
            {i + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
