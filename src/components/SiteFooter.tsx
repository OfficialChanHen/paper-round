import Link from "next/link";
import { CreatorIcon } from "@/components/CreatorIcon";
import { creator } from "@/data/creator";

const links = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms and disclaimer" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-rule">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-ink-soft sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-4">
          <p className="max-w-[65ch]">
            Paper Round is an independent directory. It is not affiliated with or endorsed by any
            publisher it links to, and all game names and trademarks belong to their owners.
          </p>
          <div className="flex flex-wrap items-center gap-x-4">
            <span>Made by {creator.name}</span>
            <a
              href={`mailto:${creator.email}`}
              className="flex min-h-11 items-center underline underline-offset-4 hover:text-ink"
            >
              {creator.email}
            </a>
            <span className="-ml-2.5 flex gap-1">
              {creator.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${link.label} (opens in new tab)`}
                  title={link.label}
                  className="grid size-11 place-items-center rounded-full hover:bg-cobalt-wash hover:text-ink"
                >
                  <CreatorIcon label={link.label} />
                </a>
              ))}
            </span>
          </div>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-4 md:justify-end">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex min-h-11 min-w-11 items-center underline underline-offset-4 hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
