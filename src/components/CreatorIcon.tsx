import { BsGithub, BsLinkedin } from "react-icons/bs";

const logos = { LinkedIn: BsLinkedin, GitHub: BsGithub };

/** Official logos for profile links, and a globe for any other site. */
export function CreatorIcon({ label }: { label: string }) {
  const Logo = logos[label as keyof typeof logos];
  if (Logo) return <Logo aria-hidden="true" className="size-6 shrink-0" />;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12 H21 M12 3 C7 8 7 16 12 21 C17 16 17 8 12 3" />
    </svg>
  );
}
