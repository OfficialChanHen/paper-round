export interface Searchable {
  name: string;
  publisher: string;
  description: string;
  categoryLabel: string;
}

export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function matchesQuery(item: Searchable, query: string): boolean {
  const terms = normalize(query)
    .split(" ")
    .map((term) => term.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = normalize(
    `${item.name} ${item.publisher} ${item.description} ${item.categoryLabel}`,
  );
  return terms.every((term) => haystack.includes(term));
}
