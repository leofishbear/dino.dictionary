"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatLengthLabel, orderedSpecies, parseLengthMeters, speciesGroup } from "@/lib/catalog";
import {
  displayDiet,
  displayDistribution,
  displayEra,
  displayEraDetail,
  displayGroup,
  displayName,
  displaySizeText,
  useLang,
} from "@/lib/i18n";
import { hasGeneratedPlate } from "@/lib/platedIds";
import { SpecimenPlaceholder } from "@/components/SpecimenPlaceholder";

const PRESETS: Array<{ labelZh: string; labelEn: string; a: string; b: string }> = [
  { labelZh: "暴龙 vs 巨齿鲨", labelEn: "T. rex vs Megalodon", a: "tyrannosaurus-rex", b: "otodus-megalodon" },
  { labelZh: "风神翼龙 vs 沧龙", labelEn: "Quetzalcoatlus vs Mosasaurus", a: "quetzalcoatlus-northropi", b: "mosasaurus-hoffmannii" },
  { labelZh: "马门溪龙 vs 阿根廷龙", labelEn: "Mamenchisaurus vs Argentinosaurus", a: "mamenchisaurus-constructus", b: "argentinosaurus-huinculensis" },
  { labelZh: "猛犸象 vs 剑齿虎", labelEn: "Woolly Mammoth vs Smilodon", a: "mammuthus-primigenius", b: "smilodon-fatalis" },
  { labelZh: "奇虾 vs 邓氏鱼", labelEn: "Anomalocaris vs Dunkleosteus", a: "anomalocaris-canadensis", b: "dunkleosteus-terrelli" },
];

