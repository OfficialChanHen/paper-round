import { fitRows, type Edition } from "./edition";
import { nameOf, scoreLabel } from "./headlines";

const WIDTH = 1080;
const HEIGHT = 1350;
const MARGIN = 72;
const INK = "#13203a";
const SOFT = "#4a5670";

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && ctx.measureText(joined).width <= width) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}

/** Draws the day's paper on the device. Scores only, so it never spoils an answer. */
export async function drawFrontPage(edition: Edition, date: string, streak: number, host: string): Promise<File> {
  const style = getComputedStyle(document.documentElement);
  const display = style.getPropertyValue("--font-big-shoulders") || "sans-serif";
  const body = style.getPropertyValue("--font-atkinson") || "sans-serif";
  await Promise.all([document.fonts.load(`900 100px ${display}`), document.fonts.load(`400 32px ${body}`)]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");
  const right = WIDTH - MARGIN;
  const inner = WIDTH - MARGIN * 2;

  ctx.fillStyle = "#e9e9e4";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Halftone sunrise, as on the site.
  ctx.fillStyle = "#ffb400";
  for (let x = 0; x <= WIDTH; x += 22) {
    for (let y = 1100; y <= HEIGHT; y += 22) {
      const reach = 1 - Math.hypot(x - WIDTH, y - HEIGHT) / 250;
      if (reach <= 0) continue;
      ctx.beginPath();
      ctx.arc(x, y, reach * 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = INK;
  ctx.font = `900 118px ${display}`;
  ctx.fillText("Paper Round", MARGIN, 168);
  ctx.fillRect(MARGIN, 200, inner, 10);
  ctx.fillRect(MARGIN, 216, inner, 2);
  ctx.font = `400 32px ${body}`;
  ctx.fillStyle = SOFT;
  ctx.fillText(date, MARGIN, 266);
  if (streak > 1) {
    ctx.textAlign = "right";
    ctx.fillText(`${streak} days delivered`, right, 266);
    ctx.textAlign = "left";
  }

  ctx.fillStyle = INK;
  ctx.font = `900 150px ${display}`;
  let y = 420;
  for (const line of wrap(ctx, edition.title ?? "", inner)) {
    ctx.fillText(line, MARGIN, y);
    y += 136;
  }
  ctx.font = `400 42px ${body}`;
  for (const line of wrap(ctx, edition.summary, inner)) {
    ctx.fillText(line, MARGIN, y - 50);
    y += 56;
  }
  y -= 46;

  const room = Math.floor((HEIGHT - 120 - y) / 66);
  const { shown, more } = fitRows(edition.rest.length, Math.max(0, room));
  for (const story of edition.rest.slice(0, shown)) {
    ctx.fillStyle = INK;
    ctx.fillRect(MARGIN, y, inner, 2);
    ctx.font = `800 42px ${display}`;
    ctx.fillText(nameOf(story.slug, story.level), MARGIN, y + 48);
    ctx.font = `400 34px ${body}`;
    ctx.textAlign = "right";
    ctx.fillText(scoreLabel(story), right, y + 47);
    ctx.textAlign = "left";
    y += 66;
  }
  if (more > 0) {
    ctx.fillStyle = INK;
    ctx.fillRect(MARGIN, y, inner, 2);
    ctx.font = `400 34px ${body}`;
    ctx.fillText(`and ${more} more`, MARGIN, y + 47);
  }

  ctx.fillStyle = INK;
  ctx.font = `400 30px ${body}`;
  ctx.fillText(host, MARGIN, HEIGHT - 56);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not draw the image");
  return new File([blob], "my-paper-round.png", { type: "image/png" });
}

export async function shareOrSave(file: File): Promise<"shared" | "saved"> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "shared";
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "saved";
}
