"use client";

import Link from "next/link";
import { ReadingProgress } from "@/components/ReadingProgress";
import { SizeScaleBar } from "@/components/SizeScaleBar";
import { SpeciesActions } from "@/components/SpeciesActions";
import { SpeciesEraSeal } from "@/components/SpeciesEraSeal";
import { SpeciesMobilePager } from "@/components/SpeciesMobilePager";
import { SpeciesNavKeys } from "@/components/SpeciesNavKeys";
import { SpeciesPlate } from "@/components/SpeciesPlate";
import { SpecimenPlaceholder } from "@/components/SpecimenPlaceholder";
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
import { cooccurringSpecies } from "@/lib/cooccurrence";
import { eraSlugFor } from "@/lib/eras";
import {
  INFO_BAR_LABELS_EN,
  displayClade,
  displayDetails,
  displayDiet,
  displayDietNote,
  displayDistribution,
  displayEra,
  displayEraDetail,
  displayGroup,
  displayIntro,
  displayName,
  displaySizeText,
  displaySourceBadge,
  displaySourceLabel,
  useLang,
} from "@/lib/i18n";
import {
  SCENE_CAPTIONS,
  SKELETON_CAPTIONS,
  hasPlate,
  hasScene,
  hasSkeleton,
  plateSrc,
  sceneSrc,
  skeletonSrc,
} from "@/lib/plates";
import { toRubySegments } from "@/lib/rubyName";
import { classifySource } from "@/lib/sources";

function InfoValue({ item, field }: { item: Species; field: string }) {
  const { lang } = useLang();
  switch (field) {
    case "nameSci":
      return (
        <span lang="la" className="latin">
          {item.nameSci}
        </span>
      );
    case "era": {
      const detail = displayEraDetail(item, lang);
      const slug = eraSlugFor(item.era);
      return (
        <>
          <Link className="fact-link" href={slug ? `/era/${slug}` : `/?era=${encodeURIComponent(item.era)}`}>
            {displayEra(item.era, lang)}
          </Link>
          {detail ? <span className="sub">{detail}</span> : null}
        </>
      );
    }
    case "size": {
      const sz = displaySizeText(item, lang);
      return sz ? sz : <span className="pending-value">—</span>;
    }
    case "diet": {
      const note = displayDietNote(item, lang);
      return (
        <>
          <Link className="fact-link" href={`/?diet=${encodeURIComponent(item.diet)}`}>
            {displayDiet(item.diet, lang)}
          </Link>
          {note ? <span className="sub">{note}</span> : null}
        </>
      );
    }
    case "distribution":
      return displayDistribution(item, lang);
    default:
      return null;
  }
}

