"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { orderedSpecies, sceneThumbSrc, skeletonThumbSrc, thumbSrc } from "@/lib/catalog";
import { PALEO_EPOCHS, TECTONIC_PLATES, type PaleoEpochConfig, type PlateId, type PlateTransform } from "@/lib/tectonicPlates";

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

// Chronological order: 370 Ma (ancient) -> 0 Ma (modern) for intuitive left-to-right timeline & animation
const CHRONO_EPOCHS: PaleoEpochConfig[] = [...PALEO_EPOCHS].sort((a, b) => b.ma - a.ma);
const MAX_MA = CHRONO_EPOCHS[0].ma; // 370

function lonToX(lon: number): number {
  return ((lon + 180) / 360) * 1000;
}

function latToY(lat: number): number {
  return ((90 - lat) / 180) * 500;
}

/** Linearly interpolate plate transforms at any continuous geological age (0..370 Ma). */
function interpolateTransform(plateId: PlateId, ma: number): PlateTransform {
  if (ma >= CHRONO_EPOCHS[0].ma) return CHRONO_EPOCHS[0].transforms[plateId];
  if (ma <= 0) return CHRONO_EPOCHS[CHRONO_EPOCHS.length - 1].transforms[plateId];

  for (let i = 0; i < CHRONO_EPOCHS.length - 1; i++) {
    const older = CHRONO_EPOCHS[i];
    const younger = CHRONO_EPOCHS[i + 1];
    if (ma <= older.ma && ma >= younger.ma) {
      const span = older.ma - younger.ma;
      const t = span > 0 ? (older.ma - ma) / span : 0;
      const a = older.transforms[plateId];
      const b = younger.transforms[plateId];
      return {
        dx: a.dx + (b.dx - a.dx) * t,
        dy: a.dy + (b.dy - a.dy) * t,
        rot: a.rot + (b.rot - a.rot) * t,
      };
    }
  }
  return { dx: 0, dy: 0, rot: 0 };
}

/** Find the closest epoch keyframe for a given continuous Ma. */
function nearestEpoch(ma: number): PaleoEpochConfig {
  let best = CHRONO_EPOCHS[CHRONO_EPOCHS.length - 1];
  let bestDiff = Math.abs(ma - best.ma);
  for (const ep of CHRONO_EPOCHS) {
    const diff = Math.abs(ma - ep.ma);
    if (diff < bestDiff) {
      best = ep;
      bestDiff = diff;
    }
  }
  return best;
}

