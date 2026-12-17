"use client";

import Link from "next/link";
import { useState } from "react";
import { parseLengthMeters, sceneThumbSrc, species, type Species } from "@/lib/catalog";

type EraZone = {
  id: string;
  name: string;
  age: string;
  vibe: string;
  eras: string[];
  starIds: string[];
};

type GearId = "torch" | "fieldguide" | "medkit";

type GearConfig = {
  id: GearId;
  name: string;
  icon: string;
  desc: string;
};

const GEARS: GearConfig[] = [
  {
    id: "torch",
    name: "打火石与松脂火把",
    icon: "🔥",
    desc: "面对肉食伏击或冰河夜袭时，可大幅降低受伤风险",
  },
  {
    id: "fieldguide",
    name: "古生物图鉴与望远镜",
    icon: "🧭",
    desc: "提前洞察物种生态弱点，规避与观察时额外赚取存活天数",
  },
  {
    id: "medkit",
    name: "应急急救包与登山绳",
    icon: "🪢",
    desc: "自带一次免费紧急包扎（+28 HP），且攀爬绕行更省体力",
  },
];

const ZONES: EraZone[] = [
  {
    id: "cambrian",
    name: "寒武纪奇异浅海",
    age: "约 5.18 亿年前",
    vibe: "没有陆地植物，浅海里奇虾巡游、三叶虫成群。",
    eras: ["寒武纪", "奥陶纪"],
    starIds: ["anomalocaris-canadensis"],
  },
  {
    id: "devonian",
    name: "泥盆纪巨鱼深湾",
    age: "约 3.7 亿年前",
    vibe: "盾皮鱼称霸海洋，泥滩上四足动物刚学会爬上岸。",
    eras: ["泥盆纪", "志留纪", "石炭纪"],
    starIds: ["dunkleosteus-terrelli"],
  },
  {
    id: "jurassic",
    name: "侏罗纪苏铁巨林",
    age: "约 1.5 亿年前",
    vibe: "蕨类与裸子植物遮天蔽日，巨型蜥脚类与异特龙共存。",
    eras: ["侏罗纪", "三叠纪"],
    starIds: ["allosaurus-fragilis", "stegosaurus-stenops"],
  },
  {
    id: "cretaceous",
    name: "晚白垩世地狱溪",
    age: "约 6800 万年前",
    vibe: "顶级掠食者与重甲植食龙对峙，小行星撞击前最后的狂欢。",
    eras: ["白垩纪"],
    starIds: ["tyrannosaurus-rex", "spinosaurus-aegyptiacus", "triceratops-horridus", "quetzalcoatlus-northropi"],
  },
  {
    id: "iceage",
    name: "更新世冰河原野",
    age: "约 2 万年前",
    vibe: "冻土苔原狂风呼啸，猛犸象群迁徙，剑齿虎潜伏草丛。",
    eras: ["第四纪", "新近纪", "古近纪"],
    starIds: ["mammuthus-primigenius", "smilodon-fatalis", "otodus-megalodon", "titanoboa-cerrejonensis"],
  },
];

type Choice = {
  label: string;
  hpDelta: number;
  staminaDelta: number;
  supplyDelta: number;
  daysDelta: number;
  outcome: string;
  tone: "good" | "warn" | "bad";
  gearBonus?: GearId;
};