function AliasLine({ item }: { item: Species }) {
  const { isEn } = useLang();
  const { zh, other } = aliasParts(item);

  if (isEn) {
    const enAliases = other.filter(
      (a) => a.toLowerCase() !== item.nameSci.toLowerCase(),
    );
    return (
      <p className="aka">
        Chinese: {item.nameZh}
        {enAliases.length ? (
          <>
            {" · "}Also known as <span lang="en">{enAliases.join(", ")}</span>
          </>
        ) : null}
      </p>
    );
  }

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

function skeletonLabelFor(item: Species, isEn: boolean): string {
  const txt = `${item.clade} ${item.nameZh}`;
  if (
    item.era === "埃迪卡拉纪" ||
    ["节肢", "软体", "刺胞", "棘皮", "叶足", "三叶虫", "头足", "无脊椎", "干群", "海绵"].some((k) =>
      txt.includes(k),
    )
  ) {
    return isEn ? "Body Plan" : "体廓结构";
  }
  if (["软骨鱼", "鲨"].some((k) => txt.includes(k))) {
    return isEn ? "Cartilage" : "软骨结构";
  }
  return isEn ? "Skeleton" : "骨骼复原";
}

export function SpeciesDetailView({ id }: { id: string }) {
  const { lang, isEn } = useLang();
  const item = getSpecies(id);
  if (!item) return null;

  const no = displayNoById.get(item.id) ?? item.catalogNo;
  const { prev, next } = adjacentSpecies(item.id);
  const related = relatedSpecies(item.id, 3);
  const neighbors = cooccurringSpecies(item.id, 6);
  const eraSlug = eraSlugFor(item.era);
  const skeletonUrl = hasSkeleton(item.id) ? skeletonSrc(item.id) : undefined;
  const group = speciesGroup(item.clade, item.nameZh);
  const cladeText = displayClade(item, lang);
  const cladeParts = cladeText
    .split(isEn ? /[,›>]+/ : /[，,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const titleText = displayName(item, lang);
  const introText = displayIntro(item, lang);
  const details = displayDetails(item, lang);

  return (
    <article data-species={item.id}>
      <ReadingProgress />
      <SpeciesNavKeys prevId={prev?.id ?? null} nextId={next?.id ?? null} />

      <nav className="crumb-bar" aria-label={isEn ? "Breadcrumb" : "条目位置"}>
        <Link className="crumb-back" href="/">
          {isEn ? "← Back to Catalog" : "← 返回目录"}
        </Link>
        <div className="crumb-meta">
          <Link
            className="era-pill"
            data-era={item.era}
            href={eraSlug ? `/era/${eraSlug}` : `/?era=${encodeURIComponent(item.era)}`}
          >
            {displayEra(item.era, lang)}
          </Link>
          <Link className="era-pill" href={`/?group=${encodeURIComponent(group)}`}>
            {displayGroup(group, lang)}
          </Link>
          <span className="crumb-no">
            No. {no} / {species.length}
          </span>
        </div>
      </nav>

      <header className="species-header">
        <div className="species-title-block">
          <div className="species-title-row">
            {isEn ? (
              <h1 className="species-en-title">{titleText}</h1>
            ) : (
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
            )}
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
            <dt>{isEn ? INFO_BAR_LABELS_EN[field] ?? field : INFO_BAR_LABELS[field]}</dt>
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
              <span className="taxo-label">{isEn ? "Taxonomy" : "分类谱系"}</span>
              <span className="taxo-val">{cladeParts.join(" › ")}</span>
            </div>
          ) : null}
          {item.namedBy ? (
            <div className="taxo-item">
              <span className="taxo-label">{isEn ? "Named By" : "命名记录"}</span>
              <span className="taxo-val latin" lang="la">
                {item.namedBy}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="spread">
        <div className="copy">
          <p className="intro">{introText}</p>

          {details.anatomy || details.ecology || details.discovery ? (
            <div className="detail-sections">
              {details.anatomy ? (
                <section className="detail-card">
                  <h2>{isEn ? "Anatomy & Morphology" : "形态特征"}</h2>
                  <p>{details.anatomy}</p>
                </section>
              ) : null}
              {details.ecology ? (
                <section className="detail-card">
                  <h2>{isEn ? "Ecology & Behavior" : "生态与习性"}</h2>
                  <p>{details.ecology}</p>
                </section>
              ) : null}
              {details.discovery ? (
                <section className="detail-card">
                  <h2>{isEn ? "Discovery & Research" : "发现与研究"}</h2>
                  <p>{details.discovery}</p>
                </section>
              ) : null}
            </div>
          ) : null}

          <section className="sources" aria-label={isEn ? "References & Sources" : "权威文献与来源"}>
            <div className="sources-head">
              <h2>{isEn ? "References & Sources" : "权威文献与来源"}</h2>
              <Link className="sources-all-link" href="/references">
                {isEn ? "All References →" : "全站文献总览 →"}
              </Link>
            </div>
            <ul>
              {item.sources.map((source) => {
                const cls = classifySource(source.url);
                return (
                  <li key={source.url} className="source-row">
                    <span className={`source-badge is-${cls.category}`}>
                      {displaySourceBadge(cls.category, lang)}
                    </span>
                    <a href={source.url} rel="noreferrer" target="_blank">
                      {displaySourceLabel(source, lang)}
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
            name={titleText}
            nameSci={item.nameSci}
            src={plateSrc(item.id)}
            known={hasPlate(item.id)}
            sceneUrl={hasScene(item.id) ? sceneSrc(item.id) : undefined}
            sceneCaption={SCENE_CAPTIONS[item.id]}
            skeletonUrl={skeletonUrl}
            skeletonCaption={SKELETON_CAPTIONS[item.id]}
            skeletonLabel={skeletonLabelFor(item, isEn)}
          />
          <SizeScaleBar name={titleText} sizeText={item.sizeText} />
        </div>
      </div>

      {neighbors.length > 0 ? (
        <section
          className="cooccur-section"
          aria-label={isEn ? "Contemporary & Co-occurring Fauna" : "同地层与同时代共生物种"}
        >
          <div className="cooccur-head">
            <div>
              <h2>{isEn ? "Contemporary Ecological Neighbors" : "同地层 / 同时代共生物种"}</h2>
              <p className="cooccur-sub">
                {isEn
                  ? `Prehistoric neighbors sharing the ${displayEra(item.era, "en")} timeframe or fossil formations with ${titleText}.`
                  : `与${item.nameZh}同处于${item.era}、共享相近年代或化石产区的史前生态邻居。`}
              </p>
            </div>
            {eraSlug ? (
              <Link className="sources-all-link" href={`/era/${eraSlug}`}>
                {isEn ? `Explore ${displayEra(item.era, "en")} →` : `查看${item.era}全谱 →`}
              </Link>
            ) : null}
          </div>
          <ul className="cooccur-grid">
            {neighbors.map(({ species: nb, formationZh, formationEn, relationZh, relationEn }) => (
              <li key={nb.id}>
                <Link className="cooccur-card" href={`/species/${nb.id}`}>
                  <div className="cooccur-thumb" aria-hidden="true">
                    <img src={thumbSrc(nb.id)} alt="" loading="lazy" decoding="async" />
                    <span className="cooccur-role-badge">
                      {isEn ? relationEn : relationZh}
                    </span>
                  </div>
                  <div className="cooccur-copy">
                    <strong>{displayName(nb, lang)}</strong>
                    <em lang="la">{nb.nameSci}</em>
                    <span className="cooccur-meta">
                      {formationZh
                        ? isEn
                          ? formationEn
                          : formationZh
                        : `${displayEra(nb.era, lang)} · ${displayDiet(nb.diet, lang)}`}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="related" aria-label={isEn ? "Related Species" : "相关物种"}>
          <h2>{isEn ? "Related Species" : "相关物种"}</h2>
          <ul className="related-grid">
            {related.map((rel) => (
              <li key={rel.id}>
                <Link className="related-card" href={`/species/${rel.id}`}>
                  <div className="related-thumb" aria-hidden="true">
                    {hasPlate(rel.id) ? (
                      <img src={thumbSrc(rel.id)} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <SpecimenPlaceholder
                        variant="compact"
                        nameZh={displayName(rel, lang)}
                        catalogNo={displayNoById.get(rel.id) ?? rel.catalogNo}
                      />
                    )}
                  </div>
                  <div className="related-copy">
                    <span className="related-zh">{displayName(rel, lang)}</span>
                    <span className="related-sci" lang="la">
                      {rel.nameSci}
                    </span>
                    <span className="related-meta">
                      {displayEra(rel.era, lang)} · {displayDiet(rel.diet, lang)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav className="pager" aria-label={isEn ? "Adjacent entries" : "翻阅相邻条目"}>
        {prev ? (
          <Link className="pager-link pager-prev" href={`/species/${prev.id}`}>
            <span className="pager-dir">
              {isEn ? "← Previous (← key)" : "← 上一条（← 键）"}
            </span>
            <span className="pager-name">{displayName(prev, lang)}</span>
            <span className="pager-sci" lang="la">
              {prev.nameSci}
            </span>
          </Link>
        ) : (
          <span className="pager-spacer" />
        )}
        {next ? (
          <Link className="pager-link pager-next" href={`/species/${next.id}`}>
            <span className="pager-dir">
              {isEn ? "Next (→ key) →" : "下一条（→ 键）→"}
            </span>
            <span className="pager-name">{displayName(next, lang)}</span>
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
