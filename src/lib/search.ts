import type { Species } from "./catalog";

export type Filters = {
  query: string;
  era: string;
  diet: string;
  distribution: string;
  group?: string;
};

export function blankFilters(): Filters {
  return {
    query: "",
    era: "",
    diet: "",
    distribution: "",
    group: "",
  };
}

/** Lowercase, then drop whitespace and punctuation so "T-rex" matches "T. rex". */
export function normalizeForSearch(value: string): string {
  return value.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
}

/**
 * Split raw distribution strings (e.g. "法国、德国（据该馆目录）", "美国（莫里森组）")
 * into normalized country/region tokens for clean facet filtering without altering source copy.
 */
export function distributionRegions(rawDistribution: string): string[] {
  const cleaned = rawDistribution.replace(/（[^）]*）|\([^)]*\)/g, "").trim();
  if (!cleaned) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of cleaned.split(/[、,，/]+/)) {
    const token = part.trim();
    if (!token || seen.has(token)) continue;
    seen.add(token);
    out.push(token);
  }
  return out;
}

/** Map detailed clade strings into intuitive top-level museum guide groups across all prehistoric life. */
export function speciesGroup(clade: string | undefined, nameZh = ""): string {
  const c = clade ?? "";
  if (
    c.includes("翼龙") ||
    nameZh.includes("翼龙")
  ) {
    return "翼龙类";
  }
  if (
    c.includes("哺乳纲") ||
    c.includes("软骨鱼") ||
    c.includes("恐鸟") ||
    c.includes("恐鹤") ||
    c.includes("冠恐鸟") ||
    c.includes("凯门鳄") ||
    c.includes("蟒")
  ) {
    return "新生代古兽与海兽";
  }
  if (
    c.includes("沧龙") ||
    c.includes("蛇颈龙") ||
    c.includes("鱼龙") ||
    c.includes("鳍龙") ||
    c.includes("原龙目") ||
    c.includes("龟鳖") ||
    c.includes("鳄") ||
    nameZh.includes("沧龙") ||
    nameZh.includes("蛇颈龙")
  ) {
    return "中生代海生与水生爬行类";
  }
  if (
    c.includes("合弓纲") ||
    c.includes("盘龙") ||
    c.includes("兽孔目") ||
    c.includes("丽齿兽")
  ) {
    return "合弓纲与早期羊膜类";
  }
  if (
    c.includes("节肢动物") ||
    c.includes("恐虾") ||
    c.includes("三叶虫") ||
    c.includes("盾皮鱼") ||
    c.includes("头足纲") ||
    c.includes("肉鳍鱼")
  ) {
    return "古生代无脊椎与古鱼类";
  }
  if (
    c.includes("孔子鸟") ||
    c.includes("鸟翼") ||
    nameZh.includes("始祖鸟") ||
    nameZh.includes("近鸟龙")
  ) {
    return "早期鸟类与近鸟类";
  }
  if (c.includes("剑龙") || c.includes("华阳龙") || c.includes("甲龙") || c.includes("装甲类")) {
    return "剑龙与甲龙类";
  }
  if (c.includes("角龙") || c.includes("肿头龙") || nameZh.includes("厚头龙")) {
    return "角龙与肿头龙类";
  }
  if (c.includes("鸭嘴龙") || c.includes("鸟脚类") || c.includes("禽龙") || c.includes("畸齿龙")) {
    return "鸟脚与鸭嘴龙类";
  }
  if (c.includes("蜥脚") || nameZh.includes("始盗龙")) {
    return "蜥脚类";
  }
  return "兽脚类";
}

function includesQuery(field: string, needle: string): boolean {
  return needle.length > 0 && normalizeForSearch(field).includes(needle);
}

function fieldEqualsQuery(field: string, needle: string): boolean {
  return needle.length > 0 && normalizeForSearch(field) === needle;
}

/** True when the query is a whole name or alias, not just a substring of a longer name. */
function exactQueryMatch(
  item: Species,
  query: string,
  matchKeys: readonly string[],
): boolean {
  const needle = normalizeForSearch(query);
  return matchKeys.some((key) => {
    const value = item[key as keyof Species];
    if (typeof value === "string") return fieldEqualsQuery(value, needle);
    if (Array.isArray(value)) {
      return value.some((part) => typeof part === "string" && fieldEqualsQuery(part, needle));
    }
    return false;
  });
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

export function matchesDistribution(item: Species, filterValue: string): boolean {
  if (!filterValue) return true;
  if (item.distribution === filterValue) return true;
  return distributionRegions(item.distribution).includes(filterValue);
}

export function filterSpecies(
  list: Species[],
  filters: Filters,
  matchKeys: readonly string[],
): Species[] {
  const query = filters.query.trim();
  const exact = query ? list.filter((item) => exactQueryMatch(item, query, matchKeys)) : [];
  const pool = exact.length > 0 ? exact : list;
  return pool.filter((item) => {
    if (exact.length === 0 && !matchesQuery(item, filters.query, matchKeys)) return false;
    if (filters.era && item.era !== filters.era) return false;
    if (filters.diet && item.diet !== filters.diet) return false;
    if (!matchesDistribution(item, filters.distribution)) return false;
    if (filters.group && speciesGroup(item.clade, item.nameZh) !== filters.group) return false;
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
  if (next.group) params.set("group", next.group);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

export function filtersActive(filters: Filters): boolean {
  return Object.values(filters).some((value) => (value ?? "").trim() !== "");
}
