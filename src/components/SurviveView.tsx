"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { parseLengthMeters, sceneThumbSrc, species, type Species } from "@/lib/catalog";

type EraZone = {
  id: string;
  name: string;
  age: string;
  vibe: string;
  eras: string[];
  starIds: string[];
};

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
  daysDelta: number;
  outcome: string;
  tone: "good" | "warn" | "bad";
};

/** Hand-crafted custom scenarios for iconic star species */
const STAR_CHOICES: Record<string, Choice[]> = {
  "tyrannosaurus-rex": [
    {
      label: "一动不动原地屏息，赌它和电影里一样看不见静止猎物",
      hpDelta: -48,
      daysDelta: 1,
      outcome: "电影坑惨了你！真实暴龙拥有堪比猛禽的双目立体视觉与超强嗅觉，你差点成了它的下午茶。",
      tone: "bad",
    },
    {
      label: "利用密林倒木与下风向绕行撤离，避开它的直线加速区",
      hpDelta: 0,
      daysDelta: 9,
      outcome: "教科书级操作！暴龙虽重达 8 吨但转弯半径大，密林倒木完美拦住了它的脚步。",
      tone: "good",
    },
    {
      label: "丢出背包里的干肉分散注意力，趁机狂奔",
      hpDelta: -14,
      daysDelta: 4,
      outcome: "它嗅了嗅背包停顿了两秒，让你险之又险钻进岩缝，擦破了膝盖。",
      tone: "warn",
    },
  ],
  "spinosaurus-aegyptiacus": [
    {
      label: "立刻跳进河里游向对岸，以为恐龙不会游泳",
      hpDelta: -52,
      daysDelta: 1,
      outcome: "精准送菜！棘龙拥有桨状尾鳍和致密骨骼，河水里正是它称王称霸的主场！",
      tone: "bad",
    },
    {
      label: "迅速撤离河岸沙洲，爬上干燥高坡灌木丛",
      hpDelta: 0,
      daysDelta: 8,
      outcome: "神级判断！棘龙重心偏前且偏爱水域伏击，上高坡后它很快放弃追击转身回河捕鱼。",
      tone: "good",
    },
    {
      label: "沿着泥泞河滩拼命直线奔跑",
      hpDelta: -24,
      daysDelta: 3,
      outcome: "河滩太滑拖慢了你的速度，被它巨大的前爪挥出的泥浪狠狠掀翻。",
      tone: "warn",
    },
  ],
  "otodus-megalodon": [
    {
      label: "立刻将木筏划入水深不足 2 米的珊瑚礁浅滩",
      hpDelta: 0,
      daysDelta: 9,
      outcome: "满分避险！体长近 20 米的巨齿鲨无法进入极浅礁盘，只能在外海盘旋离去。",
      tone: "good",
    },
    {
      label: "用力拍打水面制造噪音试图吓退它",
      hpDelta: -46,
      daysDelta: 1,
      outcome: "水面的低频震动对巨齿鲨来说就是开饭铃声！木筏被撞碎半边，你死里逃生。",
      tone: "bad",
    },
    {
      label: "保持木筏静止，等待潮水把你慢慢漂回岸边",
      hpDelta: -16,
      daysDelta: 4,
      outcome: "它好奇地顶了一下木筏底板试探，惊险万分但总算没咬下去。",
      tone: "warn",
    },
  ],
  "dunkleosteus-terrelli": [
    {
      label: "趁着泥盆纪退潮，果断爬上岸边礁石远离深湾",
      hpDelta: 0,
      daysDelta: 8,
      outcome: "完美！盾皮鱼之王邓氏鱼没有真牙却有断头台般的骨质刃板，上岸就彻底安全了。",
      tone: "good",
    },
    {
      label: "潜入水底躲在岩石阴影里等它游过去",
      hpDelta: -44,
      daysDelta: 1,
      outcome: "邓氏鱼靠负压吸食瞬间张口，强大的水流差点直接把你吸进它的骨刃大嘴！",
      tone: "bad",
    },
    {
      label: "拿长矛戳它厚重的头部骨甲",
      hpDelta: -20,
      daysDelta: 3,
      outcome: "木矛在它几厘米厚的盾皮骨甲上直接折断，震得你虎口发麻。",
      tone: "warn",
    },
  ],
  "anomalocaris-canadensis": [
    {
      label: "保持浮潜姿态静静欣赏寒武纪第一位顶级掠食者",
      hpDelta: 5,
      daysDelta: 7,
      outcome: "奇虾虽称霸寒武纪海洋，但体长不足 1 米且专吃三叶虫，对你而言就像一只酷炫的大号怪虾！",
      tone: "good",
    },
    {
      label: "伸手去捏它那对带刺的前附肢",
      hpDelta: -18,
      daysDelta: 2,
      outcome: "附肢上的小刺划破了潜水手套，寒武纪初代霸主可不是软柿子。",
      tone: "warn",
    },
    {
      label: "恐慌之下狂踢水花逃回沙滩",
      hpDelta: -10,
      daysDelta: 2,
      outcome: "白白耗光了体力，奇虾压根没打算追你这个庞然大物。",
      tone: "warn",
    },
  ],
  "quetzalcoatlus-northropi": [
    {
      label: "钻进枝干交错的低矮森林树冠下方",
      hpDelta: 0,
      daysDelta: 8,
      outcome: "绝妙！翼展逾 10 米的风神翼龙展翼如小型飞机，根本无法钻进低矮密林。",
      tone: "good",
    },
    {
      label: "在开阔河谷草地上和它比拼冲刺速度",
      hpDelta: -42,
      daysDelta: 1,
      outcome: "大意了！风神翼龙落地后四足奔跑同样迅猛，长矛般的尖喙差点把你当成大型蜥蜴吞下。",
      tone: "bad",
    },
    {
      label: "躲到孤立的一块小岩石背后",
      hpDelta: -18,
      daysDelta: 3,
      outcome: "它身高堪比长颈鹿，居高临下轻松看到了你，幸亏你及时滚进深沟。",
      tone: "warn",
    },
  ],
  "mammuthus-primigenius": [
    {
      label: "顺着下风向绕开猛犸象群的迁徙雪道，绝不靠近小象",
      hpDelta: 5,
      daysDelta: 8,
      outcome: "极佳的荒野直觉！象群踩出的雪路还帮你在齐膝深雪中省下了大半体力。",
      tone: "good",
    },
    {
      label: "悄悄靠近象群尾端，想拔几根长毛保暖",
      hpDelta: -40,
      daysDelta: 1,
      outcome: "母象瞬间暴怒回头甩出长达 3 米的弯曲巨牙，你被雪浪掀飞出五米远。",
      tone: "bad",
    },
    {
      label: "举起火把站在雪道中央想逼停象群",
      hpDelta: -22,
      daysDelta: 3,
      outcome: "领头公象发出震耳低吼，你赶紧滚向雪坡才免于被踏平。",
      tone: "warn",
    },
  ],
  "smilodon-fatalis": [
    {
      label: "背靠岩壁保持视线对视，点亮火把缓慢后撤",
      hpDelta: 0,
      daysDelta: 8,
      outcome: "完美应对！剑齿虎是短距离伏击猎手，失去偷袭优势且面对火焰后它放弃了进攻。",
      tone: "good",
    },
    {
      label: "转身全速往草丛深处跑",
      hpDelta: -45,
      daysDelta: 1,
      outcome: "大忌！背对猫科掠食者瞬间触发了它的捕猎本能，粗壮前肢一把把你扑倒。",
      tone: "bad",
    },
    {
      label: "捡起石块朝它扔过去",
      hpDelta: -20,
      daysDelta: 3,
      outcome: "石块擦肩而过激怒了它，你狼狈爬上矮树才躲过一劫。",
      tone: "warn",
    },
  ],
  "triceratops-horridus": [
    {
      label: "停在 30 米外静静等待它啃完低矮蕨类自行离开",
      hpDelta: 5,
      daysDelta: 7,
      outcome: "满分！只要不挑衅，这头重达 8 吨的植食坦克对你毫无兴趣。",
      tone: "good",
    },
    {
      label: "凑近想近距离摸摸它巨大的骨质颈盾",
      hpDelta: -38,
      daysDelta: 1,
      outcome: "它可是连暴龙都敢正面硬刚的狠角色！低头一顶差点把你送回 21 世纪。",
      tone: "bad",
    },
    {
      label: "吹响哨子想看看它会不会转头看镜头",
      hpDelta: -16,
      daysDelta: 3,
      outcome: "受惊的三角龙向前猛冲了两步，吓得你连滚带爬撤退。",
      tone: "warn",
    },
  ],
};

