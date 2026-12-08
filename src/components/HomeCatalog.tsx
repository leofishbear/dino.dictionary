"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  catalog,
  diets,
  displayNoById,
  eras,
  formatLengthLabel,
  groupFacets,
  homeDeck,
  orderedSpecies,
  parseLengthMeters,
  regionFacets,
  species,
  sceneThumbSrc,
  skeletonThumbSrc,
  thumbSrc,
  type Species,
} from "@/lib/catalog";
import {
  blankFilters,
  filterSpecies,
  filtersActive,
  hrefFor,
  type Filters,
} from "@/lib/search";
import { useCollectionState } from "@/lib/userState";

type ViewMode = "list" | "gallery";
type SortMode = "era" | "size" | "name";
type CardMedia = "scene" | "plate" | "skeleton";

const QUICK_QUERIES = ["霸王龙", "奇虾", "风神翼龙", "沧龙", "巨齿鲨", "猛犸象"] as const;
const TOP_REGION_COUNT = 6;

function plateSrc(id: string): string {
  return `/plates/${id}.jpg`;
}

function filtersFromLocation(): Filters {
  if (typeof window === "undefined") return blankFilters();
  const params = new URLSearchParams(window.location.search);
  const first = (key: string) => params.get(key)?.trim() ?? "";
  return {
    ...blankFilters(),
    query: first("q"),
    era: first("era"),
    diet: first("diet"),
    distribution: first("distribution"),
    group: first("group"),
  };
}

function Chip({
  href,
  current,
  era,
  onSelect,
  children,
}: {
  href: string;
  current: boolean;
  era?: string;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="chip"
      aria-current={current ? "true" : undefined}
      data-era={era}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
          return;
        }
        event.preventDefault();
        onSelect();
      }}
    >
      {children}
    </a>
  );
}

function SpeciesRow({
  item,
  plated,
  isFav,
  isRead,
  cardMedia,
}: {
  item: Species;
  plated: boolean;
  isFav: boolean;
  isRead: boolean;
  cardMedia: CardMedia;
}) {
  const no = displayNoById.get(item.id) ?? item.catalogNo;
  return (
    <li>
      <Link className="row" href={`/species/${item.id}`}>
        <span className="no">{no}</span>
        <span className="row-copy">
          <span className="zh">
            {item.nameZh}
            {isFav ? <span className="mark-fav" title="已收藏"> ★</span> : null}
            {isRead && !isFav ? <span className="mark-read" title="已阅"> ·</span> : null}
          </span>
          <span className="sci" lang="la">
            {item.nameSci}
          </span>
          <span className="meta">
            {item.era} · {item.diet} · {item.distribution}
          </span>
        </span>
        {plated ? (
          <span className="thumbslot" aria-hidden="true">
            <img
              src={cardMedia === "scene" ? sceneThumbSrc(item.id) : cardMedia === "skeleton" ? skeletonThumbSrc(item.id) : thumbSrc(item.id)}
              alt=""
              loading="lazy"
              decoding="async"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fb) {
                  img.dataset.fb = "1";
                  img.src = plateSrc(item.id);
                }
              }}
            />
          </span>
        ) : (
          <span className="thumbslot thumbslot-empty" aria-hidden="true" />
        )}
      </Link>
    </li>
  );
}

function SpeciesCard({
  item,
  plated,
  isFav,
  cardMedia,
}: {
  item: Species;
  plated: boolean;
  isFav: boolean;
  cardMedia: CardMedia;
}) {
  const no = displayNoById.get(item.id) ?? item.catalogNo;
  const len = parseLengthMeters(item.sizeText);
  return (
    <li>
      <Link className="plate-card" data-era={item.era} href={`/species/${item.id}`}>
        <div className="plate-card-media" aria-hidden="true">
          {plated ? (
            <img
              src={cardMedia === "scene" ? sceneThumbSrc(item.id) : cardMedia === "skeleton" ? skeletonThumbSrc(item.id) : thumbSrc(item.id)}
              alt=""
              loading="lazy"
              decoding="async"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fb) {
                  img.dataset.fb = "1";
                  img.src = plateSrc(item.id);
                }
              }}
            />
          ) : (
            <div className="plate-card-empty">配图待补</div>
          )}
          <span className="plate-card-no">{no}</span>
          {isFav ? <span className="plate-card-fav" aria-label="已收藏">★</span> : null}
          {len !== null ? <span className="plate-card-len">约 {formatLengthLabel(len)}</span> : null}
        </div>
        <div className="plate-card-body">
          <span className="zh">{item.nameZh}</span>
          <span className="sci" lang="la">
            {item.nameSci}
          </span>
          <span className="meta">
            {item.era} · {item.diet} · {item.distribution}
          </span>
        </div>
      </Link>
    </li>
  );
}

