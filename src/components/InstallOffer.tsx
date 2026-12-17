"use client";

import { useEffect, useRef, useState } from "react";
import { InstallIllustration } from "@/components/InstallIllustration";
import { InstallSteps } from "@/components/InstallSteps";
import { noOffers, parseInstallMemory, platformOf, recordOffer, shouldOffer, type InstallMemory, type InstallPlatform } from "@/lib/install-prompt";

const KEY = "paper-round:install:v1";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function readMemory(): InstallMemory {
  try {
    return parseInstallMemory(localStorage.getItem(KEY));
  } catch {
    return noOffers;
  }
}

function writeMemory(memory: InstallMemory) {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // Storage blocked: the offer may come back, which is harmless.
  }
}

// Chrome offers its own install sheet once per page load; keep it for our button instead of its banner.
let installEvent: InstallPromptEvent | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installEvent = event as InstallPromptEvent;
  });
  window.addEventListener("appinstalled", () => writeMemory({ ...readMemory(), installed: true }));
}

const isPhone = () => matchMedia("(pointer: coarse)").matches && matchMedia("(max-width: 1024px)").matches;
const isStandalone = () =>
  matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** Waits for other prompts and dialogs to close, so the offer never stacks on top of them. */
const busy = () => document.querySelector("dialog[open], .play-prompt") !== null;

interface InstallOfferProps {
  /** Games ticked today; a returning visitor's offer follows a fresh tick. */
  played: number;
  /** Days with games played before today. */
  days: string[];
  today: string | null;
}

export function InstallOffer({ played, days, today }: InstallOfferProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const seen = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [platform, setPlatform] = useState<InstallPlatform | null>(null);

  useEffect(() => {
    if (today === null) return;
    const before = seen.current;
    seen.current = played;
    // A first visit gets the offer on arrival; after that it only follows a fresh tick.
    const arrival = before === null;
    if ((!arrival && played <= before) || timer.current) return;
    const memory = readMemory();
    if (arrival && memory.offers > 0) return;
    const daysPlayed = new Set([...days, today]).size;
    if (!shouldOffer({ memory, today, daysPlayed, phone: isPhone(), standalone: isStandalone() })) return;
    const kind = platformOf(navigator.userAgent, navigator.maxTouchPoints, installEvent !== null);
    if (kind === "other") return;
    let waited = 0;
    timer.current = setInterval(() => {
      waited += 1;
      if (arrival && waited < 2) return;
      if (busy() && waited < 40) return;
      clearInterval(timer.current!);
      if (busy()) return;
      writeMemory(recordOffer(memory, today));
      setPlatform(kind);
    }, 700);
  }, [played, days, today]);

  useEffect(() => () => clearInterval(timer.current ?? undefined), []);

  useEffect(() => {
    if (platform && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [platform]);

  const close = () => dialogRef.current?.close();

  async function install() {
    const event = installEvent;
    installEvent = null;
    close();
    if (!event) return;
    await event.prompt();
    if ((await event.userChoice).outcome === "accepted") writeMemory({ ...readMemory(), installed: true });
  }

  if (!platform) return null;
  const manual = platform === "ios" ? "ios" : "android";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="install-title"
      onClose={() => setPlatform(null)}
      onClick={(event) => event.target === event.currentTarget && close()}
      className="install-sheet text-ink"
    >
      <div className="rounded-t-[1.75rem] bg-sheet px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="install-stage rounded-2xl py-5">
          <InstallIllustration platform={manual} />
        </div>
        <h2 id="install-title" className="mt-5 font-display text-[2rem] leading-[0.95] font-black">
          Keep the paper on your home screen
        </h2>
        <p className="mt-2 text-ink-soft">Tomorrow&rsquo;s round opens in one tap.</p>
        {platform === "prompt" ? (
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={close} className="min-h-12 flex-1 rounded-full border-2 border-ink font-bold hover:bg-ink hover:text-sheet">
              Not now
            </button>
            <button type="button" onClick={install} className="min-h-12 flex-[1.4] rounded-full bg-sunrise font-bold text-on-sunrise hover:bg-sunrise-press">
              Add to home screen
            </button>
          </div>
        ) : (
          <>
            <div className="mt-5">
              <InstallSteps platform={manual} />
            </div>
            <button type="button" onClick={close} className="mt-6 min-h-12 w-full rounded-full bg-ink font-bold text-sheet hover:bg-cobalt">
              Got it
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
