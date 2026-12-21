"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { eras, orderedSpecies, sceneThumbSrc, skeletonThumbSrc } from "@/lib/catalog";
import { displayEra, displayName, useLang } from "@/lib/i18n";
import { useCollectionState } from "@/lib/userState";
import { hasGeneratedPlate } from "@/lib/platedIds";
import { SpecimenPlaceholder } from "@/components/SpecimenPlaceholder";

type Badge = {
  id: string;
  icon: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  unlocked: boolean;
};

export function MuseumView() {
  const { lang, isEn } = useLang();
  const { readIds, favIds } = useCollectionState();
  const [excavatedIds, setExcavatedIds] = useState<Set<string>>(new Set());
  const [tab, setTab] = useState<"favs" | "excavated">("favs");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("dino-excavated");
      if (raw) setExcavatedIds(new Set(JSON.parse(raw) as string[]));
    } catch {
      // ignore
    }
  }, []);

  const eraStats = useMemo(() => {
    return eras.map((era) => {
      const all = orderedSpecies.filter((s) => s.era === era);
      const read = all.filter((s) => readIds.has(s.id)).length;
      return {
        era,
        total: all.length,
        read,
        pct: all.length ? Math.round((read / all.length) * 100) : 0,
      };
    });
  }, [readIds]);

  const badges = useMemo<Badge[]>(() => {
    const readArr = orderedSpecies.filter((s) => readIds.has(s.id));
    const erasVisited = new Set(readArr.map((s) => s.era)).size;
    const cambrianCount = readArr.filter((s) => s.era === "寒武纪" || s.era === "埃迪卡拉纪").length;
    const dinoCount = readArr.filter((s) => ["三叠纪", "侏罗纪", "白垩纪"].includes(s.era)).length;
    const iceCount = readArr.filter((s) => s.era === "第四纪" || s.era === "新近纪").length;

    return [
      {
        id: "first",
        icon: "🪶",
        titleZh: "初次踏足",
        titleEn: "First Footstep",
        descZh: "查阅第 1 种古生物词条",
        descEn: "Read your first species entry",
        unlocked: readIds.size >= 1,
      },
      {
        id: "dig1",
        icon: "⛏",
        titleZh: "野外发掘员",
        titleEn: "Field Excavator",
        descZh: "在发掘现场亲手出土 1 件化石",
        descEn: "Uncover 1 fossil at the dig site",
        unlocked: excavatedIds.size >= 1,
      },
      {
        id: "dig5",
        icon: "🦴",
        titleZh: "古生物田野专家",
        titleEn: "Paleo Field Expert",
        descZh: "累计亲手发掘 5 件骨骼标本",
        descEn: "Excavate 5 skeletal specimens",
        unlocked: excavatedIds.size >= 5,
      },
      {
        id: "fav5",
        icon: "★",
        titleZh: "私人收藏家",
        titleEn: "Private Collector",
        descZh: "收藏至少 5 种心爱古生物",
        descEn: "Bookmark at least 5 species",
        unlocked: favIds.size >= 5,
      },
      {
        id: "cambrian",
        icon: "🦐",
        titleZh: "寒武纪先驱",
        titleEn: "Cambrian Pioneer",
        descZh: "探索 3 种以上前寒武或寒武纪生命",
        descEn: "Explore 3+ Ediacaran or Cambrian lifeforms",
        unlocked: cambrianCount >= 3,
      },
      {
        id: "dino",
        icon: "🦖",
        titleZh: "中生代学者",
        titleEn: "Mesozoic Scholar",
        descZh: "探索 15 种以上中生代古生物",
        descEn: "Explore 15+ Mesozoic species",
        unlocked: dinoCount >= 15,
      },
      {
        id: "ice",
        icon: "🦣",
        titleZh: "冰河时代旅人",
        titleEn: "Ice Age Traveler",
        descZh: "探索 5 种以上新近纪或第四纪古兽",
        descEn: "Explore 5+ Neogene or Quaternary beasts",
        unlocked: iceCount >= 5,
      },
      {
        id: "all-eras",
        icon: "🌍",
        titleZh: "全纪元行者",
        titleEn: "Deep-Time Voyager",
        descZh: "足迹覆盖至少 8 个不同地质纪",
        descEn: "Visit at least 8 different geological periods",
        unlocked: erasVisited >= 8,
      },
    ];
  }, [readIds, favIds, excavatedIds]);

  const favList = useMemo(() => orderedSpecies.filter((s) => favIds.has(s.id)), [favIds]);
  const excavatedList = useMemo(
    () => orderedSpecies.filter((s) => excavatedIds.has(s.id)),
    [excavatedIds],
  );
  const shownList = tab === "favs" ? favList : excavatedList;
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <article className="museum-page">
      <p className="kicker">
        {isEn ? "PERSONAL COLLECTION · PROGRESS & BADGES" : "个人馆藏 · 探索进度与博物徽章"}
      </p>
      <h1>{isEn ? "My Private Natural History Museum" : "我的私人自然史博物馆"}</h1>
      <p className="deck">
        {isEn
          ? "Your viewed species, bookmarked favorites, and excavated fossils are saved locally on this device, tracking your journey across 570 million years of life."
          : "所有已阅足迹、馆藏精选与亲手发掘的骨骼标本均保存在当前设备本地，随时见证你的 5.7 亿年博物志收集进度。"}
      </p>

      <div className="museum-kpi-grid">
        <div className="museum-kpi">
          <small>{isEn ? "Entries Viewed" : "已阅词条"}</small>
          <strong>
            {readIds.size} <span>/ {orderedSpecies.length}</span>
          </strong>
        </div>
        <div className="museum-kpi">
          <small>{isEn ? "Fossils Excavated" : "亲手出土化石"}</small>
          <strong>
            {excavatedIds.size} <span>/ {orderedSpecies.length}</span>
          </strong>
        </div>
        <div className="museum-kpi">
          <small>{isEn ? "Saved Favorites" : "馆藏收藏"}</small>
          <strong>{favIds.size}</strong>
        </div>
        <div className="museum-kpi">
          <small>{isEn ? "Badges Unlocked" : "已解锁徽章"}</small>
          <strong>
            {unlockedCount} <span>/ {badges.length}</span>
          </strong>
        </div>
      </div>

      <section className="museum-section">
        <h2>{isEn ? "Achievement Badges" : "博物成就徽章"}</h2>
        <div className="badge-grid">
          {badges.map((b) => (
            <div key={b.id} className={`badge-card ${b.unlocked ? "is-unlocked" : "is-locked"}`}>
              <span className="badge-icon" aria-hidden="true">
                {b.icon}
              </span>
              <div>
                <strong>{isEn ? b.titleEn : b.titleZh}</strong>
                <p>{isEn ? b.descEn : b.descZh}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="museum-section">
        <h2>{isEn ? "Progress Across 13 Periods" : "13 纪探索完成度"}</h2>
        <div className="museum-era-grid">
          {eraStats.map((row) => (
            <Link
              key={row.era}
              href={`/?era=${encodeURIComponent(row.era)}`}
              className="museum-era-row"
              data-era={row.era}
            >
              <span className="museum-era-name">{displayEra(row.era, lang)}</span>
              <span className="museum-era-track">
                <i style={{ width: `${row.pct}%` }} />
              </span>
              <span className="museum-era-val">
                {row.read}/{row.total}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="museum-section">
        <div className="museum-cabinet-head">
          <h2>{isEn ? "Specimen Cabinet" : "个人展柜"}</h2>
          <div className="media-toggle" role="tablist">
            <button
              type="button"
              role="tab"
              className={`media-toggle-btn ${tab === "favs" ? "is-active" : ""}`}
              onClick={() => setTab("favs")}
            >
              {isEn ? `Saved (${favList.length})` : `收藏展柜 (${favList.length})`}
            </button>
            <button
              type="button"
              role="tab"
              className={`media-toggle-btn ${tab === "excavated" ? "is-active" : ""}`}
              onClick={() => setTab("excavated")}
            >
              {isEn ? `Excavated (${excavatedList.length})` : `出土标本 (${excavatedList.length})`}
            </button>
          </div>
        </div>

        {shownList.length > 0 ? (
          <ul className="tree-leaf-grid">
            {shownList.map((item) => (
              <li key={item.id}>
                <Link className="tree-leaf" href={`/species/${item.id}`}>
                  {hasGeneratedPlate(item.id) ? (
                    <img
                      src={tab === "excavated" ? skeletonThumbSrc(item.id) : sceneThumbSrc(item.id)}
                      alt={displayName(item, lang)}
                      loading="lazy"
                    />
                  ) : (
                    <SpecimenPlaceholder
                      variant="compact"
                      nameZh={displayName(item, lang)}
                      className="tree-leaf-placeholder"
                    />
                  )}
                  <span className="tree-leaf-copy">
                    <strong>{displayName(item, lang)}</strong>
                    <small>{displayEra(item.era, lang)}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="museum-empty">
            <p>
              {tab === "excavated"
                ? isEn
                  ? "No fossils excavated yet."
                  : "还没有亲手发掘出土的化石标本。"
                : isEn
                  ? "No bookmarked species yet."
                  : "还没有收藏任何古生物词条。"}
            </p>
            <Link href={tab === "excavated" ? "/dig" : "/"} className="survive-primary-btn">
              {tab === "excavated"
                ? isEn
                  ? "Visit the Fossil Dig Site →"
                  : "去地层发掘现场挖第一块化石 →"
                : isEn
                  ? "Browse the Catalog →"
                  : "去目录图鉴逛逛 →"}
            </Link>
          </div>
        )}
      </section>
    </article>
  );
}
