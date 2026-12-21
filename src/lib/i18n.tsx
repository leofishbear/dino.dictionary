"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import rawEn from "@/data/entries.en.json";
import type { SourceLink, Species, SpeciesDetails } from "./catalog";
import {
  filterSpecies,
  matchesDistribution,
  matchesQuery,
  normalizeForSearch,
  speciesGroup,
  type Filters,
} from "./search";
import type { SourceCategory } from "./sources";

export type Lang = "zh" | "en";

export type SpeciesEn = {
  nameEn: string;
  eraDetail?: string;
  sizeText?: string;
  dietNote?: string;
  distribution?: string;
  clade?: string;
  intro: string;
  details?: {
    anatomy?: string;
    ecology?: string;
    discovery?: string;
  };
};

const EN_MAP = rawEn as unknown as Record<string, SpeciesEn>;

export const ERA_EN: Record<string, string> = {
  埃迪卡拉纪: "Ediacaran",
  寒武纪: "Cambrian",
  奥陶纪: "Ordovician",
  志留纪: "Silurian",
  泥盆纪: "Devonian",
  石炭纪: "Carboniferous",
  二叠纪: "Permian",
  三叠纪: "Triassic",
  侏罗纪: "Jurassic",
  白垩纪: "Cretaceous",
  古近纪: "Paleogene",
  新近纪: "Neogene",
  第四纪: "Quaternary",
};

export const DIET_EN: Record<string, string> = {
  肉食: "Carnivore",
  植食: "Herbivore",
  杂食: "Omnivore",
  "鱼食 / 肉食": "Piscivore / Carnivore",
  有争议: "Debated",
  其他: "Other",
};

export const GROUP_EN: Record<string, string> = {
  古生代无脊椎与古鱼类: "Paleozoic Invertebrates & Early Fishes",
  早期四足类与古两栖类: "Early Tetrapods & Amphibians",
  合弓纲与早期爬行类: "Synapsids & Early Reptiles",
  兽脚类: "Theropods",
  蜥脚类: "Sauropods",
  鸟脚与鸭嘴龙类: "Ornithopods & Hadrosaurs",
  角龙与肿头龙类: "Ceratopsians & Pachycephalosaurs",
  剑龙与甲龙类: "Stegosaurs & Ankylosaurs",
  早期鸟类与近鸟类: "Early Birds & Paravians",
  翼龙类: "Pterosaurs",
  中生代海生与水生动物: "Mesozoic Marine & Aquatic Life",
  新生代古兽与海兽: "Cenozoic Mammals & Giant Beasts",
};

