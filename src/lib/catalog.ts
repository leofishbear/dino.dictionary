import raw from "@/data/entries.json";

export type SourceLink = {
  label: string;
  url: string;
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
  intro: string;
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
  entries: Array<Omit<Species, "catalogNo" | "eraDetail" | "sizeText" | "dietNote" | "sources"> & {
    eraDetail?: string;
    sizeText?: string;
    dietNote?: string;
    sources?: SourceLink[];
    intro?: string;
  }>;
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
  if (file.version !== "v1.3.0") {
    throw new Error(`Expected entries v1.3.0, received ${file.version}`);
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
  if (!Array.isArray(file.entries) || file.entries.length !== 72) {
    throw new Error("Entries v1.3.0 must list exactly 72 species");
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
    intro: entry.intro ?? "",
    sources: (entry.sources ?? []).map((source) => ({ label: source.label, url: source.url })),
    catalogNo: String(index + 1).padStart(2, "0"),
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

export const eras = uniqueInOrder(species.map((item) => item.era));
export const diets = uniqueInOrder(species.map((item) => item.diet));
export const distributions = uniqueInOrder(species.map((item) => item.distribution));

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
  return `从三叠纪到白垩纪，第一批 ${species.length} 条。检索以中文名、学名和别名。${example}`;
}
