import { shiftDay } from "./archive";

/** What the home-screen offer remembers between visits. */
export interface InstallMemory {
  offers: number;
  lastOffer: string | null;
  installed: boolean;
}

export const noOffers: InstallMemory = { offers: 0, lastOffer: null, installed: false };

const MAX_OFFERS = 2;
const GAP_DAYS = 14;

export function parseInstallMemory(raw: string | null): InstallMemory {
  try {
    const data = JSON.parse(raw ?? "null") as Partial<Record<keyof InstallMemory, unknown>> | null;
    return {
      offers: Number.isInteger(data?.offers) ? (data!.offers as number) : 0,
      lastOffer: typeof data?.lastOffer === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.lastOffer) ? data.lastOffer : null,
      installed: data?.installed === true,
    };
  } catch {
    return noOffers;
  }
}

export const recordOffer = (memory: InstallMemory, today: string): InstallMemory => ({ ...memory, offers: memory.offers + 1, lastOffer: today });

interface OfferContext {
  memory: InstallMemory;
  today: string;
  /** Days with at least one game played, today included. */
  daysPlayed: number;
  phone: boolean;
  /** Already running from the home screen. */
  standalone: boolean;
}

/** Only for phones: always on a first visit, then once more for someone who came back on a second day, two weeks later. */
export function shouldOffer({ memory, today, daysPlayed, phone, standalone }: OfferContext): boolean {
  if (!phone || standalone || memory.installed || memory.offers >= MAX_OFFERS) return false;
  if (memory.offers === 0) return true;
  if (daysPlayed < 2) return false;
  return !memory.lastOffer || shiftDay(memory.lastOffer, GAP_DAYS) <= today;
}

/** "prompt" means the browser can install with one tap; the others need the steps shown. */
export type InstallPlatform = "ios" | "android" | "prompt" | "other";

export function platformOf(userAgent: string, touchPoints: number, canPrompt: boolean): InstallPlatform {
  // iPads ask for the desktop site, so they read as a Mac with a touch screen.
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return "ios";
  if (canPrompt) return "prompt";
  return /Android/.test(userAgent) ? "android" : "other";
}