export const REGION_EN: Record<string, string> = {
  全球: "Global",
  全球海洋: "Global Oceans",
  南美: "South America",
  土耳其: "Turkey",
  缅甸: "Myanmar",
  老挝: "Laos",
  苏格兰: "Scotland",
  云南: "Yunnan",
  重庆: "Chongqing",
  犹他州: "Utah",
  怀俄明州: "Wyoming",
  科罗拉多州: "Colorado",
  得克萨斯州: "Texas",
  新墨西哥州: "New Mexico",
  堪萨斯州: "Kansas",
  加利福尼亚州: "California",
  佛罗里达州: "Florida",
  亚利桑那州: "Arizona",
  内布拉斯加州: "Nebraska",
  宾夕法尼亚州: "Pennsylvania",
  新泽西州: "New Jersey",
  东南亚: "Southeast Asia",
  东欧: "Eastern Europe",
  中亚: "Central Asia",
  中国: "China",
  中国东北: "Northeast China",
  中国东北及华北: "NE & North China",
  乌克兰: "Ukraine",
  乌拉圭: "Uruguay",
  乌拉尔山脉: "Ural Mountains",
  俄罗斯: "Russia",
  全球温暖海域: "Global Warm Seas",
  利比亚: "Libya",
  加拿大: "Canada",
  北美: "North America",
  北非: "North Africa",
  南极洲: "Antarctica",
  南美洲: "South America",
  南非: "South Africa",
  印度: "India",
  厄瓜多尔等: "Ecuador & Nearby",
  吉尔吉斯斯坦: "Kyrgyzstan",
  哈萨克斯坦: "Kazakhstan",
  哈萨克斯坦等: "Kazakhstan & Nearby",
  哥伦比亚: "Colombia",
  坦桑尼亚: "Tanzania",
  埃及: "Egypt",
  埃塞俄比亚: "Ethiopia",
  墨西哥: "Mexico",
  奥地利: "Austria",
  委内瑞拉: "Venezuela",
  尼日尔: "Niger",
  巴基斯坦: "Pakistan",
  巴拉圭: "Paraguay",
  巴西: "Brazil",
  希腊: "Greece",
  德国: "Germany",
  意大利: "Italy",
  拉脱维亚: "Latvia",
  挪威: "Norway",
  捷克: "Czechia",
  摩洛哥: "Morocco",
  摩洛哥等: "Morocco & Nearby",
  新几内亚: "New Guinea",
  新西兰: "New Zealand",
  日本: "Japan",
  智利: "Chile",
  格陵兰: "Greenland",
  欧亚多地: "Eurasia",
  欧洲: "Europe",
  欧洲及亚洲: "Europe & Asia",
  欧洲多地: "Europe (Widespread)",
  欧美多地: "Europe & North America",
  比利时: "Belgium",
  毛里求斯: "Mauritius",
  法国: "France",
  波兰: "Poland",
  泰国: "Thailand",
  津巴布韦: "Zimbabwe",
  澳大利亚: "Australia",
  爱尔兰: "Ireland",
  爱沙尼亚: "Estonia",
  玻利维亚: "Bolivia",
  瑞典: "Sweden",
  瑞士: "Switzerland",
  瑞士等: "Switzerland & Nearby",
  秘鲁: "Peru",
  约旦: "Jordan",
  纳米比亚: "Namibia",
  罗马尼亚: "Romania",
  美国: "United States",
  肯尼亚: "Kenya",
  英国: "United Kingdom",
  荷兰: "Netherlands",
  莱索托: "Lesotho",
  葡萄牙: "Portugal",
  蒙古: "Mongolia",
  西伯利亚: "Siberia",
  西班牙: "Spain",
  赞比亚: "Zambia",
  阿尔及利亚: "Algeria",
  阿拉斯加: "Alaska",
  阿曼: "Oman",
  阿根廷: "Argentina",
  非洲: "Africa",
  马达加斯加: "Madagascar",
  高加索: "Caucasus",
};

export const INFO_BAR_LABELS_EN: Record<string, string> = {
  nameSci: "Scientific Name",
  era: "Period",
  size: "Size",
  diet: "Diet",
  distribution: "Distribution",
};

export const SOURCE_BADGE_EN: Record<SourceCategory, string> = {
  journal: "Peer-Reviewed",
  wiki: "Wikipedia",
  museum: "Museum & Database",
};

export function getSpeciesEn(id: string): SpeciesEn | undefined {
  return EN_MAP[id];
}

export function displayName(item: Species, lang: Lang): string {
  if (lang === "zh") return item.nameZh;
  const en = EN_MAP[item.id]?.nameEn?.trim();
  return en || item.nameSci;
}

export function displayNameById(id: string, fallbackZh: string, lang: Lang): string {
  if (lang === "zh") return fallbackZh;
  const en = EN_MAP[id]?.nameEn?.trim();
  return en || fallbackZh;
}

export function displayEra(era: string, lang: Lang): string {
  if (lang === "zh") return era;
  return ERA_EN[era] ?? era;
}

export function displayDiet(diet: string, lang: Lang): string {
  if (lang === "zh") return diet;
  return DIET_EN[diet] ?? diet;
}

export function displayGroup(group: string, lang: Lang): string {
  if (lang === "zh") return group;
  return GROUP_EN[group] ?? group;
}

export function displayRegion(region: string, lang: Lang): string {
  if (lang === "zh") return region;
  return REGION_EN[region] ?? region;
}

export function displayEraDetail(item: Species, lang: Lang): string {
  if (lang === "zh") return item.eraDetail;
  return EN_MAP[item.id]?.eraDetail?.trim() || item.eraDetail;
}

export function displaySizeText(item: Species, lang: Lang): string {
  if (lang === "zh") return item.sizeText;
  return EN_MAP[item.id]?.sizeText?.trim() || item.sizeText;
}

export function displayDietNote(item: Species, lang: Lang): string {
  if (lang === "zh") return item.dietNote;
  return EN_MAP[item.id]?.dietNote?.trim() || item.dietNote;
}

export function displayDistribution(item: Species, lang: Lang): string {
  if (lang === "zh") return item.distribution;
  return EN_MAP[item.id]?.distribution?.trim() || item.distribution;
}

export function displayClade(item: Species, lang: Lang): string {
  if (lang === "zh") return item.clade;
  return EN_MAP[item.id]?.clade?.trim() || item.clade;
}

