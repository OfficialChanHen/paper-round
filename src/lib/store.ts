import { useSyncExternalStore } from "react";
import {
  forToday,
  localDay,
  msUntilMidnight,
  parseSaved,
  type SavedState,
} from "./daily-state";

const KEY = "paper-round:v1";
const listeners = new Set<() => void>();

// Fallback when storage is blocked (some private modes throw on access).
let memoryRaw: string | null = null;
let cachedRaw: string | null | undefined;
let cachedDay = "";
let cached: SavedState;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return memoryRaw;
  }
}

function writeRaw(raw: string) {
  memoryRaw = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {}
}

function getSnapshot(): SavedState {
  const raw = readRaw();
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
  if (event.key === KEY) emit();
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

export function updateState(change: (state: SavedState, today: string) => SavedState) {
  writeRaw(JSON.stringify(change(getSnapshot(), localDay(new Date()))));
  emit();
}

export function useDailyState(): SavedState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
