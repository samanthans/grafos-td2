import type { RecentSearch } from "../domain/types";

const STORAGE_KEY = "caminho-mais-barato:recentes";
const MAX_RECENT = 4;

export function loadRecentSearches(): RecentSearch[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as RecentSearch[]) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(search: RecentSearch): RecentSearch[] {
  const current = loadRecentSearches();
  const deduplicated = current.filter(
    (item) =>
      item.origin !== search.origin || item.destination !== search.destination,
  );
  const next = [search, ...deduplicated].slice(0, MAX_RECENT);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable in private or restricted browser contexts.
  }

  return next;
}
