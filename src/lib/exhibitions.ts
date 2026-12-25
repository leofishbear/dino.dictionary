export type ExhibitionRole = {
  labelZh: string;
  labelEn: string;
  ids: string[];
};

export type Exhibition = {
  slug: string;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  eraTagZh: string;
  eraTagEn: string;
  locationZh: string;
  locationEn: string;
  coverId: string;
  summaryZh: string;
  summaryEn: string;
  roles: ExhibitionRole[];
};

export const EXHIBITIONS: Exhibition[] = [
  {
    "slug": "burgess-cambrian",
    "titleZh": "寒武纪生命大爆发",
    "titleEn": "The Cambrian Explosion",
    "subtitleZh": "布尔吉斯页岩与澄江生物群 · 5.18–5.08 亿年前",
    "subtitleEn": "Burgess Shale & Chengjiang Biota · 518–508 Ma",
    "eraTagZh": "寒武纪",
    "eraTagEn": "Cambrian",
    "locationZh": "加拿大不列颠哥伦比亚省 · 中国云南澄江",
    "locationEn": "British Columbia, Canada · Chengjiang, Yunnan, China",
    "coverId": "anomalocaris-canadensis",
    "summaryZh": "在短短两千万年间，几乎所有现代动物门类的祖先在温暖浅海中集中涌现。软躯体特异埋藏化石完整保留了奇虾的复眼与前附肢、最早的脊索动物与无颌鱼类，揭示了地球史上第一次复杂海洋食物网的诞生。",
    "summaryEn": "Within a brief evolutionary window, nearly all modern animal body plans emerged in warm Cambrian seas. Exceptional soft-tissue Lagerstätten preserve apex radiodonts, armored lobopodians, and the earliest chordates and jawless fishes.",
    "roles": [
      {
        "labelZh": "顶级掠食者与游泳者",
        "labelEn": "Apex Predators & Nekton",
        "ids": [
          "anomalocaris-canadensis",
          "opabinia-regalis",
          "hurdia-victoria"
        ]
      },
      {
        "labelZh": "海底奇异生物与节肢动物",
        "labelEn": "Benthic Arthropods & Weird Wonders",
        "ids": [
          "hallucigenia-sparsa",
          "wiwaxia-corrugata",
          "marella-splendens",
          "olenoides-serratus"
        ]
      },
      {
        "labelZh": "最早的脊索与脊椎先锋",
        "labelEn": "Earliest Chordates & Vertebrates",
        "ids": [
          "pikaia-gracilens",
          "haikouichthys-ercaicunensis",
          "myllokunmingia-fengjiaoa",
          "metaspriggina-walcotti"
        ]
      }
    ]
  },
  {
    "slug": "devonian-carboniferous",
    "titleZh": "征服陆地与巨虫时代",
    "titleEn": "Conquering Land & Giant Arthropods",
    "subtitleZh": "泥盆纪鱼类时代至石炭纪高氧雨林 · 3.80–3.00 亿年前",
    "subtitleEn": "Age of Fishes to Carboniferous Coal Forests · 380–300 Ma",
    "eraTagZh": "泥盆纪—石炭纪",
    "eraTagEn": "Devonian–Carboniferous",
    "locationZh": "北美、格陵兰、澳大利亚与欧美热带沼泽带",
    "locationEn": "North America, Greenland, Australia & Euramerican Coal Swamps",
    "coverId": "dunkleosteus-terrelli",
    "summaryZh": "盾皮鱼称霸泥盆纪海洋的同时，肉鳍鱼类在浅水河口逐步演化出承重四肢与肺部。进入石炭纪后，广袤的蕨类与石松雨林将大气含氧量推升至逾 30%，孕育出翼展超半米的巨脉蜻蜓、两米多长的节胸蜈蚣以及最早的羊膜动物。",
    "summaryEn": "While armored placoderms ruled Devonian oceans, lobe-finned fishes evolved weight-bearing limbs in shallow estuaries. By the Carboniferous, vast coal swamps pushed atmospheric oxygen above 30%, fueling giant arthropods alongside the earliest amniotes.",
    "roles": [
      {
        "labelZh": "泥盆纪海洋霸主与肉鳍鱼",
        "labelEn": "Devonian Sea Predators & Lobe-Fins",
        "ids": [
          "dunkleosteus-terrelli",
          "bothriolepis-canadensis",
          "materpiscis-attenboroughi",
          "eusthenopteron-foordi"
        ]
      },
      {
        "labelZh": "从水到陆的四足先锋",
        "labelEn": "Water-to-Land Pioneers",
        "ids": [
          "tiktaalik-roseae",
          "acanthostega-gunnari",
          "ichthyostega-stensioei",
          "panderichthys-rhombolepis"
        ]
      },
      {
        "labelZh": "高氧雨林巨虫与最早羊膜动物",
        "labelEn": "Carboniferous Giants & First Amniotes",
        "ids": [
          "meganeura-monyi",
          "arthropleura-armata",
          "pulmonoscorpius-kirktonensis",
          "hylonomus-lyelli"
        ]
      }
    ]
  },
  {
    "slug": "permian-pangea",
    "titleZh": "盘古大陆的合弓纲王朝",
    "titleEn": "Lords of Pangea: The Synapsid Dynasty",
    "subtitleZh": "二叠纪超级大陆生态圈 · 2.95–2.52 亿年前",
    "subtitleEn": "Permian Supercontinent Ecosystems · 295–252 Ma",
    "eraTagZh": "二叠纪",
    "eraTagEn": "Permian",
    "locationZh": "北美德克萨斯、俄罗斯乌拉尔、南非卡鲁盆地、马达加斯加与欧洲",
    "locationEn": "Texas, Russian Urals, South African Karoo, Madagascar & Europe",
    "coverId": "dimetrodon-grandis",
    "summaryZh": "在恐龙尚未崛起的二叠纪，哺乳动物的远古近亲——合弓纲动物率先统治了盘古大陆。从背帆高耸的异齿龙到晚二叠世如狮虎般凶猛的丽齿兽，这片繁荣世界最终在二叠纪末大灭绝中剧烈重塑。",
    "summaryEn": "Long before dinosaurs rose, synapsids—distant relatives of mammals—dominated the supercontinent Pangea. From sail-backed Dimetrodon to saber-toothed gorgonopsians, this vibrant world ended in the end-Permian mass extinction.",
    "roles": [
      {
        "labelZh": "顶级肉食合弓类",
        "labelEn": "Apex Synapsid Predators",
        "ids": [
          "dimetrodon-grandis",
          "inostrancevia-alexandri",
          "anteosaurus-magnificus",
          "lycaenops-ornatus"
        ]
      },
      {
        "labelZh": "大型植食兽与重甲爬行类",
        "labelEn": "Giant Herbivores & Armored Parareptiles",
        "ids": [
          "edaphosaurus-boanerges",
          "estemmenosuchus-uralensis",
          "moschops-capensis",
          "scutosaurus-karpinskii"
        ]
      },
      {
        "labelZh": "水域与滑翔特化成员",
        "labelEn": "Aquatic & Gliding Specialists",
        "ids": [
          "helicoprion-bessonowi",
          "diplocaulus-magnicornis",
          "eryops-megacephalus",
          "coelurosauravus-elivensis"
        ]
      }
    ]
  },
  {
    "slug": "morrison-jurassic",
    "titleZh": "侏罗纪巨龙荒原",
    "titleEn": "Jurassic Giants of the Morrison",
    "subtitleZh": "北美莫里森组冲积平原 · 1.56–1.45 亿年前",
    "subtitleEn": "Morrison Formation Floodplains · 156–145 Ma",
    "eraTagZh": "晚侏罗世",
    "eraTagEn": "Late Jurassic",
    "locationZh": "美国西部科罗拉多、怀俄明、犹他与蒙大拿州",
    "locationEn": "Western United States (CO, WY, UT, MT)",
    "coverId": "allosaurus-fragilis",
    "summaryZh": "晚侏罗世的莫里森组是地球史上最著名的巨型恐龙舞台。不同高度的蜥脚类恐龙通过分层取食蕨类、苏铁与针叶树冠实现共存，身披尾刺的剑龙在其间游走，而异特龙与蛮龙则是这片冲积平原的顶级掠食者。",
    "summaryEn": "The Late Jurassic Morrison Formation showcases nature's classic guild of giant dinosaurs. Multiple sauropod genera partitioned foliage heights across fern prairies and conifer canopies, hunted by Allosaurus and Torvosaurus.",
    "roles": [
      {
        "labelZh": "巨型蜥脚类分层食草群",
        "labelEn": "Titan Sauropod Browsers",
        "ids": [
          "diplodocus-carnegii",
          "brachiosaurus-altithorax",
          "apatosaurus-ajax",
          "camarasaurus-lentus",
          "brontosaurus-excelsus",
          "supersaurus-vivianae"
        ]
      },
      {
        "labelZh": "顶级兽脚类掠食者",
        "labelEn": "Apex Theropod Predators",
        "ids": [
          "allosaurus-fragilis",
          "torvosaurus-tanneri",
          "ceratosaurus-nasicornis",
          "coelurus-fragilis"
        ]
      },
      {
        "labelZh": "装甲剑龙与中小型植食者",
        "labelEn": "Stegosaurs & Ornithopods",
        "ids": [
          "stegosaurus-stenops",
          "camptosaurus-dispar",
          "nanosaurus-agilis"
        ]
      }
    ]
  },
  {
    "slug": "jehol-biota",
    "titleZh": "带羽恐龙摇篮 · 热河生物群",
    "titleEn": "Cradle of Feathered Dinosaurs: Jehol Biota",
    "subtitleZh": "辽西义县组与九佛堂组火山湖泊 · 1.31–1.20 亿年前",
    "subtitleEn": "Yixian & Jiufotang Volcanic Lakes · 131–120 Ma",
    "eraTagZh": "早白垩世",
    "eraTagEn": "Early Cretaceous",
    "locationZh": "中国辽宁西部、河北北部与内蒙古东南部",
    "locationEn": "Western Liaoning, Northern Hebei & SE Inner Mongolia, China",
    "coverId": "yutyrannus-huali",
    "summaryZh": "频繁的火山灰迅速封存了早白垩世辽西湖泊与森林中的生命瞬间，为我们留下了保存羽毛、黑素体色素、胃容物甚至胚胎的珍贵化石。从四翼滑翔的小盗龙、身披绒羽的羽王龙，到捕食幼年恐龙的爬兽，热河生物群彻底改写了鸟类起源史。",
    "summaryEn": "Repeated volcanic ashfalls sealed Early Cretaceous forests and lakes in exquisite detail, preserving feathers, melanosomes, and gut contents. From four-winged Microraptor to feathered Yutyrannus and early birds, the Jehol Biota transformed paleontology.",
    "roles": [
      {
        "labelZh": "带羽兽脚类与早期暴龙",
        "labelEn": "Feathered Theropods & Early Tyrannosaurs",
        "ids": [
          "yutyrannus-huali",
          "sinosauropteryx-prima",
          "microraptor-zhaoianus",
          "caudipteryx-zoui",
          "beipiaosaurus-inexpectus",
          "mei-long"
        ]
      },
      {
        "labelZh": "早期鸟类与飞翔演化",
        "labelEn": "Early Birds & Flight Origins",
        "ids": [
          "confuciusornis-sanctus",
          "sapeornis-chaoyangensis",
          "yanornis-martini",
          "longipteryx-chaoyangensis"
        ]
      },
      {
        "labelZh": "早期角龙、鸟脚类与中生代哺乳动物",
        "labelEn": "Early Ceratopsians, Ornithopods & Mesozoic Mammals",
        "ids": [
          "liaoceratops-yanzigouensis",
          "jinzhousaurus-yangi",
          "repenomamus-giganticus"
        ]
      }
    ]
  },
  {
    "slug": "hell-creek-end",
    "titleZh": "白垩纪的黄昏 · 地狱溪组",
    "titleEn": "Twilight of the Dinosaurs: Hell Creek",
    "subtitleZh": "非鸟恐龙最后的生态乐章 · 6,800–6,600 万年前",
    "subtitleEn": "The Final Non-Avian Dinosaur Ecosystem · 68–66 Ma",
    "eraTagZh": "晚白垩世末",
    "eraTagEn": "Latest Cretaceous",
    "locationZh": "美国蒙大拿、北达科他、南达科他与怀俄明州",
    "locationEn": "Montana, North & South Dakota, and Wyoming, USA",
    "coverId": "tyrannosaurus-rex",
    "summaryZh": "在希克苏鲁伯小行星撞击前的最后两百万年，温暖湿润的河漫滩与沿岸森林滋养着恐龙时代最经典的终极组合：拥有超强咬合力的暴龙、重装防御的三角龙、牛角龙与甲龙，以及敏捷奔走的似鸟龙与奇异龙。",
    "summaryEn": "During the final two million years before the Chicxulub impact, coastal floodplains supported the most iconic dinosaur community ever known: bone-crushing Tyrannosaurus, heavily defended Triceratops, Torosaurus, and Ankylosaurus, alongside fleet-footed Ornithomimus and Thescelosaurus.",
    "roles": [
      {
        "labelZh": "终极与中大型掠食者",
        "labelEn": "Apex & Mid-Tier Predators",
        "ids": [
          "tyrannosaurus-rex",
          "dakotaraptor-steini",
          "anzu-wyliei"
        ]
      },
      {
        "labelZh": "重装防御与头饰植食者",
        "labelEn": "Horned, Armored & Dome-Headed Herbivores",
        "ids": [
          "triceratops-horridus",
          "torosaurus-latus",
          "ankylosaurus-magniventris",
          "pachycephalosaurus-wyomingensis"
        ]
      },
      {
        "labelZh": "奔跑型植食者与杂食恐龙",
        "labelEn": "Cursorial Herbivores & Omnivores",
        "ids": [
          "thescelosaurus-neglectus",
          "ornithomimus-velox"
        ]
      }
    ]
  },
  {
    "slug": "mesozoic-seas",
    "titleZh": "中生代深海巨兽",
    "titleEn": "Mesozoic Sea Monsters",
    "subtitleZh": "海洋爬行动物的黄金时代 · 2.40–0.66 亿年前",
    "subtitleEn": "Golden Age of Marine Reptiles · 240–66 Ma",
    "eraTagZh": "三叠纪—白垩纪",
    "eraTagEn": "Triassic–Cretaceous",
    "locationZh": "特提斯洋、欧洲浅海与北美西部内陆海道",
    "locationEn": "Tethys Ocean, European Seas & Western Interior Seaway",
    "coverId": "mosasaurus-hoffmannii",
    "summaryZh": "当恐龙主宰陆地时，多个谱系的陆生爬行动物重返海洋并演化出流线型躯体与鳍状肢：三叠纪体长超二十米的巨型鱼龙、侏罗纪血盆大口的上龙、长颈柔韧的蛇颈龙，以及白垩纪末称霸四海的沧龙家族。",
    "summaryEn": "While dinosaurs ruled the land, multiple reptile lineages returned to the sea—evolving giant Triassic ichthyosaurs, bone-crushing Jurassic pliosaurs, long-necked elasmosaurs, and finally the supreme Late Cretaceous mosasaurs.",
    "roles": [
      {
        "labelZh": "晚白垩世沧龙霸主",
        "labelEn": "Late Cretaceous Mosasaurs",
        "ids": [
          "mosasaurus-hoffmannii",
          "tylosaurus-proriger",
          "prognathodon-solvayi"
        ]
      },
      {
        "labelZh": "巨型鱼龙与短颈上龙",
        "labelEn": "Giant Ichthyosaurs & Pliosaurs",
        "ids": [
          "shonisaurus-sikanniensis",
          "liopleurodon-ferox",
          "kronosaurus-queenslandicus",
          "pliosaurus-funkei"
        ]
      },
      {
        "labelZh": "长颈蛇颈龙与海生巨龟巨鱼",
        "labelEn": "Plesiosaurs, Giant Sea Turtles & Predatory Fish",
        "ids": [
          "elasmosaurus-platyurus",
          "plesiosaurus-dolichodeirus",
          "archelon-ischyros",
          "xiphactinus-audax"
        ]
      }
    ]
  },
  {
    "slug": "ice-age-megafauna",
    "titleZh": "冰河世纪巨兽群",
    "titleEn": "Ice Age Megafauna",
    "subtitleZh": "第四纪更新世跨大陆巨兽 · 258–1 万年前",
    "subtitleEn": "Pleistocene Giants Across Continents · 2.58 Ma–10 ka",
    "eraTagZh": "第四纪",
    "eraTagEn": "Quaternary",
    "locationZh": "欧亚猛犸草原、美洲沥青坑与大洋洲内陆",
    "locationEn": "Eurasian Mammoth Steppe, Americas & Pleistocene Australia",
    "coverId": "mammuthus-primigenius",
    "summaryZh": "在冰期与间冰期交替的更新世，各大洲均演化出令人惊叹的大型哺乳动物：欧亚冻原上的真猛犸象与披毛犀、美洲的刃齿虎与巨型地懒，以及澳大利亚独有的双门齿兽与袋狮，它们曾与早期现代人类长期共存。",
    "summaryEn": "Across Pleistocene glacial cycles, every continent hosted extraordinary megafauna—woolly mammoths and rhinos on the northern steppe, saber-toothed cats and giant ground sloths in the Americas, and giant marsupials in Australia.",
    "roles": [
      {
        "labelZh": "猛犸草原长鼻与有蹄巨兽",
        "labelEn": "Mammoth Steppe Megaherbivores",
        "ids": [
          "mammuthus-primigenius",
          "coelodonta-antiquitatis",
          "elasmotherium-sibiricum",
          "megaloceros-giganteus"
        ]
      },
      {
        "labelZh": "剑齿虎与冰期顶级猎手",
        "labelEn": "Saber-Toothed Cats & Ice Age Predators",
        "ids": [
          "smilodon-fatalis",
          "panthera-spelaea",
          "panthera-atrox",
          "arctodus-simus",
          "aenocyon-dirus"
        ]
      },
      {
        "labelZh": "南美与大洋洲奇异巨兽",
        "labelEn": "South American & Australian Giants",
        "ids": [
          "megatherium-americanum",
          "doedicurus-clavicaudatus",
          "diprotodon-optatum",
          "thylacoleo-carnifex"
        ]
      }
    ]
  }
];
