// Generic drawings, not the companies' logos: a profile card, code brackets and a globe.
const paths: Record<string, React.ReactNode> = {
  LinkedIn: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2.2" />
      <path d="M5.5 16.5 C6 14 12 14 12.5 16.5 M15 9.5 H18 M15 13.5 H18" />
    </>
  ),
  GitHub: <path d="M8 7 L3 12 L8 17 M16 7 L21 12 L16 17 M13.5 5 L10.5 19" />,
  Portfolio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12 H21 M12 3 C7 8 7 16 12 21 C17 16 17 8 12 3" />
    </>
  ),
};

export function CreatorIcon({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {paths[label]}
    </svg>
  );
}
