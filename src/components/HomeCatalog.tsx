"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  catalog,
  diets,
  distributions,
  eras,
  homeDeck,
  species,
  type Species,
} from "@/lib/catalog";
import {
  blankFilters,
  filterSpecies,
  filtersActive,
  hrefFor,
  type Filters,
} from "@/lib/search";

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
  };
}

function Chip({
  href,
  current,
  era,
  children,
}: {
  href: string;
  current: boolean;
  era?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="chip"
      aria-current={current ? "true" : undefined}
      data-era={era}
    >
      {children}
    </a>
  );
}

function SpeciesRow({ item, plated }: { item: Species; plated: boolean }) {
  return (
    <li>
      <Link className="row" href={`/species/${item.id}`}>
        <span className="no">{item.catalogNo}</span>
        <span className="row-copy">
          <span className="zh">{item.nameZh}</span>
          <span className="sci" lang="la">
            {item.nameSci}
          </span>
          <span className="meta">
            {item.era} · {item.diet} · {item.distribution}
          </span>
        </span>
        {plated ? (
          <span className="thumbslot" aria-hidden="true">
            <img src={plateSrc(item.id)} alt="" />
          </span>
        ) : (
          <span className="thumbslot thumbslot-empty" aria-hidden="true" />
        )}
      </Link>
    </li>
  );
}

export function HomeCatalog({ platedIds }: { platedIds: string[] }) {
  const plated = useMemo(() => new Set(platedIds), [platedIds]);
  const [filters, setFilters] = useState<Filters>(blankFilters);

  useEffect(() => {
    const sync = () => setFilters(filtersFromLocation());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const results = useMemo(
    () => filterSpecies(species, filters, catalog.search.match),
    [filters],
  );

  const eraCounts = useMemo(
    () => new Map(eras.map((era) => [era, species.filter((item) => item.era === era).length])),
    [],
  );

  const grouped = useMemo(() => {
    return eras
      .map((era) => ({
        era,
        items: results.filter((item) => item.era === era),
      }))
      .filter((group) => group.items.length > 0);
  }, [results]);

  return (
    <article>
      <p className="kicker">图鉴 · 目录 {catalog.version}</p>
      <h1>恐龙百科</h1>
      <p className="deck">{homeDeck()}</p>

      <form className="search" action="/" method="get" role="search">
        {filters.era ? <input type="hidden" name="era" value={filters.era} /> : null}
        {filters.diet ? <input type="hidden" name="diet" value={filters.diet} /> : null}
        {filters.distribution ? (
          <input type="hidden" name="distribution" value={filters.distribution} />
        ) : null}
        <div className="search-field">
          <label htmlFor="q">搜索</label>
          <input
            id="q"
            name="q"
            type="search"
            key={filters.query}
            defaultValue={filters.query}
            placeholder="中文名、学名或别名"
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>
        <button type="submit">检索</button>
      </form>

      <div className="facets">
        <div className="facet facet-era">
          <div className="facet-name">时代</div>
          <div className="facet-options" role="group" aria-label="按时代筛选">
            <Chip href={hrefFor(filters, { era: "" })} current={!filters.era}>
              全部
            </Chip>
            {eras.map((era) => (
              <Chip
                key={era}
                href={hrefFor(filters, { era: filters.era === era ? "" : era })}
                current={filters.era === era}
                era={era}
              >
                {era}
                <span className="count">{eraCounts.get(era)}</span>
              </Chip>
            ))}
          </div>
        </div>

        <div className="facet">
          <div className="facet-name">食性</div>
          <div className="facet-options" role="group" aria-label="按食性筛选">
            <Chip href={hrefFor(filters, { diet: "" })} current={!filters.diet}>
              全部
            </Chip>
            {diets.map((diet) => (
              <Chip
                key={diet}
                href={hrefFor(filters, { diet: filters.diet === diet ? "" : diet })}
                current={filters.diet === diet}
              >
                {diet}
              </Chip>
            ))}
          </div>
        </div>

        <div className="facet">
          <div className="facet-name">分布</div>
          <div className="facet-options" role="group" aria-label="按分布筛选">
            <Chip href={hrefFor(filters, { distribution: "" })} current={!filters.distribution}>
              全部
            </Chip>
            {distributions.map((region) => (
              <Chip
                key={region}
                href={hrefFor(filters, {
                  distribution: filters.distribution === region ? "" : region,
                })}
                current={filters.distribution === region}
              >
                {region}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      {filtersActive(filters) ? (
        <div className="toolbar">
          <a className="text-link" href="/">
            清空筛选
          </a>
        </div>
      ) : null}

      <h2 className="result-head">
        {filters.query ? `「${filters.query}」` : "目录"}
        <span>{results.length} 条</span>
      </h2>

      {results.length === 0 ? (
        <p className="empty">没有符合的条目。换一个词，或清空筛选再看。</p>
      ) : (
        <div className="era-catalog">
          {grouped.map(({ era, items }) => (
            <section key={era} className="era-block" data-era={era} aria-labelledby={`era-${era}`}>
              <h3 className="era-heading" id={`era-${era}`}>
                <span className="era-mark" aria-hidden="true" />
                {era}
                <span className="era-count">{items.length}</span>
              </h3>
              <ul className="ledger">
                {items.map((item) => (
                  <SpeciesRow key={item.id} item={item} plated={plated.has(item.id)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </article>
  );
}