type EncounterNode = {
  sp: Species;
  sceneTitle: string;
  situation: string;
  isStar: boolean;
  choices: Choice[];
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Hand-crafted custom scenarios for iconic star species */
const STAR_SCENARIOS: Record<string, { sceneTitle: string; situation: string; choices: Choice[] }> = {
  "tyrannosaurus-rex": {
    sceneTitle: "⭐ 明星剧情 · 暴龙林间追踪",
    situation: "潮湿的落叶林突然安静下来，地面传来低频震动——一头成年暴龙正穿过倒木朝你的上风口逼近。",
    choices: [
      {
        label: "一动不动原地屏息，赌它像电影里一样看不见静止猎物",
        hpDelta: -46,
        staminaDelta: -5,
        supplyDelta: 0,
        daysDelta: 1,
        outcome: "电影坑惨了你！真实暴龙拥有堪比猛禽的双目立体视觉与超强嗅觉，你差点成了它的下午茶。",
        tone: "bad",
      },
      {
        label: "钻入密林倒木区沿下风向折返，卡住它的转弯半径",
        hpDelta: 0,
        staminaDelta: -18,
        supplyDelta: 0,
        daysDelta: 9,
        outcome: "教科书级操作！暴龙虽重达 8 吨但急转笨拙，倒木迷宫完美拖住了它的脚步。",
        tone: "good",
        gearBonus: "fieldguide",
      },
      {
        label: "割下背包里一半肉干抛向左侧林地，趁它低头嗅探时翻坡撤离",
        hpDelta: -8,
        staminaDelta: -14,
        supplyDelta: -22,
        daysDelta: 6,
        outcome: "肉干成功让它分神了三秒，你顺着泥坡滑下山谷，只擦伤了手肘。",
        tone: "warn",
      },
    ],
  },
  "spinosaurus-aegyptiacus": {
    sceneTitle: "⭐ 明星剧情 · 河口沙洲对峙",
    situation: "宽阔的河口浅滩上，一面高达两米的背帆破水而出，棘龙正拖着半条锯鳐盯上了岸边的你。",
    choices: [
      {
        label: "立刻跳进河里游向对岸，以为恐龙都不会游泳",
        hpDelta: -50,
        staminaDelta: -25,
        supplyDelta: -10,
        daysDelta: 1,
        outcome: "精准送菜！棘龙拥有桨状尾鳍和致密骨骼，河水里正是它称王称霸的主场！",
        tone: "bad",
      },
      {
        label: "放弃水边补给点，迅速攀上干燥陡峭的高坡灌木丛",
        hpDelta: 0,
        staminaDelta: -16,
        supplyDelta: 0,
        daysDelta: 8,
        outcome: "神级判断！棘龙重心偏前且依赖水域伏击，爬上高坡后它很快放弃追击转身回河捕鱼。",
        tone: "good",
        gearBonus: "medkit",
      },
      {
        label: "趁它嘴里还叼着鱼，绕到侧翼捡起被浪冲上岸的淡水蚌补充口粮",
        hpDelta: -18,
        staminaDelta: -12,
        supplyDelta: 22,
        daysDelta: 4,
        outcome: "贪心差点酿成大祸！它甩尾掀起的泥浪把你拍倒，好在手里死死攥住了几枚河蚌。",
        tone: "warn",
      },
    ],
  },
  "otodus-megalodon": {
    sceneTitle: "⭐ 明星剧情 · 深海巨影逼近",
    situation: "你划着简易木筏横渡新近纪暖海海峡，水下浮现一道比公交车还长的灰影——巨齿鲨正在下方盘旋。",
    choices: [
      {
        label: "立刻调转船头，拼尽全力划进水深不足 2 米的珊瑚礁浅滩",
        hpDelta: 0,
        staminaDelta: -22,
        supplyDelta: 0,
        daysDelta: 9,
        outcome: "满分避险！体长近 20 米的巨齿鲨无法进入极浅礁盘，只能在外海盘旋离去。",
        tone: "good",
        gearBonus: "fieldguide",
      },
      {
        label: "用力拍打水面制造巨响试图吓退它",
        hpDelta: -46,
        staminaDelta: -12,
        supplyDelta: -15,
        daysDelta: 1,
        outcome: "水面的低频震动对巨齿鲨来说就是开饭铃声！木筏被撞碎半边，你死里逃生。",
        tone: "bad",
      },
      {
        label: "收起木桨屏息趴平，顺着涨潮海流缓慢漂向近岸",
        hpDelta: -12,
        staminaDelta: -4,
        supplyDelta: 0,
        daysDelta: 5,
        outcome: "它好奇地顶了一下木筏底板试探，惊险万分但总算没咬下去。",
        tone: "warn",
      },
    ],
  },
  "dunkleosteus-terrelli": {
    sceneTitle: "⭐ 明星剧情 · 泥盆纪断头台",
    situation: "你在退潮的珊瑚泻湖涉水采集海藻，深水沟槽里缓缓游出一头披着厚重骨甲的邓氏鱼。",
    choices: [
      {
        label: "立刻丢掉手里的贝壳袋，第一时间爬上高出水面两米的礁石",
        hpDelta: 0,
        staminaDelta: -12,
        supplyDelta: -8,
        daysDelta: 8,
        outcome: "完美！盾皮鱼之王没有真牙却有断头台般的骨质刃板，上岸就彻底安全了。",
        tone: "good",
      },
      {
        label: "潜入水底躲进礁石缝隙屏息等它游走",
        hpDelta: -42,
        staminaDelta: -18,
        supplyDelta: 0,
        daysDelta: 1,
        outcome: "邓氏鱼靠负压吸食瞬间张口，强大的水流差点直接把你从岩缝里吸进大嘴！",
        tone: "bad",
      },
      {
        label: "用削尖的木矛猛戳它厚重的头部骨甲",
        hpDelta: -18,
        staminaDelta: -16,
        supplyDelta: 0,
        daysDelta: 3,
        outcome: "木矛在几厘米厚的盾皮骨甲上直接折断，震得你虎口裂开。",
        tone: "warn",
      },
    ],
  },
  "anomalocaris-canadensis": {
    sceneTitle: "⭐ 明星剧情 · 寒武纪初代霸主",
    situation: "清澈的寒武纪浅海里，一只挥舞着带刺前附肢的奇虾迎面游来，身后惊起一片三叶虫。",
    choices: [
      {
        label: "放慢呼吸静静浮潜观察，顺便在退潮滩涂拾取可食用的海藻与软体动物",
        hpDelta: 6,
        staminaDelta: 8,
        supplyDelta: 18,
        daysDelta: 7,
        outcome: "奇虾体长不足 1 米且专吃三叶虫，对你而言就像一只酷炫的大号怪虾！你悠闲补足了口粮。",
        tone: "good",
        gearBonus: "fieldguide",
      },
      {
        label: "伸手去捏它那对带刺的前附肢想带回去研究",
        hpDelta: -16,
        staminaDelta: -6,
        supplyDelta: 0,
        daysDelta: 2,
        outcome: "附肢上的小刺划破了潜水手套，寒武纪初代霸主可不是软柿子。",
        tone: "warn",
      },
      {
        label: "以为遇到海怪，恐慌之下狂踢水花逃回沙滩",
        hpDelta: -6,
        staminaDelta: -24,
        supplyDelta: -6,
        daysDelta: 2,
        outcome: "白白耗光了体力，奇虾压根没打算追你这个庞然大物。",
        tone: "warn",
      },
    ],
  },
  "quetzalcoatlus-northropi": {
    sceneTitle: "⭐ 明星剧情 · 河谷巨翼降临",
    situation: "头顶掠过一片飞机般的阴影——翼展超 10 米的风神翼龙收拢双翼降落在河谷草地，像长颈鹿一样俯视着你。",
    choices: [
      {
        label: "立刻冲进枝干交错的低矮密林树冠下方",
        hpDelta: 0,
        staminaDelta: -14,
        supplyDelta: 0,
        daysDelta: 8,
        outcome: "绝妙！风神翼龙巨大的翼展根本无法钻进低矮密林，只能在外围徘徊离去。",
        tone: "good",
      },
      {
        label: "在开阔草地上全速冲刺，赌它落地后跑不快",
        hpDelta: -42,
        staminaDelta: -22,
        supplyDelta: 0,
        daysDelta: 1,
        outcome: "大意了！风神翼龙落地后四足奔跑同样迅猛，长矛般的尖喙差点把你当成大型蜥蜴吞下。",
        tone: "bad",
      },
      {
        label: "点燃干草制造浓烟，趁视野受阻滚入河岸冲沟",
        hpDelta: -10,
        staminaDelta: -10,
        supplyDelta: -12,
        daysDelta: 5,
        outcome: "浓烟让它警觉地振翼起飞，你虽然被呛得眼泪直流，但成功保住了性命。",
        tone: "warn",
        gearBonus: "torch",
      },
    ],
  },
  "mammuthus-primigenius": {
    sceneTitle: "⭐ 明星剧情 · 暴雪猛犸迁徙道",
    situation: "暴风雪中，一支由十几头真猛犸象组成的迁徙队列正迎面踏雪而来，队列中央护着几头幼象。",
    choices: [
      {
        label: "主动退到下风向 50 米外静候，等象群走过后借着它们踩实的雪道赶路",
        hpDelta: 6,
        staminaDelta: 12,
        supplyDelta: 0,
        daysDelta: 8,
        outcome: "极佳的荒野直觉！象群踩出的雪路帮你省下大半体力，顺利熬过暴风雪。",
        tone: "good",
        gearBonus: "fieldguide",
      },
      {
        label: "悄悄靠近象群尾端，想顺手捡几撮脱落的保暖长毛",
        hpDelta: -38,
        staminaDelta: -15,
        supplyDelta: 0,
        daysDelta: 1,
        outcome: "母象瞬间暴怒回头甩出 3 米长的弯曲巨牙，你被雪浪掀飞出五米远。",
        tone: "bad",
      },
      {
        label: "点燃火把站在原地挥舞，试图让象群改道绕开你的营地",
        hpDelta: -18,
        staminaDelta: -10,
        supplyDelta: -10,
        daysDelta: 3,
        outcome: "领头公象发出震耳低吼，你赶紧滚向雪坡才免于被踏平。",
        tone: "warn",
        gearBonus: "torch",
      },
    ],
  },
  "smilodon-fatalis": {
    sceneTitle: "⭐ 明星剧情 · 暮色草丛伏击",
    situation: "黄昏降临，枯黄的冰河草丛里亮起一对冰冷的瞳孔——一头刃齿虎正压低身姿悄然缩短与你的距离。",
    choices: [
      {
        label: "背靠岩壁保持视线对视，亮出火光并敲击石头缓慢后撤",
        hpDelta: 0,
        staminaDelta: -10,
        supplyDelta: -6,
        daysDelta: 8,
        outcome: "完美应对！刃齿虎是短距离伏击猎手，失去偷袭优势且面对火光后它放弃了进攻。",
        tone: "good",
        gearBonus: "torch",
      },
      {
        label: "转身全速往草丛深处狂奔",
        hpDelta: -44,
        staminaDelta: -24,
        supplyDelta: 0,
        daysDelta: 1,
        outcome: "大忌！背对猫科掠食者瞬间触发了它的捕猎本能，粗壮前肢一把把你扑倒。",
        tone: "bad",
      },
      {
        label: "迅速爬上旁边一棵结实的松树暂避一夜",
        hpDelta: -8,
        staminaDelta: -20,
        supplyDelta: -8,
        daysDelta: 5,
        outcome: "粗壮重型的刃齿虎不擅长高树攀爬，你在树杈上冻了一宿但保住了性命。",
        tone: "warn",
        gearBonus: "medkit",
      },
    ],
  },
  "triceratops-horridus": {
    sceneTitle: "⭐ 明星剧情 · 蕨类谷地狭路相逢",
    situation: "狭窄的溪谷小道被一头正在啃食低矮蕨类的三角龙彻底堵住，它鼻角上的旧伤痕清晰可见。",
    choices: [
      {
        label: "退到 30 米外顺便扎营喘口气，等它吃饱自行离开",
        hpDelta: 6,
        staminaDelta: 14,
        supplyDelta: -6,
        daysDelta: 7,
        outcome: "满分耐心！只要不挑衅，这头重达 8 吨的植食坦克对你毫无兴趣，你还趁机恢复了体力。",
        tone: "good",
      },
      {
        label: "大着胆子凑近，想拍一张摸它骨质颈盾的近景照",
        hpDelta: -38,
        staminaDelta: -12,
        supplyDelta: 0,
        daysDelta: 1,
        outcome: "它可是连暴龙都敢正面硬刚的狠角色！低头一顶差点把你送回 21 世纪。",
        tone: "bad",
      },
      {
        label: "绕道攀爬溪谷两侧湿滑的泥岩陡坡抄近路",
        hpDelta: -10,
        staminaDelta: -20,
        supplyDelta: 0,
        daysDelta: 5,
        outcome: "虽然避开了三角龙，但湿滑泥坡让你滑倒擦伤，体力消耗不小。",
        tone: "warn",
        gearBonus: "medkit",
      },
    ],
  },
};

type DynamicTemplate = {
  id: string;
  archetype: "tiny" | "water_meat" | "flyer" | "land_meat" | "plant" | "other";
  build: (sp: Species) => { sceneTitle: string; situation: string; choices: Choice[] };
};

const DYNAMIC_TEMPLATES: DynamicTemplate[] = [
  // ── TINY (<= 0.8m) ──
  {
    id: "tiny-tidepool",
    archetype: "tiny",
    build: (sp) => ({
      sceneTitle: "浅滩奇遇 · 微型古生物现身",
      situation: `你在潮间带或林下腐叶间停步歇脚，意外发现一只体长仅约 ${sp.sizeText || "数十厘米"} 的${sp.nameZh}正从脚边掠过。`,
      choices: [
        {
          label: "保持半米距离静静观察并绘下速写，顺手搜寻周围干净水源",
          hpDelta: 6,
          staminaDelta: 10,
          supplyDelta: 14,
          daysDelta: 6,
          outcome: `${sp.nameZh}对你毫无威胁，你的冷静观察让你顺带找到了一处清澈泉眼，补给与状态双双回升。`,
          tone: "good",
          gearBonus: "fieldguide",
        },
        {
          label: "伸手直接抓起来装进标本袋当储备粮",
          hpDelta: -16,
          staminaDelta: -6,
          supplyDelta: 8,
          daysDelta: 2,
          outcome: `别小看史前小家伙！${sp.nameZh}的反抗划破了你的手指，还带来一阵火辣刺痛。`,
          tone: "warn",
        },
        {
          label: "被它奇异的外形吓坏，转身狂奔结果踩空摔进泥沟",
          hpDelta: -14,
          staminaDelta: -20,
          supplyDelta: -8,
          daysDelta: 1,
          outcome: `其实${sp.nameZh}根本追不上你，惊慌失措反而白白摔伤又弄丢了部分口粮。`,
          tone: "bad",
        },
      ],
    }),
  },
  {
    id: "tiny-camp",
    archetype: "tiny",
    build: (sp) => ({
      sceneTitle: "营地不速之客",
      situation: `清晨醒来，你发现几只${sp.nameZh}正围着你的背包好奇地打转，似乎被食物气味吸引了过来。`,
      choices: [
        {
          label: "轻敲水壶制造温和声响，引导它们自行散开",
          hpDelta: 4,
          staminaDelta: 6,
          supplyDelta: 0,
          daysDelta: 6,
          outcome: `节奏清脆的声响让这群${sp.nameZh}有序撤退，你的营地和物资完好无损。`,
          tone: "good",
        },
        {
          label: "分出一小块干粮喂它们，想顺便收编当向导",
          hpDelta: 0,
          staminaDelta: 4,
          supplyDelta: -16,
          daysDelta: 5,
          outcome: `它们叼走干粮一溜烟没了踪影，虽然白赔了口粮，但清晨心情倒是挺不错。`,
          tone: "warn",
        },
        {
          label: "抄起木棍胡乱挥打，想把它们全部赶跑",
          hpDelta: -15,
          staminaDelta: -14,
          supplyDelta: -6,
          daysDelta: 2,
          outcome: `动静太大不仅没打中，还惊动了附近林里的其他食肉动物，你被迫仓促拔营。`,
          tone: "bad",
        },
      ],
    }),
  },

  // ── WATER CARNIVORE ──
  {
    id: "water-crossing",
    archetype: "water_meat",
    build: (sp) => ({
      sceneTitle: "险渡古河口",
      situation: `前方一条浑浊的水道拦住去路，水面突然翻起巨大漩涡——一头${sp.nameZh}（${sp.sizeText || "大型水域掠食者"}）正在水下潜行。`,
      choices: [
        {
          label: "宁愿多走三公里绕去上游浅石滩，绝不下深水",
          hpDelta: 0,
          staminaDelta: -16,
          supplyDelta: 0,
          daysDelta: 7,
          outcome: `非常明智！上游卵石滩水深仅没过脚踝，${sp.nameZh}根本游不过来。`,
          tone: "good",
          gearBonus: "medkit",
        },
        {
          label: "看它游远了十米，咬牙屏气涉水强渡",
          hpDelta: -44,
          staminaDelta: -22,
          supplyDelta: -12,
          daysDelta: 1,
          outcome: `水下是${sp.nameZh}的绝对主场！它瞬间折返掀翻了你，你九死一生才爬上对岸。`,
          tone: "bad",
        },
        {
          label: "往上游扔几块大石头声东击西，再趁机快步蹚过浅湾",
          hpDelta: -14,
          staminaDelta: -14,
          supplyDelta: 0,
          daysDelta: 4,
          outcome: `水花确实引偏了它的视线，但最后两步还是被尾浪拍湿透了全身。`,
          tone: "warn",
        },
      ],
    }),
  },
  {
    id: "water-drink",
    archetype: "water_meat",
    build: (sp) => ({
      sceneTitle: "水岸补水危机",
      situation: `烈日炎炎，你的水壶见底了。刚俯身靠近岸边，浑水中猛然浮出一双属于${sp.nameZh}的眼睛。`,
      choices: [
        {
          label: "立刻后撤，用长木棍绑水壶站在高岩上远程舀水",
          hpDelta: 4,
          staminaDelta: -8,
          supplyDelta: 18,
          daysDelta: 7,
          outcome: `聪明！既远离了${sp.nameZh}的伏击水线，又稳稳灌满了干净饮水。`,
          tone: "good",
          gearBonus: "medkit",
        },
        {
          label: "蹲在水边快速用手捧水猛喝几口再跑",
          hpDelta: -40,
          staminaDelta: -12,
          supplyDelta: 4,
          daysDelta: 1,
          outcome: `${sp.nameZh}的爆发扑击比你想象得快得多！你连滚带爬逃开，腿部被狠狠擦伤。`,
          tone: "bad",
        },
        {
          label: "放弃这片水域，啃几口背包里的干粮继续忍渴赶路",
          hpDelta: -6,
          staminaDelta: -18,
          supplyDelta: -14,
          daysDelta: 4,
          outcome: `虽然避开了${sp.nameZh}，但缺水让你在高温下头晕目眩，体力大幅下滑。`,
          tone: "warn",
        },
      ],
    }),
  },

  // ── FLYER ──
  {
    id: "flyer-ridge",
    archetype: "flyer",
    build: (sp) => ({
      sceneTitle: "山脊高空警报",
      situation: `你正穿越毫无遮挡的裸岩山脊，头顶逆光处传来沉重振翅声——一头${sp.nameZh}正在盘旋俯冲。`,
      choices: [
        {
          label: "立刻贴地滚进山脊背风面的低矮岩棚与灌木丛",
          hpDelta: 0,
          staminaDelta: -12,
          supplyDelta: 0,
          daysDelta: 7,
          outcome: `精准反应！狭窄岩棚让${sp.nameZh}无法展翼切入，它盘旋两圈后乘上升气流飞走了。`,
          tone: "good",
          gearBonus: "fieldguide",
        },
        {
          label: "沿着开阔山脊全速冲刺，试图跑进一公里外的树林",
          hpDelta: -36,
          staminaDelta: -24,
          supplyDelta: 0,
          daysDelta: 2,
          outcome: `你在空旷山脊成了醒目的移动靶，被俯冲掠过的${sp.nameZh}狠狠撞翻在地。`,
          tone: "bad",
        },
        {
          label: "解下亮色外套用力甩动，制造视觉干扰逼它拉升",
          hpDelta: -14,
          staminaDelta: -10,
          supplyDelta: -6,
          daysDelta: 4,
          outcome: `突然晃动的外套让它犹豫了一瞬，但尖喙擦过肩头还是划开了一道口子。`,
          tone: "warn",
        },
      ],
    }),
  },
  {
    id: "flyer-nest",
    archetype: "flyer",
    build: (sp) => ({
      sceneTitle: "峭壁巢区误入",
      situation: `你沿着海岸崖壁寻路时，不慎走近了${sp.nameZh}的筑巢岩台，数道尖厉鸣叫瞬间划破天空。`,
      choices: [
        {
          label: "立刻压低重心原路倒退，把视线移开巢区迅速离开悬崖",
          hpDelta: 0,
          staminaDelta: -10,
          supplyDelta: 0,
          daysDelta: 6,
          outcome: `释放非侵入信号后，护巢的${sp.nameZh}只在你头顶威慑盘旋了一圈便回到岩台。`,
          tone: "good",
        },
        {
          label: "顺手摸走崖边一颗孤立的蛋当作高蛋白补给",
          hpDelta: -38,
          staminaDelta: -18,
          supplyDelta: 12,
          daysDelta: 1,
          outcome: `你瞬间招来整个巢群的狂暴俯冲！蛋摔碎了一半，你抱着头狼狈逃下悬崖。`,
          tone: "bad",
        },
        {
          label: "点起一小堆烟雾遮挡崖壁视线，趁乱从侧方绳降撤离",
          hpDelta: -8,
          staminaDelta: -16,
          supplyDelta: -12,
          daysDelta: 5,
          outcome: `烟雾掩护起了作用，你顺利撤出悬崖区，就是绳降时手掌磨出了水泡。`,
          tone: "warn",
          gearBonus: "torch",
        },
      ],
    }),
  },

  // ── LAND CARNIVORE ──
  {
    id: "meat-stalk",
    archetype: "land_meat",
    build: (sp) => ({
      sceneTitle: "密林尾随危机",
      situation: `树影晃动，你敏锐察觉到一头${sp.nameZh}（${sp.sizeText || "凶猛掠食者"}）正借着灌木掩护在三十米外悄然尾随你。`,
      choices: [
        {
          label: "绝不转身狂奔，正面保持警觉并借助粗壮树木掩护缓步退向高坡",
          hpDelta: 0,
          staminaDelta: -14,
          supplyDelta: 0,
          daysDelta: 8,
          outcome: `冷静化解！失去突袭先机的${sp.nameZh}评估后认为狩猎成本太高，转身消失在林间。`,
          tone: "good",
          gearBonus: "fieldguide",
        },
        {
          label: "就地躺平屏住呼吸装死，希望它对不动的目标没兴趣",
          hpDelta: -42,
          staminaDelta: -6,
          supplyDelta: 0,
          daysDelta: 1,
          outcome: `大错特错！现实中的${sp.nameZh}嗅觉与听觉极为敏锐，你被重创后勉强滚进深沟逃生。`,
          tone: "bad",
        },
        {
          label: "点燃干枯松枝挥舞火光并大声喝斥",
          hpDelta: -12,
          staminaDelta: -10,
          supplyDelta: -12,
          daysDelta: 5,
          outcome: `刺眼的火光让${sp.nameZh}停下脚步低吼试探，你趁机抽身离开。`,
          tone: "warn",
          gearBonus: "torch",
        },
      ],
    }),
  },
  {
    id: "meat-carcass",
    archetype: "land_meat",
    build: (sp) => ({
      sceneTitle: "林间腐肉争夺战",
      situation: `前方空地上倒着一头刚死去的植食古兽，一头${sp.nameZh}正低头撕咬猎物，还没注意到下风口的你。`,
      choices: [
        {
          label: "立刻压低脚步从下风口悄然绕远，把这顿大餐完全让给它",
          hpDelta: 2,
          staminaDelta: -8,
          supplyDelta: 0,
          daysDelta: 7,
          outcome: `稳如老狗！进食中的${sp.nameZh}完全没分心，你安全穿过这片危险领地。`,
          tone: "good",
        },
        {
          label: "想趁它低头时悄悄割几块肉补充食物补给",
          hpDelta: -44,
          staminaDelta: -16,
          supplyDelta: 10,
          daysDelta: 1,
          outcome: `从掠食者嘴里抢食简直找死！${sp.nameZh}瞬间暴怒扑来，你丢盔弃甲才逃出生天。`,
          tone: "bad",
        },
        {
          label: "躲在远处高枝上耐心观察它进食，等它饱餐离开后再下去搜寻残留骨器",
          hpDelta: 0,
          staminaDelta: -14,
          supplyDelta: 16,
          daysDelta: 6,
          outcome: `漫长的等待换来了回报！它走后你捡到几根坚硬锋利的碎骨，极大提升了野外工具储备。`,
          tone: "warn",
          gearBonus: "fieldguide",
        },
      ],
    }),
  },
  {
    id: "meat-night",
    archetype: "land_meat",
    build: (sp) => ({
      sceneTitle: "午夜营地巡猎",
      situation: `半夜风向突变，营地外传来沉重的鼻息与枯枝断裂声——一头${sp.nameZh}正沿着气味摸向你的宿营点。`,
      choices: [
        {
          label: "立刻拨旺篝火并抛入湿树叶制造浓烟，守在背风岩壁后戒备",
          hpDelta: 0,
          staminaDelta: -12,
          supplyDelta: -10,
          daysDelta: 7,
          outcome: `噼啪作响的火堆与浓烟彻底劝退了${sp.nameZh}，你安稳熬到了天亮。`,
          tone: "good",
          gearBonus: "torch",
        },
        {
          label: "摸黑悄悄钻出帐篷往黑暗树林里狂奔",
          hpDelta: -38,
          staminaDelta: -22,
          supplyDelta: -14,
          daysDelta: 1,
          outcome: `夜视能力你完全不是${sp.nameZh}的对手！你在黑夜中拌倒受伤，还丢了半个背包。`,
          tone: "bad",
        },
        {
          label: "把装有余粮的布袋挂在远处矮枝上当诱饵，自己迅速爬上旁边高岩",
          hpDelta: -6,
          staminaDelta: -16,
          supplyDelta: -20,
          daysDelta: 5,
          outcome: `${sp.nameZh}扯走布袋后满意离去，破财免灾但你明天得重新觅食了。`,
          tone: "warn",
          gearBonus: "medkit",
        },
      ],
    }),
  },

  // ── HERBIVORE ──
  {
    id: "plant-herd",
    archetype: "plant",
    build: (sp) => ({
      sceneTitle: "巨兽迁徙洪流",
      situation: `大地隆隆作响，一群${sp.nameZh}（${sp.sizeText || "大型植食古兽"}）正浩浩荡荡穿过河谷，尘土遮天蔽日。`,
      choices: [
        {
          label: "立刻登上侧翼高地静待兽群通过，再顺着它们踩平的路线找水源",
          hpDelta: 6,
          staminaDelta: 8,
          supplyDelta: 12,
          daysDelta: 8,
          outcome: `绝佳的野外经验！你不仅毫发无损，还跟着兽群足迹找到了丰沛的河滩与嫩芽。`,
          tone: "good",
          gearBonus: "fieldguide",
        },
        {
          label: "试图趁兽群间隙横穿队伍抢时间",
          hpDelta: -36,
          staminaDelta: -16,
          supplyDelta: 0,
          daysDelta: 1,
          outcome: `受惊的${sp.nameZh}根本刹不住车！你被外围个体刮倒，肋骨生疼。`,
          tone: "bad",
        },
        {
          label: "尾随在兽群后方捡拾被震落的果实与块茎",
          hpDelta: -10,
          staminaDelta: -12,
          supplyDelta: 22,
          daysDelta: 5,
          outcome: `收获了一大袋高热量植物块茎，不过离后卫个体太近差点被尾巴扫中。`,
          tone: "warn",
        },
      ],
    }),
  },
  {
    id: "plant-territory",
    archetype: "plant",
    build: (sp) => ({
      sceneTitle: "独行植食巨兽挡道",
      situation: `林间小路被一头情绪焦躁的${sp.nameZh}占领，它正用前肢刨土、低头发出沉闷警告。`,
      choices: [
        {
          label: "立刻收起耀眼装备，低头侧身缓慢退后 40 米绕开林缘",
          hpDelta: 0,
          staminaDelta: -10,
          supplyDelta: 0,
          daysDelta: 7,
          outcome: `礼貌退让换来和平！${sp.nameZh}确认你不构成威胁后恢复了平静啃食。`,
          tone: "good",
        },
        {
          label: "觉得它是吃素的温顺动物，走上前想递一把嫩叶套近乎",
          hpDelta: -34,
          staminaDelta: -10,
          supplyDelta: -6,
          daysDelta: 1,
          outcome: `别被“植食”二字骗了！野生巨兽发怒的冲击力堪比卡车，你被直接顶飞进灌木丛。`,
          tone: "bad",
        },
        {
          label: "攀上旁边的巨树横向跨过它的领地",
          hpDelta: -4,
          staminaDelta: -20,
          supplyDelta: 0,
          daysDelta: 5,
          outcome: `高空路线安全无虞，只是攀爬粗壮树干耗费了不少体力。`,
          tone: "warn",
          gearBonus: "medkit",
        },
      ],
    }),
  },

  // ── OMNIVORE / OTHER ──
  {
    id: "other-forage",
    archetype: "other",
    build: (sp) => ({
      sceneTitle: "未知生态遭遇",
      situation: `你在林缘采集可食用植物时，与一头${sp.nameZh}（${sp.diet}）在灌木丛两侧同时抬头四目相对。`,
      choices: [
        {
          label: "放缓呼吸慢慢后撤，让出眼前的灌木丛并记录它的习性",
          hpDelta: 4,
          staminaDelta: 4,
          supplyDelta: 0,
          daysDelta: 7,
          outcome: `${sp.nameZh}警惕地打量了你几秒，见你主动退让便继续低头觅食，双方相安无事。`,
          tone: "good",
          gearBonus: "fieldguide",
        },
        {
          label: "试图大吼一声把它吓走，独占这片丰茂的浆果灌木",
          hpDelta: -26,
          staminaDelta: -12,
          supplyDelta: 12,
          daysDelta: 2,
          outcome: `它并没有被吓退反而凶猛反击！你抢到一把浆果却被抓伤了小臂。`,
          tone: "bad",
        },
        {
          label: "往反方向抛出一根树枝分散注意，顺手带走脚边两株块茎撤退",
          hpDelta: -6,
          staminaDelta: -8,
          supplyDelta: 14,
          daysDelta: 5,
          outcome: `声东击西奏效了！你顺走少量口粮后迅速撤离。`,
          tone: "warn",
        },
      ],
    }),
  },
];

function classifyArchetype(sp: Species): DynamicTemplate["archetype"] {
  const len = parseLengthMeters(sp.sizeText) ?? 2;
  const isMeat = sp.diet.includes("肉食") || sp.diet.includes("鱼食");
  const isPlant = sp.diet.includes("植食");
  const isWater = ["鱼龙", "蛇颈龙", "沧龙", "鲸", "鲨", "盾皮", "海牛", "房角石", "奇虾", "海蝎", "棘龙", "鳄"].some(
    (k) => `${sp.clade} ${sp.nameZh}`.includes(k),
  );
  const isFlyer = sp.clade.includes("翼龙") || sp.nameZh.includes("鹰") || sp.nameZh.includes("鸟");

  if (len <= 0.8) return "tiny";
  if (isWater && isMeat) return "water_meat";
  if (isFlyer) return "flyer";
  if (isMeat) return "land_meat";
  if (isPlant) return "plant";
  return "other";
}

function buildRunEncounters(zone: EraZone): EncounterNode[] {
  const pool = species.filter((s) => zone.eras.includes(s.era));
  const stars = shuffle(pool.filter((s) => zone.starIds.includes(s.id)));
  const chosen: Species[] = [];
  if (stars.length > 0) chosen.push(stars[0]);

  // Diversify archetypes across the 5 encounters so gameplay stays super varied
  const others = shuffle(pool.filter((s) => !chosen.includes(s)));
  const seenArchetypes = new Set<string>(chosen.map(classifyArchetype));
  for (const cand of others) {
    if (chosen.length >= 5) break;
    const arch = classifyArchetype(cand);
    if (!seenArchetypes.has(arch)) {
      chosen.push(cand);
      seenArchetypes.add(arch);
    }
  }
  for (const cand of others) {
    if (chosen.length >= 5) break;
    if (!chosen.includes(cand)) chosen.push(cand);
  }

  const finalSpecies = shuffle(chosen);
  const usedTemplateIds = new Set<string>();

  return finalSpecies.map((sp) => {
    const star = STAR_SCENARIOS[sp.id];
    if (star) {
      return {
        sp,
        sceneTitle: star.sceneTitle,
        situation: star.situation,
        isStar: true,
        choices: shuffle(star.choices),
      };
    }

    const arch = classifyArchetype(sp);
    const matching = DYNAMIC_TEMPLATES.filter((t) => t.archetype === arch && !usedTemplateIds.has(t.id));
    const fallbackPool = DYNAMIC_TEMPLATES.filter((t) => !usedTemplateIds.has(t.id));
    const tpl =
      matching.length > 0
        ? matching[Math.floor(Math.random() * matching.length)]
        : fallbackPool.length > 0
          ? fallbackPool[Math.floor(Math.random() * fallbackPool.length)]
          : DYNAMIC_TEMPLATES[0];

    usedTemplateIds.add(tpl.id);
    const built = tpl.build(sp);
    return {
      sp,
      sceneTitle: built.sceneTitle,
      situation: built.situation,
      isStar: false,
      choices: shuffle(built.choices),
    };
  });
}

export function SurviveView() {
  const [gear, setGear] = useState<GearId>("fieldguide");
  const [zone, setZone] = useState<EraZone | null>(null);
  const [encounters, setEncounters] = useState<EncounterNode[]>([]);
  const [round, setRound] = useState(0);
  const [hp, setHp] = useState(100);
  const [stamina, setStamina] = useState(100);
  const [supplies, setSupplies] = useState(60);
  const [days, setDays] = useState(1);
  const [freeMedUsed, setFreeMedUsed] = useState(false);
  const [picked, setPicked] = useState<{ choice: Choice; note: string } | null>(null);
  const [history, setHistory] = useState<Array<{ sp: Species; choice: Choice; hpDelta: number; daysDelta: number }>>([]);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const currentNode = encounters[round] ?? null;
  const finished = zone !== null && (hp <= 0 || round >= encounters.length);
  const activeGear = GEARS.find((g) => g.id === gear) ?? GEARS[0];

  function startRun(selected: EraZone) {
    setZone(selected);
    setEncounters(buildRunEncounters(selected));
    setRound(0);
    setHp(100);
    setStamina(100);
    setSupplies(60);
    setDays(1);
    setFreeMedUsed(false);
    setPicked(null);
    setHistory([]);
    setPosterUrl(null);
  }

  function startRandom() {
    const z = ZONES[Math.floor(Math.random() * ZONES.length)];
    startRun(z);
  }

  function choose(c: Choice) {
    if (picked || !currentNode) return;

    let effHp = c.hpDelta;
    let effStamina = c.staminaDelta;
    const effSupply = c.supplyDelta;
    let effDays = c.daysDelta;
    let bonusNote = "";

    // Low stamina penalty on strenuous moves
    if (stamina <= 20 && effStamina <= -12) {
      effHp -= 8;
      bonusNote = "（体力透支导致动作变慢，额外受损 -8 生命）";
    }

    // Starting gear synergy bonus
    if (c.gearBonus === gear) {
      if (gear === "torch" && effHp < 0) {
        effHp = Math.min(0, effHp + 10);
        bonusNote = "（🔥 火把威慑生效，伤害大幅减轻）";
      } else if (gear === "fieldguide") {
        effDays += 3;
        bonusNote = "（🧭 图鉴洞察生效，额外存活 +3 天）";
      } else if (gear === "medkit" && effStamina < 0) {
        effStamina = Math.round(effStamina / 2);
        bonusNote = "（🪢 登山绳辅助生效，体力消耗减半）";
      }
    }

    setPicked({ choice: c, note: bonusNote });
    setHp((prev) => Math.max(0, Math.min(100, prev + effHp)));
    setStamina((prev) => Math.max(0, Math.min(100, prev + effStamina)));
    setSupplies((prev) => Math.max(0, Math.min(100, prev + effSupply)));
    setDays((prev) => prev + effDays);
    setHistory((prev) => [...prev, { sp: currentNode.sp, choice: c, hpDelta: effHp, daysDelta: effDays }]);
  }

  function useCampRecovery() {
    if (picked) return;
    if (gear === "medkit" && !freeMedUsed && hp < 95) {
      setFreeMedUsed(true);
      setHp((prev) => Math.min(100, prev + 28));
      setStamina((prev) => Math.min(100, prev + 15));
      return;
    }
    if (supplies >= 20 && (hp < 95 || stamina < 90)) {
      setSupplies((prev) => Math.max(0, prev - 20));
      setHp((prev) => Math.min(100, prev + 18));
      setStamina((prev) => Math.min(100, prev + 25));
    }
  }

  function nextRound() {
    setPicked(null);
    setRound((r) => r + 1);
  }

  const rankTitle =
    hp <= 0
      ? "荣誉化石新标本"
      : hp >= 85 && days >= 36
        ? "史前荒野传奇"
        : hp >= 50
          ? "资深时空博物学家"
          : "九死一生逃生者";

  function generateReportPoster() {
    if (!zone) return;
    const W = 900;
    const H = 1200;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#f3eee4";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(34,28,23,0.2)";
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, W - 60, H - 60);
    ctx.lineWidth = 1;
    ctx.strokeRect(40, 40, W - 80, H - 80);

    ctx.fillStyle = "#8f3d2c";
    ctx.font = '700 24px "Noto Serif SC", serif';
    ctx.fillText("古生物百科 · 时空穿越档案", 68, 102);

    ctx.fillStyle = "#221c17";
    ctx.font = '700 54px "Noto Serif SC", serif';
    ctx.fillText("《史前生存鉴定书》", 68, 178);

    ctx.fillStyle = "#655b50";
    ctx.font = '500 22px "Noto Serif SC", serif';
    ctx.fillText(`空降纪元：${zone.name}（${zone.age}） · 随行装备：${activeGear.name}`, 68, 224);

    // Big red stamp badge
    ctx.save();
    ctx.translate(710, 175);
    ctx.rotate(-0.14);
    ctx.strokeStyle = "#8f3d2c";
    ctx.lineWidth = 4;
    ctx.strokeRect(-115, -42, 230, 84);
    ctx.fillStyle = "#8f3d2c";
    ctx.font = '700 30px "Noto Serif SC", serif';
    ctx.textAlign = "center";
    ctx.fillText(hp <= 0 ? "已成化石" : "存活认证", 0, 11);
    ctx.restore();
    ctx.textAlign = "left";

    // Result banner
    ctx.fillStyle = "#221c17";
    ctx.fillRect(68, 258, W - 136, 172);
    ctx.fillStyle = "#d4a359";
    ctx.font = '700 44px "Noto Serif SC", serif';
    ctx.fillText(rankTitle, 102, 330);
    ctx.fillStyle = "#ede6d8";
    ctx.font = '500 23px "Noto Sans SC", sans-serif';
    ctx.fillText(
      `存活：第 ${days} 天   |   生命：${hp}   |   体力：${stamina}   |   补给：${supplies}`,
      102,
      390,
    );

    // Encounter list
    ctx.fillStyle = "#8f3d2c";
    ctx.font = '700 24px "Noto Serif SC", serif';
    ctx.fillText("穿越遭遇记录", 68, 492);

    let y = 538;
    history.forEach(({ sp, choice, hpDelta, daysDelta }, idx) => {
      ctx.fillStyle = "#faf7f0";
      ctx.fillRect(68, y - 30, W - 136, 98);
      ctx.strokeStyle = "rgba(34,28,23,0.12)";
      ctx.strokeRect(68, y - 30, W - 136, 98);

      ctx.fillStyle = "#221c17";
      ctx.font = '700 24px "Noto Serif SC", serif';
      ctx.fillText(`遭遇 ${idx + 1} · ${sp.nameZh}（${sp.era}）`, 90, y + 6);

      ctx.fillStyle = hpDelta < 0 ? "#a62e24" : "#2f6b47";
      ctx.font = '600 20px "Noto Sans SC", sans-serif';
      const deltaTxt = `${hpDelta >= 0 ? "+" : ""}${hpDelta} HP · +${daysDelta}天`;
      const dw = ctx.measureText(deltaTxt).width;
      ctx.fillText(deltaTxt, W - 90 - dw, y + 6);

      ctx.fillStyle = "#5c5247";
      ctx.font = '400 20px "Noto Serif SC", serif';
      const shortOut = choice.outcome.length > 36 ? `${choice.outcome.slice(0, 35)}…` : choice.outcome;
      ctx.fillText(shortOut, 90, y + 44);
      y += 114;
    });

    // Footer
    ctx.fillStyle = "#655b50";
    ctx.font = '500 20px "Noto Sans SC", sans-serif';
    ctx.fillText("你也来试试穿越史前能活几天 → dinosaur-encyclopedia.pages.dev/survive", 68, H - 56);

    setPosterUrl(canvas.toDataURL("image/png"));
  }

  const canRecover = !picked && ((gear === "medkit" && !freeMedUsed && hp < 95) || (supplies >= 20 && (hp < 95 || stamina < 90)));

  return (
    <article className="survive-page">
      <p className="kicker">图鉴 · 互动生存实验</p>
      <h1>穿越史前你能活几天？</h1>
      <p className="deck">
        挑选一件随行装备并空降远古纪元，连续应对 5 场不重样的生态突发事件。合理权衡生命、体力与补给，依据每种古生物的真实习性做出抉择。
      </p>

      {!zone ? (
        <section className="survive-lobby">
          <div className="survive-gear-section">
            <p className="survive-gear-title">第一步 · 选择随行装备（影响特定事件判定）</p>
            <div className="survive-gear-grid" role="radiogroup" aria-label="选择随行装备">
              {GEARS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="radio"
                  aria-checked={gear === g.id}
                  className={`survive-gear-card ${gear === g.id ? "is-active" : ""}`}
                  onClick={() => setGear(g.id)}
                >
                  <span className="survive-gear-icon" aria-hidden="true">
                    {g.icon}
                  </span>
                  <strong>{g.name}</strong>
                  <small>{g.desc}</small>
                </button>
              ))}
            </div>
          </div>

          <p className="survive-gear-title">第二步 · 选择空降纪元</p>
          <div className="survive-lobby-actions">
            <button type="button" className="survive-primary-btn" onClick={startRandom}>
              🎲 随机时空空投
            </button>
          </div>
          <div className="survive-zone-grid">
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                className="survive-zone-card"
                onClick={() => startRun(z)}
              >
                <span className="survive-zone-age">{z.age}</span>
                <strong>{z.name}</strong>
                <p>{z.vibe}</p>
              </button>
            ))}
          </div>
        </section>
      ) : finished ? (
        <section className="survive-report">
          <p className="kicker">
            《史前生存鉴定书》 · {zone.name} · {activeGear.icon} {activeGear.name}
          </p>
          <h2 className="survive-rank">{rankTitle}</h2>
          <div className="survive-stats-row">
            <div className="survive-stat">
              <small>存活天数</small>
              <strong>第 {days} 天</strong>
            </div>
            <div className="survive-stat">
              <small>剩余生命</small>
              <strong>{hp} / 100</strong>
            </div>
            <div className="survive-stat">
              <small>体力 / 补给</small>
              <strong>
                {stamina} / {supplies}
              </strong>
            </div>
          </div>

          <ul className="survive-log">
            {history.map(({ sp, choice, hpDelta, daysDelta }, i) => (
              <li key={sp.id} className={`survive-log-item tone-${choice.tone}`}>
                <span className="survive-log-step">遭遇 {i + 1}</span>
                <Link href={`/species/${sp.id}`} className="survive-log-sp">
                  {sp.nameZh}
                </Link>
                <span className="survive-log-txt">
                  {choice.outcome}（{hpDelta >= 0 ? `+${hpDelta}` : hpDelta} HP · +{daysDelta}天）
                </span>
              </li>
            ))}
          </ul>

          <div className="survive-report-actions">
            <button type="button" className="survive-primary-btn" onClick={generateReportPoster}>
              生成战绩海报 (PNG)
            </button>
            <button type="button" className="chip" onClick={() => startRun(zone)}>
              再次挑战 {zone.name}
            </button>
            <button type="button" className="chip" onClick={() => setZone(null)}>
              更换装备或纪元
            </button>
          </div>

          {posterUrl ? (
            <div className="survive-poster-box">
              <img src={posterUrl} alt="史前生存鉴定书战绩海报" />
              <div className="poster-footer-actions">
                <a
                  href={posterUrl}
                  download={`史前生存鉴定书-${zone.name}.png`}
                  className="poster-download-btn"
                >
                  保存 PNG 战绩海报
                </a>
                <span className="poster-tip">手机端长按图片也可直接保存到相册发朋友圈</span>
              </div>
            </div>
          ) : null}
        </section>
      ) : currentNode ? (
        <section className="survive-stage">
          <div className="survive-hud">
            <span>
              <strong>{zone.name}</strong> · 第 {round + 1}/{encounters.length} 程 · 第 {days} 天
            </span>
            <span className="survive-hud-meters">
              <span className="survive-meter">
                ❤️ {hp}
                <span className="survive-hp-bar">
                  <i style={{ width: `${hp}%` }} />
                </span>
              </span>
              <span className="survive-meter">⚡ {stamina}</span>
              <span className="survive-meter">🎒 {supplies}</span>
              <span className="survive-gear-pill" title={activeGear.desc}>
                {activeGear.icon} {activeGear.name}
              </span>
            </span>
          </div>

          {canRecover ? (
            <div className="survive-camp-bar">
              <span>遭遇间隙状态偏低，可先休整再行动：</span>
              <button type="button" className="chip" onClick={useCampRecovery}>
                {gear === "medkit" && !freeMedUsed && hp < 95
                  ? "🪢 使用随行急救包（免费 +28 HP / +15 体力）"
                  : "🎒 消耗 20 补给扎营休整（+18 HP / +25 体力）"}
              </button>
            </div>
          ) : null}

          <div className="survive-encounter-card">
            <div className="survive-media">
              <img src={sceneThumbSrc(currentNode.sp.id)} alt={currentNode.sp.nameZh} />
              <span className="survive-era-badge">{currentNode.sp.era}</span>
            </div>
            <div className="survive-copy">
              <p className="kicker">{currentNode.sceneTitle}</p>
              <h2>
                {currentNode.sp.nameZh} <em lang="la">{currentNode.sp.nameSci}</em>
              </h2>
              <p className="survive-situation">{currentNode.situation}</p>
              <p className="survive-clue">
                体型：{currentNode.sp.sizeText || "中等体型"} · 食性：{currentNode.sp.diet} · 分类：{currentNode.sp.clade}
              </p>

              <div className="survive-choices">
                {currentNode.choices.map((c, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(picked)}
                    className={`survive-choice-btn ${picked?.choice === c ? `picked-${c.tone}` : ""}`}
                    onClick={() => choose(c)}
                  >
                    <span>{c.label}</span>
                    {c.gearBonus === gear ? (
                      <span className="survive-gear-tag">{activeGear.icon} 装备加成</span>
                    ) : null}
                  </button>
                ))}
              </div>

              {picked ? (
                <div className={`survive-outcome tone-${picked.choice.tone}`}>
                  <p>
                    <strong>
                      {picked.choice.hpDelta > 0
                        ? `生命 +${picked.choice.hpDelta}`
                        : picked.choice.hpDelta < 0
                          ? `生命 ${picked.choice.hpDelta}`
                          : "毫发无损"}
                      {" · "}体力 {picked.choice.staminaDelta >= 0 ? `+${picked.choice.staminaDelta}` : picked.choice.staminaDelta}
                      {picked.choice.supplyDelta !== 0
                        ? ` · 补给 ${picked.choice.supplyDelta > 0 ? `+${picked.choice.supplyDelta}` : picked.choice.supplyDelta}`
                        : ""}
                      {" · "}存活 +{picked.choice.daysDelta} 天
                    </strong>
                  </p>
                  <p>
                    {picked.choice.outcome}
                    {picked.note ? <span className="survive-bonus-note"> {picked.note}</span> : null}
                  </p>
                  <div className="survive-outcome-actions">
                    <button type="button" className="survive-primary-btn" onClick={nextRound}>
                      {hp <= 0 || round + 1 >= encounters.length ? "查看生存鉴定书 →" : "继续探索下一程 →"}
                    </button>
                    <Link href={`/species/${currentNode.sp.id}`} className="chip" target="_blank">
                      查看{currentNode.sp.nameZh}档案 ↗
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  );
}
