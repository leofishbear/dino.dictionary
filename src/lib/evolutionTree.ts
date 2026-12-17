import { orderedSpecies, speciesGroup, type Species } from "./catalog";

export type TreeBranch = {
  id: string;
  name: string;
  latin: string;
  eraSpan: string;
  accent: string;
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

const CENOZOIC = byGroup("新生代古兽与海兽");

// Phylogenetically separate non-mammals that were grouped by era in "新生代古兽与海兽":
const CENOZOIC_SHARKS = CENOZOIC.filter((s) =>
  ["软骨鱼", "鲨"].some((k) => `${s.clade} ${s.nameZh}`.includes(k)),
);
const CENOZOIC_BIRDS = CENOZOIC.filter((s) =>
  ["鸟纲", "恐鸟", "恐鹤", "伪齿鸟", "巨鹰", "象鸟"].some((k) => `${s.clade} ${s.nameZh}`.includes(k)),
);
const CENOZOIC_REPTILES = CENOZOIC.filter((s) =>
  ["爬行纲", "有鳞目", "鳄目", "巨蟒", "巨蜥"].some((k) => `${s.clade} ${s.nameZh}`.includes(k)),
);
const CENOZOIC_NON_MAMMALS = new Set([
  ...CENOZOIC_SHARKS,
  ...CENOZOIC_BIRDS,
  ...CENOZOIC_REPTILES,
]);

const CENOZOIC_MAMMALS = CENOZOIC.filter((s) => !CENOZOIC_NON_MAMMALS.has(s));
const CENOZOIC_MARINE_MAMMALS = CENOZOIC_MAMMALS.filter((s) =>
  ["鲸", "海牛", "海豹"].some((k) => `${s.clade} ${s.nameZh}`.includes(k)),
);
const CENOZOIC_LAND_MAMMALS = CENOZOIC_MAMMALS.filter((s) => !CENOZOIC_MARINE_MAMMALS.includes(s));

const EARLY_FISH = [
  ...ALL_INVERT_FISH.filter((s) => s.era !== "埃迪卡拉纪" && !EARLY_INVERT.includes(s)),
  ...CENOZOIC_SHARKS,
];

const TETRAPODS = byGroup("早期四足类与古两栖类");
const SYNAPSIDS_EARLY = byGroup("合弓纲与早期爬行类");
const SYNAPSIDS = SYNAPSIDS_EARLY.filter((s) =>
  ["合弓", "盘龙", "兽孔", "丽齿", "二齿", "犬齿", "水龙", "异齿", "冠鳄", "基龙"].some((k) =>
    `${s.clade} ${s.nameZh}`.includes(k),
  ),
);
const EARLY_REPTILES = SYNAPSIDS_EARLY.filter((s) => !SYNAPSIDS.includes(s));

const MARINE_MESO = byGroup("中生代海生与水生动物");
const PTEROSAURS = byGroup("翼龙类");
const THEROPODS = byGroup("兽脚类");
const EARLY_BIRDS = byGroup("早期鸟类与近鸟类");
const SAUROPODS = byGroup("蜥脚类");
const ORNITHOPODS = byGroup("鸟脚与鸭嘴龙类");
const MARGINOCEPHALIA = byGroup("角龙与肿头龙类");
const THYREOPHORA = byGroup("剑龙与甲龙类");

export const EVOLUTION_TREE: TreeBranch[] = [
  {
    id: "early-life",
    name: "早期多细胞生命与古鱼类",
    latin: "Metazoa & Early Vertebrates",
    eraSpan: "574 Ma–新近纪",
    accent: "#2d7468",
    note: "从埃迪卡拉软体生物与寒武纪无脊椎动物大爆发，到最早的脊索动物、盾皮鱼与延续至新生代的软骨鱼巨鲨。",
    children: [
      {
        id: "ediacaran",
        name: "埃迪卡拉生物群",
        latin: "Ediacaran Biota",
        eraSpan: "574–550 Ma",
        accent: "#9c6b4e",
        note: "显生宙之前神秘的软体多细胞生命。",
        species: EDIACARAN,
      },
      {
        id: "invertebrates",
        name: "古生代无脊椎动物",
        latin: "Paleozoic Invertebrates",
        eraSpan: "518–299 Ma",
        accent: "#4d7860",
        note: "奇虾、三叶虫、海蝎、巨型房角石与石炭纪巨型节肢动物。",
        species: EARLY_INVERT,
      },
      {
        id: "ancient-fish",
        name: "早期脊索动物、古鱼与史前巨鲨",
        latin: "Chordata · Placodermi · Chondrichthyes",
        eraSpan: "518 Ma–新近纪",
        accent: "#1d7a66",
        note: "脊椎起源、颌部演化与盾皮鱼、肉鳍鱼，以及新生代海洋顶级软骨鱼巨齿鲨。",
        species: EARLY_FISH,
      },
    ],
  },
  {
    id: "tetrapoda-origin",
    name: "脊椎动物登陆 · 早期四足类与古两栖类",
    latin: "Stem Tetrapoda & Lissamphibia",
    eraSpan: "375–201 Ma",
    accent: "#9c6f34",
    note: "肉鳍鱼的胸鳍演化为四肢，脊椎动物迈上泥盆纪与石炭纪陆地。",
    species: TETRAPODS,
  },
  {
    id: "synapsida-line",
    name: "合弓纲演化支（兽孔类 → 哺乳动物）",
    latin: "Synapsida → Mammalia",
    eraSpan: "300 Ma–全新世",
    accent: "#b86b35",
    note: "二叠纪率先称霸陆地的合弓纲，经历大灭绝蛰伏中生代，在新生代演化出繁盛的陆生与海生哺乳动物。",
    children: [
      {
        id: "paleo-synapsids",
        name: "二叠—三叠纪合弓纲",
        latin: "Non-mammalian Synapsids",
        eraSpan: "299–220 Ma",
        accent: "#b3432d",
        note: "异齿龙、丽齿兽、水龙兽与犬齿兽类——哺乳动物的远古近亲。",
        species: SYNAPSIDS,
      },
      {
        id: "cenozoic-land",
        name: "新生代陆生哺乳古兽",
        latin: "Cenozoic Terrestrial Mammals",
        eraSpan: "66 Ma–全新世",
        accent: "#b86b35",
        note: "非鸟恐龙灭绝后崛起的大型哺乳类：巨犀、猛犸象、剑齿虎、大地懒与雕齿兽。",
        species: CENOZOIC_LAND_MAMMALS,
      },
      {
        id: "cenozoic-marine",
        name: "新生代古鲸与海洋哺乳动物",
        latin: "Cetacea & Sirenia",
        eraSpan: "50 Ma–全新世",
        accent: "#2b6f94",
        note: "陆生偶蹄类重返海洋演化出的古鲸家族与海牛类：巴基鲸、龙王鲸、利维坦鲸。",
        species: CENOZOIC_MARINE_MAMMALS,
      },
    ],
  },
  {
    id: "sauropsida-line",
    name: "蜥形纲演化支（爬行类 · 翼龙 · 恐龙 · 鸟类）",
    latin: "Sauropsida & Archosauria",
    eraSpan: "312 Ma–全新世",
    accent: "#577a38",
    note: "羊膜卵解放了陆地繁殖，爬行类与主龙类在中生代统治海陆空，鸟类与巨型爬行类一直延续至新生代。",
    children: [
      {
        id: "early-reptiles",
        name: "早期爬行类与镶嵌踝主龙",
        latin: "Early Reptiles & Pseudosuchia",
        eraSpan: "312–201 Ma",
        accent: "#763f7b",
        note: "早期羊膜类与三叠纪巨型鳄类近亲。",
        species: EARLY_REPTILES,
      },
      {
        id: "mesozoic-marine",
        name: "中生代海生与水生爬行类",
        latin: "Ichthyosauria · Plesiosauria · Mosasauridae",
        eraSpan: "250–66 Ma",
        accent: "#2b6f94",
        note: "鱼龙、蛇颈龙、沧龙与史前巨鳄，称霸中生代海洋与河口。",
        species: MARINE_MESO,
      },
      {
        id: "cenozoic-reptiles",
        name: "新生代巨型爬行类（巨蟒·巨鳄·古巨蜥）",
        latin: "Cenozoic Giant Squamata & Crocodylia",
        eraSpan: "60 Ma–第四纪",
        accent: "#6e7a34",
        note: "新生代热带雨林、河川与澳洲大陆上的顶级变温巨兽：泰坦巨蟒、普鲁斯鳄与古巨蜥。",
        species: CENOZOIC_REPTILES,
      },
      {
        id: "pterosauria",
        name: "翼龙类（首次征服天空）",
        latin: "Pterosauria",
        eraSpan: "228–66 Ma",
        accent: "#447378",
        note: "延长的第四指撑起皮膜翼，演化出翼展逾 10 米的巨型天空滑翔者。",
        species: PTEROSAURS,
      },
      {
        id: "saurischia",
        name: "蜥臀目恐龙（兽脚类 · 鸟类 · 蜥脚类）",
        latin: "Saurischia",
        eraSpan: "233 Ma–全新世",
        accent: "#8f3d2c",
        note: "包括所有肉食恐龙、体长超 30 米的巨型蜥脚类，以及唯一延续至今的恐龙支系——鸟类。",
        children: [
          {
            id: "theropoda",
            name: "非鸟兽脚类恐龙",
            latin: "Non-avian Theropoda",
            eraSpan: "233–66 Ma",
            accent: "#8f3d2c",
            note: "两足行走的掠食者与多样化奇特支系（暴龙、棘龙、镰刀龙、伶盗龙等）。",
            species: THEROPODS,
          },
          {
            id: "avialae",
            name: "早期鸟类与近鸟类",
            latin: "Paraves & Mesozoic Avialae",
            eraSpan: "160–66 Ma",
            accent: "#a85d38",
            note: "羽毛与飞行能力的演化见证：始祖鸟、孔子鸟、小盗龙等。",
            species: EARLY_BIRDS,
          },
          {
            id: "cenozoic-birds",
            name: "新生代巨鸟与恐鹤（鸟纲）",
            latin: "Cenozoic Giant Aves",
            eraSpan: "56 Ma–全新世",
            accent: "#b58b28",
            note: "延续恐龙血脉的新生代巨型鸟类：恐鹤、冠恐鸟、阿根廷巨鹰、桑氏伪齿鸟、恐鸟与象鸟。",
            species: CENOZOIC_BIRDS,
          },
          {
            id: "sauropoda",
            name: "蜥脚形类与蜥脚类",
            latin: "Sauropodomorpha",
            eraSpan: "230–66 Ma",
            accent: "#5b7d42",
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
        accent: "#577a38",
        note: "高度特化的中生代植食恐龙，演化出头冠、角盾、尾锤与骨板装甲。",
        children: [
          {
            id: "ornithopoda",
            name: "鸟脚类与鸭嘴龙类",
            latin: "Ornithopoda",
            eraSpan: "160–66 Ma",
            accent: "#577a38",
            note: "白垩纪最繁盛的植食恐龙群，拥有精密齿列与共鸣头冠。",
            species: ORNITHOPODS,
          },
          {
            id: "marginocephalia",
            name: "角龙类与肿头龙类",
            latin: "Marginocephalia",
            eraSpan: "160–66 Ma",
            accent: "#6e8a42",
            note: "拥有颈盾与眉角的三角龙家族，以及穹顶厚颅的肿头龙。",
            species: MARGINOCEPHALIA,
          },
          {
            id: "thyreophora",
            name: "剑龙类与甲龙类",
            latin: "Thyreophora",
            eraSpan: "195–66 Ma",
            accent: "#3d6e57",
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

export function collectBranchSpecies(branch: TreeBranch): Species[] {
  const out: Species[] = [];
  if (branch.species) out.push(...branch.species);
  if (branch.children) {
    for (const child of branch.children) {
      out.push(...collectBranchSpecies(child));
    }
  }
  return out;
}

export function findBranchById(branches: TreeBranch[], id: string): TreeBranch | null {
  for (const b of branches) {
    if (b.id === id) return b;
    if (b.children) {
      const hit = findBranchById(b.children, id);
      if (hit) return hit;
    }
  }
  return null;
}

export function collectBranchIds(branches: TreeBranch[]): string[] {
  const out: string[] = [];
  for (const b of branches) {
    out.push(b.id);
    if (b.children) out.push(...collectBranchIds(b.children));
  }
  return out;
}