const BATCH_SIZE = 36;

function dailyBaseIndex(total: number): number {
  const now = new Date();
  const key = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0;
  }
  return total > 0 ? h % total : 0;
}

export function HomeCatalog({ platedIds }: { platedIds: string[] }) {
  const router = useRouter();
  const plated = useMemo(() => new Set(platedIds), [platedIds]);
  const { readIds, favIds } = useCollectionState();
  const [filters, setFilters] = useState<Filters>(blankFilters);
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("gallery");
  const [cardMedia, setCardMedia] = useState<CardMedia>("scene");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [dailyOffset, setDailyOffset] = useState(0);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("era");
  const [showAllRegions, setShowAllRegions] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const sync = () => setFilters(filtersFromLocation());
    sync();
    window.addEventListener("popstate", sync);
    const savedView = window.localStorage.getItem("dino-view");
    if (savedView === "list" || savedView === "gallery") setViewMode(savedView);
    const savedMedia = window.localStorage.getItem("dino-card-media");
    if (savedMedia === "scene" || savedMedia === "plate" || savedMedia === "skeleton") setCardMedia(savedMedia);
    const onScroll = () => setShowBackTop(window.scrollY > 520);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("dino-view", mode);
    }
  };

  const changeCardMedia = (mode: CardMedia) => {
    setCardMedia(mode);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("dino-card-media", mode);
    }
  };

  const updateFilters = useCallback(
    (patch: Partial<Filters>, historyMode: "push" | "replace" = "push") => {
      setFilters((prev) => {
        const next = { ...prev, ...patch };
        if (typeof window !== "undefined") {
          const url = hrefFor(next);
          if (historyMode === "replace") {
            window.history.replaceState(null, "", url);
          } else {
            window.history.pushState(null, "", url);
          }
        }
        return next;
      });
    },
    [],
  );

  const results = useMemo(() => {
    let filtered = filterSpecies(orderedSpecies, filters, catalog.search.match);
    if (onlyFavs) {
      filtered = filtered.filter((item) => favIds.has(item.id));
    }
    if (sortMode === "size") {
      return [...filtered].sort((a, b) => {
        const la = parseLengthMeters(a.sizeText) ?? -1;
        const lb = parseLengthMeters(b.sizeText) ?? -1;
        return lb - la || a.nameZh.localeCompare(b.nameZh, "zh-CN");
      });
    }
    if (sortMode === "name") {
      return [...filtered].sort((a, b) => a.nameZh.localeCompare(b.nameZh, "zh-CN"));
    }
    return filtered;
  }, [filters, sortMode, onlyFavs, favIds]);

  const eraCounts = useMemo(
    () => new Map(eras.map((era) => [era, species.filter((item) => item.era === era).length])),
    [],
  );

  const dietCounts = useMemo(
    () => new Map(diets.map((diet) => [diet, species.filter((item) => item.diet === diet).length])),
    [],
  );

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [filters, sortMode, onlyFavs]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || visibleCount >= results.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(results.length, prev + BATCH_SIZE));
        }
      },
      { rootMargin: "320px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visibleCount, results.length]);

  const visibleResults = useMemo(
    () => results.slice(0, visibleCount),
    [results, visibleCount],
  );

  const grouped = useMemo(() => {
    return eras
      .map((era) => ({
        era,
        items: visibleResults.filter((item) => item.era === era),
      }))
      .filter((group) => group.items.length > 0);
  }, [visibleResults]);

  const dailySpecies = useMemo(() => {
    const base = dailyBaseIndex(orderedSpecies.length);
    return orderedSpecies[(base + dailyOffset) % orderedSpecies.length];
  }, [dailyOffset]);

  const topRegions = useMemo(() => regionFacets.slice(0, TOP_REGION_COUNT), []);
  const extraRegions = useMemo(() => regionFacets.slice(TOP_REGION_COUNT), []);
  const activeInExtra = extraRegions.some((r) => r.name === filters.distribution);
  const visibleRegions = showAllRegions || activeInExtra ? regionFacets : topRegions;
  const knownRegionNames = useMemo(() => new Set(regionFacets.map((r) => r.name)), []);

  const openRandomSpecies = () => {
    const pool = results.length > 0 ? results : orderedSpecies;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) router.push(`/species/${pick.id}`);
  };

  return (
    <article>
      <div className="hero-top">
        <p className="kicker">图鉴 · 目录 {catalog.version}</p>
        <div className="collection-pill" aria-label="图鉴阅读进度">
          <span>已阅 {readIds.size}/{species.length}</span>
          <button
            type="button"
            className="fav-filter-btn"
            aria-pressed={onlyFavs}
            onClick={() => setOnlyFavs((v) => !v)}
          >
            ★ 收藏 {favIds.size}
          </button>
        </div>
      </div>

      <h1>古生物百科</h1>
      <p className="deck">{homeDeck()}</p>

      {!filtersActive(filters) && !onlyFavs && dailySpecies ? (
        <section className="daily-card" aria-label="今日古生物推荐">
          <Link className="daily-card-thumb" href={`/species/${dailySpecies.id}`}>
            <img
              src={
                cardMedia === "scene"
                  ? sceneThumbSrc(dailySpecies.id)
                  : cardMedia === "skeleton"
                    ? skeletonThumbSrc(dailySpecies.id)
                    : thumbSrc(dailySpecies.id)
              }
              alt={dailySpecies.nameZh}
            />
          </Link>
          <div className="daily-card-body">
            <div className="daily-card-head">
              <span className="daily-badge">今日古生物</span>
              <span className="daily-era">{dailySpecies.era}</span>
              <button
                type="button"
                className="daily-shuffle"
                onClick={() => setDailyOffset((n) => n + 1)}
              >
                换一只 ↻
              </button>
            </div>
            <Link className="daily-title-link" href={`/species/${dailySpecies.id}`}>
              <strong>{dailySpecies.nameZh}</strong>
              <em lang="la">{dailySpecies.nameSci}</em>
            </Link>
            <p className="daily-intro">{dailySpecies.intro}</p>
          </div>
        </section>
      ) : null}

      <form
        className="search"
        action="/"
        method="get"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          updateFilters({ query: filters.query.trim() }, "push");
        }}
      >
        {filters.era ? <input type="hidden" name="era" value={filters.era} /> : null}
        {filters.diet ? <input type="hidden" name="diet" value={filters.diet} /> : null}
        {filters.distribution ? (
          <input type="hidden" name="distribution" value={filters.distribution} />
        ) : null}
        {filters.group ? <input type="hidden" name="group" value={filters.group} /> : null}
        <div className="search-field">
          <label htmlFor="q">搜索</label>
          <input
            id="q"
            name="q"
            type="search"
            value={filters.query}
            onChange={(event) => updateFilters({ query: event.target.value }, "replace")}
            placeholder="中文名、学名或别名"
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>
        <button type="submit">检索</button>
      </form>

      <div className="quick-queries" aria-label="快捷示例检索">
        <span className="quick-label">试搜</span>
        {QUICK_QUERIES.map((term) => (
          <button
            key={term}
            type="button"
            className="quick-btn"
            aria-pressed={filters.query === term}
            onClick={() => updateFilters({ query: filters.query === term ? "" : term }, "push")}
          >
            {term}
          </button>
        ))}
      </div>

      <div className="facets-toggle-bar">
        <button
          type="button"
          className={`facets-toggle-btn ${mobileFiltersOpen ? "is-open" : ""}`}
          aria-expanded={mobileFiltersOpen}
          onClick={() => setMobileFiltersOpen((v) => !v)}
        >
          <span>
            筛选
            {(() => {
              const active = [filters.era, filters.group, filters.diet, filters.distribution].filter(Boolean);
              return active.length > 0
                ? ` · 已选 ${active.length} 项（${active.join(" / ")}）`
                : "（时代 · 类群 · 食性 · 分布）";
            })()}
          </span>
          <span className="facets-toggle-arrow" aria-hidden="true">
            {mobileFiltersOpen ? "收起 ▴" : "展开 ▾"}
          </span>
        </button>
        {(filters.era || filters.group || filters.diet || filters.distribution) ? (
          <button
            type="button"
            className="facets-quick-clear"
            onClick={() => updateFilters({ era: "", group: "", diet: "", distribution: "" }, "push")}
          >
            清空
          </button>
        ) : null}
      </div>

      <div className={`facets ${mobileFiltersOpen ? "is-open" : ""}`}>
        <div className="facet facet-era">
          <div className="facet-name">时代</div>
          <div className="facet-options" role="group" aria-label="按时代筛选">
            <Chip
              href={hrefFor(filters, { era: "" })}
              current={!filters.era}
              onSelect={() => updateFilters({ era: "" })}
            >
              全部
            </Chip>
            {eras.map((era) => (
              <Chip
                key={era}
                href={hrefFor(filters, { era: filters.era === era ? "" : era })}
                current={filters.era === era}
                era={era}
                onSelect={() => updateFilters({ era: filters.era === era ? "" : era })}
              >
                {era}
                <span className="count">{eraCounts.get(era)}</span>
              </Chip>
            ))}
          </div>
        </div>

        <div className="facet">
          <div className="facet-name">类群</div>
          <div className="facet-options" role="group" aria-label="按类群筛选">
            <Chip
              href={hrefFor(filters, { group: "" })}
              current={!filters.group}
              onSelect={() => updateFilters({ group: "" })}
            >
              全部
            </Chip>
            {groupFacets.map(({ name, count }) => (
              <Chip
                key={name}
                href={hrefFor(filters, { group: filters.group === name ? "" : name })}
                current={filters.group === name}
                onSelect={() => updateFilters({ group: filters.group === name ? "" : name })}
              >
                {name}
                <span className="count">{count}</span>
              </Chip>
            ))}
          </div>
        </div>

        <div className="facet">
          <div className="facet-name">食性</div>
          <div className="facet-options" role="group" aria-label="按食性筛选">
            <Chip
              href={hrefFor(filters, { diet: "" })}
              current={!filters.diet}
              onSelect={() => updateFilters({ diet: "" })}
            >
              全部
            </Chip>
            {diets.map((diet) => (
              <Chip
                key={diet}
                href={hrefFor(filters, { diet: filters.diet === diet ? "" : diet })}
                current={filters.diet === diet}
                onSelect={() => updateFilters({ diet: filters.diet === diet ? "" : diet })}
              >
                {diet}
                <span className="count">{dietCounts.get(diet)}</span>
              </Chip>
            ))}
          </div>
        </div>

        <div className="facet">
          <div className="facet-name">分布</div>
          <div className="facet-options" role="group" aria-label="按分布筛选">
            <Chip
              href={hrefFor(filters, { distribution: "" })}
              current={!filters.distribution}
              onSelect={() => updateFilters({ distribution: "" })}
            >
              全部
            </Chip>
            {visibleRegions.map(({ name, count }) => (
              <Chip
                key={name}
                href={hrefFor(filters, {
                  distribution: filters.distribution === name ? "" : name,
                })}
                current={filters.distribution === name}
                onSelect={() =>
                  updateFilters({
                    distribution: filters.distribution === name ? "" : name,
                  })
                }
              >
                {name}
                <span className="count">{count}</span>
              </Chip>
            ))}
            {extraRegions.length > 0 && !activeInExtra ? (
              <button
                type="button"
                className="chip chip-more"
                onClick={() => setShowAllRegions((prev) => !prev)}
              >
                {showAllRegions ? "收起地区" : `更多地区 +${extraRegions.length}`}
              </button>
            ) : null}
            {filters.distribution && !knownRegionNames.has(filters.distribution) ? (
              <Chip
                href={hrefFor(filters, { distribution: "" })}
                current
                onSelect={() => updateFilters({ distribution: "" })}
              >
                {filters.distribution}
              </Chip>
            ) : null}
          </div>
        </div>
      </div>

      <div className="result-bar">
        <h2 className="result-head">
          {onlyFavs ? "我的收藏" : filters.query ? `「${filters.query}」` : "目录"}
          <span>{results.length} 条</span>
        </h2>

        <div className="result-actions">
          {filtersActive(filters) || onlyFavs ? (
            <a
              className="text-link clear-link"
              href="/"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                setOnlyFavs(false);
                updateFilters(blankFilters(), "push");
              }}
            >
              清空筛选
            </a>
          ) : null}

          <label className="sort-wrap">
            <span className="sr-only">排序方式</span>
            <select
              className="sort-select"
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              aria-label="排序方式"
            >
              <option value="era">按时代分组</option>
              <option value="size">按体长降序</option>
              <option value="name">按中文名称</option>
            </select>
          </label>

          <button type="button" className="action-btn" onClick={openRandomSpecies}>
            随机翻一条
          </button>

          <div className="view-switch" role="group" aria-label="切换卡片图版">
            <button
              type="button"
              className="view-btn"
              aria-pressed={cardMedia === "scene"}
              onClick={() => changeCardMedia("scene")}
            >
              生态图
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={cardMedia === "plate"}
              onClick={() => changeCardMedia("plate")}
            >
              侧视图
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={cardMedia === "skeleton"}
              onClick={() => changeCardMedia("skeleton")}
            >
              骨骼图
            </button>
          </div>

          <div className="view-switch" role="group" aria-label="切换浏览视图">
            <button
              type="button"
              className="view-btn"
              aria-pressed={viewMode === "gallery"}
              onClick={() => changeViewMode("gallery")}
            >
              图鉴
            </button>
            <button
              type="button"
              className="view-btn"
              aria-pressed={viewMode === "list"}
              onClick={() => changeViewMode("list")}
            >
              清单
            </button>
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <p className="empty">
          {onlyFavs ? "还没有收藏任何物种，点进条目页即可点击「☆ 收藏」。" : "没有符合的条目。换一个词，或清空筛选再看。"}
        </p>
      ) : sortMode === "era" ? (
        <div className="era-catalog">
          {grouped.map(({ era, items }) => (
            <section key={era} className="era-block" data-era={era} aria-labelledby={`era-${era}`}>
              <h3 className="era-heading" id={`era-${era}`}>
                <span className="era-mark" aria-hidden="true" />
                {era}
                <span className="era-count">{items.length}</span>
              </h3>
              {viewMode === "list" ? (
                <ul className="ledger">
                  {items.map((item) => (
                    <SpeciesRow
                      key={item.id}
                      item={item}
                      plated={plated.has(item.id)}
                      isFav={favIds.has(item.id)}
                      isRead={readIds.has(item.id)}
                      cardMedia={cardMedia}
                    />
                  ))}
                </ul>
              ) : (
                <ul className="plate-grid">
                  {items.map((item) => (
                    <SpeciesCard
                      key={item.id}
                      item={item}
                      plated={plated.has(item.id)}
                      isFav={favIds.has(item.id)}
                      cardMedia={cardMedia}
                    />
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      ) : (
        <div className="era-catalog">
          {viewMode === "list" ? (
            <ul className="ledger">
              {visibleResults.map((item) => (
                <SpeciesRow
                  key={item.id}
                  item={item}
                  plated={plated.has(item.id)}
                  isFav={favIds.has(item.id)}
                  isRead={readIds.has(item.id)}
                  cardMedia={cardMedia}
                />
              ))}
            </ul>
          ) : (
            <ul className="plate-grid">
              {visibleResults.map((item) => (
                <SpeciesCard
                  key={item.id}
                  item={item}
                  plated={plated.has(item.id)}
                  isFav={favIds.has(item.id)}
                  cardMedia={cardMedia}
                />
              ))}
            </ul>
          )}
        </div>
      )}

      {visibleCount < results.length ? (
        <div ref={loadMoreRef} className="load-more-bar">
          <button
            type="button"
            className="load-more-btn"
            onClick={() => setVisibleCount((prev) => Math.min(results.length, prev + BATCH_SIZE))}
          >
            加载更多（已显示 {visibleCount} / {results.length}）
          </button>
          <button
            type="button"
            className="load-more-all"
            onClick={() => setVisibleCount(results.length)}
          >
            显示全部
          </button>
        </div>
      ) : null}

      {showBackTop ? (
        <button
          type="button"
          className="back-top"
          aria-label="返回顶部"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑ 顶部
        </button>
      ) : null}
    </article>
  );
}
