"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Species } from "@/lib/catalog";
import {
  displayEra,
  displayName,
  displayNameById,
  displaySourceBadge,
  displaySourceLabel,
  useLang,
} from "@/lib/i18n";
import {
  CORE_INSTITUTIONS,
  FEATURED_PAPERS,
  classifySource,
  type SourceCategory,
} from "@/lib/sources";

type Props = {
  items: Species[];
};

type FilterType = "all" | SourceCategory;

const PAPER_NOTE_EN: Record<string, string> = {
  "spinosaurus-aegyptiacus":
    "Based on nearly complete caudal vertebrae from Morocco's Kem Kem beds confirming a tall, paddle-like tail fin; our ecological reconstruction and entry were updated accordingly.",
  "otodus-megalodon":
    "Cartilaginous sharks lack bony ribcages, and recent analyses point to a more slender body profile; we redrew the skeletal view to remove bony ribs and labeled it 'Cartilage'.",
  "dunkleosteus-terrelli":
    "Using orbit-opercular allometry, adult length was revised from older 8–10 m estimates to ~3.4–4.1 m with a stockier build; our entry preserves both historical and modern estimates.",
  "velociraptor-mongoliensis":
    "Quill knobs discovered on the ulna confirmed pennaceous feathers on a ~1.8–2 m, 15–20 kg dromaeosaurid; our plates and text reflect feathered forelimbs and updated mass.",
};

const INST_EN: Record<string, { name: string; subtitle: string; desc: string }> = {
  "https://www.nhm.ac.uk/discover/dino-directory.html": {
    name: "Natural History Museum, London (NHM)",
    subtitle: "Natural History Museum · Dino Directory",
    desc: "Primary institutional reference for taxonomy, formations, and size benchmarks across our Mesozoic dinosaur entries.",
  },
  "https://burgess-shale.rom.on.ca/": {
    name: "Royal Ontario Museum · Burgess Shale (ROM)",
    subtitle: "The Burgess Shale · Royal Ontario Museum",
    desc: "Authoritative anatomical database for soft-bodied Cambrian Explosion fossils (Anomalocaris, Hallucigenia, Opabinia, etc.).",
  },
  "https://www.cmnh.org/": {
    name: "Cleveland Museum of Natural History (CMNH)",
    subtitle: "Cleveland Museum of Natural History",
    desc: "Key repository for Devonian placoderms including holotype material of Dunkleosteus terrelli.",
  },
  "https://paleobiodb.org/": {
    name: "The Paleobiology Database (PBDB)",
    subtitle: "The Paleobiology Database",
    desc: "Open paleontological database for stratigraphic ranges, global fossil occurrences, and taxonomic revisions.",
  },
  "https://zh.wikipedia.org/wiki/Portal:%E5%8F%A4%E7%94%9F%E7%89%A9": {
    name: "Wikipedia (English & Chinese)",
    subtitle: "Cross-checked across all 573 species entries",
    desc: "Every entry links directly to corresponding English and Chinese Wikipedia articles for primary citations and taxonomic updates.",
  },
};

