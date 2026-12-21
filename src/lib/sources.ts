export type SourceCategory = "journal" | "wiki" | "museum";

export type ClassifiedSource = {
  category: SourceCategory;
  badge: string;
  host: string;
};

const JOURNAL_HOSTS = new Set([
  "www.nature.com",
  "nature.com",
  "www.science.org",
  "science.org",
  "www.cell.com",
  "cell.com",
  "journals.plos.org",
  "www.tandfonline.com",
  "royalsocietypublishing.org",
  "pubs.geoscienceworld.org",
  "www.pnas.org",
  "pubmed.ncbi.nlm.nih.gov",
  "pmc.ncbi.nlm.nih.gov",
  "www.mdpi.com",
  "peerj.com",
]);

export function classifySource(url: string): ClassifiedSource {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    host = "";
  }
  if (JOURNAL_HOSTS.has(host)) {
    return { category: "journal", badge: "权威期刊", host };
  }
  if (host.endsWith("wikipedia.org")) {
    return { category: "wiki", badge: "维基百科", host };
  }
  return { category: "museum", badge: "馆藏与数据库", host };
}

export type FeaturedPaper = {
  speciesId: string;
  speciesZh: string;
  speciesSci: string;
  journal: string;
  year: number;
  authors: string;
  title: string;
  doi: string;
  paperUrl: string;
  wikiZhUrl: string;
  wikiEnUrl: string;
  revisionNote: string;
};

export const FEATURED_PAPERS: FeaturedPaper[] = [
  {
    speciesId: "spinosaurus-aegyptiacus",
    speciesZh: "棘龙",
    speciesSci: "Spinosaurus aegyptiacus",
    journal: "Nature",
    year: 2020,
    authors: "Ibrahim, N., Maganuco, S., Dal Sasso, C., Fabbri, M., Auditore, M., et al.",
    title: "Tail-propelled aquatic locomotion in a theropod dinosaur",
    doi: "10.1038/s41586-020-2190-3",
    paperUrl: "https://www.nature.com/articles/s41586-020-2190-3",
    wikiZhUrl: "https://zh.wikipedia.org/wiki/%E6%A3%98%E9%BE%99",
    wikiEnUrl: "https://en.wikipedia.org/wiki/Spinosaurus",
    revisionNote:
      "据摩洛哥卡玛卡玛地层新发现的近完整尾椎化石，确认棘龙具有高耸扁平、呈桨状的尾鳍结构；本站已同步修订棘龙生态复原图尾鳍细节与词条描述。",
  },
  {
    speciesId: "otodus-megalodon",
    speciesZh: "巨齿鲨",
    speciesSci: "Otodus megalodon",
    journal: "Palaeontologia Electronica",
    year: 2024,
    authors: "Sternes, P. C., Jambura, P. L., Türtscher, J., Kriwet, J., Siversson, M., et al.",
    title:
      "White shark comparison reveals a slender body for the extinct megatooth shark, Otodus megalodon (Lamniformes: Otodontidae)",
    doi: "10.26879/1345",
    paperUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7616624/",
    wikiZhUrl: "https://zh.wikipedia.org/wiki/%E5%B7%A8%E9%BD%BF%E9%B2%A8",
    wikiEnUrl: "https://en.wikipedia.org/wiki/Megalodon",
    revisionNote:
      "软骨鱼类不具备硬骨鱼式胸廓肋骨，且最新研究指向更修长的流线型体廓；本站已重绘巨齿鲨软骨结构图，移除了早先误绘的硬骨鱼肋骨，并将结构视图标签精准标注为「软骨结构」。",
  },
  {
    speciesId: "dunkleosteus-terrelli",
    speciesZh: "邓氏鱼",
    speciesSci: "Dunkleosteus terrelli",
    journal: "Diversity",
    year: 2023,
    authors: "Engelman, R. K.",
    title:
      "A Devonian Fish Tale: A New Method of Body Length Estimation Suggests Much Smaller Sizes for Dunkleosteus terrelli (Placodermi: Arthrodira)",
    doi: "10.3390/d15030318",
    paperUrl: "https://www.mdpi.com/1424-2818/15/3/318",
    wikiZhUrl: "https://zh.wikipedia.org/wiki/%E9%82%93%E6%B0%8F%E9%B1%BC",
    wikiEnUrl: "https://en.wikipedia.org/wiki/Dunkleosteus",
    revisionNote:
      "基于眼眶—鳃盖长度与现生鱼类异速生长模型，将邓氏鱼成体体长由旧估 8–10 米修正为约 3.4–4.1 米（敦实厚重体型）；本站词条已完整保留新旧估算演变说明。",
  },
  {
    speciesId: "velociraptor-mongoliensis",
    speciesZh: "伶盗龙",
    speciesSci: "Velociraptor mongoliensis",
    journal: "Science",
    year: 2007,
    authors: "Turner, A. H., Makovicky, P. J., & Norell, M. A.",
    title: "Feather quill knobs in the dinosaur Velociraptor",
    doi: "10.1126/science.1145076",
    paperUrl: "https://pubmed.ncbi.nlm.nih.gov/17885130/",
    wikiZhUrl: "https://zh.wikipedia.org/wiki/%E4%BC%B6%E7%9B%97%E9%BE%99",
    wikiEnUrl: "https://en.wikipedia.org/wiki/Velociraptor",
    revisionNote:
      "在前肢尺骨上发现明确的羽茎瘤（quill knobs）化石证据，证实伶盗龙真实体长约 1.8–2 米、体重约 15–20 千克且覆羽；本站已统一复原图羽翼特征与词条体重数据。",
  },
];

export type CoreInstitution = {
  name: string;
  subtitle: string;
  url: string;
  desc: string;
};

export const CORE_INSTITUTIONS: CoreInstitution[] = [
  {
    name: "伦敦自然史博物馆（NHM London）",
    subtitle: "Natural History Museum · Dino Directory",
    url: "https://www.nhm.ac.uk/discover/dino-directory.html",
    desc: "本站 119 种恐龙与中生代物种的分类、分布地层与体型基准重要馆藏参考。",
  },
  {
    name: "皇家安大略博物馆 · 布尔吉斯页岩库（ROM）",
    subtitle: "The Burgess Shale · Royal Ontario Museum",
    url: "https://burgess-shale.rom.on.ca/",
    desc: "寒武纪大爆发软躯体化石（奇虾、怪诞虫、欧巴宾海蝎等）权威解剖复原数据库。",
  },
  {
    name: "克利夫兰自然史博物馆（CMNH）",
    subtitle: "Cleveland Museum of Natural History",
    url: "https://www.cmnh.org/",
    desc: "泥盆纪盾皮鱼类（含邓氏鱼正模标本）核心馆藏与研究机构。",
  },
  {
    name: "古生物学数据库（PBDB）",
    subtitle: "The Paleobiology Database",
    url: "https://paleobiodb.org/",
    desc: "全球化石产地地层年代、古地理分布与分类学修订开放数据库。",
  },
  {
    name: "维基百科（中文 / English Wikipedia）",
    subtitle: "全站 573 种物种中英文词条一一对应核验",
    url: "https://zh.wikipedia.org/wiki/Portal:%E5%8F%A4%E7%94%9F%E7%89%A9",
    desc: "本站 573 条词条均附有对应的中文与英文维基百科直达链接，便于查阅原始参考文献与分类变动。",
  },
];
