import Link from "next/link";

const links = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms and disclaimer" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-rule">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-ink-soft sm:px-6 md:grid-cols-[2fr_1fr]">
        <p className="max-w-[65ch]">
          Paper Round is an independent directory. It is not affiliated with or endorsed by any
          publisher it links to, and all game names and trademarks belong to their owners.
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-4 md:justify-end">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex min-h-11 items-center underline underline-offset-4 hover:text-ink"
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
