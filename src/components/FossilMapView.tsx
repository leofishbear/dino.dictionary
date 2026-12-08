"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { orderedSpecies, sceneThumbSrc, skeletonThumbSrc, thumbSrc } from "@/lib/catalog";
import { WORLD_LAND_PATHS } from "@/lib/worldMapPaths";

type Hotspot = {
  id: string;
  name: string;
  shortName: string;
  formation: string;
  eraNote: string;
  lon: number;
  lat: number;
  matchTokens: string[];
};

const HOTSPOTS: Hotspot[] = [
  {
    id: "burgess",
    name: "加拿大西部（布尔吉斯页岩 / 阿尔伯塔）",
    shortName: "加拿大西部",
    formation: "布尔吉斯页岩 · 恐龙公园组 · 米瓜沙",
    eraNote: "寒武纪 / 泥盆纪 / 晚白垩世",
    lon: -115.5,
    lat: 51.4,
    matchTokens: ["加拿大", "布尔吉斯", "阿尔伯塔", "魁北克", "新斯科舍"],
  },
  {
    id: "us-west",
    name: "美国西部（莫里森组 / 地狱溪组 / 钦利组）",
    shortName: "美国西部",
    formation: "莫里森组 · 地狱溪组 · 钦利组 · 绿河组",
    eraNote: "二叠纪至第四纪",
    lon: -108.5,
    lat: 43.2,
    matchTokens: ["美国", "北美", "莫里森", "地狱溪", "怀俄明", "犹他", "内布拉斯加", "南达科他", "德克萨斯", "亚利桑那", "堪萨斯"],
  },
  {
    id: "us-california",
    name: "加州拉布雷亚与西部内陆海",
    shortName: "加州与内陆海",
    formation: "拉布雷亚沥青坑 · 尼奥布拉拉白垩层",
    eraNote: "晚白垩世 / 晚更新世",
    lon: -118.3,
    lat: 34.1,
    matchTokens: ["加州", "加利福尼亚", "拉布雷亚", "堪萨斯", "西部内陆海"],
  },
  {
    id: "greenland",
    name: "东格陵兰（四足动物登陆遗址）",
    shortName: "东格陵兰",
    formation: "东格陵兰晚泥盆世红层",
    eraNote: "晚泥盆世",
    lon: -23.0,
    lat: 72.5,
    matchTokens: ["格陵兰"],
  },
  {
    id: "south-america-north",
    name: "南美热带盆地（桑塔纳 / 亚马孙）",
    shortName: "巴西与亚马孙",
    formation: "桑塔纳组 · 塞雷洪组 · 佩德拉德福戈组",
    eraNote: "二叠纪 / 白垩纪 / 古新世",
    lon: -46.0,
    lat: -6.5,
    matchTokens: ["巴西", "哥伦比亚", "秘鲁", "玻利维亚"],
  },
  {
    id: "patagonia",
    name: "南美巴塔哥尼亚与潘帕斯",
    shortName: "巴塔哥尼亚",
    formation: "伊斯基瓜拉斯托组 · 乌因库尔组 · 潘帕斯层",
    eraNote: "晚三叠世至晚更新世",
    lon: -67.5,
    lat: -39.5,
    matchTokens: ["阿根廷", "巴塔哥尼亚", "智利", "乌拉圭", "南美"],
  },
  {
    id: "uk-west-europe",
    name: "不列颠与西欧（莱姆里吉斯 / 苏格兰）",
    shortName: "英国与西欧",
    formation: "侏罗纪海岸 · 东柯克顿 · 老红砂岩",
    eraNote: "埃迪卡拉纪至更新世",
    lon: -2.8,
    lat: 53.5,
    matchTokens: ["英国", "英格兰", "苏格兰", "爱尔兰", "法国", "比利时", "荷兰", "葡萄牙", "西班牙"],
  },
  {
    id: "central-europe",
    name: "中欧与北欧（索尔恩霍芬 / 挪威）",
    shortName: "德国与中北欧",
    formation: "索尔恩霍芬灰岩 · 壳灰岩海 · 奥斯陆志留系",
    eraNote: "志留纪至新近纪",
    lon: 11.2,
    lat: 49.0,
    matchTokens: ["德国", "瑞士", "意大利", "奥地利", "捷克", "波兰", "罗马尼亚", "希腊", "挪威", "爱沙尼亚", "欧洲"],
  },
  {
    id: "north-africa",
    name: "北非撒哈拉与法尤姆盆地",
    shortName: "北非与撒哈拉",
    formation: "凯姆凯姆群 · 菲祖阿塔页岩 · 法尤姆洼地",
    eraNote: "奥陶纪 / 白垩纪 / 古近纪",
    lon: 8.5,
    lat: 27.5,
    matchTokens: ["摩洛哥", "埃及", "尼日尔", "北非", "撒哈拉"],
  },
  {
    id: "east-south-africa",
    name: "东非坦达古鲁 · 卡鲁盆地 · 马达加斯加",
    shortName: "东非与南非",
    formation: "卡鲁盆地 · 坦达古鲁组 · 梅瓦拉诺组",
    eraNote: "二叠纪至全新世",
    lon: 31.5,
    lat: -22.5,
    matchTokens: ["南非", "坦桑尼亚", "马达加斯加", "津巴布韦", "纳米比亚", "赞比亚", "非洲"],
  },
  {
    id: "siberia",
    name: "俄罗斯乌拉尔与西伯利亚冻土带",
    shortName: "乌拉尔与西伯利亚",
    formation: "永久冻土带 · 乌拉尔二叠系 · 白令海峡",
    eraNote: "埃迪卡拉纪 / 二叠纪 / 更新世",
    lon: 96.0,
    lat: 63.0,
    matchTokens: ["俄罗斯", "西伯利亚", "乌拉尔", "哈萨克斯坦", "吉尔吉斯斯坦", "中亚"],
  },
  {
    id: "mongolia",
    name: "蒙古戈壁（火焰崖 / 耐梅盖特）",
    shortName: "蒙古戈壁",
    formation: "德加多克塔组 · 耐梅盖特组",
    eraNote: "晚白垩世 / 始新世 / 中新世",
    lon: 103.5,
    lat: 44.0,
    matchTokens: ["蒙古"],
  },
  {
    id: "china-north",
    name: "中国北方（辽西热河 / 内蒙古 / 山东）",
    shortName: "热河与华北",
    formation: "义县组 · 九佛堂组 · 道虎沟 · 王氏群",
    eraNote: "中侏罗世至中新世",
    lon: 120.2,
    lat: 41.3,
    matchTokens: ["辽宁", "辽西", "热河", "山东", "诸城", "内蒙古", "河北", "东北", "黑龙江", "吉林"],
  },
  {
    id: "china-south-west",
    name: "中国西南与西北（澄江 / 曲靖 / 自贡 / 新疆）",
    shortName: "澄江自贡与新疆",
    formation: "澄江生物群 · 潇湘动物群 · 沙溪庙组 · 禄丰组 · 石树沟组",
    eraNote: "寒武纪至更新世",
    lon: 103.8,
    lat: 29.0,
    matchTokens: ["云南", "澄江", "曲靖", "四川", "自贡", "禄丰", "新疆", "准噶尔", "甘肃", "广东", "广西", "贵州", "江西", "河南"],
  },
  {
    id: "south-asia",
    name: "南亚古特提斯海沿岸（巴基斯坦 / 印度）",
    shortName: "巴基斯坦与南亚",
    formation: "库尔达纳组（古鲸摇篮）",
    eraNote: "早始新世",
    lon: 72.5,
    lat: 32.5,
    matchTokens: ["巴基斯坦", "印度"],
  },
  {
    id: "oceania",
    name: "大洋洲（埃迪卡拉山 / 澳大利亚 / 新西兰）",
    shortName: "澳大利亚与新西兰",
    formation: "埃迪卡拉山 · 温顿组 · 纳拉库特洞穴",
    eraNote: "埃迪卡拉纪 / 白垩纪 / 第四纪",
    lon: 138.6,
    lat: -29.5,
    matchTokens: ["澳大利亚", "澳洲", "新西兰"],
  },
  {
    id: "antarctica",
    name: "南极洲（横贯南极山脉）",
    shortName: "南极洲",
    formation: "汉森组 · 弗雷蒙德组",
    eraNote: "泥盆纪 / 三叠纪 / 早侏罗世",
    lon: 158.0,
    lat: -77.5,
    matchTokens: ["南极"],
  },
  {
    id: "global-ocean",
    name: "古大洋与全球温暖海域",
    shortName: "古大洋海域",
    formation: "泛大洋 · 特提斯海 · 新近纪暖海",
    eraNote: "寒武纪至全新世",
    lon: -38.0,
    lat: 16.0,
    matchTokens: ["全球", "海域", "海洋", "大洋", "特提斯"],
  },
];

