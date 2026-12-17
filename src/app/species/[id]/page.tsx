import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReadingProgress } from "@/components/ReadingProgress";
import { SizeScaleBar } from "@/components/SizeScaleBar";
import { SpeciesActions } from "@/components/SpeciesActions";
import { SpeciesEraSeal } from "@/components/SpeciesEraSeal";
import { SpeciesMobilePager } from "@/components/SpeciesMobilePager";
import { SpeciesNavKeys } from "@/components/SpeciesNavKeys";
import { SpeciesPlate } from "@/components/SpeciesPlate";
import {
  INFO_BAR_LABELS,
  adjacentSpecies,
  aliasParts,
  catalog,
  displayNoById,
  getSpecies,
  relatedSpecies,
  species,
  speciesGroup,
  thumbSrc,
  type Species,
} from "@/lib/catalog";
import { toRubySegments } from "@/lib/rubyName";
import { classifySource } from "@/lib/sources";
import { hasPlate, hasScene, hasSkeleton } from "@/lib/plateFiles";
import { SCENE_CAPTIONS, SKELETON_CAPTIONS, plateSrc, sceneSrc, skeletonSrc } from "@/lib/plates";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return species.map((item) => ({ id: item.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = getSpecies(id);
  if (!item) return { title: "未找到条目" };
  const img = sceneSrc(item.id);
  const desc = `${item.nameZh}（${item.nameSci}）· ${item.era} · ${item.diet} · ${item.distribution}`;
  return {
    title: item.nameZh,
    description: desc,
    openGraph: {
      title: `${item.nameZh} · 古生物百科`,
      description: desc,
      images: [{ url: img, width: 1280, height: 720, alt: `${item.nameZh}生态复原图` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.nameZh} · 古生物百科`,
      description: desc,
      images: [img],
    },
  };
}

function InfoValue({ item, field }: { item: Species; field: string }) {
  switch (field) {
    case "nameSci":
      return (
        <span lang="la" className="latin">
          {item.nameSci}
        </span>
      );
    case "era":
      return (
        <>
          <Link className="fact-link" href={`/?era=${encodeURIComponent(item.era)}`}>
            {item.era}
          </Link>
          {item.eraDetail ? <span className="sub">{item.eraDetail}</span> : null}
        </>
      );
    case "size":
      return item.sizeText ? item.sizeText : <span className="pending-value">—</span>;
    case "diet":
      return (
        <>
          <Link className="fact-link" href={`/?diet=${encodeURIComponent(item.diet)}`}>
            {item.diet}
          </Link>
          {item.dietNote ? <span className="sub">{item.dietNote}</span> : null}
        </>
      );
    case "distribution":
      return item.distribution;
    default:
      return null;
  }
}

function AliasLine({ item }: { item: Species }) {
  const { zh, other } = aliasParts(item);
  if (!zh.length && !other.length) return null;
  const chinese = [
    zh.length ? `又称${zh.join("、")}` : "",
    zh.length && other.length ? "，" : "",
  ].join("");
  return (
    <p className="aka">
      {chinese}
      {other.length ? (
        <>
          也写作 <span lang="la">{other.join("、")}</span>
        </>
      ) : null}
    </p>
  );
}

function skeletonLabelFor(item: Species): string {
  const txt = `${item.clade} ${item.nameZh}`;
  if (item.era === "埃迪卡拉纪" || ["节肢", "软体", "刺胞", "棘皮", "叶足", "三叶虫", "头足", "无脊椎", "干群", "海绵"].some((k) => txt.includes(k))) {
    return "体廓结构";
  }
  if (["软骨鱼", "鲨"].some((k) => txt.includes(k))) {
    return "软骨结构";
  }
  return "骨骼复原";
}

export default async function SpeciesPage({ params }: Props) {
  const { id } = await params;
  const item = getSpecies(id);
  if (!item) notFound();

  const no = displayNoById.get(item.id) ?? item.catalogNo;
  const { prev, next } = adjacentSpecies(item.id);
  const related = relatedSpecies(item.id, 3);
  const skeletonUrl = hasSkeleton(item.id) ? skeletonSrc(item.id) : undefined;
  const group = speciesGroup(item.clade, item.nameZh);
  const cladeParts = item.clade
    .split(/[，,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <article data-species={item.id}>
      <ReadingProgress />
      <SpeciesNavKeys prevId={prev?.id ?? null} nextId={next?.id ?? null} />

      <nav className="crumb-bar" aria-label="条目位置">
        <Link className="crumb-back" href="/">
          ← 返回目录
        </Link>
        <div className="crumb-meta">
          <Link
            className="era-pill"
            data-era={item.era}
            href={`/?era=${encodeURIComponent(item.era)}`}
          >
            {item.era}
          </Link>
          <Link className="era-pill" href={`/?group=${encodeURIComponent(group)}`}>
            {group}
          </Link>
          <span className="crumb-no">
            No. {no} / {species.length}
          </span>
        </div>
      </nav>

      <header className="species-header">
        <div className="species-title-block">
          <div className="species-title-row">
            <h1 className="species-ruby-title">
          {toRubySegments(item.nameZh).map((seg, i) =>
            seg.pinyin ? (
              <ruby key={i}>
                {seg.char}
                <rt>{seg.pinyin}</rt>
              </ruby>
            ) : (
              <span key={i}>{seg.char}</span>
            ),
          )}
            </h1>
            <SpeciesEraSeal era={item.era} catalogNo={no} />
          </div>
          <p className="binomial" lang="la">
            {item.nameSci}
          </p>
          <AliasLine item={item} />
        </div>
        <SpeciesActions id={item.id} />
      </header>

      <dl className="facts">
        {catalog.page.infoBar.map((field) => (
          <div key={field} data-field={field}>
            <dt>{INFO_BAR_LABELS[field]}</dt>
            <dd>
              <InfoValue item={item} field={field} />
            </dd>
          </div>
        ))}
      </dl>

      {cladeParts.length > 0 || item.namedBy ? (
        <div className="taxo-strip">
          {cladeParts.length > 0 ? (
            <div className="taxo-item">
              <span className="taxo-label">分类谱系</span>
              <span className="taxo-val">{cladeParts.join(" › ")}</span>
            </div>
          ) : null}
          {item.namedBy ? (
            <div className="taxo-item">
              <span className="taxo-label">命名记录</span>
              <span className="taxo-val latin" lang="la">
                {item.namedBy}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="spread">
        <div className="copy">
          <p className="intro">{item.intro}</p>

          {item.details.anatomy || item.details.ecology || item.details.discovery ? (
            <div className="detail-sections">
              {item.details.anatomy ? (
                <section className="detail-card">
                  <h2>形态特征</h2>
                  <p>{item.details.anatomy}</p>
                </section>
              ) : null}
              {item.details.ecology ? (
                <section className="detail-card">
                  <h2>生态与习性</h2>
                  <p>{item.details.ecology}</p>
                </section>
              ) : null}
              {item.details.discovery ? (
                <section className="detail-card">
                  <h2>发现与研究</h2>
                  <p>{item.details.discovery}</p>
                </section>
              ) : null}
            </div>
          ) : null}

          <section className="sources" aria-label="权威文献与来源">
            <div className="sources-head">
              <h2>权威文献与来源</h2>
              <Link className="sources-all-link" href="/references">
                全站文献总览 →
              </Link>
            </div>
            <ul>
              {item.sources.map((source) => {
                const cls = classifySource(source.url);
                return (
                  <li key={source.url} className="source-row">
                    <span className={`source-badge is-${cls.category}`}>{cls.badge}</span>
                    <a href={source.url} rel="noreferrer" target="_blank">
                      {source.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        <div className="plate-col">
          <SpeciesPlate
            id={item.id}
            name={item.nameZh}
            nameSci={item.nameSci}
            src={plateSrc(item.id)}
            known={hasPlate(item.id)}
            sceneUrl={hasScene(item.id) ? sceneSrc(item.id) : undefined}
            sceneCaption={SCENE_CAPTIONS[item.id]}
          skeletonUrl={skeletonUrl}
          skeletonCaption={SKELETON_CAPTIONS[item.id]}
          skeletonLabel={skeletonLabelFor(item)}
          />
          <SizeScaleBar name={item.nameZh} sizeText={item.sizeText} />
        </div>
      </div>

      {related.length > 0 ? (
        <section className="related" aria-label="相关物种">
          <h2>相关物种</h2>
          <ul className="related-grid">
            {related.map((rel) => (
              <li key={rel.id}>
                <Link className="related-card" href={`/species/${rel.id}`}>
                  <div className="related-thumb" aria-hidden="true">
                    {hasPlate(rel.id) ? (
                      <img src={thumbSrc(rel.id)} alt="" loading="lazy" decoding="async" />
                    ) : null}
                  </div>
                  <div className="related-copy">
                    <span className="related-zh">{rel.nameZh}</span>
                    <span className="related-sci" lang="la">
                      {rel.nameSci}
                    </span>
                    <span className="related-meta">
                      {rel.era} · {rel.diet}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav className="pager" aria-label="翻阅相邻条目">
        {prev ? (
          <Link className="pager-link pager-prev" href={`/species/${prev.id}`}>
            <span className="pager-dir">← 上一条（← 键）</span>
            <span className="pager-name">{prev.nameZh}</span>
            <span className="pager-sci" lang="la">
              {prev.nameSci}
            </span>
          </Link>
        ) : (
          <span className="pager-spacer" />
        )}
        {next ? (
          <Link className="pager-link pager-next" href={`/species/${next.id}`}>
            <span className="pager-dir">下一条（→ 键）→</span>
            <span className="pager-name">{next.nameZh}</span>
            <span className="pager-sci" lang="la">
              {next.nameSci}
            </span>
          </Link>
        ) : (
          <span className="pager-spacer" />
        )}
      </nav>

      <SpeciesMobilePager
        currentId={item.id}
        prev={prev ? { id: prev.id, nameZh: prev.nameZh } : null}
        next={next ? { id: next.id, nameZh: next.nameZh } : null}
      />
    </article>
  );
}
