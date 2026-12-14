import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-h-12 items-center font-display text-3xl font-extrabold leading-none"
        >
          Paper Round
        </Link>
        <nav aria-label="Main">
          <Link
            href="/about"
            className="flex min-h-12 items-center px-2 text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
