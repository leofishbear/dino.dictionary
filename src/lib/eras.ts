import { orderedSpecies, type Species } from "./catalog";

export type EraMeta = {
  slug: string;
  eraZh: string;
  eraEn: string;
  rangeMa: string;
  headlineZh: string;
  headlineEn: string;
  summaryZh: string;
  summaryEn: string;
  highlightsZh: string[];
  highlightsEn: string[];
  coverId: string;
};

export const ERA_PAGES: EraMeta[] = [
  {
    slug: "ediacaran",
    eraZh: "埃迪卡拉纪",
    eraEn: "Ediacaran",
    rangeMa: "635–538.8 Ma",
    headlineZh: "最早的大型多细胞宏观生命群落",
    headlineEn: "The Dawn of Macroscopic Multicellular Life",
    summaryZh:
      "在寒武纪大爆发之前，全球浅海微生物席上已出现叶状、圆盘状与分节状的软躯体宏体生物。它们没有矿化硬壳，却标志着地球复杂多细胞生态系统的序幕。",
    summaryEn:
      "Before the Cambrian Explosion, shallow marine microbial mats hosted frond-like, quilted, and bilaterally symmetric soft-bodied organisms—marking the earliest macroscopic complex ecosystems on Earth.",
    highlightsZh: [
      "最早的大型软躯体宏观生物群（狄更逊水母、查恩虫、金伯拉虫）",
      "全球性浅海微生物席主导的零捕食压力古生态",
      "末期出现最早的矿化骨骼管状生物（如克劳德管）",
    ],
    highlightsEn: [
      "Earliest macroscopic soft-bodied biota (Dickinsonia, Charnia, Kimberella)",
      "Low-predation shallow marine ecosystems anchored on microbial mats",
      "First biomineralized tubular fossils near the Ediacaran–Cambrian boundary",
    ],
    coverId: "dickinsonia-costata",
  },
  {
    slug: "cambrian",
    eraZh: "寒武纪",
    eraEn: "Cambrian",
    rangeMa: "538.8–485.4 Ma",
    headlineZh: "寒武纪大爆发与现代动物门类奠基",
    headlineEn: "The Cambrian Explosion & Origin of Modern Phyla",
    summaryZh:
      "短短两千万年内，绝大多数现生动物门类的身体蓝图相继出现。复眼、矿化外骨骼与主动捕食关系引爆了古海洋军备竞赛，奇虾与最早的脊索动物同海共生。",
    summaryEn:
      "Within twenty million years, almost all modern animal body plans emerged. Compound eyes, mineralized skeletons, and active predation ignited an evolutionary arms race alongside the earliest chordates.",
    highlightsZh: [
      "澄江生物群与布尔吉斯页岩保存了极罕见的软组织化石",
      "奇虾成为地球历史上首批顶级海洋节肢动物掠食者",
      "昆明鱼与皮卡虫见证了脊椎动物谱系的早期起源",
    ],
    highlightsEn: [
      "Chengjiang and Burgess Shale Konservat-Lagerstätten preserve soft anatomy",
      "Anomalocaris and radiodonts emerge as Earth's first apex marine predators",
      "Myllokunmingia and Pikaia record the dawn of chordates and vertebrates",
    ],
    coverId: "anomalocaris-canadensis",
  },
  {
    slug: "ordovician",
    eraZh: "奥陶纪",
    eraEn: "Ordovician",
    rangeMa: "485.4–443.8 Ma",
    headlineZh: "奥陶纪生物大辐射与巨型头足类称霸",
    headlineEn: "Great Ordovician Biodiversification & Giant Cephalopods",
    summaryZh:
      "海洋生物多样性在奥陶纪爆发式翻倍，巨大直壳鹦鹉螺（房角石）、大型板足鲎与滤食性巨盔虾统治浅海，早期无颌甲胄鱼开始辐射；末期冰期引发第一次生物大灭绝。",
    summaryEn:
      "Marine biodiversity surged dramatically as giant orthoconic nautiloids, sea scorpions, and filter-feeding radiodonts ruled the seas alongside early jawless fishes, before end-Ordovician glaciation triggered the first Big Five extinction.",
    highlightsZh: [
      "奥陶纪生物大辐射事件使海洋科级多样性跃升三倍",
      "房角石等巨型直壳头足类成为古海洋顶级掠食者",
      "萨卡班巴鱼等早期骨甲无颌鱼开始在浅海扩散",
    ],
    highlightsEn: [
      "Great Ordovician Biodiversification Event tripled marine family diversity",
      "Giant straight-shelled nautiloids such as Cameroceras ruled open waters",
      "Early armored jawless fishes like Sacabambaspis radiated in coastal seas",
    ],
    coverId: "cameroceras-trentonense",
  },
  {
    slug: "silurian",
    eraZh: "志留纪",
    eraEn: "Silurian",
    rangeMa: "443.8–419.2 Ma",
    headlineZh: "有颌脊椎动物崛起与维管植物登陆",
    headlineEn: "Rise of Jawed Vertebrates & Terrestrial Colonization",
    summaryZh:
      "奥陶纪大灭绝之后，海洋迅速复苏：初始全颌鱼与梦幻鬼鱼见证了有颌类与硬骨鱼的早期关键演化；大型海蝎称霸近岸，库克逊蕨等早期维管植物迈出征服陆地的第一步。",
    summaryEn:
      "Following end-Ordovician recovery, jawed vertebrates and early bony fishes diversified alongside giant eurypterids, while pioneering vascular plants like Cooksonia began greening the continents.",
    highlightsZh: [
      "初始全颌鱼与梦幻鬼鱼揭示了有颌类与硬骨鱼的起源关键",
      "广翅鲎、混翅鲎等巨型板足鲎主宰浅海与半咸水生态",
      "早期维管植物登陆，为陆地生态系统奠定基础",
    ],
    highlightsEn: [
      "Entelognathus and Guiyu illuminate the early assembly of jawed bony fishes",
      "Giant eurypterids dominated coastal and brackish waters",
      "Early vascular plants initiated terrestrial colonization",
    ],
    coverId: "entelognathus-primordialis",
  },
  {
    slug: "devonian",
    eraZh: "泥盆纪",
    eraEn: "Devonian",
    rangeMa: "419.2–358.9 Ma",
    headlineZh: "鱼类时代与四足动物首次登陆",
    headlineEn: "The Age of Fishes & First Four-Limbed Pioneers",
    summaryZh:
      "泥盆纪被称为“鱼类时代”，盾皮鱼邓氏鱼、裂口鲨与肉鳍鱼在珊瑚礁与河口争雄。晚期，提塔利克鱼、棘螈与鱼石螈演化出四肢与肺呼吸结构，开启脊椎动物征服陆地的壮阔篇章。",
    summaryEn:
      "Known as the Age of Fishes, Devonian seas teemed with armored placoderms like Dunkleosteus, early sharks, and lobe-finned fishes—culminating in tetrapods like Tiktaalik, Acanthostega, and Ichthyostega venturing onto land.",
    highlightsZh: [
      "邓氏鱼等大型盾皮鱼成为古生代海洋最强咬合掠食者",
      "提塔利克鱼、棘螈与鱼石螈完整串联“鱼到四足类”过渡",
      "早期森林形成，但晚泥盆世凯尔瓦塞等事件重创海洋礁群",
    ],
    highlightsEn: [
      "Armored placoderms like Dunkleosteus topped Devonian marine food webs",
      "Tiktaalik, Acanthostega, and Ichthyostega document the fish-to-tetrapod transition",
      "First global forests appeared alongside Late Devonian reef crises",
    ],
    coverId: "dunkleosteus-terrelli",
  },
  {
    slug: "carboniferous",
    eraZh: "石炭纪",
    eraEn: "Carboniferous",
    rangeMa: "358.9–298.9 Ma",
    headlineZh: "高氧煤炭雨林、巨型节肢动物与羊膜卵诞生",
    headlineEn: "Coal Forests, Giant Arthropods & the First Amniotes",
    summaryZh:
      "茂密的石松与蕨类煤炭雨林将大气含氧量推向历史高峰，催生出超过 2 米的节胸蜈蚣与翼展近 70 厘米的巨脉蜻蜓；林蜥与始祖单弓兽演化出羊膜卵，彻底摆脱对水体繁殖的依赖。",
    summaryEn:
      "Vast coal-swamp forests drove atmospheric oxygen to historic highs, fueling giant arthropods like Arthropleura and Meganeura, while early amniotes such as Hylonomus broke free from water-bound reproduction.",
    highlightsZh: [
      "节胸蜈蚣与巨脉蜻蜓刷新陆地节肢动物体型上限",
      "羊膜卵在林蜥、始祖单弓兽中出现，开启蜥形纲与合弓纲分道扬镳",
      "淡水中根齿鱼与早期两栖类构成繁盛沼泽食物网",
    ],
    highlightsEn: [
      "Arthropleura and Meganeura reached record sizes in oxygen-rich coal swamps",
      "Amniote eggs freed early reptiles and synapsids from aquatic breeding",
      "Giant lobe-finned Rhizodus and early amphibians dominated freshwater swamps",
    ],
    coverId: "arthropleura-armata",
  },
  {
    slug: "permian",
    eraZh: "二叠纪",
    eraEn: "Permian",
    rangeMa: "298.9–251.9 Ma",
    headlineZh: "盘古大陆合弓纲霸权与史前最大灭绝",
    headlineEn: "Synapsid Dominion on Pangaea & the Great Dying",
    summaryZh:
      "各大洲拼合为超级大陆盘古大陆，异齿龙、丽齿兽、麝足兽等哺乳动物远亲（合弓纲）称霸陆地，旋齿鲨游弋深海。二叠纪末西伯利亚暗色岩火山喷发引发地球史上最惨烈的生物大灭绝。",
    summaryEn:
      "As continents fused into Pangaea, synapsid mammal-relatives like Dimetrodon and Inostrancevia dominated the land while Helicoprion cruised the oceans—until end-Permian volcanism triggered the Great Dying.",
    highlightsZh: [
      "异齿龙、丽齿兽与水龙兽等合弓纲主宰盘古大陆陆地生态",
      "旋齿鲨演化出古生代最具传奇色彩的下颌螺旋齿列",
      "2.52 亿年前二叠纪末大灭绝终结了古生代海洋与陆地格局",
    ],
    highlightsEn: [
      "Synapsids including Dimetrodon and Inostrancevia led terrestrial ecosystems",
      "Helicoprion evolved its iconic lower-jaw spiral tooth whorl",
      "The 252 Ma end-Permian extinction ended the Paleozoic Era",
    ],
    coverId: "dimetrodon-grandis",
  },
  {
    slug: "triassic",
    eraZh: "三叠纪",
    eraEn: "Triassic",
    rangeMa: "251.9–201.3 Ma",
    headlineZh: "灾后生态洗牌、恐龙诞生与海洋爬行类下海",
    headlineEn: "Post-Extinction Recovery, First Dinosaurs & Marine Reptiles",
    summaryZh:
      "二叠纪末大灭绝后，水龙兽曾短暂遍布全球；随后伪鳄类（波斯特鳄）与早期恐龙（始盗龙、艾雷拉龙、板龙）在陆地展开竞争，秀尼鱼龙与幻龙重返海洋，早期翼龙首次飞上蓝天。",
    summaryEn:
      "After the Great Dying, Lystrosaurus briefly dominated before pseudosuchians and the earliest dinosaurs (Eoraptor, Herrerasaurus, Plateosaurus) competed on land, while ichthyosaurs invaded the seas and pterosaurs took flight.",
    highlightsZh: [
      "始盗龙、艾雷拉龙与腔骨龙标志恐龙谱系在晚三叠世登台",
      "秀尼鱼龙成为三叠纪深海长达十余米的巨型海洋爬行动物",
      "三叠纪末大灭绝重创伪鳄类，为恐龙称霸侏罗纪扫清道路",
    ],
    highlightsEn: [
      "Eoraptor, Herrerasaurus, and Coelophysis mark the Late Triassic rise of dinosaurs",
      "Giant ichthyosaurs like Shonisaurus ruled Triassic open oceans",
      "End-Triassic extinction cleared ecological space for Jurassic dinosaur dominance",
    ],
    coverId: "plateosaurus",
  },
  {
    slug: "jurassic",
    eraZh: "侏罗纪",
    eraEn: "Jurassic",
    rangeMa: "201.3–145.0 Ma",
    headlineZh: "巨型蜥脚类鼎盛、剑龙护甲与鸟类起源",
    headlineEn: "Golden Age of Giant Sauropods & Origin of Birds",
    summaryZh:
      "盘古大陆开始裂解，温暖湿润的气候孕育出腕龙、梁龙、马门溪龙等陆地巨兽，以及异特龙、剑龙等经典恐龙；始祖鸟与近鸟龙见证了羽毛恐龙向早期鸟类的关键跨越。",
    summaryEn:
      "As Pangaea rifted apart, lush climates supported colossal sauropods like Brachiosaurus and Diplodocus alongside Allosaurus and Stegosaurus, while Archaeopteryx and Anchiornis bridged feathered dinosaurs and birds.",
    highlightsZh: [
      "莫里森组与四川盆地孕育了地球陆地史上最庞大的蜥脚类群落",
      "异特龙、剑龙、角鼻龙构成高度分化的陆地捕食与防御体系",
      "始祖鸟、近鸟龙与奇翼龙展示了鸟翼类与飞行演化的多元尝试",
    ],
    highlightsEn: [
      "Morrison and Sichuan formations preserve Earth's largest sauropod faunas",
      "Allosaurus, Stegosaurus, and Ceratosaurus defined classic Jurassic food webs",
      "Archaeopteryx, Anchiornis, and Yi qi reveal diverse experiments in dinosaur flight",
    ],
    coverId: "allosaurus-fragilis",
  },
  {
    slug: "cretaceous",
    eraZh: "白垩纪",
    eraEn: "Cretaceous",
    rangeMa: "145.0–66.0 Ma",
    headlineZh: "恐龙巅峰时代、被子植物崛起与小行星终章",
    headlineEn: "Peak of the Dinosaur Age & the Chicxulub Finale",
    summaryZh:
      "白垩纪是恐龙与海生爬行动物多样性达到顶峰的时代：暴龙、三角龙、棘龙、南方巨兽龙、风神翼龙与沧龙各霸一方，中国热河生物群保存了海量带羽恐龙与早期鸟类；6600 万年前的撞击终结了非鸟恐龙时代。",
    summaryEn:
      "Dinosaur, pterosaur, and marine reptile diversity peaked with Tyrannosaurus, Triceratops, Spinosaurus, Quetzalcoatlus, and Mosasaurus, while China's Jehol Biota preserved feathered dinosaurs—until the 66 Ma Chicxulub impact.",
    highlightsZh: [
      "暴龙、棘龙、南方巨兽龙等巨型兽脚类刷新陆地掠食者极限",
      "中国热河生物群完整定格了羽毛恐龙、早期鸟类与早期哺乳动物共存图景",
      "沧龙、蛇颈龙与风神翼龙分别统治白垩纪深海与长空",
    ],
    highlightsEn: [
      "Tyrannosaurus, Spinosaurus, and Giganotosaurus reached apex terrestrial sizes",
      "China's Jehol Biota captured feathered dinosaurs, early birds, and mammals",
      "Mosasaurus and Quetzalcoatlus ruled Late Cretaceous seas and skies",
    ],
    coverId: "tyrannosaurus-rex",
  },
  {
    slug: "paleogene",
    eraZh: "古近纪",
    eraEn: "Paleogene",
    rangeMa: "66.0–23.03 Ma",
    headlineZh: "哺乳动物辐射爆发、巨蟒与鲸类重返海洋",
    headlineEn: "Mammalian Radiation, Giant Snakes & Return of the Whales",
    summaryZh:
      "非鸟恐龙退出舞台后，哺乳动物与巨型地栖鸟类迅速接管全球生态位：古新世热带雨林中诞生了泰坦巨蟒，始新世巴基鲸一步步演化为龙王鲸重返大洋，渐新世巨犀则成为陆地史上最大哺乳动物。",
    summaryEn:
      "With non-avian dinosaurs gone, mammals and giant flightless birds rapidly filled vacated niches—from rainforest Titanoboa to whales evolving from Pakicetus to Basilosaurus, and colossal Paraceratherium roaming Oligocene Asia.",
    highlightsZh: [
      "巴基鲸、游走鲸到龙王鲸完整记录了鲸类由陆返海的演化奇迹",
      "泰坦巨蟒与冠恐鸟见证了古新—始新世极热期的奇异生态",
      "渐新世巨犀成为有史以来最庞大的陆生哺乳动物之一",
    ],
    highlightsEn: [
      "Pakicetus, Ambulocetus, and Basilosaurus trace whale evolution from land to sea",
      "Titanoboa and Gastornis thrived during early Paleogene greenhouse climates",
      "Oligocene Paraceratherium became one of the largest land mammals ever",
    ],
    coverId: "basilosaurus-cetoides",
  },
  {
    slug: "neogene",
    eraZh: "新近纪",
    eraEn: "Neogene",
    rangeMa: "23.03–2.58 Ma",
    headlineZh: "巨齿鲨与利维坦鲸称霸大洋、稀树草原扩张",
    headlineEn: "Megalodon Seas, Livyatan & the Spread of Grasslands",
    summaryZh:
      "全球气候逐渐变冷并催生出辽阔草原，草食兽类与大型掠食者迎来剧烈演化；大洋中巨齿鲨与梅尔维尔鲸展开海洋史上最震撼的顶级掠食者对决，陆地上则出现恐鹤、袋狮与早期古猿。",
    summaryEn:
      "Cooling climates expanded global grasslands, driving mammal evolution on land while Megalodon and Livyatan clashed as the greatest marine apex predators in Earth history.",
    highlightsZh: [
      "巨齿鲨与梅尔维尔鲸共享中新世大洋食物链顶端",
      "草原扩张推动马类、长鼻类与大型猫科掠食者快速演化",
      "南美恐鹤与巨型鳄类普鲁斯鳄称霸孤立大陆与湿地",
    ],
    highlightsEn: [
      "Megalodon and Livyatan shared the apex of Miocene marine food webs",
      "Expanding grasslands drove rapid radiation of horses, proboscideans, and felids",
      "Terror birds and giant Purussaurus ruled isolated South American ecosystems",
    ],
    coverId: "otodus-megalodon",
  },
  {
    slug: "quaternary",
    eraZh: "第四纪",
    eraEn: "Quaternary",
    rangeMa: "2.58 Ma–现今",
    headlineZh: "冰河世纪巨兽群落与人类相遇的史前终章",
    headlineEn: "Ice Age Megafauna & the Dawn of Human History",
    summaryZh:
      "反复交替的冰期与间冰期塑造了猛犸象、披毛犀、刃齿虎、大地懒与雕齿兽等传奇巨兽。更新世末期气候剧变叠加早期现代人类扩散，使绝大多数冰河巨兽在近万年前相继谢幕。",
    summaryEn:
      "Alternating glacial cycles shaped iconic Ice Age megafauna—woolly mammoths, woolly rhinos, Smilodon, Megatherium, and Glyptodon—most of which vanished around the end-Pleistocene amid warming climates and human expansion.",
    highlightsZh: [
      "猛犸象、披毛犀与洞狮构成北半球猛犸草原代表群落",
      "刃齿虎、恐狼与大地懒在美洲拉布雷亚沥青坑留下海量化石",
      "新西兰恐鸟与马达加斯加象鸟直到全新世人类抵达后才最终灭绝",
    ],
    highlightsEn: [
      "Woolly mammoths, woolly rhinos, and cave lions anchored the mammoth steppe",
      "Smilodon, dire wolves, and Megatherium left rich Pleistocene fossil records",
      "Island giants like Dinornis and Aepyornis persisted into the Holocene",
    ],
    coverId: "mammuthus-primigenius",
  },
];

const ERA_BY_SLUG = new Map<string, EraMeta>(ERA_PAGES.map((e) => [e.slug, e]));
const ERA_BY_ZH = new Map<string, EraMeta>(ERA_PAGES.map((e) => [e.eraZh, e]));

export function getEraBySlug(slug: string): EraMeta | undefined {
  return ERA_BY_SLUG.get(slug);
}

export function eraSlugFor(eraZh: string): string | undefined {
  return ERA_BY_ZH.get(eraZh)?.slug;
}

export function speciesInEra(eraZh: string): Species[] {
  return orderedSpecies.filter((s) => s.era === eraZh);
}
