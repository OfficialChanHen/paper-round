export interface SavedState {
  playedOn: string;
  played: string[];
  favorites: string[];
}

export function localDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function msUntilMidnight(now: Date): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return midnight.getTime() - now.getTime();
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

export function parseSaved(raw: string | null): SavedState {
  let data: Record<string, unknown> = {};
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === "object") data = parsed as Record<string, unknown>;
  } catch {
    // Corrupt storage starts fresh rather than breaking the page.
  }
  return {
    playedOn: typeof data.playedOn === "string" ? data.playedOn : "",
    played: strings(data.played),
    favorites: strings(data.favorites),
  };
}

export function forToday(state: SavedState, today: string): SavedState {
  return state.playedOn === today ? state : { ...state, playedOn: today, played: [] };
}

const toggle = (list: string[], slug: string) =>
  list.includes(slug) ? list.filter((item) => item !== slug) : [...list, slug];

export function togglePlayed(state: SavedState, slug: string, today: string): SavedState {
  const current = forToday(state, today);
  return { ...current, played: toggle(current.played, slug) };
}

export function toggleFavorite(state: SavedState, slug: string): SavedState {
  return { ...state, favorites: toggle(state.favorites, slug) };
}
