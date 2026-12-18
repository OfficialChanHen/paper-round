import type { Metadata } from "next";
import { PageHeading } from "@/components/PageHeading";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Paper Round stores and what it doesn't.",
};

export default function PrivacyPage() {
  return (
    <div className="prose-page">
      <PageHeading>Privacy</PageHeading>
      <p className="mt-6 text-lg">
        Paper Round collects nothing about you. There are no accounts, cookies, analytics, ads or
        tracking scripts.
      </p>

      <h2>What&rsquo;s stored on your device</h2>
      <p>
        Features that remember your choices, such as which games you&rsquo;ve played today and
        your favorites, hidden games, layout, appearance, accessibility choices (reduce motion, larger text, higher contrast) and whether the home-screen app shows its navigation bar, save them in your browser&rsquo;s local
        storage. On phones, it also notes when it last showed how to add Paper Round to your home
        screen, so that tip appears at most twice. That data stays on your
        device and is never sent to a server. Clearing your browser data for this site removes it.
      </p>
      <p>
        If you paste a game&rsquo;s share text, your browser reads it and keeps only the game, the
        puzzle number, your score and the date. The text itself isn&rsquo;t saved and links in it are
        never opened. Paper Round looks at your clipboard only when you press a paste button. Days
        you played are kept too, for your delivery streak. You can clear all of it in Settings.
      </p>

      <h2>Hosting</h2>
      <p>
        The site is hosted on Vercel, which processes standard request data such as IP addresses to
        serve pages and protect against abuse. Paper Round doesn&rsquo;t receive or keep that data.
      </p>

      <h2>Contact details on this site</h2>
      <p>
        The creator&rsquo;s email address is shown publicly on this site so you can get in touch.
        There is no contact form, and if you send an email, it is only used to reply.
      </p>

      <h2>Game sites</h2>
      <p>
        When you open a game, you leave Paper Round. The game&rsquo;s publisher has its own privacy
        policy, which applies there.
      </p>

      <p className="mt-10 text-sm text-ink-soft">Last updated 15 December 2026.</p>
    </div>
  );
}