function lonToX(lon: number): number {
  return ((lon + 180) / 360) * 1000;
}

function latToY(lat: number): number {
  return ((90 - lat) / 180) * 500;
}

type PaleoEpoch = {
  id: string;
  ma: number;
  label: string;
  subtitle: string;
  fact: string;
  shapes: Array<{ d: string; label?: string; lx?: number; ly?: number }>;
  eras?: string[];
  bridges?: Array<{ x1: number; y1: number; x2: number; y2: number; label: string }>;
  ancientPins?: Array<{ id: string; name: string; x: number; y: number }>;
};

const PALEO_EPOCHS: PaleoEpoch[] = [
  {
    id: "modern",
    ma: 0,
    label: "现代板块（0 Ma）",
    subtitle: "现代七大洲分布与全站 18 处核心化石产地",
    fact: "拖动下方滑块可倒回 3.7 亿年前，亲眼看到今天隔海相望的化石产地当年如何拼成一整块超级大陆。",
    shapes: [],
  },
  {
    id: "cretaceous",
    ma: 90,
    eras: ["白垩纪"],
    ancientPins: [
      { id: "tyrannosaurus-rex", name: "暴龙", x: 205, y: 142 },
      { id: "argentinosaurus-huinculensis", name: "阿根廷龙", x: 318, y: 382 },
      { id: "spinosaurus-aegyptiacus", name: "棘龙", x: 495, y: 262 },
      { id: "mosasaurus-hoffmannii", name: "沧龙", x: 425, y: 170 },
      { id: "shantungosaurus-giganteus", name: "山东龙", x: 748, y: 168 },
    ],
    label: "晚白垩世（90 Ma）",
    subtitle: "大西洋扩张、西部内陆海贯穿北美、印度板块向北疾驰",
    fact: "此时沧龙与蛇颈龙畅游在横贯北美的「西部内陆海」与宽阔的特提斯洋中；南美与非洲刚刚分离，南北半球恐龙各自独立演化。",
    shapes: [
      { d: "M 135 90 Q 225 65 280 120 Q 250 185 205 215 Q 155 180 135 90 Z", label: "劳亚西陆", lx: 198, ly: 148 },
      { d: "M 285 95 Q 355 85 375 155 Q 335 205 280 190 Z", label: "劳亚东陆", lx: 325, ly: 148 },
      { d: "M 455 75 Q 690 55 815 115 Q 845 195 750 225 Q 605 210 475 185 Q 435 135 455 75 Z", label: "欧亚大陆", lx: 645, ly: 145 },
      { d: "M 275 265 Q 345 255 375 345 Q 345 430 295 435 Q 255 360 275 265 Z", label: "南美洲", lx: 318, ly: 345 },
      { d: "M 445 225 Q 555 210 590 295 Q 560 390 495 395 Q 435 320 445 225 Z", label: "非洲", lx: 515, ly: 305 },
      { d: "M 635 305 Q 680 295 695 345 Q 665 375 630 355 Z", label: "印度板块↗", lx: 662, ly: 338 },
      { d: "M 745 335 Q 845 325 865 395 Q 815 435 745 405 Z", label: "澳大利亚", lx: 805, ly: 380 },
      { d: "M 365 442 Q 520 422 695 445 Q 660 478 405 478 Z", label: "南极洲", lx: 530, ly: 462 },
    ],
    bridges: [
      { x1: 278, y1: 155, x2: 288, y2: 155, label: "西部内陆海" },
      { x1: 590, y1: 255, x2: 710, y2: 240, label: "特提斯洋" },
    ],
  },
  {
    id: "pangaea",
    ma: 250,
    eras: ["二叠纪", "三叠纪"],
    ancientPins: [
      { id: "dimetrodon-limbatus", name: "异齿龙", x: 375, y: 210 },
      { id: "lystrosaurus-murrayi", name: "水龙兽", x: 515, y: 342 },
      { id: "inostrancevia-alexandri", name: "丽齿兽", x: 545, y: 138 },
      { id: "plateosaurus-engelhardti", name: "板龙", x: 465, y: 172 },
      { id: "eoraptor-lunensis", name: "始盗龙", x: 365, y: 358 },
    ],
    label: "盘古超级大陆（250 Ma）",
    subtitle: "二叠纪末至三叠纪：几乎所有陆地拼接成一块「C」形超级大陆",
    fact: "化石铁证：陆生动物水龙兽（Lystrosaurus）无法横渡大洋，但它的化石同时出现在南非、印度与南极洲——正因为 2.5 亿年前这三块大陆严丝合缝地连在盘古大陆南部！",
    shapes: [
      { d: "M 330 85 Q 520 48 675 95 Q 725 145 640 185 Q 520 198 465 245 Q 540 275 660 285 Q 745 335 675 415 Q 525 462 365 425 Q 290 365 310 265 Q 275 185 330 85 Z", label: "盘古超级大陆 (PANGAEA)", lx: 465, ly: 235 },
      { d: "M 695 155 Q 775 135 815 185 Q 780 235 715 215 Z", label: "华北/华南微陆块", lx: 758, ly: 186 },
    ],
    bridges: [
      { x1: 455, y1: 325, x2: 565, y2: 355, label: "水龙兽化石带（南非↔印度↔南极连通）" },
      { x1: 430, y1: 175, x2: 555, y2: 155, label: "盘古陆桥（合弓纲与早期恐龙自由迁徙）" },
    ],
  },
  {
    id: "devonian",
    ma: 370,
    eras: ["泥盆纪", "志留纪", "石炭纪"],
    ancientPins: [
      { id: "dunkleosteus-terrelli", name: "邓氏鱼", x: 320, y: 222 },
      { id: "tiktaalik-roseae", name: "提塔利克鱼", x: 425, y: 192 },
      { id: "ichthyostega-stensioei", name: "鱼石螈", x: 465, y: 210 },
      { id: "arthropleura-armata", name: "节胸蜈蚣", x: 375, y: 242 },
    ],
    label: "晚泥盆世（370 Ma）",
    subtitle: "劳俄大陆与冈瓦纳大陆隔古雷克洋相望，脊椎动物首次登上陆地",
    fact: "东格陵兰、苏格兰与加拿大魁北克当时同处赤道附近的「劳俄大陆」（老红砂岩大陆），因此提塔利克鱼与鱼石螈化石密集分布在这片热带红层中。",
    shapes: [
      { d: "M 265 165 Q 430 135 515 195 Q 495 260 365 268 Q 255 245 265 165 Z", label: "劳俄大陆（赤道红层）", lx: 385, ly: 210 },
      { d: "M 575 115 Q 695 100 735 165 Q 680 205 590 185 Z", label: "西伯利亚板块", lx: 655, ly: 152 },
      { d: "M 340 305 Q 560 285 735 335 Q 765 425 620 465 Q 410 470 315 395 Z", label: "冈瓦纳超级大陆", lx: 535, ly: 385 },
    ],
    bridges: [
      { x1: 385, y1: 235, x2: 455, y2: 225, label: "四足动物登陆赤道带" },
    ],
  },
];

