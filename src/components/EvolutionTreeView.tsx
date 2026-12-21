"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { sceneThumbSrc, skeletonThumbSrc, thumbSrc, type Species } from "@/lib/catalog";
import {
  displayDiet,
  displayEra,
  displayName,
  useLang,
} from "@/lib/i18n";
import { hasGeneratedPlate } from "@/lib/platedIds";
import { SpecimenPlaceholder } from "@/components/SpecimenPlaceholder";
import {
  EVOLUTION_TREE,
  collectBranchIds,
  collectBranchSpecies,
  countBranchSpecies,
  findBranchById,
  type TreeBranch,
} from "@/lib/evolutionTree";

type MediaMode = "scene" | "plate" | "skeleton";
type ViewMode = "cladogram" | "list";

function imgFor(id: string, mode: MediaMode): string {
  if (mode === "plate") return thumbSrc(id);
  if (mode === "skeleton") return skeletonThumbSrc(id);
  return sceneThumbSrc(id);
}

function representativeSpecies(branch: TreeBranch): Species | null {
  const all = collectBranchSpecies(branch);
  if (!all.length) return null;
  return all[0];
}

function filterTree(branches: TreeBranch[], q: string): TreeBranch[] {
  if (!q) return branches;
  const kw = q.toLowerCase();
  const out: TreeBranch[] = [];
  for (const b of branches) {
    const selfMatch =
      b.name.toLowerCase().includes(kw) ||
      b.latin.toLowerCase().includes(kw) ||
      b.note.toLowerCase().includes(kw);
    const matchedChildren = b.children ? filterTree(b.children, q) : undefined;
    const matchedSpecies = b.species
      ? b.species.filter(
          (s) =>
            selfMatch ||
            s.nameZh.toLowerCase().includes(kw) ||
            displayName(s, "en").toLowerCase().includes(kw) ||
            s.nameSci.toLowerCase().includes(kw) ||
            s.clade.toLowerCase().includes(kw) ||
            s.aliases.some((a) => a.toLowerCase().includes(kw)),
        )
      : undefined;

    if (
      selfMatch ||
      (matchedChildren && matchedChildren.length > 0) ||
      (matchedSpecies && matchedSpecies.length > 0)
    ) {
      out.push({
        ...b,
        children: matchedChildren,
        species: selfMatch ? b.species : matchedSpecies,
      });
    }
  }
  return out;
}

