"use client";

import { useRef, useState } from "react";
import type { Edition } from "@/lib/edition";
import { drawFrontPage, shareOrSave } from "@/lib/share-image";

interface SharePaperProps {
  text: string;
  edition: Edition;
  date: string;
  streak: number;
  host: string;
  className: string;
}

const outlined = "min-h-12 rounded-full border-2 border-ink px-5 font-bold hover:bg-ink hover:text-paper disabled:border-rule disabled:bg-transparent disabled:text-ink-soft";

export function SharePaper({ text, edition, date, streak, host, className }: SharePaperProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState<File | null>(null);
  const [notice, setNotice] = useState("");

  // The image is drawn up front because browsers only allow copying right after a tap.
  async function open() {
    setNotice("");
    setImage(null);
    dialogRef.current?.showModal();
    try {
      setImage(await drawFrontPage(edition, date, streak, host));
    } catch {
      setNotice("This browser can't make the image, but the text still copies.");
    }
  }

  async function copy(write: () => Promise<void>, done: string) {
    try {
      await write();
      setNotice(done);
    } catch {
      setNotice("The browser blocked copying. Select the text above and copy it instead.");
    }
  }

  async function copyImage(file: File) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": file })]);
      setNotice("Image copied. Paste it anywhere.");
    } catch {
      setNotice("This browser can't copy images. Save it instead.");
    }
  }

  return (
    <>
      <button type="button" onClick={open} className={className}>
        Share
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="share-title"
        onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
        className="paste-desk m-auto w-[min(30rem,calc(100vw-2rem))] bg-transparent p-0 text-ink"
      >
        <div className="newspaper p-6 py-8">
          <h2 id="share-title" className="font-display text-4xl font-black leading-none">
            Share this paper
          </h2>
          <pre tabIndex={0} aria-label="Share text" className="mt-4 max-h-[45dvh] overflow-auto border border-ink bg-sheet p-4 font-sans whitespace-pre-wrap select-all">
            {text}
          </pre>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => copy(() => navigator.clipboard.writeText(text), "Text copied. Paste it anywhere.")}
              className="min-h-12 rounded-full bg-sunrise px-6 font-bold text-on-sunrise hover:bg-sunrise-press"
            >
              Copy text
            </button>
            <button type="button" disabled={!image} onClick={() => image && copyImage(image)} className={outlined}>
              Copy image
            </button>
            <button
              type="button"
              disabled={!image}
              onClick={async () => image && setNotice((await shareOrSave(image)) === "saved" ? "Image saved to your downloads." : "")}
              className={outlined}
            >
              Send or save image
            </button>
            <button type="button" onClick={() => dialogRef.current?.close()} className="min-h-12 px-3 font-bold text-cobalt underline underline-offset-4">
              Close
            </button>
          </div>
          <p role="status" className="mt-3 min-h-6 font-bold">
            {notice}
          </p>
        </div>
      </dialog>
    </>
  );
}