export function FossilMapView() {
  const [activeId, setActiveId] = useState<string>("china-north");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [cardMedia, setCardMedia] = useState<"scene" | "plate" | "skeleton">("scene");
  const [paleoIdx, setPaleoIdx] = useState<number>(0);
  const paleo = PALEO_EPOCHS[paleoIdx] ?? PALEO_EPOCHS[0];
  const [eraFilter, setEraFilter] = useState<string>("");

  const hotspotCounts = useMemo(() => {
    const map = new Map<string, typeof orderedSpecies>();
    for (const h of HOTSPOTS) {
      const matched = orderedSpecies.filter((s) =>
        h.matchTokens.some(
          (tok) =>
            s.distribution.includes(tok) ||
            s.intro.includes(tok) ||
            s.details.discovery.includes(tok),
        ),
      );
      map.set(h.id, matched);
    }
    return map;
  }, []);

  const currentSpot = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[0];
  const rawList = hotspotCounts.get(currentSpot.id) ?? [];
  const spotEras = useMemo(
    () => Array.from(new Set(rawList.map((s) => s.era))),
    [rawList],
  );
  const currentList = useMemo(() => {
    if (paleoIdx > 0 && paleo.eras && paleo.eras.length > 0) {
      return orderedSpecies.filter((s) => paleo.eras!.includes(s.era));
    }
    return eraFilter ? rawList.filter((s) => s.era === eraFilter) : rawList;
  }, [rawList, eraFilter, paleoIdx, paleo]);

  const hoveredSpot = hoverId ? HOTSPOTS.find((h) => h.id === hoverId) : null;

  function selectSpot(id: string) {
    setActiveId(id);
    setEraFilter("");
  }

  return (
    <article>
      <p className="kicker">图鉴 · 产地</p>
      <h1>全球化石产地分布地图</h1>
      <p className="deck">
        基于 Natural Earth 真实海岸线绘制的博物志地图。点击世界各地 {HOTSPOTS.length} 处著名化石宝库与经典地层，探索跨越 6 亿年的 {orderedSpecies.length} 种古生物。
      </p>

            <div className="paleo-bar" aria-label="板块漂移地质年代切换">
        <div className="paleo-bar-head">
          <div>
            <strong>板块漂移视图：{paleo.label}</strong>
            <span className="paleo-sub">{paleo.subtitle}</span>
          </div>
          <div className="paleo-btns">
            {PALEO_EPOCHS.map((ep, idx) => (
              <button
                key={ep.id}
                type="button"
                className={`chip ${idx === paleoIdx ? "is-active" : ""}`}
                onClick={() => setPaleoIdx(idx)}
              >
                {ep.ma === 0 ? "现代" : `${ep.ma} Ma`}
              </button>
            ))}
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={PALEO_EPOCHS.length - 1}
          step={1}
          value={paleoIdx}
          onChange={(e) => setPaleoIdx(Number(e.target.value))}
          className="paleo-range"
          aria-label="拖动回溯古大陆板块位置"
        />
        <p className="paleo-fact">{paleo.fact}</p>
      </div>

      <div className="map-stage" style={{ position: "relative" }}>
        <svg
          className="fossil-svg"
          viewBox="0 0 1000 500"
          role="img"
          aria-label="全球著名古生物化石产地高精度分布交互地图"
          style={{ width: "100%", height: "auto", display: "block", borderRadius: "6px" }}
        >
          <defs>
            <radialGradient id="oceanGrad" cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#e6ecea" />
              <stop offset="65%" stopColor="#dce4e2" />
              <stop offset="100%" stopColor="#d1dbd8" />
            </radialGradient>
            <filter id="landShadow" x="-2%" y="-2%" width="104%" height="104%">
              <feDropShadow dx="0" dy="1.2" stdDeviation="1.4" floodColor="#5b5243" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Ocean background & double archival atlas frame */}
          <rect x="0" y="0" width="1000" height="500" fill="url(#oceanGrad)" rx="6" />
          <rect x="6" y="6" width="988" height="488" fill="none" stroke="rgba(45,42,36,0.22)" strokeWidth="1" rx="3" />
          <rect x="10" y="10" width="980" height="480" fill="none" stroke="rgba(45,42,36,0.12)" strokeWidth="0.6" />

          {/* Latitude graticules & labels */}
          {[
            { lat: 60, label: "60°N" },
            { lat: 30, label: "30°N" },
            { lat: 0, label: "0°" },
            { lat: -30, label: "30°S" },
            { lat: -60, label: "60°S" },
          ].map(({ lat, label }) => {
            const y = latToY(lat);
            return (
              <g key={label}>
                <line
                  x1="10"
                  y1={y}
                  x2="990"
                  y2={y}
                  stroke={lat === 0 ? "rgba(110, 65, 45, 0.25)" : "rgba(45, 42, 36, 0.1)"}
                  strokeWidth={lat === 0 ? "0.9" : "0.7"}
                  strokeDasharray={lat === 0 ? "6 4" : "3 4"}
                />
                <text x="16" y={y - 3} fontSize="8.5" fill="rgba(45,42,36,0.48)" fontFamily="serif">
                  {label}
                </text>
              </g>
            );
          })}

          {/* Longitude graticules & labels */}
          {[
            { lon: -120, label: "120°W" },
            { lon: -60, label: "60°W" },
            { lon: 0, label: "0°" },
            { lon: 60, label: "60°E" },
            { lon: 120, label: "120°E" },
          ].map(({ lon, label }) => {
            const x = lonToX(lon);
            return (
              <g key={label}>
                <line
                  x1={x}
                  y1="10"
                  x2={x}
                  y2="490"
                  stroke="rgba(45, 42, 36, 0.09)"
                  strokeWidth="0.7"
                  strokeDasharray="3 4"
                />
                <text x={x + 4} y="22" fontSize="8.5" fill="rgba(45,42,36,0.48)" fontFamily="serif">
                  {label}
                </text>
              </g>
            );
          })}

          {/* Modern Natural Earth vectors vs. Paleogeographic supercontinent reconstruction */}
          {paleoIdx === 0 ? (
            <g fill="#dfd4be" stroke="#9e8f75" strokeWidth="0.85" strokeLinejoin="round" filter="url(#landShadow)">
              {WORLD_LAND_PATHS.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>
          ) : (
            <g>
              <g fill="#d5c6a8" stroke="#8c7a5b" strokeWidth="1.2" filter="url(#landShadow)">
                {paleo.shapes.map((sh, i) => (
                  <path key={i} d={sh.d} />
                ))}
              </g>
              {paleo.shapes.map((sh, i) =>
                sh.label && sh.lx && sh.ly ? (
                  <text
                    key={`lbl-${i}`}
                    x={sh.lx}
                    y={sh.ly}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="#3a3026"
                    fontFamily="serif"
                  >
                    {sh.label}
                  </text>
                ) : null,
              )}
              {paleo.bridges?.map((br, i) => (
                <g key={`br-${i}`}>
                  <line
                    x1={br.x1}
                    y1={br.y1}
                    x2={br.x2}
                    y2={br.y2}
                    stroke="#8f3d2c"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                  <circle cx={br.x1} cy={br.y1} r="4" fill="#8f3d2c" />
                  <circle cx={br.x2} cy={br.y2} r="4" fill="#8f3d2c" />
                  <text
                    x={(br.x1 + br.x2) / 2}
                    y={Math.min(br.y1, br.y2) - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#8f3d2c"
                    fontFamily="serif"
                  >
                    {br.label}
                  </text>
                </g>
              ))}
              {paleo.ancientPins?.map((pin) => (
                <a key={pin.id} href={`/species/${pin.id}`}>
                  <g transform={`translate(${pin.x}, ${pin.y})`} style={{ cursor: "pointer" }}>
                    <circle r="7" fill="#8f3d2c" stroke="#f3eee4" strokeWidth="1.8" />
                    <rect x="9" y="-10" width={pin.name.length * 10 + 12} height="20" rx="3" fill="rgba(34,28,23,0.86)" />
                    <text x="15" y="3.5" fontSize="9.5" fill="#f3eee4" fontFamily="serif">
                      {pin.name}
                    </text>
                  </g>
                </a>
              ))}
            </g>
          )}

          {/* Vintage cartographic compass rose (bottom-left) */}
          <g transform="translate(64, 434)" opacity="0.58">
            <circle r="22" fill="rgba(243,238,228,0.65)" stroke="#6d5f4b" strokeWidth="0.8" />
            <circle r="17" fill="none" stroke="#6d5f4b" strokeWidth="0.4" strokeDasharray="2 2" />
            <polygon points="0,-16 3.5,-3.5 0,-5 -3.5,-3.5" fill="#8f3d2c" />
            <polygon points="0,16 3.5,3.5 0,5 -3.5,3.5" fill="#6d5f4b" />
            <polygon points="16,0 3.5,-3.5 5,0 3.5,3.5" fill="#6d5f4b" />
            <polygon points="-16,0 -3.5,-3.5 -5,0 -3.5,3.5" fill="#6d5f4b" />
            <text y="-18.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#8f3d2c" fontFamily="serif">
              N
            </text>
            <text y="23.5" textAnchor="middle" fontSize="6.5" fill="#6d5f4b" fontFamily="serif">
              S
            </text>
            <text x="20" y="2.5" textAnchor="start" fontSize="6.5" fill="#6d5f4b" fontFamily="serif">
              E
            </text>
            <text x="-20" y="2.5" textAnchor="end" fontSize="6.5" fill="#6d5f4b" fontFamily="serif">
              W
            </text>
          </g>

          {/* Map title plate & legend (bottom-right) */}
          <g transform="translate(778, 452)" opacity="0.82">
            <rect width="202" height="30" rx="3" fill="rgba(243,238,228,0.88)" stroke="rgba(110,95,75,0.35)" strokeWidth="0.8" />
            <circle cx="14" cy="15" r="5" fill="#8f3d2c" stroke="#f3eee4" strokeWidth="1.2" />
            <text x="24" y="18" fontSize="9.5" fill="#2d2620">当前产地</text>
            <circle cx="82" cy="15" r="4.5" fill="#2f4d3a" stroke="#f3eee4" strokeWidth="1.2" />
            <text x="92" y="18" fontSize="9.5" fill="#2d2620">著名化石产地（数字为收录种数）</text>
          </g>

          {/* Interactive fossil hotspot pins (shown on modern plate view) */}
          {paleoIdx === 0 && HOTSPOTS.map((h) => {
            const count = hotspotCounts.get(h.id)?.length ?? 0;
            const isActive = h.id === activeId;
            const isHover = h.id === hoverId;
            const x = lonToX(h.lon);
            const y = latToY(h.lat);
            const r = isActive ? 12.5 : isHover ? 11 : Math.min(10.5, 7.5 + Math.sqrt(count) * 0.45);
            return (
              <g
                key={h.id}
                className="map-pin"
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                onClick={() => selectSpot(h.id)}
                onMouseEnter={() => setHoverId(h.id)}
                onMouseLeave={() => setHoverId((cur) => (cur === h.id ? null : cur))}
                style={{ cursor: "pointer" }}
              >
                {isActive ? (
                  <>
                    <circle r="22" fill="rgba(143, 61, 44, 0.14)" />
                    <circle r="16.5" fill="rgba(143, 61, 44, 0.24)" />
                  </>
                ) : isHover ? (
                  <circle r="15.5" fill="rgba(47, 77, 58, 0.2)" />
                ) : null}
                <circle
                  r={r}
                  fill={isActive ? "#8f3d2c" : isHover ? "#235347" : "#2f4d3a"}
                  stroke="#f8f4eb"
                  strokeWidth="2"
                />
                <text
                  y="3.4"
                  textAnchor="middle"
                  fontSize={isActive ? "10" : "8.8"}
                  fontWeight="700"
                  fill="#f8f4eb"
                >
                  {count}
                </text>
              </g>
            );
          })}

          {/* Crisp SVG hover tooltip */}
          {hoveredSpot ? (() => {
            const hx = lonToX(hoveredSpot.lon);
            const hy = latToY(hoveredSpot.lat);
            const boxW = 216;
            const boxH = 44;
            const tx = hx + 16 + boxW > 988 ? hx - boxW - 14 : hx + 14;
            const ty = Math.max(16, Math.min(440, hy - 22));
            const cnt = hotspotCounts.get(hoveredSpot.id)?.length ?? 0;
            return (
              <g transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`} style={{ pointerEvents: "none" }}>
                <rect width={boxW} height={boxH} rx="4" fill="#231f1b" fillOpacity="0.93" stroke="#d9ceb9" strokeWidth="0.8" />
                <text x="10" y="18" fontSize="11" fontWeight="600" fill="#f7f2e7">
                  {hoveredSpot.shortName} · {cnt} 种
                </text>
                <text x="10" y="34" fontSize="9.2" fill="#d3c7b4">
                  {hoveredSpot.formation.slice(0, 22)}
                </text>
              </g>
            );
          })() : null}
        </svg>

        <div className="facet-options" role="group" aria-label="快速切换化石产地" style={{ marginTop: "0.9rem" }}>
          {HOTSPOTS.map((h) => (
            <button
              key={h.id}
              type="button"
              className="chip"
              aria-current={h.id === activeId ? "true" : undefined}
              onClick={() => selectSpot(h.id)}
            >
              {h.shortName} ({hotspotCounts.get(h.id)?.length ?? 0})
            </button>
          ))}
        </div>
      </div>

      <section className="map-results">
        <div className="map-results-head">
          <div>
            <h2>{paleoIdx > 0 ? `${paleo.label} · 同期代表古生物` : currentSpot.name}</h2>
            <p className="map-results-meta">
              代表地层：{currentSpot.formation} · 时代：{currentSpot.eraNote} · 共 {currentList.length} 种
            </p>
          </div>
          <div className="view-switch" role="group" aria-label="切换卡片图片">
            <button
              type="button"
              className="view-btn"
              aria-pressed={cardMedia === "scene"}
              onClick={() => setCardMedia("scene")}
            >
              生态图
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={cardMedia === "plate"}
              onClick={() => setCardMedia("plate")}
            >
              侧视图
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={cardMedia === "skeleton"}
              onClick={() => setCardMedia("skeleton")}
            >
              骨骼图
            </button>
          </div>
        </div>

        {spotEras.length > 1 ? (
          <div className="facet-options" role="group" aria-label="按地质时代筛选该产地" style={{ marginTop: "0.75rem" }}>
            <button
              type="button"
              className="chip"
              aria-current={!eraFilter ? "true" : undefined}
              onClick={() => setEraFilter("")}
            >
              全部时代 ({rawList.length})
            </button>
            {spotEras.map((era) => (
              <button
                key={era}
                type="button"
                className="chip"
                aria-current={eraFilter === era ? "true" : undefined}
                onClick={() => setEraFilter(era)}
              >
                {era} ({rawList.filter((s) => s.era === era).length})
              </button>
            ))}
          </div>
        ) : null}

        <ul className="plate-grid" style={{ marginTop: "1rem" }}>
          {currentList.map((item) => (
            <li key={item.id}>
              <Link className="plate-card" data-era={item.era} href={`/species/${item.id}`}>
                <div className="plate-card-media" aria-hidden="true">
                  <img
                    src={cardMedia === "scene" ? sceneThumbSrc(item.id) : cardMedia === "skeleton" ? skeletonThumbSrc(item.id) : thumbSrc(item.id)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="plate-card-body">
                  <span className="plate-card-zh">{item.nameZh}</span>
                  <span className="plate-card-sci" lang="la">
                    {item.nameSci}
                  </span>
                  <span className="plate-card-meta">
                    {item.era} · {item.diet} · {item.distribution}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