export function CompareView() {
  const { lang, isEn } = useLang();
  const [idA, setIdA] = useState("tyrannosaurus-rex");
  const [idB, setIdB] = useState("otodus-megalodon");
  const [media, setMedia] = useState<"plate" | "scene" | "skeleton">("plate");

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
  const humanMeters = 1.75;
  const maxLen = Math.max(lenA ?? 0, lenB ?? 0, humanMeters, 2);

  const widthA = lenA !== null ? Math.max(10, Math.round((lenA / maxLen) * 100)) : 50;
  const widthB = lenB !== null ? Math.max(10, Math.round((lenB / maxLen) * 100)) : 50;
  const widthHuman = Math.max(4, Math.round((humanMeters / maxLen) * 100));

  const imgSrc = (id: string) =>
    media === "scene" ? `/scenes/${id}.jpg` : media === "skeleton" ? `/skeletons/${id}.jpg` : `/plates/${id}.jpg`;

  const nameA = displayName(spA, lang);
  const nameB = displayName(spB, lang);

  return (
    <article>
      <p className="kicker">{isEn ? "ATLAS · COMPARISON" : "图鉴 · 对比"}</p>
      <h1>{isEn ? "Side-by-Side Size Comparison" : "体型同框对比"}</h1>
      <p className="deck">
        {isEn
          ? "Pick any two prehistoric species to compare them to scale by verified body length or wingspan."
          : "任选两种古生物，按条目已核体长或翼展等比缩放对照；若某条目未收录体长数值，则按默认画幅展示并标注「未记体长」。"}
      </p>

      <div className="quick-queries" aria-label={isEn ? "Popular comparisons" : "热门对比组合"}>
        <span className="quick-label">{isEn ? "Presets" : "经典组合"}</span>
        {PRESETS.map((p) => (
          <button
            key={p.labelZh}
            type="button"
            className="quick-btn"
            aria-pressed={idA === p.a && idB === p.b}
            onClick={() => {
              setIdA(p.a);
              setIdB(p.b);
            }}
          >
            {isEn ? p.labelEn : p.labelZh}
          </button>
        ))}
      </div>

      <div className="compare-toolbar">
        <div className="compare-controls">
          <label className="compare-picker">
            <span>{isEn ? "Species A" : "物种 A"}</span>
            <select value={idA} onChange={(e) => setIdA(e.target.value)}>
              {orderedSpecies.map((s) => (
                <option key={s.id} value={s.id}>
                  {displayName(s, lang)} ({displayEra(s.era, lang)})
                </option>
              ))}
            </select>
          </label>
          <label className="compare-picker">
            <span>{isEn ? "Species B" : "物种 B"}</span>
            <select value={idB} onChange={(e) => setIdB(e.target.value)}>
              {orderedSpecies.map((s) => (
                <option key={s.id} value={s.id}>
                  {displayName(s, lang)} ({displayEra(s.era, lang)})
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
            {isEn ? "⇄ Swap" : "⇄ 互换位置"}
          </button>
          <div className="view-switch" role="group" aria-label={isEn ? "Artwork view" : "切换对比图版"}>
            <button
              type="button"
              className="view-btn"
              aria-pressed={media === "plate"}
              onClick={() => setMedia("plate")}
            >
              {isEn ? "Plate" : "侧视图"}
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={media === "scene"}
              onClick={() => setMedia("scene")}
            >
              {isEn ? "Scene" : "生态图"}
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={media === "skeleton"}
              onClick={() => setMedia("skeleton")}
            >
              {isEn ? "Skeleton" : "骨骼图"}
            </button>
          </div>
        </div>
      </div>

      <section className="compare-stage" aria-label={isEn ? "Scale comparison stage" : "等比同框展示"}>
        <div className="compare-track-row">
          <div className="compare-track-label">
            <Link href={`/species/${spA.id}`} className="compare-name">
              {nameA}
            </Link>
            <span className="compare-len">
              {lenA !== null
                ? isEn
                  ? `~${formatLengthLabel(lenA)}`
                  : `约 ${formatLengthLabel(lenA)}`
                : isEn
                  ? "Length unrecorded"
                  : "未记体长"}
            </span>
          </div>
          <div className="compare-silhouette-box">
            {hasGeneratedPlate(spA.id) ? (
              <img src={imgSrc(spA.id)} alt={nameA} style={{ width: `${widthA}%` }} />
            ) : (
              <div className="compare-placeholder-box" style={{ width: `${Math.max(widthA, 28)}%` }}>
                <SpecimenPlaceholder variant="card" nameZh={nameA} nameSci={spA.nameSci} era={spA.era} />
              </div>
            )}
          </div>
        </div>

        <div className="compare-track-row">
          <div className="compare-track-label">
            <Link href={`/species/${spB.id}`} className="compare-name">
              {nameB}
            </Link>
            <span className="compare-len">
              {lenB !== null
                ? isEn
                  ? `~${formatLengthLabel(lenB)}`
                  : `约 ${formatLengthLabel(lenB)}`
                : isEn
                  ? "Length unrecorded"
                  : "未记体长"}
            </span>
          </div>
          <div className="compare-silhouette-box">
            {hasGeneratedPlate(spB.id) ? (
              <img src={imgSrc(spB.id)} alt={nameB} style={{ width: `${widthB}%` }} />
            ) : (
              <div className="compare-placeholder-box" style={{ width: `${Math.max(widthB, 28)}%` }}>
                <SpecimenPlaceholder variant="card" nameZh={nameB} nameSci={spB.nameSci} era={spB.era} />
              </div>
            )}
          </div>
        </div>

        <div className="compare-human-ref">
          <div className="compare-human-bar" style={{ width: `${widthHuman}%` }} />
          <span>
            {isEn
              ? `Scale bar: 1.75 m adult human (full width ≈ ${formatLengthLabel(maxLen)})`
              : `参考刻度：1.75 米成年人（当前画幅全宽对应约 ${formatLengthLabel(maxLen)}）`}
          </span>
        </div>
      </section>

      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th>{isEn ? "Attribute" : "项目"}</th>
              <th>
                <Link href={`/species/${spA.id}`}>{nameA}</Link>
              </th>
              <th>
                <Link href={`/species/${spB.id}`}>{nameB}</Link>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>{isEn ? "Scientific Name" : "学名"}</th>
              <td className="latin" lang="la">
                {spA.nameSci}
              </td>
              <td className="latin" lang="la">
                {spB.nameSci}
              </td>
            </tr>
            <tr>
              <th>{isEn ? "Group" : "类群"}</th>
              <td>{displayGroup(speciesGroup(spA.clade, spA.nameZh), lang)}</td>
              <td>{displayGroup(speciesGroup(spB.clade, spB.nameZh), lang)}</td>
            </tr>
            <tr>
              <th>{isEn ? "Period" : "时代"}</th>
              <td>
                {displayEra(spA.era, lang)}
                {displayEraDetail(spA, lang) ? (
                  <span className="sub">{displayEraDetail(spA, lang)}</span>
                ) : null}
              </td>
              <td>
                {displayEra(spB.era, lang)}
                {displayEraDetail(spB, lang) ? (
                  <span className="sub">{displayEraDetail(spB, lang)}</span>
                ) : null}
              </td>
            </tr>
            <tr>
              <th>{isEn ? "Size" : "体型"}</th>
              <td>{displaySizeText(spA, lang) || "—"}</td>
              <td>{displaySizeText(spB, lang) || "—"}</td>
            </tr>
            <tr>
              <th>{isEn ? "Diet" : "食性"}</th>
              <td>{displayDiet(spA.diet, lang)}</td>
              <td>{displayDiet(spB.diet, lang)}</td>
            </tr>
            <tr>
              <th>{isEn ? "Distribution" : "分布"}</th>
              <td>{displayDistribution(spA, lang)}</td>
              <td>{displayDistribution(spB, lang)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}
