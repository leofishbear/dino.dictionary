"use client";

import { useState } from "react";
import { formatLengthLabel, parseLengthMeters } from "@/lib/catalog";
import { useLang } from "@/lib/i18n";

type RefObj = {
  id: string;
  labelZh: string;
  labelEn: string;
  unitZh: string;
  unitEnSingular: string;
  unitEnPlural: string;
  meters: number;
};

const REF_OBJECTS: RefObj[] = [
  { id: "human", labelZh: "成年人", labelEn: "Adult Human", unitZh: "个成年人", unitEnSingular: "adult human", unitEnPlural: "adult humans", meters: 1.75 },
  { id: "car", labelZh: "家用轿车", labelEn: "Sedan", unitZh: "辆家用轿车", unitEnSingular: "sedan", unitEnPlural: "sedans", meters: 4.5 },
  { id: "bus", labelZh: "双层公交", labelEn: "City Bus", unitZh: "辆双层公交车", unitEnSingular: "city bus", unitEnPlural: "city buses", meters: 12 },
  { id: "court", labelZh: "标准篮球场", labelEn: "Basketball Court", unitZh: "个标准篮球场", unitEnSingular: "basketball court", unitEnPlural: "basketball courts", meters: 28 },
  { id: "whale", labelZh: "成年蓝鲸", labelEn: "Blue Whale", unitZh: "头成年蓝鲸", unitEnSingular: "blue whale", unitEnPlural: "blue whales", meters: 30 },
];

export function SizeScaleBar({ name, sizeText }: { name: string; sizeText: string }) {
  const { isEn } = useLang();
  const meters = parseLengthMeters(sizeText);
  const [refId, setRefId] = useState<string>(() => {
    if (meters === null) return "human";
    if (meters >= 18) return "court";
    if (meters >= 8) return "bus";
    if (meters >= 3.5) return "car";
    return "human";
  });

  if (meters === null) return null;

  const refObj = REF_OBJECTS.find((r) => r.id === refId) ?? REF_OBJECTS[0];
  const maxSpan = Math.max(meters, refObj.meters, 2);
  const dinoPct = Math.max(4, Math.min(100, (meters / maxSpan) * 100));
  const refPct = Math.max(4, Math.min(100, (refObj.meters / maxSpan) * 100));
  const label = formatLengthLabel(meters);
  const ratio = meters / refObj.meters;

  const vividNote = isEn
    ? ratio >= 1.15
      ? `Roughly ${ratio.toFixed(1)} ${refObj.unitEnPlural} end-to-end`
      : ratio >= 0.85
        ? `Nearly the length of 1 ${refObj.unitEnSingular}`
        : `About ${Math.max(1, Math.round(ratio * 100))}% the length of 1 ${refObj.unitEnSingular}`
    : ratio >= 1.15
      ? `大约相当于 ${ratio.toFixed(1)} ${refObj.unitZh}首尾相连`
      : ratio >= 0.85
        ? `长度与 1 ${refObj.unitZh}非常接近`
        : `大约是 1 ${refObj.unitZh}长度的 ${Math.max(1, Math.round(ratio * 100))}%`;

  return (
    <div
      className="scale-box"
      aria-label={isEn ? `${name} size comparison` : `${name}体长与现实参照物对比`}
    >
      <div className="scale-head">
        <span className="scale-label">{isEn ? "REAL-WORLD SCALE" : "现实尺度参照"}</span>
        <span className="scale-note">{vividNote}</span>
      </div>

      <div
        className="scale-ref-tabs"
        role="group"
        aria-label={isEn ? "Select reference object" : "选择现实参照物"}
      >
        {REF_OBJECTS.map((r) => (
          <button
            key={r.id}
            type="button"
            className={`scale-ref-btn ${r.id === refObj.id ? "is-active" : ""}`}
            onClick={() => setRefId(r.id)}
          >
            {isEn ? r.labelEn : r.labelZh}
          </button>
        ))}
      </div>

      <div className="scale-rows">
        <div className="scale-row">
          <span className="scale-name">{name}</span>
          <div className="scale-track">
            <div className="scale-fill scale-fill-dino" style={{ width: `${dinoPct}%` }} />
          </div>
          <span className="scale-val">{label}</span>
        </div>
        <div className="scale-row">
          <span className="scale-name">{isEn ? refObj.labelEn : refObj.labelZh}</span>
          <div className="scale-track">
            <div className="scale-fill scale-fill-human" style={{ width: `${refPct}%` }} />
          </div>
          <span className="scale-val">{refObj.meters} m</span>
        </div>
      </div>
    </div>
  );
}
