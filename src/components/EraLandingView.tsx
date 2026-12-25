"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  displayNoById,
  speciesGroup,
  thumbSrc,
  sceneThumbSrc,
  skeletonThumbSrc,
  uniqueInOrder,
} from "@/lib/catalog";
import { ERA_PAGES, speciesInEra, type EraMeta } from "@/lib/eras";
import { displayDiet, displayGroup, displayName, useLang } from "@/lib/i18n";

type MediaMode = "plate" | "scene" | "skeleton";

export function EraLandingView({ meta }: { meta: EraMeta }) {
  const { lang, isEn } = useLang();
  const [groupFilter, setGroupFilter] = useState<string>("");
  const [media, setMedia] = useState<MediaMode>("plate");

  const list = useMemo(() => speciesInEra(meta.eraZh), [meta.eraZh]);
  const groups = useMemo(
    () => uniqueInOrder(list.map((s) => speciesGroup(s.clade, s.nameZh))),
    [list],
  );

  const filtered = useMemo(
    () =>
      groupFilter
        ? list.filter((s) => speciesGroup(s.clade, s.nameZh) === groupFilter)
        : list,
    [list, groupFilter],
  );

  const idx = ERA_PAGES.findIndex((e) => e.slug === meta.slug);
  const prevEra = idx > 0 ? ERA_PAGES[idx - 1] : null;
  const nextEra = idx >= 0 && idx < ERA_PAGES.length - 1 ? ERA_PAGES[idx + 1] : null;

  return (
    <main className="era-landing-page">
      <nav className="crumb-bar" aria-label={isEn ? "Breadcrumb" : "页面位置"}>
        <Link className="crumb-back" href="/timeline">
          {isEn ? "← Geological Timeline" : "← 返回地质时间轴"}
        </Link>
        <div className="crumb-meta">
          <span className="era-pill" data-era={meta.eraZh}>
            {meta.rangeMa}
          </span>
          <span className="crumb-no">
            {list.length} {isEn ? "species" : "种古生物"}
          </span>
        </div>
      </nav>

      <section className="exhibition-banner era-hero-banner">
        <div className="exhibition-banner-media">
          <img
            src={`/scenes/${meta.coverId}.jpg`}
            alt={isEn ? meta.eraEn : meta.eraZh}
            loading="eager"
          />
          <span className="exhibition-banner-badge">
            {meta.rangeMa} · {list.length} {isEn ? "entries" : "种收录"}
          </span>
        </div>
        <div className="exhibition-banner-body">
          <p className="exhibition-banner-sub">
            {isEn ? "GEOLOGICAL PERIOD ARCHIVE" : "地质纪元专题档案"}
          </p>
          <h1>
            {isEn ? meta.eraEn : meta.eraZh}{" "}
            <small>{isEn ? meta.eraZh : meta.eraEn}</small>
          </h1>
          <p className="era-headline">{isEn ? meta.headlineEn : meta.headlineZh}</p>
          <p className="exhibition-banner-summary">
            {isEn ? meta.summaryEn : meta.summaryZh}
          </p>
          <ul className="era-highlights">
            {(isEn ? meta.highlightsEn : meta.highlightsZh).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      </section>

      <div className="era-toolbar">
        <div className="era-filter-chips" role="group" aria-label={isEn ? "Filter by group" : "按类群筛选"}>
          <button
            type="button"
            className={`chip ${groupFilter === "" ? "is-active" : ""}`}
            aria-current={groupFilter === "" ? "true" : undefined}
            onClick={() => setGroupFilter("")}
          >
            {isEn ? `All (${list.length})` : `全部（${list.length}）`}
          </button>
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              className={`chip ${groupFilter === g ? "is-active" : ""}`}
              aria-current={groupFilter === g ? "true" : undefined}
              onClick={() => setGroupFilter(groupFilter === g ? "" : g)}
            >
              {displayGroup(g, lang)}
            </button>
          ))}
        </div>

        <div className="view-switch" role="group" aria-label={isEn ? "Switch illustration" : "切换图版视角"}>
          {(
            [
              ["plate", "图鉴", "Plate"],
              ["scene", "生态", "Scene"],
              ["skeleton", "骨骼", "Skeleton"],
            ] as const
          ).map(([k, zh, en]) => (
            <button
              key={k}
              type="button"
              className="view-btn"
              aria-pressed={media === k}
              onClick={() => setMedia(k)}
            >
              {isEn ? en : zh}
            </button>
          ))}
        </div>
      </div>

      <div className="exhibition-grid">
        {filtered.map((sp) => {
          const title = displayName(sp, lang);
          const no = displayNoById.get(sp.id) ?? sp.catalogNo;
          const imgUrl =
            media === "scene"
              ? sceneThumbSrc(sp.id)
              : media === "skeleton"
                ? skeletonThumbSrc(sp.id)
                : thumbSrc(sp.id);
          return (
            <Link key={sp.id} href={`/species/${sp.id}`} className="exhibition-card">
              <div className="exhibition-card-thumb">
                <img src={imgUrl} alt={title} width={480} height={270} loading="lazy" />
              </div>
              <div className="exhibition-card-body">
                <div className="exhibition-card-title">
                  <strong>
                    <span className="era-card-no">#{no}</span> {title}
                  </strong>
                  <em lang="la">{sp.nameSci}</em>
                </div>
                <div className="exhibition-card-tags">
                  <span>{displayGroup(speciesGroup(sp.clade, sp.nameZh), lang)}</span>
                  <span>{displayDiet(sp.diet, lang)}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <nav className="pager" aria-label={isEn ? "Adjacent periods" : "前后地质纪元"}>
        {prevEra ? (
          <Link className="pager-link pager-prev" href={`/era/${prevEra.slug}`}>
            <span className="pager-dir">{isEn ? "← Earlier Period" : "← 更早纪元"}</span>
            <span className="pager-name">{isEn ? prevEra.eraEn : prevEra.eraZh}</span>
            <span className="pager-sci">{prevEra.rangeMa}</span>
          </Link>
        ) : (
          <span className="pager-spacer" />
        )}
        {nextEra ? (
          <Link className="pager-link pager-next" href={`/era/${nextEra.slug}`}>
            <span className="pager-dir">{isEn ? "Later Period →" : "更晚纪元 →"}</span>
            <span className="pager-name">{isEn ? nextEra.eraEn : nextEra.eraZh}</span>
            <span className="pager-sci">{nextEra.rangeMa}</span>
          </Link>
        ) : (
          <span className="pager-spacer" />
        )}
      </nav>
    </main>
  );
}
