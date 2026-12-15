import type { Metadata } from "next";
import Link from "next/link";
import { CreatorIcon } from "@/components/CreatorIcon";
import { PageHeading } from "@/components/PageHeading";
import { creator } from "@/data/creator";

export const metadata: Metadata = {
  title: "About",
  description: "Why Paper Round exists and how the game list is chosen.",
};

export default function AboutPage() {
  return (
    <div className="prose-page">
      <PageHeading>About</PageHeading>
      <p className="mt-6 text-lg">
        Paper Round is a morning stop for the daily puzzle games people play in a browser. It
        gathers the popular ones on one page so you can work through them without hunting for
        bookmarks.
      </p>

      <h2>How it works</h2>
      <p>
        Every game opens on its official site in a new tab. Paper Round doesn&rsquo;t host, copy or
        embed any game, and it never loads anything from the publishers&rsquo; sites.
      </p>

      <h2>How games are chosen</h2>
      <p>
        The list favors widely played games that are free to play every day. Games that need a
        sign-in or a subscription for full play are marked on their card. Each link is checked by
        hand, and the descriptions are written here, not copied from the publishers.
      </p>

      <h2>Who runs it</h2>
      <p>
        Paper Round is made by {creator.name} as a non-commercial side project with no ads,
        sponsors or accounts. The source is on{" "}
        <a href="https://github.com/OfficialChanHen/paper-round" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        . See the <Link href="/terms">terms and disclaimer</Link> and the{" "}
        <Link href="/privacy">privacy notes</Link>.
      </p>

      <h2>Suggest a game</h2>
      <p>
        Know a daily game that belongs here?{" "}
        <a
          href="https://github.com/OfficialChanHen/paper-round/issues/new?template=suggest-a-game.yml"
          target="_blank"
          rel="noopener noreferrer"
        >
          Suggest it on GitHub<span className="sr-only"> (opens in new tab)</span>
        </a>
        . It needs to be free to play every day and run in a browser.
      </p>

      <h2>Get in touch</h2>
      <p>
        Write to me to suggest a game or report a broken link.
      </p>
      <ul className="not-prose mt-4 flex flex-wrap gap-3" role="list">
        <li>
          <a href={`mailto:${creator.email}`} className="creator-button">
            {creator.email}
          </a>
        </li>
        {creator.links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${link.label} (opens in new tab)`}
              className="creator-button"
            >
              <CreatorIcon label={link.label} />
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
