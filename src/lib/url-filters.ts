import { useMemo, useSyncExternalStore } from "react";
import { categories } from "@/data/games";
import { buildSearch, parseFilters, type Filters } from "./url-state";

const ids = categories.map((category) => category.id as string);
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

export function useUrlFilters(): Filters {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  return useMemo(() => parseFilters(search, ids), [search]);
}

export function setUrlFilters(filters: Filters) {
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${buildSearch(filters)}`);
  listeners.forEach((listener) => listener());
}
