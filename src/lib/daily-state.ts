export type View = "cards" | "list";

export interface SavedState {
  playedOn: string;
  played: string[];
  favorites: string[];
  hidden: string[];
  view: View | null;
  /** Saved only once turned off; the home-screen app shows its bar by default. */
  appBar?: false;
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
    hidden: strings(data.hidden),
    view: data.view === "list" || data.view === "cards" ? data.view : null,
    ...(data.appBar === false ? { appBar: false as const } : {}),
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

export function toggleHidden(state: SavedState, slug: string): SavedState {
  return { ...state, hidden: toggle(state.hidden, slug) };
}

export function setView(state: SavedState, view: View): SavedState {
  return { ...state, view };
}

export const showsAppBar = (state: SavedState) => state.appBar !== false;

export function setAppBar(state: SavedState, on: boolean): SavedState {
  const rest = { ...state };
  delete rest.appBar;
  return on ? rest : { ...rest, appBar: false };
}

export function roundProgress(state: SavedState, slugs: string[]) {
  const shown = slugs.filter((slug) => !state.hidden.includes(slug));
  const played = shown.filter((slug) => state.played.includes(slug)).length;
  return { played, total: shown.length, done: shown.length > 0 && played === shown.length };
}
