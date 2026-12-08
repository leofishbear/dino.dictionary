"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatLengthLabel, orderedSpecies, parseLengthMeters, speciesGroup } from "@/lib/catalog";

const PRESETS: Array<{ label: string; a: string; b: string }> = [
  { label: "暴龙 vs 巨齿鲨", a: "tyrannosaurus-rex", b: "otodus-megalodon" },
  { label: "风神翼龙 vs 沧龙", a: "quetzalcoatlus-northropi", b: "mosasaurus-hoffmannii" },
  { label: "马门溪龙 vs 阿根廷龙", a: "mamenchisaurus-constructus", b: "argentinosaurus-huinculensis" },
  { label: "猛犸象 vs 剑齿虎", a: "mammuthus-primigenius", b: "smilodon-fatalis" },
  { label: "奇虾 vs 邓氏鱼", a: "anomalocaris-canadensis", b: "dunkleosteus-terrelli" },
];

const REF_PRESETS: Array<{ id: string; label: string; meters: number }> = [
  { id: "human", label: "成年人 (1.75 m)", meters: 1.75 },
  { id: "car", label: "家用轿车 (4.5 m)", meters: 4.5 },
  { id: "bus", label: "双层公交 (12 m)", meters: 12 },
  { id: "court", label: "标准篮球场 (28 m)", meters: 28 },
  { id: "whale", label: "成年蓝鲸 (30 m)", meters: 30 },
];

