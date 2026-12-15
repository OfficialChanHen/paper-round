import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-h-12 items-center font-display text-[1.625rem] font-extrabold leading-none whitespace-nowrap sm:text-3xl"
        >
          Paper Round
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link
            href="/my-paper"
            className="flex min-h-12 items-center px-2 font-bold whitespace-nowrap underline-offset-4 hover:underline"
          >
            My paper
          </Link>
          <Link
            href="/about"
            className="flex min-h-12 items-center px-2 text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          >
            About
          </Link>
          <Link
            href="/settings"
            aria-label="Settings"
            className="group grid size-12 place-items-center rounded-full text-ink-soft hover:bg-cobalt-wash hover:text-ink"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-6 transition-transform duration-300 ease-out group-hover:rotate-45 motion-reduce:transition-none"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinejoin="round"
            >
              <path d="M10.3 2.5h3.4l.5 2.6a7.6 7.6 0 0 1 1.9 1.1l2.5-.9 1.7 2.9-2 1.7a7.6 7.6 0 0 1 0 2.2l2 1.7-1.7 2.9-2.5-.9a7.6 7.6 0 0 1-1.9 1.1l-.5 2.6h-3.4l-.5-2.6a7.6 7.6 0 0 1-1.9-1.1l-2.5.9-1.7-2.9 2-1.7a7.6 7.6 0 0 1 0-2.2l-2-1.7 1.7-2.9 2.5.9a7.6 7.6 0 0 1 1.9-1.1z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Link>
        </nav>
      </div>
    </header>
  );
}
