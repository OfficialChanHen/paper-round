import type { Metadata } from "next";
import Link from "next/link";
import { RolledPaper } from "@/components/RolledPaper";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex flex-col-reverse items-start gap-8 py-16 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="font-display text-[clamp(3.5rem,14vw,7rem)] font-black leading-[0.9]">
          Off the route
        </h1>
        <p className="mt-4 max-w-[45ch] text-lg text-ink-soft">
          This page isn&rsquo;t a stop on today&rsquo;s round.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-12 items-center rounded-full bg-sunrise px-6 font-bold text-on-sunrise transition-colors duration-150 hover:bg-sunrise-press"
        >
          Back to today&rsquo;s round
        </Link>
      </div>
      <div aria-hidden="true" className="relative size-40 shrink-0 sm:size-64">
        <div className="halftone-sun absolute inset-[4%]" />
        <div className="absolute inset-0 rotate-[100deg] [&>svg]:size-full">
          <RolledPaper />
        </div>
      </div>
    </div>
  );
}