function buildChoices(sp: Species): Choice[] {
  if (STAR_CHOICES[sp.id]) return STAR_CHOICES[sp.id];
  const len = parseLengthMeters(sp.sizeText) ?? 2;
  const isMeat = sp.diet.includes("肉食") || sp.diet.includes("鱼食");
  const isPlant = sp.diet.includes("植食");
  const isWater = ["鱼龙", "蛇颈龙", "沧龙", "鲸", "鲨", "盾皮", "海牛", "房角石", "奇虾", "海蝎", "棘龙"].some(
    (k) => `${sp.clade} ${sp.nameZh}`.includes(k),
  );
  const isFlyer = sp.clade.includes("翼龙") || sp.nameZh.includes("鹰") || sp.nameZh.includes("鸟");

  if (len <= 0.6) {
    return [
      {
        label: "保持安全距离，用树枝轻拨观察它的形态",
        hpDelta: 5,
        daysDelta: 6,
        outcome: `${sp.nameZh}体长仅约 ${sp.sizeText || "数十厘米"}，对你毫无威胁。你记录下珍贵的博物笔记，士气回升！`,
        tone: "good",
      },
      {
        label: "徒手抓起来当晚餐加餐",
        hpDelta: -18,
        daysDelta: 2,
        outcome: "你低估了史前生物的防卫结构或未知毒素，手掌被划伤并引发轻微不适。",
        tone: "warn",
      },
      {
        label: "吓得拔腿狂奔，跌进泥沼",
        hpDelta: -12,
        daysDelta: 1,
        outcome: `其实${sp.nameZh}根本追不上你，盲目逃跑反而白白耗尽了体力。`,
        tone: "warn",
      },
    ];
  }

  if (isWater && isMeat) {
    return [
      {
        label: "立刻远离水岸线，爬上高地岩石",
        hpDelta: 0,
        daysDelta: 7,
        outcome: `明智！${sp.nameZh}是强悍的水域掠食者，离开水边后你彻底脱离了它的伏击半径。`,
        tone: "good",
      },
      {
        label: "跳进浅水区试图游到对岸躲避",
        hpDelta: -48,
        daysDelta: 1,
        outcome: `灾难级选择！水里正是${sp.nameZh}的主场，你九死一生才挣扎回岸边。`,
        tone: "bad",
      },
      {
        label: "站在岸边朝水面扔石块驱赶",
        hpDelta: -22,
        daysDelta: 3,
        outcome: `水花反而吸引了${sp.nameZh}的注意力，它在岸边掀起的浪涌差点把你卷入水中。`,
        tone: "warn",
      },
    ];
  }

  if (isFlyer) {
    return [
      {
        label: "钻入低矮茂密的灌木或岩缝隐蔽",
        hpDelta: 0,
        daysDelta: 6,
        outcome: `精准判断！${sp.nameZh}展开巨翼难以钻进狭窄遮蔽物，盘旋两圈后飞向远方。`,
        tone: "good",
      },
      {
        label: "在开阔平地上拼命直线奔跑",
        hpDelta: -36,
        daysDelta: 2,
        outcome: `你在空旷处成了活靶子，被俯冲掠过的${sp.nameZh}狠狠撞倒。`,
        tone: "bad",
      },
      {
        label: "高举双臂大喊大叫试图威慑",
        hpDelta: -16,
        daysDelta: 3,
        outcome: "虽然暂时让它犹豫了一下，但尖喙擦肩而过还是划破了你的肩膀。",
        tone: "warn",
      },
    ];
  }

  if (isMeat) {
    return [
      {
        label: "借助下风向和复杂地形缓慢撤离，绝不转身狂奔",
        hpDelta: 0,
        daysDelta: 8,
        outcome: `教科书级避险！面对大型肉食者${sp.nameZh}，避开嗅觉上风并利用障碍物让你成功脱身。`,
        tone: "good",
      },
      {
        label: "原地装死一动不动赌它看不见你",
        hpDelta: -42,
        daysDelta: 1,
        outcome: `电影桥段害人不浅！现实中${sp.nameZh}嗅觉与视觉都很敏锐，你被重创后勉强滚进沟壑逃生。`,
        tone: "bad",
      },
      {
        label: "挥舞火把或折断木棍正面硬刚",
        hpDelta: -28,
        daysDelta: 2,
        outcome: `体型悬殊太大（${sp.sizeText || "巨型掠食者"}），你勉强逼退它半步却被尾扫擦伤。`,
        tone: "warn",
      },
    ];
  }

  if (isPlant) {
    return [
      {
        label: "绕开它的行进路线，绝不靠近幼崽与尾端",
        hpDelta: 5,
        daysDelta: 7,
        outcome: `稳妥！${sp.nameZh}虽是植食动物，但巨型体型本身就是武器；保持礼貌距离后你甚至借着它的脚步找到了水源。`,
        tone: "good",
      },
      {
        label: "凑近想摸一下背甲或合影留念",
        hpDelta: -34,
        daysDelta: 1,
        outcome: `别被“吃素”骗了！受惊的${sp.nameZh}甩动身体，差点把你直接踩扁。`,
        tone: "bad",
      },
      {
        label: "悄悄跟在兽群后方捡拾可食用植物",
        hpDelta: -10,
        daysDelta: 4,
        outcome: "虽然找到了食物，但跟得太近差点被后卫个体撞飞，受了点轻伤。",
        tone: "warn",
      },
    ];
  }

  return [
    {
      label: "放低姿态绕道观察，避免直接冲突",
      hpDelta: 0,
      daysDelta: 6,
      outcome: `${sp.nameZh}（${sp.diet}）对你保持警惕但没有追击，你顺利度过这一天。`,
      tone: "good",
    },
    {
      label: "主动靠近试探它是否温顺",
      hpDelta: -26,
      daysDelta: 2,
      outcome: "史前野生动物领地意识极强，你为好奇心付出了受伤的代价。",
      tone: "bad",
    },
    {
      label: "制造巨响把它吓跑",
      hpDelta: -12,
      daysDelta: 3,
      outcome: "虽然吓退了它，但动静引来了附近其他掠食者的注意，你不得不连夜转移营地。",
      tone: "warn",
    },
  ];
}

