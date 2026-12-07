import type { Species } from "./catalog";

export type Filters = {
  query: string;
  era: string;
  diet: string;
  distribution: string;
};

export function blankFilters(): Filters {
  return {
    query: "",
    era: "",
    diet: "",
    distribution: "",
  };
}

/** Lowercase, then drop whitespace and punctuation so "T-rex" matches "T. rex". */
export function normalizeForSearch(value: string): string {
  return value.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
}

function includesQuery(field: string, needle: string): boolean {
  return needle.length > 0 && normalizeForSearch(field).includes(needle);
}

export function matchesQuery(
  item: Species,
  query: string,
  matchKeys: readonly string[],
): boolean {
  if (!query.trim()) return true;
  const needle = normalizeForSearch(query);
  if (!needle) return false;
  return matchKeys.some((key) => {
    const value = item[key as keyof Species];
    if (typeof value === "string") return includesQuery(value, needle);
    if (Array.isArray(value)) {
      return value.some((part) => typeof part === "string" && includesQuery(part, needle));
    }
    return false;
  });
}

export function filterSpecies(
  list: Species[],
  filters: Filters,
  matchKeys: readonly string[],
): Species[] {
  return list.filter((item) => {
    if (!matchesQuery(item, filters.query, matchKeys)) return false;
    if (filters.era && item.era !== filters.era) return false;
    if (filters.diet && item.diet !== filters.diet) return false;
    if (filters.distribution && item.distribution !== filters.distribution) return false;
    return true;
  });
}

export function hrefFor(filters: Filters, patch: Partial<Filters> = {}): string {
  const next = { ...filters, ...patch };
  const params = new URLSearchParams();
  if (next.query) params.set("q", next.query);
  if (next.era) params.set("era", next.era);
  if (next.diet) params.set("diet", next.diet);
  if (next.distribution) params.set("distribution", next.distribution);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

export function filtersActive(filters: Filters): boolean {
  return Object.values(filters).some((value) => value.trim() !== "");
}
