import { useSyncExternalStore } from "react";
import { platformOf } from "./install-prompt";

const query = "(display-mode: standalone)";

/** Opened from the home screen rather than in a browser tab. iOS reports it on navigator instead of the media query. */
export const isStandalone = () => matchMedia(query).matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

function subscribe(onChange: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export type BarStyle = "glass" | "solid";

/** How the home-screen app dresses its bar: glass to sit with iOS, solid everywhere else. Null in a browser tab. */
function snapshot(): BarStyle | null {
  if (!isStandalone()) return null;
  return platformOf(navigator.userAgent, navigator.maxTouchPoints, false) === "ios" ? "glass" : "solid";
}

export const useAppBarStyle = () => useSyncExternalStore(subscribe, snapshot, () => null);
