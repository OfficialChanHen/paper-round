import { useSyncExternalStore } from "react";
import {
  forToday,
  localDay,
  roundProgress,
  msUntilMidnight,
  parseSaved,
  type SavedState,
} from "./daily-state";
import { games } from "../data/games";
import { emptyArchive, fileResults, hasNews, parseArchive, setComplete, setDelivered, type Archive, type Filing } from "./archive";
import type { ParsedResult } from "./share-text";

const KEY = "paper-round:v1";
const ARCHIVE_KEY = "paper-round:archive:v1";
const slugs = games.map((game) => game.slug);
const listeners = new Set<() => void>();

// Fallback when storage is blocked (some private modes throw on access).
const memory = new Map<string, string>();
let cachedRaw: string | null | undefined;
let cachedDay = "";
let cached: SavedState;

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function writeRaw(key: string, raw: string) {
  memory.set(key, raw);
  try {
    window.localStorage.setItem(key, raw);
  } catch {}
}

function getSnapshot(): SavedState {
  const raw = readRaw(KEY);
  const day = localDay(new Date());
  if (raw !== cachedRaw || day !== cachedDay) {
    cached = forToday(parseSaved(raw), day);
    cachedRaw = raw;
    cachedDay = day;
  }
  return cached;
}

const getServerSnapshot = () => null;

function emit() {
  listeners.forEach((listener) => listener());
}

let midnightTimer: number | undefined;

function scheduleMidnight() {
  window.clearTimeout(midnightTimer);
  midnightTimer = window.setTimeout(() => {
    emit();
    scheduleMidnight();
  }, msUntilMidnight(new Date()) + 1000);
}

// Timers stall while a device sleeps, so re-check whenever the tab comes back.
function onVisible() {
  if (document.visibilityState === "visible") emit();
}

function onStorage(event: StorageEvent) {
  if (event.key === KEY || event.key === ARCHIVE_KEY || event.key === null) emit();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisible);
    scheduleMidnight();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearTimeout(midnightTimer);
    }
  };
}

export interface ArchiveToday {
  archive: Archive;
  today: string;
}

let cachedArchiveRaw: string | null | undefined;
let cachedArchive: ArchiveToday | undefined;

function getArchiveSnapshot(): ArchiveToday {
  const raw = readRaw(ARCHIVE_KEY);
  const today = localDay(new Date());
  if (!cachedArchive || raw !== cachedArchiveRaw || today !== cachedArchive.today) {
    cachedArchive = { archive: parseArchive(raw), today };
    cachedArchiveRaw = raw;
  }
  return cachedArchive;
}

export function useArchive(): ArchiveToday | null {
  return useSyncExternalStore(subscribe, getArchiveSnapshot, getServerSnapshot);
}

// Ticking and unticking games keeps today's delivery in step, so the streak never drifts from the board.
function save(state: SavedState, archive: Archive, today: string) {
  writeRaw(KEY, JSON.stringify(state));
  const delivered = setDelivered(archive, today, state.playedOn === today && state.played.length > 0);
  const round = roundProgress(state, slugs);
  const complete = state.playedOn === today && round.done ? round.total : null;
  writeRaw(ARCHIVE_KEY, JSON.stringify(setComplete(delivered, today, complete)));
  emit();
}

export function updateState(change: (state: SavedState, today: string) => SavedState) {
  const { archive, today } = getArchiveSnapshot();
  save(change(getSnapshot(), today), archive, today);
}

export function fileParsed(parsed: ParsedResult[]): Filing {
  const { archive, today } = getArchiveSnapshot();
  const state = getSnapshot();
  const filing = fileResults(archive, parsed, today);
  save({ ...state, played: [...new Set([...state.played, ...filing.played])] }, filing.archive, today);
  return filing;
}

export function isNews(parsed: ParsedResult[]): boolean {
  const { archive, today } = getArchiveSnapshot();
  return hasNews(archive, parsed, getSnapshot().played, today);
}

export function clearArchive() {
  writeRaw(ARCHIVE_KEY, JSON.stringify(emptyArchive));
  emit();
}

export function useDailyState(): SavedState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
