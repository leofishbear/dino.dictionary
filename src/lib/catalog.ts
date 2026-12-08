import raw from "@/data/entries.json";
import { distributionRegions, speciesGroup } from "./search";

export { distributionRegions, speciesGroup };

export type SourceLink = {
  label: string;
  url: string;
};

export type SpeciesDetails = {
  anatomy: string;
  ecology: string;
  discovery: string;
};

export type Species = {
  id: string;
  nameZh: string;
  nameSci: string;
  aliases: string[];
  era: string;
  eraDetail: string;
  sizeText: string;
  diet: string;
  dietNote: string;
  distribution: string;
  clade: string;
  namedBy: string;
  intro: string;
  details: SpeciesDetails;
  sources: SourceLink[];
  catalogNo: string;
};

type EntryFile = {
  version: string;
  page: {
    title: string;
    subtitle: string;
    infoBar: string[];
    introSeparate: boolean;
    noNavOnFirstScreen: boolean;
    useDistributionNotHabitat: boolean;
  };
  search: {
    home: string[];
    match: string[];
    facets: string[];
  };
  entries: Array<
    Omit<
      Species,
      "catalogNo" | "eraDetail" | "sizeText" | "dietNote" | "sources" | "clade" | "namedBy" | "details"
    > & {
      eraDetail?: string;
      sizeText?: string;
      dietNote?: string;
      clade?: string;
      namedBy?: string;
      details?: Partial<SpeciesDetails>;
      sources?: SourceLink[];
      intro?: string;
    }
  >;
};

const data = raw as unknown as EntryFile;

export const INFO_BAR_LABELS: Record<string, string> = {
  nameSci: "学名",
  era: "时代",
  size: "体型",
  diet: "食性",
  distribution: "分布",
};

function assertEntries(file: EntryFile) {
  if (file.version !== "v4.0.0") {
    throw new Error(`Expected entries v4.0.0, received ${file.version}`);
  }
  if (!file.page.useDistributionNotHabitat) {
    throw new Error("Entries require the distribution field");
  }
  for (const key of file.page.infoBar) {
    if (!INFO_BAR_LABELS[key]) {
      throw new Error(`No Chinese label for info bar field ${key}`);
    }
  }
  for (const key of ["nameZh", "nameSci", "aliases"]) {
    if (!file.search.match.includes(key)) {
      throw new Error(`Search match must include ${key}`);
    }
  }
  if (!Array.isArray(file.entries) || file.entries.length !== 256) {
    throw new Error(`Entries v4.0.0 must list exactly 256 species, got ${file.entries?.length}`);
  }
  const ids = new Set<string>();
  for (const entry of file.entries) {
    if (!entry.id || !entry.nameZh || !entry.nameSci) {
      throw new Error("Entry is missing an id or name");
    }
    if (ids.has(entry.id)) throw new Error(`Duplicate id ${entry.id}`);
    ids.add(entry.id);
    if (!Array.isArray(entry.aliases)) throw new Error(`Aliases must be an array for ${entry.id}`);
    if (typeof entry.intro !== "string" || !entry.intro.trim()) {
      throw new Error(`Missing intro for ${entry.id}`);
    }
    if (!Array.isArray(entry.sources) || entry.sources.length === 0) {
      throw new Error(`Missing sources for ${entry.id}`);
    }
  }
}

assertEntries(data);

function normalize(entry: EntryFile["entries"][number], index: number): Species {
  return {
    id: entry.id,
    nameZh: entry.nameZh,
    nameSci: entry.nameSci,
    aliases: [...entry.aliases],
    era: entry.era,
    eraDetail: entry.eraDetail ?? "",
    sizeText: entry.sizeText?.trim() ?? "",
    diet: entry.diet,
    dietNote: entry.dietNote?.trim() ?? "",
    distribution: entry.distribution,
    clade: entry.clade ?? "",
    namedBy: entry.namedBy ?? "",
    intro: entry.intro ?? "",
    details: {
      anatomy: entry.details?.anatomy?.trim() ?? "",
      ecology: entry.details?.ecology?.trim() ?? "",
      discovery: entry.details?.discovery?.trim() ?? "",
    },
    sources: (entry.sources ?? []).map((source) => ({ label: source.label, url: source.url })),
    catalogNo: String(index + 1).padStart(3, "0"),
  };
}

