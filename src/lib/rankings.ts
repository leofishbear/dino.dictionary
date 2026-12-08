import {
  eras,
  formatLengthLabel,
  groupFacets,
  parseLengthMeters,
  regionFacets,
  species,
  type Species,
} from "./catalog";

export type RankingGroupId = "size" | "ecology" | "history";

export type RankedEntry = {
  species: Species;
  value: number;
  displayValue: string;
  subLabel: string;
};

export type RankingBoard = {
  id: string;
  group: RankingGroupId;
  title: string;
  shortTitle: string;
  subtitle: string;
  metricName: string;
  /** Whether a smaller numeric value is better (e.g. smallest species / earliest naming year). */
  invertBar?: boolean;
  /** Whether #1 vs #2 can be compared directly on /compare. */
  comparable?: boolean;
  items: RankedEntry[];
};

export const RANKING_GROUPS: Array<{ id: RankingGroupId; label: string }> = [
  { id: "size", label: "体型与力量" },
  { id: "ecology", label: "生态霸主" },
  { id: "history", label: "远古与发现" },
];

/** Extract explicitly documented body weight in kg (supports 吨 / 千克 / 公斤 / 克). */
export function parseWeightKg(sizeText: string): number | null {
  if (!sizeText) return null;
  const ton = sizeText.match(/(\d+(?:\.\d+)?)\s*(?:[-–—~至]\s*(\d+(?:\.\d+)?)\s*)?吨/);
  if (ton) {
    const val = parseFloat(ton[2] ?? ton[1]);
    return Number.isFinite(val) ? val * 1000 : null;
  }
  const kg = sizeText.match(/(\d+(?:\.\d+)?)\s*(?:[-–—~至]\s*(\d+(?:\.\d+)?)\s*)?(?:千克|公斤)/);
  if (kg) {
    const val = parseFloat(kg[2] ?? kg[1]);
    return Number.isFinite(val) ? val : null;
  }
  const g = sizeText.match(/(\d+(?:\.\d+)?)\s*(?:[-–—~至]\s*(\d+(?:\.\d+)?)\s*)?(?<!千)克/);
  if (g) {
    const val = parseFloat(g[2] ?? g[1]);
    return Number.isFinite(val) ? Math.round((val / 1000) * 1000) / 1000 : null;
  }
  return null;
}

export function formatWeightLabel(kg: number): string {
  if (kg >= 1000) {
    const tons = Math.round((kg / 1000) * 10) / 10;
    return `${tons} 吨`;
  }
  if (kg < 1) {
    const grams = Math.round(kg * 1000);
    return `${grams} 克`;
  }
  return `${Math.round(kg * 10) / 10} 千克`;
}

/** Extract explicitly documented wingspan in meters. */
export function parseWingspanMeters(sizeText: string): number | null {
  if (!sizeText || !sizeText.includes("翼展")) return null;
  const m = sizeText.match(/翼展[^\d]*(\d+(?:\.\d+)?)\s*(?:[-–—~至]\s*(\d+(?:\.\d+)?)\s*)?(?<!厘)米/);
  if (m) {
    const val = parseFloat(m[2] ?? m[1]);
    return Number.isFinite(val) ? val : null;
  }
  const cm = sizeText.match(/翼展[^\d]*(\d+(?:\.\d+)?)\s*(?:[-–—~至]\s*(\d+(?:\.\d+)?)\s*)?厘米/);
  if (cm) {
    const val = parseFloat(cm[2] ?? cm[1]);
    return Number.isFinite(val) ? Math.round((val / 100) * 1000) / 1000 : null;
  }
  return null;
}

/** Extract geological onset age in Ma strictly from explicit "Ma" annotations. */
export function parseAgeMa(eraDetail: string): number | null {
  if (!eraDetail) return null;
  const ma = eraDetail.match(/(\d+(?:\.\d+)?)\s*(?:[-–—~至]\s*(\d+(?:\.\d+)?)\s*)?Ma/);
  if (!ma) return null;
  const a = parseFloat(ma[1]);
  const b = ma[2] ? parseFloat(ma[2]) : a;
  if (!Number.isFinite(a)) return null;
  return Number.isFinite(b) ? Math.max(a, b) : a;
}

/** Extract the earliest scientific naming year (1700–2029) from namedBy. */
export function parseNamedYear(namedBy: string): number | null {
  if (!namedBy) return null;
  const matches = namedBy.match(/\b(1[789]\d{2}|20[012]\d)\b/g);
  if (!matches || matches.length === 0) return null;
  const nums = matches.map(Number).filter(Number.isFinite);
  return nums.length ? Math.min(...nums) : null;
}

