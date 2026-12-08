"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { orderedSpecies, sceneThumbSrc, thumbSrc } from "@/lib/catalog";

type Hotspot = {
  id: string;
  name: string;
  formation: string;
  eraNote: string;
  x: number;
  y: number;
  matchTokens: string[];
};

const HOTSPOTS: Hotspot[] = [
  {
    id: "burgess",
    name: "加拿大西部（布尔吉斯页岩 / 阿尔伯塔）",
    formation: "布尔吉斯页岩 · 恐龙公园组",
    eraNote: "寒武纪 / 晚白垩世",
    x: 185,
    y: 122,
    matchTokens: ["加拿大"],
  },
  {
    id: "north-america",
    name: "美国西部（莫里森组 / 地狱溪组）",
    formation: "莫里森组 · 地狱溪组 · 钦利组",
    eraNote: "泥盆纪至白垩纪",
    x: 205,
    y: 175,
    matchTokens: ["美国", "北美"],
  },
  {
    id: "patagonia",
    name: "南美洲（巴塔哥尼亚 / 月谷）",
    formation: "伊斯基瓜拉斯托组 · 乌因库尔组",
    eraNote: "晚三叠世 / 白垩纪",
    x: 295,
    y: 358,
    matchTokens: ["阿根廷", "巴西", "南美"],
  },
  {
    id: "uk-europe",
    name: "欧洲（莱姆里吉斯 / 索伦霍芬）",
    formation: "侏罗纪海岸 · 索伦霍芬灰岩",
    eraNote: "三叠纪至白垩纪",
    x: 472,
    y: 132,
    matchTokens: ["英国", "德国", "法国", "荷兰", "比利时", "欧洲"],
  },
  {
    id: "north-africa",
    name: "北非（凯姆凯姆河群 / 撒哈拉）",
    formation: "凯姆凯姆群 · 埃尔哈兹组",
    eraNote: "泥盆纪 / 白垩纪",
    x: 475,
    y: 222,
    matchTokens: ["埃及", "摩洛哥", "尼日尔", "北非"],
  },
  {
    id: "east-south-africa",
    name: "东非与南非（坦达古鲁 / 卡鲁盆地）",
    formation: "坦达古鲁组 · 艾略特组",
    eraNote: "晚三叠世 / 侏罗纪",
    x: 548,
    y: 312,
    matchTokens: ["坦桑尼亚", "南非", "非洲"],
  },
  {
    id: "siberia",
    name: "西伯利亚冻土带（欧亚北方）",
    formation: "更新世永久冻土带",
    eraNote: "第四纪 · 更新世",
    x: 700,
    y: 95,
    matchTokens: ["俄罗斯", "西伯利亚"],
  },
  {
    id: "mongolia",
    name: "蒙古戈壁（火焰崖 / 耐梅盖特）",
    formation: "德加多克塔组 · 耐梅盖特组",
    eraNote: "晚白垩世",
    x: 718,
    y: 158,
    matchTokens: ["蒙古"],
  },
  {
    id: "china-northeast",
    name: "中国东北与山东（热河生物群 / 诸城）",
    formation: "义县组 · 九佛堂组 · 王氏群",
    eraNote: "晚侏罗世至更新世",
    x: 780,
    y: 176,
    matchTokens: ["中国", "辽宁", "山东", "热河", "东北"],
  },
  {
    id: "china-southwest",
    name: "中国西南与新疆（自贡 / 禄丰 / 五彩湾）",
    formation: "沙溪庙组 · 禄丰组 · 石树沟组",
    eraNote: "早至晚侏罗世",
    x: 726,
    y: 205,
    matchTokens: ["中国", "四川", "云南", "新疆", "广东", "甘肃"],
  },
  {
    id: "antarctica",
    name: "南极洲（汉森组）",
    formation: "横贯南极山脉汉森组",
    eraNote: "早侏罗世",
    x: 540,
    y: 446,
    matchTokens: ["南极"],
  },
  {
    id: "global-ocean",
    name: "古大洋与全球温暖海域",
    formation: "泛大洋 / 特提斯海 / 新近纪暖海",
    eraNote: "寒武纪至新近纪",
    x: 382,
    y: 268,
    matchTokens: ["全球", "海域", "海洋", "荷兰", "英国", "加拿大"],
  },
];