export function EvolutionTreeView() {
  const { lang, isEn } = useLang();
  const allIds = useMemo(() => collectBranchIds(EVOLUTION_TREE), []);
  const [viewMode, setViewMode] = useState<ViewMode>("cladogram");
  const [selectedId, setSelectedId] = useState<string>("theropoda");
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(["early-life", "synapsida-line", "sauropsida-line", "saurischia", "ornithischia"]),
  );
  const [query, setQuery] = useState("");
  const [media, setMedia] = useState<MediaMode>("scene");

  const trimmedQuery = query.trim();
  const filtered = useMemo(() => filterTree(EVOLUTION_TREE, trimmedQuery), [trimmedQuery]);
  const totalCount = useMemo(
    () => filtered.reduce((acc, b) => acc + countBranchSpecies(b), 0),
    [filtered],
  );

  const selectedBranch = useMemo(() => {
    const inFiltered = findBranchById(filtered, selectedId);
    if (inFiltered) return inFiltered;
    return filtered[0] ?? findBranchById(EVOLUTION_TREE, "theropoda") ?? EVOLUTION_TREE[0];
  }, [filtered, selectedId]);

  const selectedSpecies = useMemo(
    () => (selectedBranch ? collectBranchSpecies(selectedBranch) : []),
    [selectedBranch],
  );

  function toggle(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function renderCladogramNode(branch: TreeBranch, depth: number) {
    const count = countBranchSpecies(branch);
    const isSelected = selectedBranch?.id === branch.id;
    const rep = representativeSpecies(branch);
    const hasKids = Boolean(branch.children && branch.children.length > 0);
    const branchTitle = isEn ? branch.latin : branch.name;

    return (
      <li key={branch.id} className={`clado-item depth-${Math.min(depth, 2)}`}>
        <div className="clado-row">
          <button
            type="button"
            className={`clado-card${isSelected ? " is-selected" : ""}${hasKids ? " has-kids" : " is-leaf"}`}
            style={{ "--branch-accent": branch.accent } as CSSProperties}
            onClick={() => setSelectedId(branch.id)}
            aria-pressed={isSelected}
          >
            {rep && hasGeneratedPlate(rep.id) ? (
              <img
                src={imgFor(rep.id, media)}
                alt=""
                className="clado-thumb"
                loading="lazy"
                decoding="async"
              />
            ) : rep ? (
              <SpecimenPlaceholder
                variant="compact"
                nameZh={displayName(rep, lang)}
                className="clado-thumb"
              />
            ) : null}
            <span className="clado-copy">
              <strong className="clado-name">{branchTitle}</strong>
              {!isEn ? (
                <span className="clado-sub">
                  <em lang="la">{branch.latin}</em>
                </span>
              ) : null}
              <span className="clado-meta">
                <span>{branch.eraSpan}</span>
                <span className="clado-count">
                  {isEn ? `${count} sp.` : `${count} 种`}
                </span>
              </span>
            </span>
          </button>

          {hasKids ? (
            <ul className="clado-children">
              {branch.children!.map((child) => renderCladogramNode(child, depth + 1))}
            </ul>
          ) : null}
        </div>
      </li>
    );
  }

  function renderListBranch(branch: TreeBranch, depth: number) {
    const count = countBranchSpecies(branch);
    const isOpen = trimmedQuery.length > 0 || openIds.has(branch.id);
    const branchTitle = isEn ? branch.latin : branch.name;

    return (
      <div
        key={branch.id}
        className={`tree-node tree-depth-${Math.min(depth, 2)}`}
        style={{ "--branch-accent": branch.accent } as CSSProperties}
      >
        <button
          type="button"
          className={`tree-node-head ${isOpen ? "is-open" : ""}`}
          aria-expanded={isOpen}
          onClick={() => toggle(branch.id)}
        >
          <span className="tree-chevron" aria-hidden="true">
            {isOpen ? "▾" : "▸"}
          </span>
          <span className="tree-node-titles">
            <strong className="tree-node-name">{branchTitle}</strong>
            {!isEn ? <em className="tree-node-latin">{branch.latin}</em> : null}
          </span>
          <span className="tree-node-meta">
            <span className="tree-era-span">{branch.eraSpan}</span>
            <span className="tree-count">{isEn ? `${count} species` : `${count} 种`}</span>
          </span>
        </button>

        {isOpen ? (
          <div className="tree-node-body">
            {!isEn ? <p className="tree-node-note">{branch.note}</p> : null}
            {branch.species && branch.species.length > 0 ? (
              <ul className="tree-leaf-grid">
                {branch.species.map((item) => {
                  const name = displayName(item, lang);
                  return (
                    <li key={item.id}>
                      <Link className="tree-leaf" href={`/species/${item.id}`}>
                        {hasGeneratedPlate(item.id) ? (
                          <img
                            src={imgFor(item.id, media)}
                            alt={name}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <SpecimenPlaceholder
                            variant="compact"
                            nameZh={name}
                            className="tree-leaf-placeholder"
                          />
                        )}
                        <span className="tree-leaf-copy">
                          <strong>{name}</strong>
                          <small>{displayEra(item.era, lang)}</small>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {branch.children && branch.children.length > 0 ? (
              <div className="tree-children">
                {branch.children.map((child) => renderListBranch(child, depth + 1))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <article className="tree-page">
      <p className="kicker">{isEn ? "ATLAS · TREE OF LIFE" : "图鉴 · 生命之树"}</p>
      <h1>{isEn ? "Evolutionary Tree of Life" : "古生物演化谱系树"}</h1>
      <p className="deck">
        {isEn
          ? `Trace phylogenetic relationships across 570 million years covering ${totalCount} prehistoric species—click any clade node to inspect its members below.`
          : `沿着 5.7 亿年演化主干，直观查看全站 ${totalCount} 种古生物的系统发育关系——点击演化树上任意节点，即可在下方展柜查看该支系的全部物种。`}
      </p>

      <div className="tree-toolbar">
        <input
          type="search"
          className="tree-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isEn
              ? "Search species, scientific name, or clade..."
              : "在演化树中搜索物种、拉丁名或类群…"
          }
          aria-label={isEn ? "Search tree of life" : "搜索演化树"}
        />
        <div className="tree-toolbar-actions">
          <div className="media-toggle" role="group" aria-label={isEn ? "Display mode" : "演化树显示方式"}>
            <button
              type="button"
              className={`media-toggle-btn ${viewMode === "cladogram" ? "is-active" : ""}`}
              onClick={() => setViewMode("cladogram")}
            >
              {isEn ? "Cladogram" : "谱系树图"}
            </button>
            <button
              type="button"
              className={`media-toggle-btn ${viewMode === "list" ? "is-active" : ""}`}
              onClick={() => setViewMode("list")}
            >
              {isEn ? "Outline" : "目录列表"}
            </button>
          </div>

          {viewMode === "list" ? (
            <>
              <button
                type="button"
                className="chip"
                onClick={() => setOpenIds(new Set(allIds))}
              >
                {isEn ? "Expand All" : "全部展开"}
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => setOpenIds(new Set())}
              >
                {isEn ? "Collapse All" : "全部收起"}
              </button>
            </>
          ) : null}

          <div className="media-toggle" role="group" aria-label={isEn ? "Artwork view" : "图版视角"}>
            {(
              [
                ["scene", isEn ? "Scene" : "生态图"],
                ["plate", isEn ? "Plate" : "侧视图"],
                ["skeleton", isEn ? "Skeleton" : "骨骼图"],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                className={`media-toggle-btn ${media === m ? "is-active" : ""}`}
                onClick={() => setMedia(m)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">
          {isEn
            ? `No clade or species matched "${query}".`
            : `未在演化树中找到匹配「${query}」的分支或物种。`}
        </p>
      ) : viewMode === "cladogram" ? (
        <>
          <div className="clado-scroll" aria-label={isEn ? "Phylogenetic cladogram" : "系统发育树状图"}>
            <div className="clado-canvas">
              <div className="clado-origin">
                <span className="clado-origin-age">574 Ma</span>
                <strong>{isEn ? "Origin of Metazoa" : "多细胞生命起源"}</strong>
                <small>
                  Metazoa · {isEn ? `${totalCount} species` : `${totalCount} 种`}
                </small>
              </div>
              <ul className="clado-root-list">
                {filtered.map((branch) => renderCladogramNode(branch, 0))}
              </ul>
            </div>
          </div>

          {selectedBranch ? (
            <section
              className="clado-drawer"
              style={{ "--branch-accent": selectedBranch.accent } as CSSProperties}
              aria-live="polite"
            >
              <div className="clado-drawer-head">
                <div>
                  <p className="kicker">
                    {isEn
                      ? `SELECTED CLADE · ${selectedBranch.eraSpan} · ${selectedSpecies.length} species`
                      : `当前选中支系 · ${selectedBranch.eraSpan} · 共 ${selectedSpecies.length} 种`}
                  </p>
                  <h2>
                    {isEn ? selectedBranch.latin : selectedBranch.name}{" "}
                    {!isEn ? (
                      <em className="clado-drawer-latin" lang="la">
                        {selectedBranch.latin}
                      </em>
                    ) : null}
                  </h2>
                  {!isEn ? <p className="clado-drawer-note">{selectedBranch.note}</p> : null}
                </div>
              </div>

              <ul className="tree-leaf-grid">
                {selectedSpecies.map((item) => {
                  const name = displayName(item, lang);
                  return (
                    <li key={item.id}>
                      <Link className="tree-leaf" href={`/species/${item.id}`}>
                        {hasGeneratedPlate(item.id) ? (
                          <img
                            src={imgFor(item.id, media)}
                            alt={name}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <SpecimenPlaceholder
                            variant="compact"
                            nameZh={name}
                            className="tree-leaf-placeholder"
                          />
                        )}
                        <span className="tree-leaf-copy">
                          <strong>{name}</strong>
                          <small>
                            {displayEra(item.era, lang)} · {displayDiet(item.diet, lang)}
                          </small>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </>
      ) : (
        <div className="tree-root">{filtered.map((branch) => renderListBranch(branch, 0))}</div>
      )}
    </article>
  );
}
