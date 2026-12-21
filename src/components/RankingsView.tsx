"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sceneThumbSrc, skeletonThumbSrc, thumbSrc } from "@/lib/catalog";
import {
  displayEra,
  displayGroup,
  displayName,
  displayRegion,
  useLang,
} from "@/lib/i18n";
import { hasGeneratedPlate } from "@/lib/platedIds";
import { SpecimenPlaceholder } from "@/components/SpecimenPlaceholder";
import {
  ERA_COUNT_RANKING,
  GROUP_COUNT_RANKING,
  RANKING_BOARDS,
  RANKING_GROUPS,
  REGION_COUNT_RANKING,
  type RankedEntry,
  type RankingBoard,
  type RankingGroupId,
} from "@/lib/rankings";

type MediaMode = "scene" | "plate" | "skeleton";

const MEDAL_LABELS_ZH = ["第 1 名 · 榜首", "第 2 名 · 榜眼", "第 3 名 · 探花"] as const;
const MEDAL_LABELS_EN = ["#1 · Gold", "#2 · Silver", "#3 · Bronze"] as const;

const GROUP_LABEL_EN: Record<RankingGroupId, string> = {
  size: "Size & Power",
  ecology: "Apex & Habitats",
  history: "Deep Time & Discovery",
};

const BOARD_EN: Record<string, { shortTitle: string; title: string; subtitle: string }> = {
  longest: {
    shortTitle: "Longest",
    title: "Longest Prehistoric Species",
    subtitle: "All 573 species ranked by verified body length (or wingspan), from titanosaurs to marine giants.",
  },
  heaviest: {
    shortTitle: "Heaviest",
    title: "Heaviest Prehistoric Giants",
    subtitle: "Species with documented weight estimates in scientific literature, ranked by upper mass estimate.",
  },
  smallest: {
    shortTitle: "Smallest",
    title: "Smallest Prehistoric Wonders",
    subtitle: "From centimeter-scale Cambrian chordates and arthropods to tiny early tetrapods, ranked smallest first.",
  },
  wingspan: {
    shortTitle: "Wingspan",
    title: "Largest Wingspans of the Prehistoric Sky",
    subtitle: "Pterosaurs and ancient birds with verified wingspan measurements across geological eras.",
  },
  theropods: {
    shortTitle: "Theropods",
    title: "Largest Carnivorous Dinosaurs",
    subtitle: "Apex carnivorous and piscivorous theropods ranked by documented body length.",
  },
  marine: {
    shortTitle: "Marine Giants",
    title: "Giants of the Ancient Oceans",
    subtitle: "From Devonian placoderms and Mesozoic marine reptiles to Megalodon and ancient whales.",
  },
  cenozoic: {
    shortTitle: "Cenozoic Beasts",
    title: "Giants After the Dinosaurs",
    subtitle: "Largest Cenozoic mammals, megatooth sharks, archaic whales, giant snakes, and crocodilians.",
  },
  paleozoic: {
    shortTitle: "Paleozoic Wonders",
    title: "Life Before the Dinosaurs",
    subtitle: "Ediacaran to Permian icons: Helicoprion, giant nautiloids, Dunkleosteus, and Permian synapsids.",
  },
  oldest: {
    shortTitle: "Oldest",
    title: "Oldest Species in Deep Time",
    subtitle: "Ranked by upper geological age (Ma) back to the Ediacaran and Cambrian dawn of animal life.",
  },
  "earliest-named": {
    shortTitle: "Earliest Named",
    title: "Founding Species of Paleontology",
    subtitle: "Ranked by earliest scientific naming year, revisiting the 18th- and 19th-century classics.",
  },
  "newest-named": {
    shortTitle: "Newest Discoveries",
    title: "Most Recently Named Species",
    subtitle: "Ranked by most recent naming year, highlighting 21st-century fossil breakthroughs.",
  },
  "china-giants": {
    shortTitle: "Fossils of China",
    title: "Prehistoric Giants Discovered in China",
    subtitle: "Species excavated in China ranked by length, from Sichuan sauropods to the Jehol Biota.",
  },
};

function formatDisplayValueEn(val: string): string {
  return val
    .replace(/吨/g, " t")
    .replace(/千克|公斤/g, " kg")
    .replace(/克/g, " g")
    .replace(/年/g, "")
    .replace(/约\s*/g, "~")
    .trim();
}