export function FossilMapView() {
  const [activeId, setActiveId] = useState<string>("china-northeast");
  const [cardMedia, setCardMedia] = useState<"scene" | "plate">("scene");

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
  const currentList = hotspotCounts.get(currentSpot.id) ?? [];

  return (
    <article>
      <p className="kicker">图鉴 · 产地</p>
      <h1>全球化石产地分布地图</h1>
      <p className="deck">
        点击地图上的著名化石产地与经典地层，探索分布在世界各地的 {orderedSpecies.length} 种古生物。
      </p>

      <div className="map-stage">
        <svg
          className="fossil-svg"
          viewBox="0 0 960 480"
          role="img"
          aria-label="全球著名古生物化石产地分布交互地图"
        >
          <rect x="0" y="0" width="960" height="480" fill="#ebe4d5" rx="6" />
          {/* Subtle graticule lines */}
          {[96, 192, 288, 384].map((y) => (
            <line key={y} x1="0" y1={y} x2="960" y2={y} stroke="rgba(34,28,23,0.08)" strokeDasharray="4 4" />
          ))}
          {[160, 320, 480, 640, 800].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="480" stroke="rgba(34,28,23,0.08)" strokeDasharray="4 4" />
          ))}

          {/* Simplified archival world continent silhouettes */}
          <g fill="#d9ceb9" stroke="#b9ab90" strokeWidth="1.2">
            {/* North America */}
            <path d="M90,78 L165,68 L268,78 L286,120 L256,168 L228,198 L208,235 L186,232 L162,192 L124,158 L84,116 Z" />
            {/* Greenland */}
            <path d="M312,48 L368,42 L378,86 L336,98 Z" />
            {/* South America */}
            <path d="M236,248 L296,248 L342,292 L322,366 L288,418 L264,408 L260,340 L234,286 Z" />
            {/* Europe */}
            <path d="M432,88 L508,74 L548,96 L536,144 L486,158 L442,152 L434,118 Z" />
            {/* Africa */}
            <path d="M436,174 L516,172 L566,214 L582,272 L538,358 L494,364 L468,290 L428,236 Z" />
            {/* Asia */}
            <path d="M542,76 L720,62 L846,96 L838,162 L796,222 L738,246 L678,242 L614,226 L562,186 L538,140 Z" />
            {/* Australia */}
            <path d="M748,312 L836,304 L858,358 L818,392 L752,374 Z" />
            {/* Antarctica */}
            <path d="M250,452 L710,452 L690,470 L270,470 Z" />
          </g>

          {/* Hotspot pins */}
          {HOTSPOTS.map((h) => {
            const count = hotspotCounts.get(h.id)?.length ?? 0;
            const isActive = h.id === activeId;
            return (
              <g
                key={h.id}
                className="map-pin"
                transform={`translate(${h.x}, ${h.y})`}
                onClick={() => setActiveId(h.id)}
                style={{ cursor: "pointer" }}
              >
                {isActive ? (
                  <circle r="19" fill="rgba(143, 61, 44, 0.22)" />
                ) : null}
                <circle
                  r={isActive ? 11 : 8.5}
                  fill={isActive ? "#8f3d2c" : "#3e4d38"}
                  stroke="#f3eee4"
                  strokeWidth="2"
                />
                <text
                  y="3.5"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#f3eee4"
                >
                  {count}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="facet-options" role="group" aria-label="快速切换化石产地" style={{ marginTop: "0.9rem" }}>
          {HOTSPOTS.map((h) => (
            <button
              key={h.id}
              type="button"
              className="chip"
              aria-current={h.id === activeId ? "true" : undefined}
              onClick={() => setActiveId(h.id)}
            >
              {h.name.split("（")[0]} ({hotspotCounts.get(h.id)?.length ?? 0})
            </button>
          ))}
        </div>
      </div>

      <section className="map-results">
        <div className="map-results-head">
          <div>
            <h2>{currentSpot.name}</h2>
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
          </div>
        </div>

        <ul className="plate-grid" style={{ marginTop: "1rem" }}>
          {currentList.map((item) => (
            <li key={item.id}>
              <Link className="plate-card" data-era={item.era} href={`/species/${item.id}`}>
                <div className="plate-card-media" aria-hidden="true">
                  <img
                    src={cardMedia === "scene" ? sceneThumbSrc(item.id) : thumbSrc(item.id)}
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
