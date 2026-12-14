"use client";

import { useSyncExternalStore } from "react";
import { subscribe } from "@/lib/store";

const readDate = () =>
  new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

export function TodayDate() {
  const date = useSyncExternalStore(subscribe, readDate, () => null);
  return <span className="inline-block min-h-[1.5em]">{date}</span>;
}