const MARINE_KEYWORDS = [
  "鱼龙",
  "蛇颈龙",
  "沧龙",
  "鲸",
  "鲨",
  "海牛",
  "盾皮",
  "硬骨鱼",
  "头足",
  "板足鲎",
  "广翅鲎",
  "辐鳍",
  "软骨鱼",
  "鳍龙",
  "幻龙",
  "海龙",
  "海鳄",
  "海龟",
  "鹦鹉螺",
  "菊石",
  "三叶虫",
  "奇虾",
];

const NON_MARINE_EXCLUDE = [
  "翼龙",
  "恐龙",
  "鸟",
  "猛犸",
  "剑齿",
  "巨犀",
  "地懒",
  "巨蟒",
  "毒蜥",
  "蜻蜓",
  "马陆",
  "蜈蚣",
  "海口",
];

function isMarineSpecies(item: Species): boolean {
  const combined = `${item.clade} ${item.nameZh}`;
  if (NON_MARINE_EXCLUDE.some((kw) => combined.includes(kw))) return false;
  return MARINE_KEYWORDS.some((kw) => combined.includes(kw)) || item.nameZh.includes("海");
}

const CENOZOIC_ERAS = new Set(["古近纪", "新近纪", "第四纪"]);
const PALEOZOIC_ERAS = new Set([
  "埃迪卡拉纪",
  "寒武纪",
  "奥陶纪",
  "志留纪",
  "泥盆纪",
  "石炭纪",
  "二叠纪",
]);

function byLengthDesc(list: Species[]): RankedEntry[] {
  return list
    .map((item) => {
      const len = parseLengthMeters(item.sizeText);
      if (len === null) return null;
      return {
        species: item,
        value: len,
        displayValue: formatLengthLabel(len),
        subLabel: item.sizeText,
      };
    })
    .filter((entry): entry is RankedEntry => entry !== null)
    .sort((a, b) => b.value - a.value || a.species.nameZh.localeCompare(b.species.nameZh, "zh-Hans-CN"));
}

