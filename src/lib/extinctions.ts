export type ExtinctionEvent = {
  slug: string;
  order: number;
  nameZh: string;
  nameEn: string;
  timeZh: string;
  timeEn: string;
  lossStatZh: string;
  lossStatEn: string;
  severityPct: number;
  coverId: string;
  triggerZh: string;
  triggerEn: string;
  summaryZh: string;
  summaryEn: string;
  casualties: {
    noteZh: string;
    noteEn: string;
    ids: string[];
  };
  survivors: {
    noteZh: string;
    noteEn: string;
    ids: string[];
  };
  winners: {
    noteZh: string;
    noteEn: string;
    ids: string[];
  };
};

export const EXTINCTION_EVENTS: ExtinctionEvent[] = [
  {
    slug: "end-ordovician",
    order: 1,
    nameZh: "奥陶纪末大灭绝",
    nameEn: "End-Ordovician Extinction",
    timeZh: "约 4.45–4.43 亿年前",
    timeEn: "~445–443 Ma",
    lossStatZh: "约 85% 海洋物种消失",
    lossStatEn: "~85% of marine species lost",
    severityPct: 85,
    coverId: "cameroceras-trentonense",
    triggerZh: "冈瓦纳大陆南极冰川扩张引发海平面骤降、浅海冷化与随后融冰期缺氧",
    triggerEn: "Gondwanan glaciation drove rapid sea-level drop and cooling, followed by anoxic warming",
    summaryZh:
      "地球显生宙首次大灭绝由两幕气候剧震构成：冈瓦纳大陆漂移至南极引发全球冰期，浅海大幅缩水；随后冰川消融又带来大规模海洋缺氧，重创腕足动物、三叶虫、笔石与巨型直壳头足类。",
    summaryEn:
      "The first of the Big Five unfolded in two pulses: rapid cooling and sea-level fall as Gondwana glaciated over the South Pole, followed by marine anoxia as glaciers melted—decimating trilobites, graptolites, and giant orthocones.",
    casualties: {
      noteZh: "巨型直壳鹦鹉螺、众多奥陶纪三叶虫与笔石谱系遭到重创或退场。",
      noteEn: "Giant straight-shelled nautiloids, many Ordovician trilobites, and graptolites suffered severe losses.",
      ids: [
        "cameroceras-trentonense",
        "isotelus-rex",
        "didymograptus-murchisoni",
        "aegirocassis-benmoulai",
      ],
    },
    survivors: {
      noteZh: "部分板足鲎、早期无颌鱼类及耐寒腕足类渡过两幕海退与缺氧危机。",
      noteEn: "Eurypterids, early jawless fishes, and eurythermal lineages weathered both pulses.",
      ids: ["megalograptus-ohioensis", "sacabambaspis-janvieri", "eurypterus-remipes"],
    },
    winners: {
      noteZh: "志留纪迎来有颌鱼类与硬骨鱼类的关键辐射，海蝎与早期维管植物同步兴盛。",
      noteEn: "Silurian seas saw the rise of jawed and early bony fishes alongside giant eurypterids.",
      ids: ["entelognathus-primordialis", "guiyu-oneiros", "mixopterus-kiaeri"],
    },
  },
  {
    slug: "late-devonian",
    order: 2,
    nameZh: "晚泥盆世大灭绝",
    nameEn: "Late Devonian Extinction",
    timeZh: "约 3.72–3.59 亿年前",
    timeEn: "~372–359 Ma",
    lossStatZh: "约 75% 物种消失（热带礁群崩溃）",
    lossStatEn: "~75% of species lost (tropical reef collapse)",
    severityPct: 75,
    coverId: "dunkleosteus-terrelli",
    triggerZh: "凯尔瓦塞与汉根堡多幕海洋缺氧、陆地深根森林风化诱发富营养化与气候变冷",
    triggerEn: "Kellwasser & Hangenberg anoxic pulses linked to land-plant weathering, eutrophication, and cooling",
    summaryZh:
      "晚泥盆世并非单一瞬间事件，而是延续上千万年的多幕海洋危机。全球宏伟的层孔虫—珊瑚礁体系几乎彻底解体，称霸海洋数千万年的大型盾皮鱼全军覆没，为软骨鱼与早期陆生四足类腾出舞台。",
    summaryEn:
      "A protracted series of Late Devonian marine crises collapsed global stromatoporoid-coral reefs and wiped out armored placoderms, opening the seas to sharks and the continents to early tetrapods.",
    casualties: {
      noteZh: "邓氏鱼、泰坦鱼等盾皮鱼纲彻底灭绝，泥盆纪大部分无颌甲胄鱼同步谢幕。",
      noteEn: "Armored placoderms like Dunkleosteus and Titanichthys vanished completely alongside most jawless ostracoderms.",
      ids: [
        "dunkleosteus-terrelli",
        "titanichthys-agassizi",
        "bothriolepis-canadensis",
        "jaekelopterus-rhenaniae",
      ],
    },
    survivors: {
      noteZh: "早期软骨鱼（鲨类）、部分肉鳍鱼与跨向陆地的早期四足动物挺过了浅海缺氧潮。",
      noteEn: "Early sharks, lobe-finned lineages, and amphibious tetrapods survived the reef collapse.",
      ids: ["cladoselache-fyleri", "tiktaalik-roseae", "acanthostega-gunnari"],
    },
    winners: {
      noteZh: "石炭纪煤炭雨林催生出巨型节肢动物、繁盛两栖类与首批摆脱水中繁殖的羊膜动物。",
      noteEn: "Carboniferous coal forests ushered in giant arthropods, diverse amphibians, and the first amniotes.",
      ids: ["arthropleura-armata", "meganeura-monyi", "hylonomus-lyelli", "stethacanthus-altonensis"],
    },
  },
  {
    slug: "end-permian",
    order: 3,
    nameZh: "二叠纪末大灭绝",
    nameEn: "End-Permian Extinction (The Great Dying)",
    timeZh: "约 2.52 亿年前",
    timeEn: "~252 Ma",
    lossStatZh: "约 90–96% 海洋物种、70% 陆生脊椎动物消失",
    lossStatEn: "~90–96% marine & ~70% terrestrial vertebrate species lost",
    severityPct: 95,
    coverId: "inostrancevia-alexandri",
    triggerZh: "西伯利亚暗色岩超级火山喷发导致极端温室升温、海洋酸化与硫化氢缺氧",
    triggerEn: "Siberian Traps flood volcanism triggered runaway warming, ocean acidification, and euxinia",
    summaryZh:
      "地球生命史上最惨烈的“大死亡”事件。持续数十万年的西伯利亚超级火山活动释放巨量二氧化碳与甲烷，海洋升温缺氧酸化，三叶虫、海蝎、古生代珊瑚与丽齿兽等大型合弓纲相继灭绝，生命几乎重启。",
    summaryEn:
      "Earth's most severe biotic crisis. Massive Siberian Traps volcanism drove extreme greenhouse heat, ocean acidification, and anoxia—eliminating trilobites, sea scorpions, and Permian apex synapsids.",
    casualties: {
      noteZh: "丽齿兽、盾甲龙、巨颊龙等二叠纪陆地霸主与古生代最后的三叶虫、棘鱼一并谢幕。",
      noteEn: "Gorgonopsians, pareiasaurs, and the last Paleozoic trilobites and acanthodians were wiped out.",
      ids: [
        "inostrancevia-alexandri",
        "scutosaurus-karpinskii",
        "pareiasaurus-serridens",
        "acanthodes-bronni",
      ],
    },
    survivors: {
      noteZh: "耐旱穴居的二齿兽类（水龙兽）与小型主龙形类成为灾后焦土上最顽强的幸存者。",
      noteEn: "Burrowing dicynodonts like Lystrosaurus and small archosauromorphs endured the barren aftermath.",
      ids: ["lystrosaurus-murrayi", "diictodon-feliceps", "helicoprion-bessonowi"],
    },
    winners: {
      noteZh: "三叠纪见证了主龙类全面崛起：早期恐龙、伪鳄类与重返大洋的鱼龙接管地球。",
      noteEn: "Triassic recovery powered the rise of archosaurs—early dinosaurs, pseudosuchians, and ichthyosaurs.",
      ids: [
        "eoraptor-lunensis",
        "herrerasaurus-ischigualastensis",
        "shonisaurus-popularis",
        "postosuchus-kirkpatricki",
      ],
    },
  },
  {
    slug: "end-triassic",
    order: 4,
    nameZh: "三叠纪末大灭绝",
    nameEn: "End-Triassic Extinction",
    timeZh: "约 2.01 亿年前",
    timeEn: "~201 Ma",
    lossStatZh: "约 80% 物种消失（伪鳄类与大型两栖类重创）",
    lossStatEn: "~80% of species lost (pseudosuchians & giant amphibians decimated)",
    severityPct: 80,
    coverId: "postosuchus-kirkpatricki",
    triggerZh: "中大西洋岩浆省（CAMP）随盘古大陆裂解大规模喷发，引发急剧气候震荡与海洋酸化",
    triggerEn: "Central Atlantic Magmatic Province (CAMP) volcanism during Pangaea's breakup caused climate shocks & acidification",
    summaryZh:
      "盘古大陆裂解引发中大西洋超级火山喷发，横扫陆地的伪鳄类掠食者（如波斯特鳄）、植龙类、巨型离片椎两栖类与大部分非哺乳合弓纲遭到重创，唯独恐龙凭借高效呼吸与快速生长在侏罗纪实现全面称霸。",
    summaryEn:
      "Rifting of Pangaea unleashed CAMP flood basalts, wiping out dominant terrestrial pseudosuchians, phytosaurs, and most large non-mammalian synapsids—clearing the path for dinosaurs to rule the Jurassic.",
    casualties: {
      noteZh: "波斯特鳄、链鳄等大型陆生伪鳄类、普拉肯兽等大型二齿兽与三叠纪巨型鱼龙相继退场。",
      noteEn: "Large land pseudosuchians (Postosuchus, Desmatosuchus), giant dicynodonts, and colossal Triassic ichthyosaurs disappeared.",
      ids: [
        "postosuchus-kirkpatricki",
        "desmatosuchus-spathatus",
        "placerias-hesternus",
        "shonisaurus-sikanniensis",
      ],
    },
    survivors: {
      noteZh: "腔骨龙等轻捷恐龙谱系、早期鳄形类、翼龙与小型哺乳形动物安然跨越界线。",
      noteEn: "Agile dinosaurs, crocodylomorphs, pterosaurs, and small mammaliaforms crossed the boundary.",
      ids: ["coelophysis-bauri", "plateosaurus", "dilophosaurus-wetherilli"],
    },
    winners: {
      noteZh: "侏罗纪开启长达 1.35 亿年的恐龙黄金时代，巨型蜥脚类、异特龙与剑龙成为陆地主宰。",
      noteEn: "Dinosaurs exploded in size and diversity across the Jurassic, led by giant sauropods, Allosaurus, and Stegosaurus.",
      ids: [
        "brachiosaurus-altithorax",
        "diplodocus-carnegii",
        "allosaurus-fragilis",
        "stegosaurus-stenops",
      ],
    },
  },
  {
    slug: "end-cretaceous",
    order: 5,
    nameZh: "白垩纪末大灭绝",
    nameEn: "End-Cretaceous Extinction (K–Pg)",
    timeZh: "约 6,600 万年前",
    timeEn: "~66 Ma",
    lossStatZh: "约 75% 物种消失（非鸟恐龙与沧龙全灭）",
    lossStatEn: "~75% of species lost (non-avian dinosaurs & mosasaurs extinct)",
    severityPct: 76,
    coverId: "tyrannosaurus-rex",
    triggerZh: "尤卡坦半岛希克苏鲁伯小行星撞击叠加德干暗色岩火山喷发，引发全球撞击冬季与光合作用中断",
    triggerEn: "Chicxulub asteroid impact compounded by Deccan Traps volcanism triggered global impact winter and food-web collapse",
    summaryZh:
      "直径约 10 公里的小行星以每秒 20 公里撞击尤卡坦浅海，抛射尘埃与硫酸气溶胶遮蔽阳光数年，全球食物网瞬间崩塌。所有非鸟恐龙、翼龙、沧龙、蛇颈龙与菊石彻底终结，唯独鸟类（恐龙的唯一后裔）与小型哺乳动物迎来新生代大爆发。",
    summaryEn:
      "A ~10 km asteroid struck Yucatán, plunging Earth into impact winter and collapsing photosynthesis. Non-avian dinosaurs, pterosaurs, mosasaurs, plesiosaurs, and ammonites vanished—leaving birds and mammals to inherit the Cenozoic.",
    casualties: {
      noteZh: "暴龙、三角龙、甲龙、沧龙与风神翼龙等白垩纪海陆空霸主在界线处戛然而止。",
      noteEn: "Apex giants across land, sea, and air—Tyrannosaurus, Triceratops, Ankylosaurus, Mosasaurus, and Quetzalcoatlus—ended abruptly.",
      ids: [
        "tyrannosaurus-rex",
        "triceratops-horridus",
        "ankylosaurus-magniventris",
        "mosasaurus-hoffmannii",
      ],
    },
    survivors: {
      noteZh: "鸟类（恐龙唯一现存谱系）、小型杂食哺乳动物（如古新世最早灵长形类普尔加托里猴）及龟鳖类等所属演化支成功跨越界线。",
      noteEn: "Avian dinosaurs (birds), small generalized mammals (such as Paleocene Purgatorius), and turtle lineages weathered the impact winter.",
      ids: ["purgatorius-unio", "confuciusornis-sanctus", "archelon-ischyros"],
    },
    winners: {
      noteZh: "古近纪哺乳动物在数百万年内体型暴增千倍，诞生泰坦巨蟒、冠恐鸟、龙王鲸与巨犀。",
      noteEn: "Paleogene mammals radiated explosively alongside giant Titanoboa, Gastornis, Basilosaurus, and Paraceratherium.",
      ids: [
        "titanoboa-cerrejonensis",
        "gastornis-gigantea",
        "basilosaurus-cetoides",
        "paraceratherium-transouralicum",
      ],
    },
  },
];