function pickFive(zone: EraZone): Species[] {
  const pool = species.filter((s) => zone.eras.includes(s.era));
  // Guarantee at least 1 iconic star species per run when available
  const stars = pool.filter((s) => zone.starIds.includes(s.id)).sort(() => Math.random() - 0.5);
  const chosen: Species[] = [];
  if (stars.length > 0) chosen.push(stars[0]);
  const others = pool.filter((s) => !chosen.includes(s)).sort(() => Math.random() - 0.5);
  while (chosen.length < 5 && others.length > 0) {
    chosen.push(others.shift()!);
  }
  return chosen.sort(() => Math.random() - 0.5);
}

export function SurviveView() {
  const [zone, setZone] = useState<EraZone | null>(null);
  const [encounters, setEncounters] = useState<Species[]>([]);
  const [round, setRound] = useState(0);
  const [hp, setHp] = useState(100);
  const [days, setDays] = useState(1);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [history, setHistory] = useState<Array<{ sp: Species; choice: Choice }>>([]);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  const currentSp = encounters[round] ?? null;
  const choices = useMemo(() => (currentSp ? buildChoices(currentSp) : []), [currentSp]);
  const finished = zone !== null && (hp <= 0 || round >= encounters.length);

  function startRun(selected: EraZone) {
    setZone(selected);
    setEncounters(pickFive(selected));
    setRound(0);
    setHp(100);
    setDays(1);
    setPicked(null);
    setHistory([]);
    setPosterUrl(null);
  }

  function startRandom() {
    const z = ZONES[Math.floor(Math.random() * ZONES.length)];
    startRun(z);
  }

  function choose(c: Choice) {
    if (picked || !currentSp) return;
    setPicked(c);
    setHp((prev) => Math.max(0, Math.min(100, prev + c.hpDelta)));
    setDays((prev) => prev + c.daysDelta);
    setHistory((prev) => [...prev, { sp: currentSp, choice: c }]);
  }

  function nextRound() {
    setPicked(null);
    setRound((r) => r + 1);
  }

  const rankTitle =
    hp <= 0
      ? "荣誉化石新标本"
      : hp >= 85
        ? "史前荒野传奇"
        : hp >= 50
          ? "资深时空博物学家"
          : "九死一生逃生者";

  function generateReportPoster() {
    if (!zone) return;
    const W = 900;
    const H = 1180;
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
    ctx.font = '500 24px "Noto Serif SC", serif';
    ctx.fillText(`空降纪元：${zone.name}（${zone.age}）`, 68, 224);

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
    ctx.fillRect(68, 260, W - 136, 170);
    ctx.fillStyle = "#d4a359";
    ctx.font = '700 44px "Noto Serif SC", serif';
    ctx.fillText(rankTitle, 102, 332);
    ctx.fillStyle = "#ede6d8";
    ctx.font = '500 26px "Noto Sans SC", sans-serif';
    ctx.fillText(`存活天数：第 ${days} 天    |    剩余生命：${hp} / 100    |    遭遇物种：${history.length} 种`, 102, 392);

    // Encounter list
    ctx.fillStyle = "#8f3d2c";
    ctx.font = '700 24px "Noto Serif SC", serif';
    ctx.fillText("穿越遭遇记录", 68, 492);

    let y = 538;
    history.forEach(({ sp, choice }, idx) => {
      ctx.fillStyle = "#faf7f0";
      ctx.fillRect(68, y - 30, W - 136, 98);
      ctx.strokeStyle = "rgba(34,28,23,0.12)";
      ctx.strokeRect(68, y - 30, W - 136, 98);

      ctx.fillStyle = "#221c17";
      ctx.font = '700 24px "Noto Serif SC", serif';
      ctx.fillText(`遭遇 ${idx + 1} · ${sp.nameZh}（${sp.era}）`, 90, y + 6);

      ctx.fillStyle = choice.hpDelta < 0 ? "#a62e24" : "#2f6b47";
      ctx.font = '600 20px "Noto Sans SC", sans-serif';
      const deltaTxt = `${choice.hpDelta >= 0 ? "+" : ""}${choice.hpDelta} HP · +${choice.daysDelta}天`;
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

  return (
    <article className="survive-page">
      <p className="kicker">图鉴 · 互动生存实验</p>
      <h1>穿越史前你能活几天？</h1>
      <p className="deck">
        选择一个远古纪元空降着陆，连续遭遇 5 种站内真实收录的古生物（含明星物种专属剧情）。每一次生死抉择都依据该物种的真实体型、食性与生态习性判定结果。
      </p>

      {!zone ? (
        <section className="survive-lobby">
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
          <p className="kicker">《史前生存鉴定书》 · {zone.name}</p>
          <h2 className="survive-rank">{rankTitle}</h2>
          <div className="survive-stats-row">
            <div className="survive-stat">
              <small>存活天数</small>
              <strong>第 {days} 天</strong>
            </div>
            <div className="survive-stat">
              <small>剩余生命值</small>
              <strong>{hp} / 100</strong>
            </div>
            <div className="survive-stat">
              <small>遭遇物种</small>
              <strong>{history.length} 种</strong>
            </div>
          </div>

          <ul className="survive-log">
            {history.map(({ sp, choice }, i) => (
              <li key={sp.id} className={`survive-log-item tone-${choice.tone}`}>
                <span className="survive-log-step">遭遇 {i + 1}</span>
                <Link href={`/species/${sp.id}`} className="survive-log-sp">
                  {sp.nameZh}
                </Link>
                <span className="survive-log-txt">{choice.outcome}</span>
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
              换一个纪元空投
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
      ) : currentSp ? (
        <section className="survive-stage">
          <div className="survive-hud">
            <span>
              <strong>{zone.name}</strong> · 第 {round + 1} / {encounters.length} 遭遇
            </span>
            <span>已存活 {days} 天</span>
            <span className="survive-hp">
              生命值 {hp}/100
              <span className="survive-hp-bar">
                <i style={{ width: `${hp}%` }} />
              </span>
            </span>
          </div>

          <div className="survive-encounter-card">
            <div className="survive-media">
              <img src={sceneThumbSrc(currentSp.id)} alt={currentSp.nameZh} />
              <span className="survive-era-badge">{currentSp.era}</span>
            </div>
            <div className="survive-copy">
              <p className="kicker">
                {STAR_CHOICES[currentSp.id] ? "⭐ 明星物种专属遭遇" : "前方突发遭遇"}
              </p>
              <h2>
                {currentSp.nameZh} <em lang="la">{currentSp.nameSci}</em>
              </h2>
              <p className="survive-clue">
                体型：{currentSp.sizeText || "中等体型"} · 食性：{currentSp.diet} · 分类：{currentSp.clade}
              </p>

              <div className="survive-choices">
                {choices.map((c, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(picked)}
                    className={`survive-choice-btn ${picked === c ? `picked-${c.tone}` : ""}`}
                    onClick={() => choose(c)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {picked ? (
                <div className={`survive-outcome tone-${picked.tone}`}>
                  <p>
                    <strong>
                      {picked.hpDelta > 0
                        ? `生命 +${picked.hpDelta}`
                        : picked.hpDelta < 0
                          ? `生命 ${picked.hpDelta}`
                          : "毫发无损"}
                      {" · "}存活 +{picked.daysDelta} 天
                    </strong>
                  </p>
                  <p>{picked.outcome}</p>
                  <div className="survive-outcome-actions">
                    <button type="button" className="survive-primary-btn" onClick={nextRound}>
                      {hp <= 0 || round + 1 >= encounters.length ? "查看生存鉴定书 →" : "继续探索下一程 →"}
                    </button>
                    <Link href={`/species/${currentSp.id}`} className="chip" target="_blank">
                      查看{currentSp.nameZh}档案 ↗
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