export const RANKING_BOARDS: RankingBoard[] = [
  {
    id: "longest",
    group: "size",
    title: "体长总榜 · 史上最长古生物",
    shortTitle: "体长总榜",
    subtitle: "按已核体长（或翼展）由长至短排布全站 256 种古生物，蜥脚类巨龙与深海巨兽同台列阵。",
    metricName: "估算体长",
    comparable: true,
    items: byLengthDesc(species),
  },
  {
    id: "heaviest",
    group: "size",
    title: "体重总榜 · 地球史上重量级霸主",
    shortTitle: "体重总榜",
    subtitle: "仅统计条目中已有明确文献体重估算的物种，按估算体重上限由重至轻排序。",
    metricName: "估算体重",
    comparable: true,
    items: species
      .map((item) => {
        const kg = parseWeightKg(item.sizeText);
        if (kg === null) return null;
        return {
          species: item,
          value: kg,
          displayValue: formatWeightLabel(kg),
          subLabel: item.sizeText,
        };
      })
      .filter((entry): entry is RankedEntry => entry !== null)
      .sort((a, b) => b.value - a.value || a.species.nameZh.localeCompare(b.species.nameZh, "zh-Hans-CN")),
  },
  {
    id: "smallest",
    group: "size",
    title: "袖珍微缩榜 · 远古微观奇观",
    shortTitle: "袖珍微缩",
    subtitle: "从寒武纪几厘米长的原始脊索动物与节肢动物，到早期陆生小型四足类，按体长由小到大排序。",
    metricName: "估算体长",
    invertBar: true,
    comparable: true,
    items: species
      .map((item) => {
        const len = parseLengthMeters(item.sizeText);
        if (len === null) return null;
        return {
          species: item,
          value: len,
          displayValue: formatLengthLabel(len),
          subLabel: item.sizeText,
        };
      })
      .filter((entry): entry is RankedEntry => entry !== null)
      .sort((a, b) => a.value - b.value || a.species.nameZh.localeCompare(b.species.nameZh, "zh-Hans-CN")),
  },
  {
    id: "wingspan",
    group: "size",
    title: "天空翼展榜 · 史前空中巨翼",
    shortTitle: "最大翼展",
    subtitle: "收录条目中标注有明确翼展数据的翼龙与古鸟类，俯瞰不同纪元的蓝天霸主。",
    metricName: "估算翼展",
    comparable: true,
    items: species
      .map((item) => {
        const span = parseWingspanMeters(item.sizeText);
        if (span === null) return null;
        return {
          species: item,
          value: span,
          displayValue: formatLengthLabel(span),
          subLabel: item.sizeText,
        };
      })
      .filter((entry): entry is RankedEntry => entry !== null)
      .sort((a, b) => b.value - a.value || a.species.nameZh.localeCompare(b.species.nameZh, "zh-Hans-CN")),
  },
  {
    id: "theropods",
    group: "ecology",
    title: "肉食恐龙榜 · 兽脚类顶级掠食者",
    shortTitle: "肉食恐龙",
    subtitle: "聚焦兽脚类肉食及鱼食恐龙，按已核体长检阅中生代陆地食物链顶端力量。",
    metricName: "估算体长",
    comparable: true,
    items: byLengthDesc(
      species.filter(
        (item) =>
          item.clade.includes("兽脚") && (item.diet.includes("肉食") || item.diet.includes("鱼食")),
      ),
    ),
  },
  {
    id: "marine",
    group: "ecology",
    title: "深海巨兽榜 · 古大洋霸主",
    shortTitle: "深海巨兽",
    subtitle: "跨越古生代盾皮鱼、中生代鱼龙沧龙蛇颈龙，直至新生代巨齿鲨与古鲸。",
    metricName: "估算体长",
    comparable: true,
    items: byLengthDesc(species.filter(isMarineSpecies)),
  },
  {
    id: "cenozoic",
    group: "ecology",
    title: "新生代古兽榜 · 恐龙灭绝后的巨兽",
    shortTitle: "新生代巨兽",
    subtitle: "古近纪至第四纪更新世的大型哺乳类、巨鲨、古鲸、巨蟒与巨鳄体型排行。",
    metricName: "估算体长",
    comparable: true,
    items: byLengthDesc(species.filter((item) => CENOZOIC_ERAS.has(item.era))),
  },
  {
    id: "paleozoic",
    group: "ecology",
    title: "古生代奇兽榜 · 恐龙之前的世界",
    shortTitle: "古生代奇兽",
    subtitle: "埃迪卡拉纪至二叠纪的远古霸主：旋齿鲨、巨型房角石、邓氏鱼与二叠纪合弓纲掠食者。",
    metricName: "估算体长",
    comparable: true,
    items: byLengthDesc(species.filter((item) => PALEOZOIC_ERAS.has(item.era))),
  },
  {
    id: "oldest",
    group: "history",
    title: "最古老物种榜 · 跨越五亿年的先驱",
    shortTitle: "最古老物种",
    subtitle: "按地质年代上限（百万年前 / Ma）由远及近排序，追溯显生宙黎明与前寒武纪生命。",
    metricName: "地质年代",
    items: species
      .map((item) => {
        const ma = parseAgeMa(item.eraDetail);
        if (ma === null) return null;
        return {
          species: item,
          value: ma,
          displayValue: `${ma} Ma`,
          subLabel: `${item.era} · ${item.eraDetail}`,
        };
      })
      .filter((entry): entry is RankedEntry => entry !== null)
      .sort((a, b) => b.value - a.value || a.species.nameZh.localeCompare(b.species.nameZh, "zh-Hans-CN")),
  },
  {
    id: "earliest-named",
    group: "history",
    title: "最早命名榜 · 古生物学奠基元老",
    shortTitle: "最早命名",
    subtitle: "按科学正式发表年份由早到晚排序，重温 18 至 19 世纪最早被人类载入分类学的古生物。",
    metricName: "命名年份",
    invertBar: true,
    items: species
      .map((item) => {
        const year = parseNamedYear(item.namedBy);
        if (year === null) return null;
        return {
          species: item,
          value: year,
          displayValue: `${year} 年`,
          subLabel: item.namedBy,
        };
      })
      .filter((entry): entry is RankedEntry => entry !== null)
      .sort((a, b) => a.value - b.value || a.species.nameZh.localeCompare(b.species.nameZh, "zh-Hans-CN")),
  },
  {
    id: "newest-named",
    group: "history",
    title: "最新发现榜 · 当代古生物前沿新种",
    shortTitle: "最新发现",
    subtitle: "按命名发表年份由近及远排序，聚焦 21 世纪以来改写演化图景的重要化石发现。",
    metricName: "命名年份",
    items: species
      .map((item) => {
        const year = parseNamedYear(item.namedBy);
        if (year === null) return null;
        return {
          species: item,
          value: year,
          displayValue: `${year} 年`,
          subLabel: item.namedBy,
        };
      })
      .filter((entry): entry is RankedEntry => entry !== null)
      .sort((a, b) => b.value - a.value || a.species.nameZh.localeCompare(b.species.nameZh, "zh-Hans-CN")),
  },
  {
    id: "china-giants",
    group: "history",
    title: "中国化石巨兽榜 · 中华大地古生物",
    shortTitle: "中国化石榜",
    subtitle: "筛选化石产出于中国的古生物，按已核体长排布，从川滇侏罗纪巨龙到辽西热河生物群。",
    metricName: "估算体长",
    comparable: true,
    items: byLengthDesc(species.filter((item) => item.distribution.includes("中国"))),
  },
];

export const ERA_COUNT_RANKING = eras
  .map((era) => ({
    name: era,
    count: species.filter((item) => item.era === era).length,
  }))
  .sort((a, b) => b.count - a.count);

export const REGION_COUNT_RANKING = regionFacets.slice(0, 12);

export const GROUP_COUNT_RANKING = [...groupFacets].sort((a, b) => b.count - a.count);
