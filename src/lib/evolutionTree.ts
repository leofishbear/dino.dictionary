import { orderedSpecies, speciesGroup, type Species } from "./catalog";

export type TreeBranch = {
  id: string;
  name: string;
  latin: string;
  eraSpan: string;
  note: string;
  children?: TreeBranch[];
  species?: Species[];
};

function byGroup(groupName: string): Species[] {
  return orderedSpecies.filter((s) => speciesGroup(s.clade, s.nameZh) === groupName);
}

const ALL_INVERT_FISH = byGroup("古生代无脊椎与古鱼类");
const EDIACARAN = ALL_INVERT_FISH.filter((s) => s.era === "埃迪卡拉纪");
const EARLY_INVERT = ALL_INVERT_FISH.filter(
  (s) =>
    s.era !== "埃迪卡拉纪" &&
    !["鱼", "鲨", "头甲", "盾皮", "棘鱼", "硬骨", "肉鳍", "辐鳍", "软骨", "脊索", "文昌", "海口", "皮卡"].some((k) =>
      `${s.clade} ${s.nameZh}`.includes(k),
    ),
);
const EARLY_FISH = ALL_INVERT_FISH.filter(
  (s) => s.era !== "埃迪卡拉纪" && !EARLY_INVERT.includes(s),
);

const TETRAPODS = byGroup("早期四足类与古两栖类");
const SYNAPSIDS_EARLY = byGroup("合弓纲与早期爬行类");
const SYNAPSIDS = SYNAPSIDS_EARLY.filter((s) =>
  ["合弓", "盘龙", "兽孔", "丽齿", "二齿", "犬齿", "水龙", "异齿", "冠鳄", "基龙"].some((k) =>
    `${s.clade} ${s.nameZh}`.includes(k),
  ),
);
const EARLY_REPTILES = SYNAPSIDS_EARLY.filter((s) => !SYNAPSIDS.includes(s));

const CENOZOIC = byGroup("新生代古兽与海兽");
const CENOZOIC_MARINE = CENOZOIC.filter((s) =>
  ["鲸", "鲨", "海牛", "企鹅", "海豹"].some((k) => `${s.clade} ${s.nameZh}`.includes(k)),
);
const CENOZOIC_LAND = CENOZOIC.filter((s) => !CENOZOIC_MARINE.includes(s));

const MARINE_MESO = byGroup("中生代海生与水生动物");
const PTEROSAURS = byGroup("翼龙类");
const THEROPODS = byGroup("兽脚类");
const BIRDS = byGroup("早期鸟类与近鸟类");
const SAUROPODS = byGroup("蜥脚类");
const ORNITHOPODS = byGroup("鸟脚与鸭嘴龙类");
const MARGINOCEPHALIA = byGroup("角龙与肿头龙类");
const THYREOPHORA = byGroup("剑龙与甲龙类");

