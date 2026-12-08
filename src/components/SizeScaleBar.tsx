"use client";

import { useState } from "react";
import { formatLengthLabel, parseLengthMeters } from "@/lib/catalog";

type RefObj = {
  id: string;
  label: string;
  unit: string;
  meters: number;
};

const REF_OBJECTS: RefObj[] = [
  { id: "human", label: "成年人", unit: "个成年人", meters: 1.75 },
  { id: "car", label: "家用轿车", unit: "辆家用轿车", meters: 4.5 },
  { id: "bus", label: "双层公交", unit: "辆双层公交车", meters: 12 },
  { id: "court", label: "标准篮球场", unit: "个标准篮球场", meters: 28 },
  { id: "whale", label: "成年蓝鲸", unit: "头成年蓝鲸", meters: 30 },
];

export function SizeScaleBar({ name, sizeText }: { name: string; sizeText: string }) {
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

  const vividNote =
    ratio >= 1.15
      ? `大约相当于 ${ratio.toFixed(1)} ${refObj.unit}首尾相连`
      : ratio >= 0.85
        ? `长度与 1 ${refObj.unit}非常接近`
        : `大约是 1 ${refObj.unit}长度的 ${Math.max(1, Math.round(ratio * 100))}%`;

  return (
    <div className="scale-box" aria-label={`${name}体长与现实参照物对比`}>
      <div className="scale-head">
        <span className="scale-label">现实尺度参照</span>
        <span className="scale-note">{vividNote}</span>
      </div>

      <div className="scale-ref-tabs" role="group" aria-label="选择现实参照物">
        {REF_OBJECTS.map((r) => (
          <button
            key={r.id}
            type="button"
            className={`scale-ref-btn ${r.id === refObj.id ? "is-active" : ""}`}
            onClick={() => setRefId(r.id)}
          >
            {r.label}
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
          <span className="scale-name">{refObj.label}</span>
          <div className="scale-track">
            <div className="scale-fill scale-fill-human" style={{ width: `${refPct}%` }} />
          </div>
          <span className="scale-val">{refObj.meters} m</span>
        </div>
      </div>
    </div>
  );
}