export function CompareView() {
  const [idA, setIdA] = useState("tyrannosaurus-rex");
  const [idB, setIdB] = useState("otodus-megalodon");
  const [media, setMedia] = useState<"plate" | "scene" | "skeleton">("plate");
  const [refId, setRefId] = useState<string>("bus");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const a = params.get("a");
    const b = params.get("b");
    if (a && orderedSpecies.some((s) => s.id === a)) setIdA(a);
    if (b && orderedSpecies.some((s) => s.id === b)) setIdB(b);
  }, []);

  const spA = useMemo(() => orderedSpecies.find((s) => s.id === idA) ?? orderedSpecies[0], [idA]);
  const spB = useMemo(() => orderedSpecies.find((s) => s.id === idB) ?? orderedSpecies[1], [idB]);

  const lenA = parseLengthMeters(spA.sizeText);
  const lenB = parseLengthMeters(spB.sizeText);
  const refObj = REF_PRESETS.find((r) => r.id === refId) ?? REF_PRESETS[0];
  const maxLen = Math.max(lenA ?? 0, lenB ?? 0, refObj.meters, 2);

  const widthA = lenA !== null ? Math.max(10, Math.round((lenA / maxLen) * 100)) : 50;
  const widthB = lenB !== null ? Math.max(10, Math.round((lenB / maxLen) * 100)) : 50;
  const widthHuman = Math.max(4, Math.round((refObj.meters / maxLen) * 100));

  const imgSrc = (id: string) => (media === "scene" ? `/scenes/${id}.jpg` : media === "skeleton" ? `/skeletons/${id}.jpg` : `/plates/${id}.jpg`);

  return (
    <article>
      <p className="kicker">图鉴 · 对比</p>
      <h1>体型同框对比</h1>
      <p className="deck">
        任选两种古生物，按条目已核体长或翼展等比缩放对照；若某条目未收录体长数值，则按默认画幅展示并标注「未记体长」。
      </p>

      <div className="quick-queries" aria-label="热门对比组合">
        <span className="quick-label">经典组合</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="quick-btn"
            aria-pressed={idA === p.a && idB === p.b}
            onClick={() => {
              setIdA(p.a);
              setIdB(p.b);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="compare-toolbar">
        <div className="compare-controls">
          <label className="compare-picker">
            <span>物种 A</span>
            <select value={idA} onChange={(e) => setIdA(e.target.value)}>
              {orderedSpecies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameZh}（{s.era}）
                </option>
              ))}
            </select>
          </label>
          <label className="compare-picker">
            <span>物种 B</span>
            <select value={idB} onChange={(e) => setIdB(e.target.value)}>
              {orderedSpecies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameZh}（{s.era}）
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="compare-tools">
          <button
            type="button"
            className="action-btn"
            onClick={() => {
              setIdA(idB);
              setIdB(idA);
            }}
          >
            ⇄ 互换位置
          </button>
          <div className="view-switch" role="group" aria-label="切换对比图版">
            <button
              type="button"
              className="view-btn"
              aria-pressed={media === "plate"}
              onClick={() => setMedia("plate")}
            >
              侧视图
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={media === "scene"}
              onClick={() => setMedia("scene")}
            >
              生态图
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={media === "skeleton"}
              onClick={() => setMedia("skeleton")}
            >
              骨骼图
            </button>
          </div>
        </div>
      </div>

      <section className="compare-stage" aria-label="等比同框展示">
        <div className="compare-track-row">
          <div className="compare-track-label">
            <Link href={`/species/${spA.id}`} className="compare-name">
              {spA.nameZh}
            </Link>
            <span className="compare-len">{lenA !== null ? `约 ${formatLengthLabel(lenA)}` : "未记体长"}</span>
          </div>
          <div className="compare-silhouette-box">
            <img
              src={imgSrc(spA.id)}
              alt={`${spA.nameZh}${media === "scene" ? "生态复原" : media === "skeleton" ? "骨骼复原" : "侧视"}`}
              style={{ width: `${widthA}%` }}
            />
          </div>
        </div>

        <div className="compare-track-row">
          <div className="compare-track-label">
            <Link href={`/species/${spB.id}`} className="compare-name">
              {spB.nameZh}
            </Link>
            <span className="compare-len">{lenB !== null ? `约 ${formatLengthLabel(lenB)}` : "未记体长"}</span>
          </div>
          <div className="compare-silhouette-box">
            <img
              src={imgSrc(spB.id)}
              alt={`${spB.nameZh}${media === "scene" ? "生态复原" : media === "skeleton" ? "骨骼复原" : "侧视"}`}
              style={{ width: `${widthB}%` }}
            />
          </div>
        </div>

        <div className="compare-human-ref">
          <div className="compare-human-bar" style={{ width: `${widthHuman}%` }} />
          <span>参考刻度：1.75 米成年人（当前画幅全宽对应约 {formatLengthLabel(maxLen)}）</span>
        </div>
      </section>

      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th>项目</th>
              <th>
                <Link href={`/species/${spA.id}`}>{spA.nameZh}</Link>
              </th>
              <th>
                <Link href={`/species/${spB.id}`}>{spB.nameZh}</Link>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>学名</th>
              <td className="latin" lang="la">
                {spA.nameSci}
              </td>
              <td className="latin" lang="la">
                {spB.nameSci}
              </td>
            </tr>
            <tr>
              <th>类群</th>
              <td>{speciesGroup(spA.clade, spA.nameZh)}</td>
              <td>{speciesGroup(spB.clade, spB.nameZh)}</td>
            </tr>
            <tr>
              <th>时代</th>
              <td>
                {spA.era}
                {spA.eraDetail ? <span className="sub">{spA.eraDetail}</span> : null}
              </td>
              <td>
                {spB.era}
                {spB.eraDetail ? <span className="sub">{spB.eraDetail}</span> : null}
              </td>
            </tr>
            <tr>
              <th>体型</th>
              <td>{spA.sizeText || "—"}</td>
              <td>{spB.sizeText || "—"}</td>
            </tr>
            <tr>
              <th>食性</th>
              <td>{spA.diet}</td>
              <td>{spB.diet}</td>
            </tr>
            <tr>
              <th>分布</th>
              <td>{spA.distribution}</td>
              <td>{spB.distribution}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}
