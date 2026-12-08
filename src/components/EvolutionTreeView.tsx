"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sceneThumbSrc, skeletonThumbSrc, thumbSrc } from "@/lib/catalog";
import {
  EVOLUTION_TREE,
  collectBranchIds,
  countBranchSpecies,
  type TreeBranch,
} from "@/lib/evolutionTree";

type MediaMode = "scene" | "plate" | "skeleton";

function imgFor(id: string, mode: MediaMode): string {
  if (mode === "plate") return thumbSrc(id);
  if (mode === "skeleton") return skeletonThumbSrc(id);
  return sceneThumbSrc(id);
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
  const allIds = useMemo(() => collectBranchIds(EVOLUTION_TREE), []);
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(["early-life", "synapsida-line", "sauropsida-line", "saurischia", "ornithischia"]),
  );
  const [query, setQuery] = useState("");
  const [media, setMedia] = useState<MediaMode>("scene");

  const filtered = useMemo(() => filterTree(EVOLUTION_TREE, query.trim()), [query]);
  const totalCount = useMemo(
    () => filtered.reduce((acc, b) => acc + countBranchSpecies(b), 0),
    [filtered],
  );

  function toggle(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function renderBranch(branch: TreeBranch, depth: number) {
    const count = countBranchSpecies(branch);
    const isOpen = query.trim().length > 0 || openIds.has(branch.id);
    return (
      <div key={branch.id} className={`tree-node tree-depth-${Math.min(depth, 2)}`}>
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
            <strong className="tree-node-name">{branch.name}</strong>
            <em className="tree-node-latin">{branch.latin}</em>
          </span>
          <span className="tree-node-meta">
            <span className="tree-era-span">{branch.eraSpan}</span>
            <span className="tree-count">{count} 种</span>
          </span>
        </button>

        {isOpen ? (
          <div className="tree-node-body">
            <p className="tree-node-note">{branch.note}</p>
            {branch.species && branch.species.length > 0 ? (
              <ul className="tree-leaf-grid">
                {branch.species.map((item) => (
                  <li key={item.id}>
                    <Link className="tree-leaf" href={`/species/${item.id}`}>
                      <img
                        src={imgFor(item.id, media)}
                        alt={item.nameZh}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="tree-leaf-copy">
                        <strong>{item.nameZh}</strong>
                        <small>{item.era}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            {branch.children && branch.children.length > 0 ? (
              <div className="tree-children">
                {branch.children.map((child) => renderBranch(child, depth + 1))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <article className="tree-page">
      <p className="kicker">图鉴 · 生命之树</p>
      <h1>古生物演化谱系树</h1>
      <p className="deck">
        沿着 5.7 亿年演化主干，逐层展开查看全站 {totalCount} 种古生物的亲缘归属——从埃迪卡拉多细胞生命与古鱼类登陆，到合弓纲演化出哺乳动物、蜥形纲分化出翼龙、恐龙与鸟类。
      </p>

      <div className="tree-toolbar">
        <input
          type="search"
          className="tree-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="在演化树中搜索物种、拉丁名或类群…"
          aria-label="搜索演化树"
        />
        <div className="tree-toolbar-actions">
          <button
            type="button"
            className="chip"
            onClick={() => setOpenIds(new Set(allIds))}
          >
            全部展开
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => setOpenIds(new Set())}
          >
            全部收起
          </button>
          <div className="media-toggle" role="group" aria-label="图版视角">
            {(
              [
                ["scene", "生态图"],
                ["plate", "侧视图"],
                ["skeleton", "骨骼图"],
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

      <div className="tree-root">
        {filtered.length > 0 ? (
          filtered.map((branch) => renderBranch(branch, 0))
        ) : (
          <p className="empty-state">未在演化树中找到匹配「{query}」的分支或物种。</p>
        )}
      </div>
    </article>
  );
}