function imgFor(id: string, mode: MediaMode): string {
  if (mode === "plate") return thumbSrc(id);
  if (mode === "skeleton") return skeletonThumbSrc(id);
  return sceneThumbSrc(id);
}

function barPercent(board: RankingBoard, item: RankedEntry): number {
  if (board.items.length === 0) return 0;
  const first = board.items[0].value;
  const last = board.items[board.items.length - 1].value;
  if (board.id === "earliest-named" || board.id === "newest-named") {
    const span = Math.max(1, Math.abs(first - last));
    const ratio = board.invertBar
      ? 1 - (item.value - first) / span
      : 1 - (first - item.value) / span;
    return Math.max(12, Math.min(100, Math.round(ratio * 88 + 12)));
  }
  if (board.invertBar) {
    const minV = Math.max(0.001, first);
    const maxV = Math.max(minV * 1.1, last);
    const ratio = 1 - Math.log(item.value / minV) / Math.log(maxV / minV);
    return Math.max(10, Math.min(100, Math.round(ratio * 90 + 10)));
  }
  if (first <= 0) return 0;
  return Math.max(6, Math.min(100, Math.round((item.value / first) * 100)));
}

export function RankingsView() {
  const { lang, isEn } = useLang();
  const [activeGroup, setActiveGroup] = useState<RankingGroupId | "all">("all");
  const [boardId, setBoardId] = useState<string>("longest");
  const [mediaMode, setMediaMode] = useState<MediaMode>("scene");
  const [showAll, setShowAll] = useState<boolean>(false);

  const visibleBoards = useMemo(
    () =>
      activeGroup === "all"
        ? RANKING_BOARDS
        : RANKING_BOARDS.filter((b) => b.group === activeGroup),
    [activeGroup],
  );

  const board = useMemo(
    () => RANKING_BOARDS.find((b) => b.id === boardId) ?? RANKING_BOARDS[0],
    [boardId],
  );

  const top3 = board.items.slice(0, 3);
  const limit = showAll ? board.items.length : 20;
  const rest = board.items.slice(3, limit);
  const canCompareTop2 = Boolean(board.comparable && top3.length >= 2);

  function selectGroup(group: RankingGroupId | "all") {
    setActiveGroup(group);
    if (group !== "all") {
      const firstInGroup = RANKING_BOARDS.find((b) => b.group === group);
      if (firstInGroup && board.group !== group) {
        setBoardId(firstInGroup.id);
        setShowAll(false);
      }
    }
  }

  function selectBoard(id: string) {
    setBoardId(id);
    setShowAll(false);
  }

  const maxEraCount = ERA_COUNT_RANKING[0]?.count ?? 1;
  const maxRegionCount = REGION_COUNT_RANKING[0]?.count ?? 1;
  const maxGroupCount = GROUP_COUNT_RANKING[0]?.count ?? 1;

  const boardEn = BOARD_EN[board.id];
  const medals = isEn ? MEDAL_LABELS_EN : MEDAL_LABELS_ZH;

  return (
    <div className="page-inner rankings-page">
      <header className="subpage-head">
        <p className="kicker">
          {isEn
            ? "PREHISTORIC RECORDS · 12 LEADERBOARDS + CATALOG STATS"
            : "古生物之最 · 12 项专题排行 + 全站统计榜"}
        </p>
        <h1 className="subpage-title">{isEn ? "Prehistoric Records & Rankings" : "古生物榜单"}</h1>
        <p className="subpage-deck">
          {isEn
            ? "Generated live from verified literature data across all 573 species—covering length, mass, miniature wonders, wingspan, apex theropods, marine giants, deep time, and naming history."
            : "所有排名均依据全站 573 种古生物的已核文献数据实时生成，涵盖体长、体重、袖珍微缩、翼展、肉食恐龙、深海巨兽、新生代与古生代、地质年代及科学命名史。"}
        </p>
      </header>

      <section className="rankings-controls" aria-label={isEn ? "Leaderboard filters" : "榜单筛选与切换"}>
        <div className="rankings-group-bar">
          <div className="chip-row" role="tablist" aria-label={isEn ? "Categories" : "榜单大类"}>
            <button
              type="button"
              role="tab"
              aria-selected={activeGroup === "all"}
              className={`chip ${activeGroup === "all" ? "is-active" : ""}`}
              onClick={() => selectGroup("all")}
            >
              {isEn ? `All (${RANKING_BOARDS.length})` : `全部榜单 (${RANKING_BOARDS.length})`}
            </button>
            {RANKING_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={activeGroup === g.id}
                className={`chip ${activeGroup === g.id ? "is-active" : ""}`}
                onClick={() => selectGroup(g.id)}
              >
                {isEn ? GROUP_LABEL_EN[g.id] : g.label}
              </button>
            ))}
          </div>

          <div className="media-toggle" role="group" aria-label={isEn ? "Artwork view" : "图版视角"}>
            {(
              [
                ["scene", isEn ? "Scene" : "生态复原"],
                ["plate", isEn ? "Plate" : "侧视图版"],
                ["skeleton", isEn ? "Skeleton" : "骨骼复原"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                className={`media-toggle-btn ${mediaMode === mode ? "is-active" : ""}`}
                onClick={() => setMediaMode(mode)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="rankings-board-tabs" role="tablist" aria-label={isEn ? "Select leaderboard" : "选择具体榜单"}>
          {visibleBoards.map((b) => (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={b.id === board.id}
              className={`ranking-tab ${b.id === board.id ? "is-active" : ""}`}
              onClick={() => selectBoard(b.id)}
            >
              <span className="ranking-tab-name">
                {isEn ? BOARD_EN[b.id]?.shortTitle ?? b.shortTitle : b.shortTitle}
              </span>
              <span className="ranking-tab-count">{b.items.length}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="ranking-stage" aria-label={isEn ? boardEn?.title ?? board.title : board.title}>
        <div className="ranking-stage-head">
          <div>
            <h2 className="ranking-stage-title">{isEn ? boardEn?.title ?? board.title : board.title}</h2>
            <p className="ranking-stage-sub">{isEn ? boardEn?.subtitle ?? board.subtitle : board.subtitle}</p>
          </div>
          <div className="ranking-stage-actions">
            <span className="ranking-stage-meta">
              {isEn ? `${board.items.length} ranked` : `入榜 ${board.items.length} 种`}
            </span>
            {canCompareTop2 && (
              <Link
                href={`/compare?a=${top3[0].species.id}&b=${top3[1].species.id}`}
                className="ranking-compare-btn"
              >
                {isEn ? "Compare #1 vs #2 →" : "第 1 vs 第 2 体型对比 →"}
              </Link>
            )}
          </div>
        </div>

        <div className="ranking-podium">
          {top3.map((entry, idx) => {
            const spName = displayName(entry.species, lang);
            return (
              <Link
                key={entry.species.id}
                href={`/species/${entry.species.id}`}
                className={`podium-card podium-rank-${idx + 1}`}
              >
                <div className="podium-badge-row">
                  <span className={`podium-medal rank-${idx + 1}`}>{medals[idx]}</span>
                  <span className="podium-era">{displayEra(entry.species.era, lang)}</span>
                </div>
                <div className="podium-media">
                  {hasGeneratedPlate(entry.species.id) ? (
                    <img
                      src={imgFor(entry.species.id, mediaMode)}
                      alt={spName}
                      loading={idx === 0 ? "eager" : "lazy"}
                    />
                  ) : (
                    <SpecimenPlaceholder
                      variant="card"
                      nameZh={spName}
                      nameSci={entry.species.nameSci}
                      era={entry.species.era}
                    />
                  )}
                  <span className="podium-metric">
                    {isEn ? formatDisplayValueEn(entry.displayValue) : entry.displayValue}
                  </span>
                </div>
                <div className="podium-body">
                  <h3 className="podium-name">{spName}</h3>
                  <p className="podium-sci">{entry.species.nameSci}</p>
                  <p className="podium-note">
                    {isEn ? displayEra(entry.species.era, lang) : entry.subLabel}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {rest.length > 0 && (
          <div className="ranking-list">
            {rest.map((entry, idx) => {
              const rank = idx + 4;
              const pct = barPercent(board, entry);
              const spName = displayName(entry.species, lang);
              return (
                <Link
                  key={entry.species.id}
                  href={`/species/${entry.species.id}`}
                  className="ranking-row"
                >
                  <span className="ranking-pos">#{rank}</span>
                  <span className="ranking-thumb">
                    {hasGeneratedPlate(entry.species.id) ? (
                      <img src={imgFor(entry.species.id, mediaMode)} alt={spName} loading="lazy" />
                    ) : (
                      <SpecimenPlaceholder variant="compact" nameZh={spName} />
                    )}
                  </span>
                  <span className="ranking-info">
                    <span className="ranking-title-line">
                      <strong className="ranking-zh">{spName}</strong>
                      <em className="ranking-sci">{entry.species.nameSci}</em>
                      <span className="ranking-era-tag">{displayEra(entry.species.era, lang)}</span>
                    </span>
                    <span className="ranking-bar-wrap">
                      <span className="ranking-bar-track">
                        <span className="ranking-bar-fill" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="ranking-sub">
                        {isEn ? displayEra(entry.species.era, lang) : entry.subLabel}
                      </span>
                    </span>
                  </span>
                  <span className="ranking-val">
                    {isEn ? formatDisplayValueEn(entry.displayValue) : entry.displayValue}
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        {board.items.length > 20 && (
          <div className="ranking-more-wrap">
            <button
              type="button"
              className="ranking-more-btn"
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll
                ? isEn
                  ? "Show Top 20"
                  : "收起至前 20 名"
                : isEn
                  ? `Show All ${board.items.length} Ranked`
                  : `展开全部 ${board.items.length} 种排名`}
            </button>
          </div>
        )}
      </section>

      <section className="macro-rankings" aria-label={isEn ? "Catalog statistics" : "全站统计分布榜"}>
        <div className="macro-head">
          <p className="kicker">{isEn ? "CATALOG STATISTICS" : "宏观博物志统计"}</p>
          <h2 className="ranking-stage-title">
            {isEn ? "By Period · Region · Clade" : "时代 · 产地 · 支系收录榜"}
          </h2>
        </div>

        <div className="macro-grid">
          <div className="macro-card">
            <h3>{isEn ? "Species by Period" : "各纪物种数量榜"}</h3>
            <p className="macro-card-note">
              {isEn ? "Distribution across all 13 geological periods" : "全站 13 个地质纪元收录密度排行"}
            </p>
            <ol className="macro-list">
              {ERA_COUNT_RANKING.map((row, i) => (
                <li key={row.name} className="macro-row">
                  <span className="macro-rank">{i + 1}</span>
                  <span className="macro-label">{displayEra(row.name, lang)}</span>
                  <span className="macro-track">
                    <span
                      className="macro-fill"
                      style={{ width: `${Math.round((row.count / maxEraCount) * 100)}%` }}
                    />
                  </span>
                  <span className="macro-count">{isEn ? row.count : `${row.count} 种`}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="macro-card">
            <h3>{isEn ? "Top Fossil Regions (Top 12)" : "全球化石产地榜（前 12）"}</h3>
            <p className="macro-card-note">
              {isEn ? "Countries and regions richest in cataloged specimens" : "按物种分布记录统计的化石富集国家/地区"}
            </p>
            <ol className="macro-list">
              {REGION_COUNT_RANKING.map((row, i) => (
                <li key={row.name} className="macro-row">
                  <span className="macro-rank">{i + 1}</span>
                  <span className="macro-label">{displayRegion(row.name, lang)}</span>
                  <span className="macro-track">
                    <span
                      className="macro-fill macro-fill-green"
                      style={{ width: `${Math.round((row.count / maxRegionCount) * 100)}%` }}
                    />
                  </span>
                  <span className="macro-count">{isEn ? row.count : `${row.count} 种`}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="macro-card">
            <h3>{isEn ? "Evolutionary Groups" : "演化支系规模榜"}</h3>
            <p className="macro-card-note">
              {isEn ? "Catalog count across 12 major evolutionary groups" : "按 12 大主要演化类群统计收录规模"}
            </p>
            <ol className="macro-list">
              {GROUP_COUNT_RANKING.map((row, i) => (
                <li key={row.name} className="macro-row">
                  <span className="macro-rank">{i + 1}</span>
                  <span className="macro-label">{displayGroup(row.name, lang)}</span>
                  <span className="macro-track">
                    <span
                      className="macro-fill macro-fill-ochre"
                      style={{ width: `${Math.round((row.count / maxGroupCount) * 100)}%` }}
                    />
                  </span>
                  <span className="macro-count">{isEn ? row.count : `${row.count} 种`}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
