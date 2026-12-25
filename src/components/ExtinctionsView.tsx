"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { getSpecies, thumbSrc } from "@/lib/catalog";
import { EXTINCTION_EVENTS } from "@/lib/extinctions";
import { displayDiet, displayEra, displayName, useLang } from "@/lib/i18n";

export function ExtinctionsView() {
  const { lang, isEn } = useLang();
  const [activeSlug, setActiveSlug] = useState<string>(EXTINCTION_EVENTS[4].slug);

  const active = useMemo(
    () => EXTINCTION_EVENTS.find((e) => e.slug === activeSlug) ?? EXTINCTION_EVENTS[0],
    [activeSlug],
  );

  const groups = [
    {
      key: "casualties",
      badgeZh: "灭绝代表",
      badgeEn: "Casualties",
      tone: "is-casualty",
      noteZh: active.casualties.noteZh,
      noteEn: active.casualties.noteEn,
      ids: active.casualties.ids,
    },
    {
      key: "survivors",
      badgeZh: "跨界幸存谱系",
      badgeEn: "Survivors",
      tone: "is-survivor",
      noteZh: active.survivors.noteZh,
      noteEn: active.survivors.noteEn,
      ids: active.survivors.ids,
    },
    {
      key: "winners",
      badgeZh: "灾后生态赢家",
      badgeEn: "Post-Crisis Winners",
      tone: "is-winner",
      noteZh: active.winners.noteZh,
      noteEn: active.winners.noteEn,
      ids: active.winners.ids,
    },
  ] as const;

  return (
    <main className="extinctions-page">
      <header className="exhibitions-hero">
        <div className="exhibitions-hero-copy">
          <p className="exhibitions-eyebrow">
            {isEn ? "EARTH HISTORY · THE BIG FIVE" : "地球生命史档案 · 五次生物大灭绝"}
          </p>
          <h1>{isEn ? "The Big Five Mass Extinctions" : "地球五次生物大灭绝"}</h1>
          <p className="exhibitions-lead">
            {isEn
              ? "From end-Ordovician glaciation to the 66 Ma Chicxulub impact—trace how five global crises wiped out dominant empires and opened the stage for new evolutionary winners."
              : "从 4.45 亿年前的奥陶纪冰期到 6,600 万年前的希克苏鲁伯小行星撞击，纵览五次全球生命洗牌中的谢幕霸主、顽强幸存者与灾后接管地球的新主宰。"}
          </p>
        </div>
      </header>

      <section className="ext-timeline" aria-label={isEn ? "Select mass extinction" : "选择大灭绝事件"}>
        {EXTINCTION_EVENTS.map((ev) => {
          const isActive = ev.slug === active.slug;
          return (
            <button
              key={ev.slug}
              type="button"
              className={`ext-tab ${isActive ? "is-active" : ""}`}
              aria-pressed={isActive}
              onClick={() => setActiveSlug(ev.slug)}
            >
              <div className="ext-tab-top">
                <span className="ext-tab-no">0{ev.order}</span>
                <span className="ext-tab-time">{isEn ? ev.timeEn : ev.timeZh}</span>
              </div>
              <strong>{isEn ? ev.nameEn : ev.nameZh}</strong>
              <div className="ext-meter" aria-hidden="true">
                <span style={{ width: `${ev.severityPct}%` }} />
              </div>
              <small>{isEn ? ev.lossStatEn : ev.lossStatZh}</small>
            </button>
          );
        })}
      </section>

      <article className="exhibition-stage">
        <div className="exhibition-banner">
          <div className="exhibition-banner-media">
            <img
              src={`/scenes/${active.coverId}.jpg`}
              alt={isEn ? active.nameEn : active.nameZh}
              loading="eager"
            />
            <span className="exhibition-banner-badge">
              {isEn ? active.timeEn : active.timeZh} · {isEn ? active.lossStatEn : active.lossStatZh}
            </span>
          </div>
          <div className="exhibition-banner-body">
            <p className="exhibition-banner-sub">
              {isEn ? `MASS EXTINCTION #${active.order}` : `第 ${active.order} 次生物大灭绝`}
            </p>
            <h2>{isEn ? active.nameEn : active.nameZh}</h2>
            <p className="exhibition-banner-loc">
              <strong>{isEn ? "Primary Drivers:" : "主要诱因："}</strong>
              {isEn ? active.triggerEn : active.triggerZh}
            </p>
            <p className="exhibition-banner-summary">
              {isEn ? active.summaryEn : active.summaryZh}
            </p>
          </div>
        </div>

        <div className="ext-columns">
          {groups.map((grp) => (
            <section key={grp.key} className={`ext-column ${grp.tone}`}>
              <div className="ext-column-head">
                <span className="ext-pill">{isEn ? grp.badgeEn : grp.badgeZh}</span>
                <p>{isEn ? grp.noteEn : grp.noteZh}</p>
              </div>
              <div className="ext-cards">
                {grp.ids.map((id) => {
                  const sp = getSpecies(id);
                  if (!sp) return null;
                  const title = displayName(sp, lang);
                  return (
                    <Link key={id} href={`/species/${id}`} className="ext-card">
                      <img src={thumbSrc(id)} alt={title} width={160} height={90} loading="lazy" />
                      <div className="ext-card-copy">
                        <strong>{title}</strong>
                        <em lang="la">{sp.nameSci}</em>
                        <span>
                          {displayEra(sp.era, lang)} · {displayDiet(sp.diet, lang)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
