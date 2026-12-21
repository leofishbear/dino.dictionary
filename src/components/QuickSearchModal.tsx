"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { catalog, orderedSpecies, sceneThumbSrc } from "@/lib/catalog";
import { displayEra, displayName, filterSpeciesBilingual, useLang } from "@/lib/i18n";
import { hasGeneratedPlate } from "@/lib/platedIds";
import { SpecimenPlaceholder } from "@/components/SpecimenPlaceholder";

const POPULAR_IDS = [
  "tyrannosaurus-rex",
  "spinosaurus-aegyptiacus",
  "otodus-megalodon",
  "anomalocaris-canadensis",
  "quetzalcoatlus-northropi",
  "mammuthus-primigenius",
];

export function QuickSearchModal() {
  const { lang, isEn } = useLang();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
    }
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim();
    if (!q) {
      return POPULAR_IDS.map((id) => orderedSpecies.find((s) => s.id === id)).filter(
        (s): s is (typeof orderedSpecies)[number] => Boolean(s),
      );
    }
    return filterSpeciesBilingual(
      orderedSpecies,
      { query: q, era: "", diet: "", distribution: "", group: "" },
      catalog.search.match,
    ).slice(0, 12);
  }, [query]);

  function go(id: string) {
    setOpen(false);
    router.push(`/species/${id}`);
  }

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (matches.length ? (i + 1) % matches.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (matches.length ? (i - 1 + matches.length) % matches.length : 0));
    } else if (e.key === "Enter" && matches[activeIdx]) {
      e.preventDefault();
      go(matches[activeIdx].id);
    }
  }

  return (
    <>
      <button
        type="button"
        className="quick-search-trigger"
        onClick={() => setOpen(true)}
        aria-label={isEn ? "Quick search (Ctrl+K)" : "全站快速搜索 (Ctrl+K)"}
        title={isEn ? "Quick search (⌘K / Ctrl+K)" : "全站快速搜索 (⌘K / Ctrl+K)"}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.8-3.8" strokeLinecap="round" />
        </svg>
        <span className="qs-label">{isEn ? "Search" : "快搜"}</span>
        <kbd className="qs-kbd">⌘K</kbd>
      </button>

      {open ? (
        <div
          className="qs-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Quick species search" : "全站快速检索"}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="qs-panel">
            <div className="qs-input-row">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.8-3.8" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                onKeyDown={onInputKeyDown}
                placeholder={
                  isEn
                    ? "Search common name, scientific name, or period (e.g. T. rex / Megalodon)..."
                    : "输入中文名、英文名、拉丁学名或别名（如 霸王龙 / 奇虾 / T. rex）…"
                }
                autoComplete="off"
              />
              <button
                type="button"
                className="qs-close"
                onClick={() => setOpen(false)}
                aria-label={isEn ? "Close search" : "关闭搜索"}
              >
                Esc
              </button>
            </div>

            <div className="qs-hint-row">
              <span>
                {query.trim()
                  ? isEn
                    ? `${matches.length} match${matches.length === 1 ? "" : "es"}`
                    : `找到 ${matches.length} 条匹配`
                  : isEn
                    ? "Popular Species"
                    : "热门直达"}
              </span>
              <span className="qs-keys-tip">
                {isEn ? "↑↓ Select · Enter Open" : "↑↓ 选择 · Enter 打开"}
              </span>
            </div>

            <ul className="qs-list">
              {matches.length > 0 ? (
                matches.map((item, idx) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`qs-item ${idx === activeIdx ? "is-active" : ""}`}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => go(item.id)}
                    >
                      {hasGeneratedPlate(item.id) ? (
                        <img src={sceneThumbSrc(item.id)} alt="" loading="lazy" />
                      ) : (
                        <SpecimenPlaceholder
                          variant="compact"
                          nameZh={displayName(item, lang)}
                          className="qs-placeholder"
                        />
                      )}
                      <span className="qs-item-copy">
                        <strong>{displayName(item, lang)}</strong>
                        <em lang="la">{item.nameSci}</em>
                      </span>
                      <span className="qs-item-era">{displayEra(item.era, lang)}</span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="qs-empty">
                  {isEn
                    ? `No species matched "${query}". Try another name or period.`
                    : `未找到「${query}」对应的古生物，换个关键词试试。`}
                </li>
              )}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