export function ReferencesView({ items }: Props) {
  const { lang, isEn } = useLang();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<FilterType>("all");
  const [eraFilter, setEraFilter] = useState("all");

  const stats = useMemo(() => {
    let total = 0;
    let journals = 0;
    let wikis = 0;
    let museums = 0;
    const journalList: Array<{
      speciesId: string;
      speciesZh: string;
      speciesSci: string;
      era: string;
      label: string;
      url: string;
      host: string;
    }> = [];

    for (const sp of items) {
      for (const src of sp.sources) {
        total += 1;
        const info = classifySource(src.url);
        if (info.category === "journal") {
          journals += 1;
          journalList.push({
            speciesId: sp.id,
            speciesZh: sp.nameZh,
            speciesSci: sp.nameSci,
            era: sp.era,
            label: src.label,
            url: src.url,
            host: info.host.replace(/^www\./, ""),
          });
        } else if (info.category === "wiki") {
          wikis += 1;
        } else {
          museums += 1;
        }
      }
    }

    return { total, journals, wikis, museums, journalList };
  }, [items]);

  const eras = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const sp of items) {
      if (!seen.has(sp.era)) {
        seen.add(sp.era);
        out.push(sp.era);
      }
    }
    return out;
  }, [items]);

  const filteredSpecies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((sp) => {
      if (eraFilter !== "all" && sp.era !== eraFilter) return false;
      if (categoryFilter !== "all") {
        const hasCat = sp.sources.some((s) => classifySource(s.url).category === categoryFilter);
        if (!hasCat) return false;
      }
      if (!q) return true;
      const inName =
        sp.nameZh.toLowerCase().includes(q) ||
        displayName(sp, "en").toLowerCase().includes(q) ||
        sp.nameSci.toLowerCase().includes(q) ||
        sp.era.toLowerCase().includes(q) ||
        displayEra(sp.era, "en").toLowerCase().includes(q);
      const inSource = sp.sources.some(
        (s) => s.label.toLowerCase().includes(q) || s.url.toLowerCase().includes(q),
      );
      return inName || inSource;
    });
  }, [items, query, categoryFilter, eraFilter]);

  return (
    <div className="ref-page">
      <header className="ref-hero">
        <p className="eyebrow">{isEn ? "ATLAS · SOURCES & VERIFICATION" : "图鉴 · 文献考据与核验"}</p>
        <h1>{isEn ? "References & Authoritative Sources" : "权威文献与资料来源"}</h1>
        <p className="ref-lead">
          {isEn ? (
            <>
              All {items.length} species entries and plates are verified against peer-reviewed paleontology journals, museum databases, and Wikipedia, totaling <strong>{stats.total}</strong> external citations: <strong>{stats.journals}</strong> journal papers, <strong>{stats.museums}</strong> museum &amp; database records, and <strong>{stats.wikis}</strong> Wikipedia articles.
            </>
          ) : (
            <>
              全站 {items.length} 种古生物词条与复原图版均基于同行评议古生物学期刊、国际自然史博物馆馆藏数据库及中英文维基百科核验整理。累计收录{" "}
              <strong>{stats.total}</strong> 条可点击外部参考链接，其中同行评议期刊论文{" "}
              <strong>{stats.journals}</strong> 篇、自然史馆藏与专业数据库{" "}
              <strong>{stats.museums}</strong> 条、中英文维基百科词条 <strong>{stats.wikis}</strong> 条。
            </>
          )}
        </p>

        <div className="ref-stat-row" aria-label={isEn ? "Source statistics" : "来源统计"}>
          <div className="ref-stat-box">
            <strong>{items.length}</strong>
            <span>{isEn ? "Species" : "收录物种"}</span>
          </div>
          <div className="ref-stat-box">
            <strong>{stats.journals}</strong>
            <span>{isEn ? "Peer-Reviewed" : "同行评议期刊"}</span>
          </div>
          <div className="ref-stat-box">
            <strong>{stats.museums}</strong>
            <span>{isEn ? "Museums & DBs" : "馆藏与数据库"}</span>
          </div>
          <div className="ref-stat-box">
            <strong>{stats.wikis}</strong>
            <span>{isEn ? "Wikipedia Links" : "中英文维基百科"}</span>
          </div>
        </div>
      </header>

      <section className="ref-section" aria-labelledby="ref-featured-heading">
        <div className="ref-section-head">
          <h2 id="ref-featured-heading">
            {isEn ? "Key Scientific Revisions & Primary Papers" : "重点学术订正与原始论文"}
          </h2>
          <p>
            {isEn
              ? "These four peer-reviewed studies directly guided anatomical and size revisions across our plates and text."
              : "以下四篇代表性同行评议论文直接指导了本站复原图解剖细节与体型数据的专项修订。"}
          </p>
        </div>

        <div className="ref-paper-grid">
          {FEATURED_PAPERS.map((paper) => (
            <article key={paper.doi} className="ref-paper-card">
              <div className="ref-paper-top">
                <span className="source-badge is-journal">
                  {paper.journal} · {paper.year}
                </span>
                <span className="ref-doi">DOI: {paper.doi}</span>
              </div>
              <h3 className="ref-paper-species">
                <Link href={`/species/${paper.speciesId}`}>
                  {displayNameById(paper.speciesId, paper.speciesZh, lang)}{" "}
                  <em lang="la">{paper.speciesSci}</em>
                </Link>
              </h3>
              <p className="ref-paper-title">{paper.title}</p>
              <p className="ref-paper-authors">{paper.authors}</p>
              <p className="ref-paper-note">
                {isEn ? PAPER_NOTE_EN[paper.speciesId] ?? paper.revisionNote : paper.revisionNote}
              </p>
              <div className="ref-paper-links">
                <a className="ref-link-btn is-primary" href={paper.paperUrl} target="_blank" rel="noreferrer">
                  {isEn ? "Read Paper ↗" : "阅读原始论文 ↗"}
                </a>
                <a className="ref-link-btn" href={paper.wikiEnUrl} target="_blank" rel="noreferrer">
                  English Wikipedia ↗
                </a>
                <a className="ref-link-btn" href={paper.wikiZhUrl} target="_blank" rel="noreferrer">
                  {isEn ? "Chinese Wiki ↗" : "中文维基 ↗"}
                </a>
                <Link className="ref-link-btn" href={`/species/${paper.speciesId}`}>
                  {isEn ? "Species Entry →" : "本站词条 →"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ref-section" aria-labelledby="ref-journals-heading">
        <div className="ref-section-head">
          <h2 id="ref-journals-heading">
            {isEn
              ? `Peer-Reviewed Journal Papers (${stats.journalList.length})`
              : `全站同行评议期刊论文总览（${stats.journalList.length} 篇）`}
          </h2>
          <p>
            {isEn
              ? "Direct citations to Nature, Science, Cell, PNAS, PLOS ONE, Royal Society, MDPI, and PubMed."
              : "汇总全站条目中直接引用的 Nature、Science、Cell、PNAS、PLOS ONE、Royal Society、MDPI、PubMed 等国际学术期刊文献。"}
          </p>
        </div>

        <ul className="ref-journal-list">
          {stats.journalList.map((entry) => (
            <li key={`${entry.speciesId}-${entry.url}`} className="ref-journal-item">
              <div className="ref-journal-meta">
                <Link className="ref-journal-sp" href={`/species/${entry.speciesId}`}>
                  {displayNameById(entry.speciesId, entry.speciesZh, lang)}
                </Link>
                <span className="ref-journal-era">{displayEra(entry.era, lang)}</span>
                <span className="ref-journal-host">{entry.host}</span>
              </div>
              <a className="ref-journal-link" href={entry.url} target="_blank" rel="noreferrer">
                {entry.label} ↗
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="ref-section" aria-labelledby="ref-inst-heading">
        <div className="ref-section-head">
          <h2 id="ref-inst-heading">
            {isEn ? "Core Natural History Institutions & Databases" : "核心自然史馆藏与专业数据库"}
          </h2>
          <p>
            {isEn
              ? "Primary museum collections and open databases supporting taxonomy, localities, and specimen data."
              : "本站物种分类谱系、标本产地与基础科普资料的主要依托机构。"}
          </p>
        </div>

        <div className="ref-inst-grid">
          {CORE_INSTITUTIONS.map((inst) => {
            const en = INST_EN[inst.url];
            return (
              <a
                key={inst.url}
                className="ref-inst-card"
                href={inst.url}
                target="_blank"
                rel="noreferrer"
              >
                <strong>{isEn && en ? en.name : inst.name} ↗</strong>
                <small>{isEn && en ? en.subtitle : inst.subtitle}</small>
                <p>{isEn && en ? en.desc : inst.desc}</p>
              </a>
            );
          })}
        </div>
      </section>

      <section className="ref-section" aria-labelledby="ref-index-heading">
        <div className="ref-section-head">
          <h2 id="ref-index-heading">
            {isEn
              ? `Complete Reference Index (${items.length} Species)`
              : `全站 ${items.length} 种物种维基百科与馆藏来源索引`}
          </h2>
          <p>
            {isEn
              ? "Search by English name, Chinese name, scientific name, period, or source."
              : "支持按中文名、英文名、拉丁学名、地质年代或来源名称实时检索全部物种的维基百科与参考链接。"}
          </p>
        </div>

        <div className="ref-controls">
          <input
            type="search"
            className="ref-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? "Search species, scientific name, journal, or museum..."
                : "搜索物种中文名、英文名、拉丁名或期刊/博物馆名…"
            }
            aria-label={isEn ? "Search species sources" : "搜索物种来源"}
          />
          <select
            className="ref-select"
            value={eraFilter}
            onChange={(e) => setEraFilter(e.target.value)}
            aria-label={isEn ? "Filter by period" : "按地质年代筛选"}
          >
            <option value="all">
              {isEn ? `All Periods (${eras.length})` : `全部年代（${eras.length} 纪）`}
            </option>
            {eras.map((era) => (
              <option key={era} value={era}>
                {displayEra(era, lang)}
              </option>
            ))}
          </select>
          <div className="ref-filter-pills" role="group" aria-label={isEn ? "Filter by source type" : "按来源类型筛选"}>
            {(
              [
                ["all", isEn ? "All" : "全部来源"],
                ["journal", isEn ? "Journals" : "权威期刊"],
                ["museum", isEn ? "Museums" : "馆藏与数据库"],
                ["wiki", isEn ? "Wikipedia" : "维基百科"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`ref-pill ${categoryFilter === key ? "is-active" : ""}`}
                onClick={() => setCategoryFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <p className="ref-count-note">
          {isEn ? (
            <>
              Showing <strong>{filteredSpecies.length}</strong> / {items.length} species
            </>
          ) : (
            <>
              当前显示 <strong>{filteredSpecies.length}</strong> / {items.length} 种物种
            </>
          )}
        </p>

        <div className="ref-index-list">
          {filteredSpecies.map((sp) => {
            const visibleSources =
              categoryFilter === "all"
                ? sp.sources
                : sp.sources.filter((s) => classifySource(s.url).category === categoryFilter);
            return (
              <div key={sp.id} className="ref-index-row">
                <div className="ref-index-sp">
                  <Link href={`/species/${sp.id}`} className="ref-index-name">
                    {displayName(sp, lang)}
                  </Link>
                  <span className="ref-index-sci" lang="la">
                    {sp.nameSci}
                  </span>
                  <span className="ref-index-era">{displayEra(sp.era, lang)}</span>
                </div>
                <div className="ref-index-links">
                  {visibleSources.map((src) => {
                    const cls = classifySource(src.url);
                    return (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className={`ref-source-chip is-${cls.category}`}
                      >
                        <span className="ref-chip-tag">
                          {displaySourceBadge(cls.category, lang)}
                        </span>
                        <span>{displaySourceLabel(src, lang)} ↗</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
