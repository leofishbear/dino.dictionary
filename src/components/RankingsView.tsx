"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sceneThumbSrc, skeletonThumbSrc, thumbSrc } from "@/lib/catalog";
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

const MEDAL_LABELS = ["第 1 名 · 榜首", "第 2 名 · 榜眼", "第 3 名 · 探花"] as const;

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
    // Smaller is higher rank: use inverse log scale for readability
    const minV = Math.max(0.001, first);
    const maxV = Math.max(minV * 1.1, last);
    const ratio = 1 - Math.log(item.value / minV) / Math.log(maxV / minV);
    return Math.max(10, Math.min(100, Math.round(ratio * 90 + 10)));
  }
  if (first <= 0) return 0;
  return Math.max(6, Math.min(100, Math.round((item.value / first) * 100)));
}

export function RankingsView() {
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

  return (
    <div className="page-inner rankings-page">
      <header className="subpage-head">
        <p className="kicker">古生物之最 · 12 项专题排行 + 全站统计榜</p>
        <h1 className="subpage-title">古生物榜单</h1>
        <p className="subpage-deck">
          所有排名均依据全站 256 种古生物的已核文献数据实时生成，涵盖体长、体重、袖珍微缩、翼展、肉食恐龙、深海巨兽、新生代与古生代、地质年代及科学命名史。
        </p>
      </header>

      <section className="rankings-controls" aria-label="榜单筛选与切换">
        <div className="rankings-group-bar">
          <div className="chip-row" role="tablist" aria-label="榜单大类">
            <button
              type="button"
              role="tab"
              aria-selected={activeGroup === "all"}
              className={`chip ${activeGroup === "all" ? "is-active" : ""}`}
              onClick={() => selectGroup("all")}
            >
              全部榜单 ({RANKING_BOARDS.length})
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
                {g.label}
              </button>
            ))}
          </div>

          <div className="media-toggle" role="group" aria-label="图版视角">
            {(
              [
                ["scene", "生态复原"],
                ["plate", "侧视图版"],
                ["skeleton", "骨骼复原"],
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

        <div className="rankings-board-tabs" role="tablist" aria-label="选择具体榜单">
          {visibleBoards.map((b) => (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={b.id === board.id}
              className={`ranking-tab ${b.id === board.id ? "is-active" : ""}`}
              onClick={() => selectBoard(b.id)}
            >
              <span className="ranking-tab-name">{b.shortTitle}</span>
              <span className="ranking-tab-count">{b.items.length}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="ranking-stage" aria-label={board.title}>
        <div className="ranking-stage-head">
          <div>
            <h2 className="ranking-stage-title">{board.title}</h2>
            <p className="ranking-stage-sub">{board.subtitle}</p>
          </div>
          <div className="ranking-stage-actions">
            <span className="ranking-stage-meta">入榜 {board.items.length} 种</span>
            {canCompareTop2 && (
              <Link
                href={`/compare?a=${top3[0].species.id}&b=${top3[1].species.id}`}
                className="ranking-compare-btn"
              >
                第 1 vs 第 2 体型对比 →
              </Link>
            )}
          </div>
        </div>

        {/* Podium Top 3 */}
        <div className="ranking-podium">
          {top3.map((entry, idx) => (
            <Link
              key={entry.species.id}
              href={`/species/${entry.species.id}`}
              className={`podium-card podium-rank-${idx + 1}`}
            >
              <div className="podium-badge-row">
                <span className={`podium-medal rank-${idx + 1}`}>{MEDAL_LABELS[idx]}</span>
                <span className="podium-era">{entry.species.era}</span>
              </div>
              <div className="podium-media">
                <img
                  src={imgFor(entry.species.id, mediaMode)}
                  alt={`${entry.species.nameZh} ${mediaMode === "skeleton" ? "骨骼复原" : mediaMode === "plate" ? "侧视图版" : "生态复原"}`}
                  loading={idx === 0 ? "eager" : "lazy"}
                />
                <span className="podium-metric">{entry.displayValue}</span>
              </div>
              <div className="podium-body">
                <h3 className="podium-name">{entry.species.nameZh}</h3>
                <p className="podium-sci">{entry.species.nameSci}</p>
                <p className="podium-note">{entry.subLabel}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Ranked List #4+ */}
        {rest.length > 0 && (
          <div className="ranking-list">
            {rest.map((entry, idx) => {
              const rank = idx + 4;
              const pct = barPercent(board, entry);
              return (
                <Link
                  key={entry.species.id}
                  href={`/species/${entry.species.id}`}
                  className="ranking-row"
                >
                  <span className="ranking-pos">#{rank}</span>
                  <span className="ranking-thumb">
                    <img
                      src={imgFor(entry.species.id, mediaMode)}
                      alt={entry.species.nameZh}
                      loading="lazy"
                    />
                  </span>
                  <span className="ranking-info">
                    <span className="ranking-title-line">
                      <strong className="ranking-zh">{entry.species.nameZh}</strong>
                      <em className="ranking-sci">{entry.species.nameSci}</em>
                      <span className="ranking-era-tag">{entry.species.era}</span>
                    </span>
                    <span className="ranking-bar-wrap">
                      <span className="ranking-bar-track">
                        <span className="ranking-bar-fill" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="ranking-sub">{entry.subLabel}</span>
                    </span>
                  </span>
                  <span className="ranking-val">{entry.displayValue}</span>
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
                ? "收起至前 20 名"
                : `展开全部 ${board.items.length} 种排名`}
            </button>
          </div>
        )}
      </section>

      {/* Macro statistical leaderboards */}
      <section className="macro-rankings" aria-label="全站统计分布榜">
        <div className="macro-head">
          <p className="kicker">宏观博物志统计</p>
          <h2 className="ranking-stage-title">时代 · 产地 · 支系收录榜</h2>
        </div>

        <div className="macro-grid">
          <div className="macro-card">
            <h3>各纪物种数量榜</h3>
            <p className="macro-card-note">全站 13 个地质纪元收录密度排行</p>
            <ol className="macro-list">
              {ERA_COUNT_RANKING.map((row, i) => (
                <li key={row.name} className="macro-row">
                  <span className="macro-rank">{i + 1}</span>
                  <span className="macro-label">{row.name}</span>
                  <span className="macro-track">
                    <span
                      className="macro-fill"
                      style={{ width: `${Math.round((row.count / maxEraCount) * 100)}%` }}
                    />
                  </span>
                  <span className="macro-count">{row.count} 种</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="macro-card">
            <h3>全球化石产地榜（前 12）</h3>
            <p className="macro-card-note">按物种分布记录统计的化石富集国家/地区</p>
            <ol className="macro-list">
              {REGION_COUNT_RANKING.map((row, i) => (
                <li key={row.name} className="macro-row">
                  <span className="macro-rank">{i + 1}</span>
                  <span className="macro-label">{row.name}</span>
                  <span className="macro-track">
                    <span
                      className="macro-fill macro-fill-green"
                      style={{ width: `${Math.round((row.count / maxRegionCount) * 100)}%` }}
                    />
                  </span>
                  <span className="macro-count">{row.count} 种</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="macro-card">
            <h3>演化支系规模榜</h3>
            <p className="macro-card-note">按 12 大主要演化类群统计收录规模</p>
            <ol className="macro-list">
              {GROUP_COUNT_RANKING.map((row, i) => (
                <li key={row.name} className="macro-row">
                  <span className="macro-rank">{i + 1}</span>
                  <span className="macro-label">{row.name}</span>
                  <span className="macro-track">
                    <span
                      className="macro-fill macro-fill-ochre"
                      style={{ width: `${Math.round((row.count / maxGroupCount) * 100)}%` }}
                    />
                  </span>
                  <span className="macro-count">{row.count} 种</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
