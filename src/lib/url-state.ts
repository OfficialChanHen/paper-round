export interface Filters {
  cat: string;
  q: string;
}

export function parseFilters(search: string, categoryIds: string[]): Filters {
  const params = new URLSearchParams(search);
  const cat = (params.get("cat") ?? "").trim().toLowerCase();
  return {
    cat: categoryIds.includes(cat) ? cat : "all",
    q: params.get("q") ?? "",
  };
}

export function buildSearch({ cat, q }: Filters): string {
  const params = new URLSearchParams();
  if (cat !== "all") params.set("cat", cat);
  if (q.trim() !== "") params.set("q", q);
  const text = params.toString();
  return text ? `?${text}` : "";
}
