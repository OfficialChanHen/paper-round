import type { SavedState, View } from "./daily-state";

/** Everyone starts on the compact list until they pick cards in Settings. */
export function useView(saved: SavedState | null): View {
  return saved?.view ?? "list";
}