export const catalog = data;
export const species: Species[] = data.entries.map(normalize);

export function getSpecies(id: string): Species | undefined {
  return species.find((item) => item.id === id);
}

export function uniqueInOrder(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    if (!value || seen.has(value)) continue;
    seen.add(value);
    out.push(value);
  }
  return out;
}

/** Extract explicitly stated body length / wingspan in meters (supports 米 and 厘米; returns null if absent). */
export function parseLengthMeters(sizeText: string): number | null {
  if (!sizeText) return null;
  const cm = sizeText.match(/(\d+(?:\.\d+)?)\s*(?:[-–—~至]\s*(\d+(?:\.\d+)?)\s*)?厘米/);
  const m = sizeText.match(/(\d+(?:\.\d+)?)\s*(?:[-–—~至]\s*(\d+(?:\.\d+)?)\s*)?(?<!厘)米/);
  if (m) {
    const val = parseFloat(m[2] ?? m[1]);
    return Number.isFinite(val) ? val : null;
  }
  if (cm) {
    const val = parseFloat(cm[2] ?? cm[1]);
    return Number.isFinite(val) ? Math.round((val / 100) * 1000) / 1000 : null;
  }
  return null;
}

/** Format meter length cleanly (uses cm below 1 m, m at or above 1 m). */
export function formatLengthLabel(meters: number): string {
  if (meters < 1) {
    const cm = Math.round(meters * 100 * 10) / 10;
    return `${cm} cm`;
  }
  const rounded = Math.round(meters * 100) / 100;
  return `${rounded} m`;
}

