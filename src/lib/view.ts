import { useSyncExternalStore } from "react";
import type { SavedState, View } from "./daily-state";

const PHONE = "(max-width: 639px)";

function subscribe(listener: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

const isPhone = () => window.matchMedia(PHONE).matches;

// Until someone picks a layout, phones get the compact list and wider screens get cards.
export function useView(saved: SavedState | null): View {
  const phone = useSyncExternalStore(subscribe, isPhone, () => false);
  return saved?.view ?? (phone ? "list" : "cards");
}