export function displayIntro(item: Species, lang: Lang): string {
  if (lang === "zh") return item.intro;
  return EN_MAP[item.id]?.intro?.trim() || item.intro;
}

export function displayDetails(item: Species, lang: Lang): SpeciesDetails {
  if (lang === "zh") return item.details;
  const en = EN_MAP[item.id]?.details;
  return {
    anatomy: en?.anatomy?.trim() || item.details.anatomy,
    ecology: en?.ecology?.trim() || item.details.ecology,
    discovery: en?.discovery?.trim() || item.details.discovery,
  };
}

export function displaySourceBadge(category: SourceCategory, lang: Lang): string {
  if (lang === "zh") {
    if (category === "journal") return "权威期刊";
    if (category === "wiki") return "维基百科";
    return "馆藏与数据库";
  }
  return SOURCE_BADGE_EN[category];
}

export function displaySourceLabel(source: SourceLink, lang: Lang): string {
  if (lang === "zh") return source.label;
  const label = source.label;
  if (label.includes("英文维基百科")) return label.replace("英文维基百科", "English Wikipedia");
  if (label.includes("中文维基百科")) return label.replace("中文维基百科", "Chinese Wikipedia");
  if (label.includes("维基百科")) return label.replace("维基百科", "Wikipedia");
  if (label.includes("伦敦自然史博物馆")) return label.replace("伦敦自然史博物馆", "Natural History Museum, London");
  if (label.includes("皇家安大略博物馆")) return label.replace("皇家安大略博物馆", "Royal Ontario Museum");
  if (label.includes("古生物学数据库")) return label.replace("古生物学数据库", "Paleobiology Database");
  if (label.includes("大英百科")) return label.replace("大英百科", "Encyclopædia Britannica");
  return label;
}

/**
 * Bilingual search: supports all original Chinese/Latin/alias queries AND English names/eras/groups/regions.
 */
export function filterSpeciesBilingual(
  list: Species[],
  filters: Filters,
  matchKeys: readonly string[],
): Species[] {
  const q = filters.query.trim();
  if (!q) {
    return filterSpecies(list, filters, matchKeys);
  }
  const needle = normalizeForSearch(q);
  return list.filter((item) => {
    if (filters.era && item.era !== filters.era) return false;
    if (filters.diet && item.diet !== filters.diet) return false;
    if (!matchesDistribution(item, filters.distribution)) return false;
    if (filters.group && speciesGroup(item.clade, item.nameZh) !== filters.group) return false;

    if (matchesQuery(item, q, matchKeys)) return true;

    const en = EN_MAP[item.id];
    const extraFields = [
      en?.nameEn ?? "",
      en?.clade ?? "",
      en?.distribution ?? "",
      ERA_EN[item.era] ?? "",
      DIET_EN[item.diet] ?? "",
      GROUP_EN[speciesGroup(item.clade, item.nameZh)] ?? "",
    ];
    return extraFields.some((f) => f && normalizeForSearch(f).includes(needle));
  });
}

type LangContextValue = {
  lang: Lang;
  isEn: boolean;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  t: (zh: string, en: string) => string;
};

const LangContext = createContext<LangContextValue>({
  lang: "zh",
  isEn: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (zh) => zh,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("zh");

  useEffect(() => {
    let detected: Lang = "zh";
    try {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get("lang");
      if (qLang === "en" || qLang === "zh") {
        detected = qLang;
        window.localStorage.setItem("dino-lang", qLang);
      } else if (document.documentElement.dataset.lang === "en") {
        detected = "en";
      } else if (document.documentElement.dataset.lang === "zh") {
        detected = "zh";
      } else {
        const stored = window.localStorage.getItem("dino-lang");
        if (stored === "en" || stored === "zh") {
          detected = stored;
        } else if (typeof navigator !== "undefined") {
          const navLang = (navigator.language || "").toLowerCase();
          detected = navLang.startsWith("zh") ? "zh" : "en";
        }
      }
    } catch {
      detected = "zh";
    }
    setLangState(detected);
    document.documentElement.dataset.lang = detected;
    document.documentElement.lang = detected === "en" ? "en" : "zh-CN";
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    document.documentElement.dataset.lang = next;
    document.documentElement.lang = next === "en" ? "en" : "zh-CN";
    try {
      window.localStorage.setItem("dino-lang", next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "zh" : "en");
  }, [lang, setLang]);

  const t = useCallback((zh: string, en: string) => (lang === "en" ? en : zh), [lang]);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      isEn: lang === "en",
      setLang,
      toggleLang,
      t,
    }),
    [lang, setLang, toggleLang, t],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}