export const EVOLUTION_TREE: TreeBranch[] = [
  {
    id: "early-life",
    name: "元古宙与寒武纪大爆发",
    latin: "Ediacaran & Early Metazoa",
    eraSpan: "574–252 Ma",
    note: "多细胞生命初现，节肢动物、软体动物与早期脊索动物在古海洋中迅速分化。",
    children: [
      {
        id: "ediacaran",
        name: "埃迪卡拉生物群",
        latin: "Ediacaran Biota",
        eraSpan: "574–550 Ma",
        note: "显生宙之前神秘的软体多细胞生命。",
        species: EDIACARAN,
      },
      {
        id: "invertebrates",
        name: "古生代无脊椎动物",
        latin: "Paleozoic Invertebrates",
        eraSpan: "518–299 Ma",
        note: "奇虾、三叶虫、海蝎、巨型房角石与石炭纪巨型节肢动物。",
        species: EARLY_INVERT,
      },
      {
        id: "ancient-fish",
        name: "早期脊索动物与古鱼类",
        latin: "Chordata & Early Vertebrates",
        eraSpan: "518–252 Ma",
        note: "脊椎起源、颌部演化与盾皮鱼、肉鳍鱼称霸泥盆纪海洋。",
        species: EARLY_FISH,
      },
    ],
  },
  {
    id: "tetrapoda-origin",
    name: "脊椎动物登陆 · 早期四足类与古两栖类",
    latin: "Stem Tetrapoda & Lissamphibia",
    eraSpan: "375–201 Ma",
    note: "肉鳍鱼的胸鳍演化为四肢，脊椎动物迈上泥盆纪与石炭纪陆地。",
    species: TETRAPODS,
  },
  {
    id: "synapsida-line",
    name: "合弓纲演化支（兽孔类 → 哺乳动物）",
    latin: "Synapsida → Mammalia",
    eraSpan: "300 Ma–第四纪",
    note: "二叠纪率先称霸陆地的合弓纲，经历大灭绝蛰伏中生代，最终在新生代迎来哺乳动物大辐射。",
    children: [
      {
        id: "paleo-synapsids",
        name: "二叠—三叠纪合弓纲",
        latin: "Non-mammalian Synapsids",
        eraSpan: "299–220 Ma",
        note: "异齿龙、丽齿兽、水龙兽与犬齿兽类——哺乳动物的远古近亲。",
        species: SYNAPSIDS,
      },
      {
        id: "cenozoic-land",
        name: "新生代陆生古兽与巨鸟",
        latin: "Cenozoic Terrestrial Megafauna",
        eraSpan: "66 Ma–全新世",
        note: "恐龙灭绝后崛起的大型哺乳类、巨蟒、巨鳄与恐鸟。",
        species: CENOZOIC_LAND,
      },
      {
        id: "cenozoic-marine",
        name: "新生代海洋巨兽（古鲸与巨鲨）",
        latin: "Cenozoic Marine Giants",
        eraSpan: "50 Ma–全新世",
        note: "陆生偶蹄类重返海洋演化为古鲸，与巨齿鲨共同主宰新近纪大洋。",
        species: CENOZOIC_MARINE,
      },
    ],
  },
  {
    id: "sauropsida-line",
    name: "蜥形纲演化支（爬行类 · 翼龙 · 恐龙 · 鸟类）",
    latin: "Sauropsida & Archosauria",
    eraSpan: "312–66 Ma",
    note: "羊膜卵解放了陆地繁殖，主龙类与海生爬行类在中生代统治海陆空三大生态位。",
    children: [
      {
        id: "early-reptiles",
        name: "早期爬行类与镶嵌踝主龙",
        latin: "Early Reptiles & Pseudosuchia",
        eraSpan: "312–201 Ma",
        note: "早期羊膜类与三叠纪巨型鳄类近亲。",
        species: EARLY_REPTILES,
      },
      {
        id: "mesozoic-marine",
        name: "中生代海生与水生爬行类",
        latin: "Ichthyosauria · Plesiosauria · Mosasauridae",
        eraSpan: "250–66 Ma",
        note: "鱼龙、蛇颈龙、沧龙与史前巨鳄，称霸中生代海洋与河口。",
        species: MARINE_MESO,
      },
      {
        id: "pterosauria",
        name: "翼龙类（首次征服天空的脊椎动物）",
        latin: "Pterosauria",
        eraSpan: "228–66 Ma",
        note: "延长的第四指撑起皮膜翼，演化出翼展逾 10 米的巨型天空滑翔者。",
        species: PTEROSAURS,
      },
      {
        id: "saurischia",
        name: "蜥臀目恐龙（兽脚类 · 鸟类 · 蜥脚类）",
        latin: "Saurischia",
        eraSpan: "233–66 Ma",
        note: "包括所有肉食恐龙、体长超 30 米的巨型蜥脚类，以及唯一延续至今的恐龙支系——鸟类。",
        children: [
          {
            id: "theropoda",
            name: "兽脚类恐龙",
            latin: "Theropoda",
            eraSpan: "233–66 Ma",
            note: "两足行走的掠食者与多样化奇特支系（暴龙、棘龙、镰刀龙、伶盗龙等）。",
            species: THEROPODS,
          },
          {
            id: "avialae",
            name: "早期鸟类与近鸟类",
            latin: "Paraves & Avialae",
            eraSpan: "160–66 Ma",
            note: "羽毛与飞行能力的演化见证：始祖鸟、孔子鸟、小盗龙等。",
            species: BIRDS,
          },
          {
            id: "sauropoda",
            name: "蜥脚形类与蜥脚类",
            latin: "Sauropodomorpha",
            eraSpan: "230–66 Ma",
            note: "地球历史上陆地体型的绝对巅峰：阿根廷龙、梁龙、马门溪龙、腕龙。",
            species: SAUROPODS,
          },
        ],
      },
      {
        id: "ornithischia",
        name: "鸟臀目恐龙（鸭嘴龙 · 角龙 · 剑龙与甲龙）",
        latin: "Ornithischia",
        eraSpan: "200–66 Ma",
        note: "高度特化的中生代植食恐龙，演化出头冠、角盾、尾锤与骨板装甲。",
        children: [
          {
            id: "ornithopoda",
            name: "鸟脚类与鸭嘴龙类",
            latin: "Ornithopoda",
            eraSpan: "160–66 Ma",
            note: "白垩纪最繁盛的植食恐龙群，拥有精密齿列与共鸣头冠。",
            species: ORNITHOPODS,
          },
          {
            id: "marginocephalia",
            name: "角龙类与肿头龙类",
            latin: "Marginocephalia",
            eraSpan: "160–66 Ma",
            note: "拥有颈盾与眉角的三角龙家族，以及穹顶厚颅的肿头龙。",
            species: MARGINOCEPHALIA,
          },
          {
            id: "thyreophora",
            name: "剑龙类与甲龙类",
            latin: "Thyreophora",
            eraSpan: "195–66 Ma",
            note: "身披背板、尾刺或骨质重甲与尾锤的装甲恐龙。",
            species: THYREOPHORA,
          },
        ],
      },
    ],
  },
];

export function countBranchSpecies(branch: TreeBranch): number {
  let total = branch.species?.length ?? 0;
  if (branch.children) {
    for (const child of branch.children) {
      total += countBranchSpecies(child);
    }
  }
  return total;
}

export function collectBranchIds(branches: TreeBranch[]): string[] {
  const out: string[] = [];
  for (const b of branches) {
    out.push(b.id);
    if (b.children) out.push(...collectBranchIds(b.children));
  }
  return out;
}
