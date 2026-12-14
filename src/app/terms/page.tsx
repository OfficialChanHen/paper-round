import type { Metadata } from "next";
import { PageHeading } from "@/components/PageHeading";

export const metadata: Metadata = {
  title: "Terms and disclaimer",
  description: "The terms for using Paper Round and its non-affiliation disclaimer.",
};

export default function TermsPage() {
  return (
    <div className="prose-page">
      <PageHeading>Terms and disclaimer</PageHeading>

      <h2>Not affiliated</h2>
      <p>
        Paper Round is an independent directory. It is not affiliated with, endorsed by or
        sponsored by any publisher it links to. All game names, trademarks and logos belong to
        their owners. Names appear here only to identify each game, and the icons are generic
        drawings made for this site.
      </p>

      <h2>Links to other sites</h2>
      <p>
        Every game is played on its publisher&rsquo;s own site, under that site&rsquo;s terms. Paper
        Round doesn&rsquo;t control those sites and isn&rsquo;t responsible for their content,
        availability, prices or data practices. A game may change, move behind a paywall or close
        without notice.
      </p>

      <h2>Using this site</h2>
      <p>
        Paper Round is free and non-commercial. It&rsquo;s provided as is, without warranties of
        any kind. Game details such as play time and access requirements are estimates, last checked
        in December 2026, and may be out of date.
      </p>

      <h2>Corrections and removal</h2>
      <p>
        If you publish a game listed here and want its listing changed or removed, open an issue on
        the{" "}
        <a href="https://github.com/OfficialChanHen/paper-round/issues" target="_blank" rel="noopener noreferrer">
          project&rsquo;s GitHub page
        </a>{" "}
        and it will be handled promptly.
      </p>

      <p className="mt-10 text-sm text-ink-soft">Last updated 14 December 2026.</p>
    </div>
  );
}
