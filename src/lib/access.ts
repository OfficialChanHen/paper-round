import { useSyncExternalStore } from "react";
import { ACCESS_KEY } from "./theme-boot";

export interface Access {
  /** Turns animation off even when the device allows it. */
  reduceMotion: boolean;
  largeText: boolean;
  moreContrast: boolean;
}

const none: Access = { reduceMotion: false, largeText: false, moreContrast: false };

export function parseAccess(raw: string | null): Access {
  try {
    const data = JSON.parse(raw ?? "null") as Partial<Record<keyof Access, unknown>> | null;
    return {
      reduceMotion: data?.reduceMotion === true,
      largeText: data?.largeText === true,
      moreContrast: data?.moreContrast === true,
    };
  } catch {
    return none;
  }
}

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached = none;

function read(): Access {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(ACCESS_KEY);
  } catch {}
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseAccess(raw);
  }
  return cached;
}

/** Mirrors the boot script, which sets the same attributes before first paint. */
function apply(access: Access) {
  const root = document.documentElement.dataset;
  if (access.reduceMotion) root.motion = "reduce";
  else delete root.motion;
  if (access.largeText) root.text = "large";
  else delete root.text;
  if (access.moreContrast) root.contrast = "more";
  else delete root.contrast;
}

export function setAccess(change: Partial<Access>) {
  const next = { ...read(), ...change };
  try {
    localStorage.setItem(ACCESS_KEY, JSON.stringify(next));
  } catch {}
  apply(next);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== ACCESS_KEY) return;
    apply(parseAccess(event.newValue));
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useAccess = (): Access | null => useSyncExternalStore(subscribe, read, () => null);