export function FossilMapView() {
  const [activeId, setActiveId] = useState<string>("china-north");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [cardMedia, setCardMedia] = useState<"scene" | "plate" | "skeleton">("scene");
  // sliderVal goes 0 (370 Ma ancient) -> 370 (0 Ma modern) so dragging right moves forward in time
  const [driftMa, setDriftMa] = useState<number>(0);
  const [driftPlaying, setDriftPlaying] = useState<boolean>(false);
  const [eraFilter, setEraFilter] = useState<string>("");

  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  const isModern = driftMa < 1;
  const paleo = useMemo(() => nearestEpoch(driftMa), [driftMa]);
  const showEpochOverlays = !isModern && Math.abs(driftMa - paleo.ma) <= 22;

  useEffect(() => {
    if (!driftPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
      return;
    }

    // Smooth continuous drift from 370 Ma -> 0 Ma over ~8.5 seconds (43.5 Ma / sec)
    const speedMaPerSec = 44;
    const tick = (ts: number) => {
      if (lastTsRef.current === null) {
        lastTsRef.current = ts;
      }
      const dt = Math.min(0.08, (ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      setDriftMa((prev) => {
        const next = prev - speedMaPerSec * dt;
        if (next <= 0) {
          setDriftPlaying(false);
          return 0;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [driftPlaying]);

  function toggleDriftPlay() {
    if (driftPlaying) {
      setDriftPlaying(false);
      return;
    }
    setHoverId(null);
    if (driftMa <= 2) {
      setDriftMa(MAX_MA);
    }
    setDriftPlaying(true);
  }

  function jumpToEpoch(ma: number) {
    setDriftPlaying(false);
    setHoverId(null);
    setDriftMa(ma);
  }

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
    if (!isModern && paleo.eras && paleo.eras.length > 0) {
      return orderedSpecies.filter((s) => paleo.eras.includes(s.era));
    }
    return eraFilter ? rawList.filter((s) => s.era === eraFilter) : rawList;
  }, [rawList, eraFilter, isModern, paleo]);

  const hoveredSpot = isModern && hoverId ? HOTSPOTS.find((h) => h.id === hoverId) : null;

  function selectSpot(id: string) {
    setDriftPlaying(false);
    setDriftMa(0);
    setActiveId(id);
    setEraFilter("");
  }

  const displayMa = Math.round(driftMa);
  const sliderProgress = MAX_MA - driftMa; // 0 = 370 Ma (left), 370 = 0 Ma (right)

  return (
    <article>
      <p className="kicker">图鉴 · 产地与板块漂移</p>
      <h1>全球化石产地分布地图</h1>
      <p className="deck">
        基于 Natural Earth 真实海岸线绘制的博物志地图。点击世界各地 {HOTSPOTS.length} 处著名化石宝库，或拖动时间滑块连续观看 3.7 亿年古大陆板块从泥盆纪、盘古大陆一路漂移至现代。
      </p>

      <div className="paleo-bar" aria-label="板块漂移地质年代切换">
        <div className="paleo-bar-head">
          <div>
            <strong>
              板块漂移视图：{displayMa === 0 ? "现代大陆（0 Ma）" : `${paleo.label.split("（")[0]}（约 ${displayMa} Ma）`}
            </strong>
            <span className="paleo-sub">{paleo.subtitle}</span>
          </div>
          <div className="paleo-btns">
            <button
              type="button"
              className={`chip ${driftPlaying ? "is-active" : ""}`}
              onClick={toggleDriftPlay}
            >
              {driftPlaying ? "⏸ 暂停漂移" : displayMa > 2 && displayMa < MAX_MA ? "▶ 继续漂移" : "▶ 播放 3.7 亿年漂移"}
            </button>
            {CHRONO_EPOCHS.map((ep) => {
              const active = Math.abs(driftMa - ep.ma) < 8;
              return (
                <button
                  key={ep.id}
                  type="button"
                  className={`chip ${active ? "is-active" : ""}`}
                  onClick={() => jumpToEpoch(ep.ma)}
                >
                  {ep.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
        <div className="paleo-slider-wrap">
          <span className="paleo-end-label">370 Ma 泥盆纪</span>
          <input
            type="range"
            min={0}
            max={MAX_MA}
            step={1}
            value={Math.round(sliderProgress)}
            onChange={(e) => {
              setDriftPlaying(false);
              setHoverId(null);
              setDriftMa(MAX_MA - Number(e.target.value));
            }}
            className="paleo-range"
            aria-label="拖动控制 3.7 亿年前至现代的大陆板块位置"
          />
          <span className="paleo-end-label">0 Ma 现代</span>
        </div>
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

          {/* Real Natural Earth 10-plate continuous SVG-native continental drift */}
          <g filter="url(#landShadow)">
            {TECTONIC_PLATES.map((plate) => {
              const t = interpolateTransform(plate.id, driftMa);
              const svgTransform =
                Math.abs(t.dx) < 0.05 && Math.abs(t.dy) < 0.05 && Math.abs(t.rot) < 0.05
                  ? undefined
                  : `translate(${t.dx.toFixed(2)}, ${t.dy.toFixed(2)}) rotate(${t.rot.toFixed(2)}, ${plate.cx}, ${plate.cy})`;
              return (
                <g
                  key={plate.id}
                  transform={svgTransform}
                  fill={isModern ? "#dfd4be" : "#d6c7a9"}
                  stroke={isModern ? "#9e8f75" : "#87765a"}
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                >
                  {plate.paths.map((d, i) => (
                    <path key={i} d={d} />
                  ))}
                </g>
              );
            })}
          </g>

          {/* Epicontinental seaways (e.g. Cretaceous Western Interior Seaway) */}
          {showEpochOverlays &&
            paleo.seawayPaths?.map((sw, i) => (
              <g key={`sw-${i}`}>
                <path d={sw.d} fill="#b9d1cf" fillOpacity="0.82" stroke="#6f9492" strokeWidth="0.9" strokeDasharray="3 2" />
                {sw.label && sw.lx && sw.ly ? (
                  <text x={sw.lx} y={sw.ly} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#2c5458" fontFamily="serif">
                    {sw.label}
                  </text>
                ) : null}
              </g>
            ))}

          {/* Ancient Ocean labels */}
          {showEpochOverlays &&
            paleo.oceanLabels?.map((oc, i) => (
              <text
                key={`oc-${i}`}
                x={oc.x}
                y={oc.y}
                textAnchor="middle"
                fontSize="11.5"
                fontStyle="italic"
                fill="rgba(44, 78, 86, 0.72)"
                fontFamily="serif"
              >
                {oc.text}
              </text>
            ))}

          {/* Cross-continental fossil distribution proof bands */}
          {showEpochOverlays &&
            paleo.fossilBands?.map((br, i) => (
              <g key={`fb-${i}`}>
                <line
                  x1={br.x1}
                  y1={br.y1}
                  x2={br.x2}
                  y2={br.y2}
                  stroke="#8f3d2c"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                />
                <circle cx={br.x1} cy={br.y1} r="3.8" fill="#8f3d2c" />
                <circle cx={br.x2} cy={br.y2} r="3.8" fill="#8f3d2c" />
                <text
                  x={(br.x1 + br.x2) / 2}
                  y={Math.min(br.y1, br.y2) - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#8f3d2c"
                  fontFamily="serif"
                >
                  {br.label}
                </text>
              </g>
            ))}

          {/* Clickable ancient species pins on reconstructed supercontinents */}
          {showEpochOverlays &&
            paleo.ancientPins?.map((pin) => (
              <a key={pin.id} href={`/species/${pin.id}`}>
                <g transform={`translate(${pin.x}, ${pin.y})`} style={{ cursor: "pointer" }}>
                  <circle r="6.5" fill="#8f3d2c" stroke="#f3eee4" strokeWidth="1.8" />
                  <rect
                    x="9"
                    y="-10"
                    width={pin.name.length * 10 + 12}
                    height="20"
                    rx="3"
                    fill="rgba(34,28,23,0.88)"
                  />
                  <text x="15" y="3.5" fontSize="9.5" fill="#f3eee4" fontFamily="serif">
                    {pin.name}
                  </text>
                </g>
              </a>
            ))}

          {/* Live geological age badge (top-right inside frame) */}
          <g transform="translate(816, 20)" style={{ pointerEvents: "none" }}>
            <rect width="166" height="32" rx="4" fill="rgba(34, 28, 23, 0.84)" stroke="rgba(243,238,228,0.35)" strokeWidth="0.8" />
            <text x="83" y="20.5" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#f3eee4" fontFamily="serif">
              {displayMa === 0 ? "现代 · 0 Ma" : `距今约 ${displayMa} Ma`}
            </text>
          </g>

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
            <text x="24" y="18" fontSize="9.5" fill="#2d2620">
              {isModern ? "当前产地" : "代表物种"}
            </text>
            <circle cx="82" cy="15" r="4.5" fill="#2f4d3a" stroke="#f3eee4" strokeWidth="1.2" />
            <text x="92" y="18" fontSize="9.5" fill="#2d2620">
              {isModern ? "著名化石产地（数字为种数）" : "拖动滑块切回现代查看产地"}
            </text>
          </g>

          {/* Interactive fossil hotspot pins (shown on modern plate view) */}
          {isModern &&
            HOTSPOTS.map((h) => {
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
          {hoveredSpot
            ? (() => {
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
              })()
            : null}
        </svg>

        <div className="facet-options" role="group" aria-label="快速切换化石产地" style={{ marginTop: "0.9rem" }}>
          {HOTSPOTS.map((h) => (
            <button
              key={h.id}
              type="button"
              className="chip"
              aria-current={isModern && h.id === activeId ? "true" : undefined}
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
            <h2>{!isModern ? `${paleo.label} · 同期代表古生物` : currentSpot.name}</h2>
            <p className="map-results-meta">
              {!isModern
                ? `古地理格局：${paleo.subtitle} · 涵盖纪元：${paleo.eras.join(" / ")} · 共 ${currentList.length} 种`
                : `代表地层：${currentSpot.formation} · 时代：${currentSpot.eraNote} · 共 ${currentList.length} 种`}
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

        {isModern && spotEras.length > 1 ? (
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