/** Parse geological Ma range from eraDetail (e.g. "231–228 Ma" -> { start: 231, end: 228, mid: 229.5 }). */
export function parseMaRange(eraDetail: string): { start: number; end: number; mid: number } {
  const nums = (eraDetail.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter(Number.isFinite);
  if (nums.length >= 2) {
    const start = Math.max(nums[0], nums[1]);
    const end = Math.min(nums[0], nums[1]);
    return { start, end, mid: (start + end) / 2 };
  }
  if (nums.length === 1) {
    return { start: nums[0], end: nums[0], mid: nums[0] };
  }
  return { start: 150, end: 150, mid: 150 };
}

/** Lightweight WebP thumbnail path for lateral plates (94% smaller than full JPG). */
export function thumbSrc(id: string): string {
  return `/plates-thumb/${id}.webp`;
}

/** Lightweight WebP thumbnail path for ecological scenes. */
export function sceneThumbSrc(id: string): string {
  return `/scenes-thumb/${id}.webp`;
}

/** Lightweight WebP thumbnail path for skeletal / fossil-structure reconstructions. */
export function skeletonThumbSrc(id: string): string {
  return `/skeletons-thumb/${id}.webp`;
}

export const ERA_CHRONOLOGY = [
  "埃迪卡拉纪",
  "寒武纪",
  "奥陶纪",
  "志留纪",
  "泥盆纪",
  "石炭纪",
  "二叠纪",
  "三叠纪",
  "侏罗纪",
  "白垩纪",
  "古近纪",
  "新近纪",
  "第四纪",
] as const;

const presentEras = new Set(species.map((item) => item.era));
export const eras = [
  ...ERA_CHRONOLOGY.filter((e) => presentEras.has(e)),
  ...uniqueInOrder(species.map((item) => item.era)).filter(
    (e) => !(ERA_CHRONOLOGY as readonly string[]).includes(e),
  ),
];

export const diets = uniqueInOrder(species.map((item) => item.diet));
export const distributions = uniqueInOrder(species.map((item) => item.distribution));

export const GROUP_ORDER = [
  "古生代无脊椎与古鱼类",
  "早期四足类与古两栖类",
  "合弓纲与早期爬行类",
  "兽脚类",
  "蜥脚类",
  "鸟脚与鸭嘴龙类",
  "角龙与肿头龙类",
  "剑龙与甲龙类",
  "早期鸟类与近鸟类",
  "翼龙类",
  "中生代海生与水生动物",
  "新生代古兽与海兽",
] as const;

export const groupFacets: Array<{ name: string; count: number }> = GROUP_ORDER.map((name) => ({
  name,
  count: species.filter((item) => speciesGroup(item.clade, item.nameZh) === name).length,
})).filter((g) => g.count > 0);

/** Normalized country/region facets sorted by species count descending, then first appearance. */
export const regionFacets: Array<{ name: string; count: number }> = (() => {
  const counts = new Map<string, number>();
  const order: string[] = [];
  for (const item of species) {
    for (const region of distributionRegions(item.distribution)) {
      if (!counts.has(region)) order.push(region);
      counts.set(region, (counts.get(region) ?? 0) + 1);
    }
  }
  return order
    .map((name) => ({ name, count: counts.get(name) ?? 0 }))
    .sort((a, b) => b.count - a.count || order.indexOf(a.name) - order.indexOf(b.name));
})();

/** Species ordered chronologically from Ediacaran to Quaternary with continuous display numbering. */
export const orderedSpecies: Species[] = eras.flatMap((era) =>
  species.filter((item) => item.era === era),
);

export const displayNoById = new Map<string, string>(
  orderedSpecies.map((item, idx) => [item.id, String(idx + 1).padStart(3, "0")]),
);

export function adjacentSpecies(id: string): { prev: Species | null; next: Species | null } {
  const idx = orderedSpecies.findIndex((item) => item.id === id);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? orderedSpecies[idx - 1] : null,
    next: idx < orderedSpecies.length - 1 ? orderedSpecies[idx + 1] : null,
  };
}

export function relatedSpecies(id: string, limit = 3): Species[] {
  const target = getSpecies(id);
  if (!target) return [];
  const targetRegions = new Set(distributionRegions(target.distribution));
  const targetGroup = speciesGroup(target.clade, target.nameZh);

  return orderedSpecies
    .filter((item) => item.id !== target.id)
    .map((item) => {
      let score = 0;
      if (speciesGroup(item.clade, item.nameZh) === targetGroup) score += 3;
      if (item.era === target.era) score += 3;
      if (item.diet === target.diet) score += 1;
      const sharedRegions = distributionRegions(item.distribution).filter((r) =>
        targetRegions.has(r),
      ).length;
      score += sharedRegions * 2;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function aliasParts(item: Species): { zh: string[]; other: string[] } {
  const zh: string[] = [];
  const other: string[] = [];
  for (const alias of item.aliases) {
    if (/[\u4e00-\u9fff]/.test(alias)) zh.push(alias);
    else other.push(alias);
  }
  return { zh, other };
}

export function homeDeck(): string {
  const rex = getSpecies("tyrannosaurus-rex");
  const vel = getSpecies("velociraptor-mongoliensis");
  const rexAlias = rex?.aliases.find((alias) => /[\u4e00-\u9fff]/.test(alias));
  const velAlias = vel?.aliases.find((alias) => /[\u4e00-\u9fff]/.test(alias));
  const example =
    rex && vel && rexAlias && velAlias
      ? `搜「${rexAlias}」打开的是${rex.nameZh}，搜「${velAlias}」打开的是${vel.nameZh}。`
      : "";
  return `跨越埃迪卡拉纪至第四纪更新世，已收录 ${species.length} 种古生物。检索以中文名、学名和别名。${example}`;
}
