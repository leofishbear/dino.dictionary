"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getSpecies } from "@/lib/catalog";
import { EXHIBITIONS } from "@/lib/exhibitions";
import {
  displayDiet,
  displayEra,
  displayIntro,
  displayName,
  displaySizeText,
  useLang,
} from "@/lib/i18n";
import { SCENE_CAPTIONS } from "@/lib/plates";
import { normalizeForSpeech } from "@/lib/rubyName";

type ThumbMode = "plate" | "scene" | "skeleton";

function thumbUrl(id: string, mode: ThumbMode): string {
  if (mode === "scene") return `/scenes-thumb/${id}.webp`;
  if (mode === "skeleton") return `/skeletons-thumb/${id}.webp`;
  return `/plates-thumb/${id}.webp`;
}

function fullUrl(id: string, mode: ThumbMode): string {
  if (mode === "scene") return `/scenes/${id}.jpg`;
  if (mode === "skeleton") return `/skeletons/${id}.jpg`;
  return `/plates/${id}.jpg`;
}

export function ExhibitionsView() {
  const { lang, isEn } = useLang();
  const [activeSlug, setActiveSlug] = useState<string>(EXHIBITIONS[0].slug);
  const [mode, setMode] = useState<ThumbMode>("scene");

  // Guided audio tour state
  const [tourOpen, setTourOpen] = useState<boolean>(false);
  const [tourIndex, setTourIndex] = useState<number>(0);
  const [tourPlaying, setTourPlaying] = useState<boolean>(false);
  const [tourMedia, setTourMedia] = useState<ThumbMode>("scene");

  const active = useMemo(
    () => EXHIBITIONS.find((ex) => ex.slug === activeSlug) ?? EXHIBITIONS[0],
    [activeSlug],
  );

  const tourStops = useMemo(() => {
    const out: Array<{ id: string; roleZh: string; roleEn: string }> = [];
    for (const r of active.roles) {
      for (const id of r.ids) {
        if (getSpecies(id)) {
          out.push({ id, roleZh: r.labelZh, roleEn: r.labelEn });
        }
      }
    }
    return out;
  }, [active]);

  const totalUniqueSpecies = useMemo(() => {
    const s = new Set<string>();
    for (const ex of EXHIBITIONS) {
      for (const r of ex.roles) {
        for (const id of r.ids) s.add(id);
      }
    }
    return s.size;
  }, []);

  const activeCount = tourStops.length;

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const closeTour = useCallback(() => {
    stopSpeech();
    setTourPlaying(false);
    setTourOpen(false);
  }, [stopSpeech]);

  const speakStop = useCallback(
    (idx: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const stop = tourStops[idx];
      if (!stop) return;
      const sp = getSpecies(stop.id);
      if (!sp) return;

      const synth = window.speechSynthesis;
      synth.cancel();

      const text = isEn
        ? [
            `Stop ${idx + 1} of ${tourStops.length}: ${displayName(sp, "en")}.`,
            `Ecological role: ${stop.roleEn}.`,
            displaySizeText(sp, "en") ? `Size: ${displaySizeText(sp, "en")}.` : "",
            displayIntro(sp, "en"),
          ]
            .filter(Boolean)
            .join(" ")
        : normalizeForSpeech(
            [
              `第 ${idx + 1} 站，共 ${tourStops.length} 站：${sp.nameZh}。`,
              `生态位：${stop.roleZh}。`,
              sp.sizeText ? `体型${sp.sizeText}。` : "",
              sp.intro,
            ]
              .filter(Boolean)
              .join(" "),
          );

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = isEn ? "en-US" : "zh-CN";
      utter.rate = isEn ? 0.98 : 0.96;
      const voices = synth.getVoices();
      const targetVoice = isEn
        ? voices.find((v) => v.lang.toLowerCase().startsWith("en-us")) ??
          voices.find((v) => v.lang.toLowerCase().startsWith("en"))
        : voices.find((v) => v.lang.toLowerCase().startsWith("zh-cn")) ??
          voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
      if (targetVoice) utter.voice = targetVoice;

      utter.onend = () => {
        setTourIndex((curr) => {
          if (curr + 1 < tourStops.length) {
            return curr + 1;
          }
          setTourPlaying(false);
          return curr;
        });
      };
      utter.onerror = () => {
        setTourPlaying(false);
      };
      synth.speak(utter);
    },
    [tourStops, isEn],
  );

  useEffect(() => {
    if (!tourOpen || !tourPlaying) {
      stopSpeech();
      return;
    }
    speakStop(tourIndex);
    return () => stopSpeech();
  }, [tourOpen, tourPlaying, tourIndex, speakStop, stopSpeech]);

  useEffect(() => {
    if (!tourOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeTour();
      else if (e.key === "ArrowRight") {
        setTourIndex((i) => Math.min(i + 1, tourStops.length - 1));
      } else if (e.key === "ArrowLeft") {
        setTourIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === " ") {
        e.preventDefault();
        setTourPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tourOpen, closeTour, tourStops.length]);

  const currentStop = tourStops[tourIndex];
  const currentSp = currentStop ? getSpecies(currentStop.id) : undefined;

  return (
    <main className="exhibitions-page">
      <header className="exhibitions-hero">
        <div className="exhibitions-hero-copy">
          <p className="exhibitions-eyebrow">
            {isEn ? "CURATED PALEO-ECOLOGY HALL" : "策展生态特展馆"}
          </p>
          <h1>{isEn ? "Prehistoric Ecological Exhibitions" : "史前生态特展馆"}</h1>
          <p className="exhibitions-lead">
            {isEn
              ? `${EXHIBITIONS.length} curated fossil formations & ancient food webs featuring ${totalUniqueSpecies} representative species across 500 million years.`
              : `精选 ${EXHIBITIONS.length} 大世界著名化石产地与古生态群落，串联 ${totalUniqueSpecies} 种代表性古生物的捕食链与生态位。`}
          </p>
        </div>

        <div className="exhibitions-mode-switch" role="group" aria-label={isEn ? "Illustration view" : "图鉴视图切换"}>
          {(
            [
              ["scene", "生态环境", "Scene"],
              ["plate", "复原图鉴", "Plate"],
              ["skeleton", "骨骼标本", "Skeleton"],
            ] as const
          ).map(([key, zh, en]) => (
            <button
              key={key}
              type="button"
              className={`exhibitions-mode-btn ${mode === key ? "is-active" : ""}`}
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
            >
              {isEn ? en : zh}
            </button>
          ))}
        </div>
      </header>

      <section className="exhibitions-tabs" aria-label={isEn ? "Select exhibition" : "选择特展主题"}>
        {EXHIBITIONS.map((ex, idx) => {
          const isActive = ex.slug === active.slug;
          return (
            <button
              key={ex.slug}
              type="button"
              className={`exhibition-tab ${isActive ? "is-active" : ""}`}
              aria-pressed={isActive}
              onClick={() => {
                setActiveSlug(ex.slug);
                setTourIndex(0);
              }}
            >
              <span className="exhibition-tab-no">0{idx + 1}</span>
              <span className="exhibition-tab-meta">
                <strong>{isEn ? ex.titleEn : ex.titleZh}</strong>
                <small>{isEn ? ex.eraTagEn : ex.eraTagZh}</small>
              </span>
            </button>
          );
        })}
      </section>

      <article className="exhibition-stage">
        <div className="exhibition-banner">
          <div className="exhibition-banner-media">
            <img
              src={`/scenes/${active.coverId}.jpg`}
              alt={isEn ? active.titleEn : active.titleZh}
              loading="eager"
            />
            <span className="exhibition-banner-badge">
              {isEn ? active.eraTagEn : active.eraTagZh} · {activeCount}{" "}
              {isEn ? "species" : "种代表"}
            </span>
          </div>
          <div className="exhibition-banner-body">
            <p className="exhibition-banner-sub">
              {isEn ? active.subtitleEn : active.subtitleZh}
            </p>
            <h2>{isEn ? active.titleEn : active.titleZh}</h2>
            <p className="exhibition-banner-loc">
              <strong>{isEn ? "Key Localities:" : "核心产地："}</strong>
              {isEn ? active.locationEn : active.locationZh}
            </p>
            <p className="exhibition-banner-summary">
              {isEn ? active.summaryEn : active.summaryZh}
            </p>
            <div className="exhibition-tour-launch">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setTourIndex(0);
                  setTourMedia(mode);
                  setTourOpen(true);
                  setTourPlaying(true);
                }}
              >
                {isEn
                  ? `🎧 Start Guided Audio Tour (${activeCount} stops)`
                  : `🎧 开启沉浸语音导览（共 ${activeCount} 站）`}
              </button>
            </div>
          </div>
        </div>

        <div className="exhibition-roles">
          {active.roles.map((role) => (
            <section key={role.labelEn} className="exhibition-role-group">
              <div className="exhibition-role-head">
                <h3>{isEn ? role.labelEn : role.labelZh}</h3>
                <span>
                  {role.ids.length} {isEn ? "entries" : "种"}
                </span>
              </div>
              <div className="exhibition-grid">
                {role.ids.map((id) => {
                  const sp = getSpecies(id);
                  if (!sp) return null;
                  const title = displayName(sp, lang);
                  return (
                    <Link key={id} href={`/species/${id}`} className="exhibition-card">
                      <div className="exhibition-card-thumb">
                        <img
                          src={thumbUrl(id, mode)}
                          alt={title}
                          width={480}
                          height={270}
                          loading="lazy"
                        />
                      </div>
                      <div className="exhibition-card-body">
                        <div className="exhibition-card-title">
                          <strong>{title}</strong>
                          <em>{sp.nameSci}</em>
                        </div>
                        <div className="exhibition-card-tags">
                          <span>{displayEra(sp.era, lang)}</span>
                          <span>{displayDiet(sp.diet, lang)}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </article>

      {tourOpen && currentStop && currentSp ? (
        <div
          className="tour-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Guided Audio Tour" : "特展语音导览"}
        >
          <div className="tour-modal">
            <div className="tour-top">
              <div className="tour-top-meta">
                <span className="tour-pill">
                  {isEn ? active.titleEn : active.titleZh}
                </span>
                <span className="tour-step">
                  {tourIndex + 1} / {tourStops.length}
                </span>
              </div>
              <div className="tour-top-actions">
                <div className="view-switch" role="group" aria-label={isEn ? "Tour view" : "导览图版"}>
                  {(
                    [
                      ["scene", "生态", "Scene"],
                      ["plate", "图鉴", "Plate"],
                      ["skeleton", "骨骼", "Skeleton"],
                    ] as const
                  ).map(([k, zh, en]) => (
                    <button
                      key={k}
                      type="button"
                      className="view-btn"
                      aria-pressed={tourMedia === k}
                      onClick={() => setTourMedia(k)}
                    >
                      {isEn ? en : zh}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="tour-close"
                  onClick={closeTour}
                  aria-label={isEn ? "Close tour" : "退出导览"}
                >
                  ×
                </button>
              </div>
            </div>

            <div className="tour-progress" aria-hidden="true">
              <span style={{ width: `${((tourIndex + 1) / tourStops.length) * 100}%` }} />
            </div>

            <div className="tour-stage">
              <div className="tour-media">
                <img
                  src={fullUrl(currentSp.id, tourMedia)}
                  alt={displayName(currentSp, lang)}
                  width={1280}
                  height={720}
                />
              </div>
              <div className="tour-caption">
                <p className="tour-role">
                  {isEn ? currentStop.roleEn : currentStop.roleZh} ·{" "}
                  {displayEra(currentSp.era, lang)}
                </p>
                <h3>
                  {displayName(currentSp, lang)}{" "}
                  <em lang="la">{currentSp.nameSci}</em>
                </h3>
                <p className="tour-intro">{displayIntro(currentSp, lang)}</p>
                {!isEn && SCENE_CAPTIONS[currentSp.id] ? (
                  <p className="tour-note">{SCENE_CAPTIONS[currentSp.id]}</p>
                ) : null}
              </div>
            </div>

            <div className="tour-controls">
              <button
                type="button"
                className="btn-secondary"
                disabled={tourIndex === 0}
                onClick={() => setTourIndex((i) => Math.max(0, i - 1))}
              >
                {isEn ? "← Previous" : "← 上一站"}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setTourPlaying((p) => !p)}
              >
                {tourPlaying
                  ? isEn
                    ? "⏸ Pause Narration"
                    : "⏸ 暂停语音导览"
                  : isEn
                    ? "▶ Play Narration"
                    : "▶ 继续语音导览"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={tourIndex >= tourStops.length - 1}
                onClick={() => setTourIndex((i) => Math.min(tourStops.length - 1, i + 1))}
              >
                {isEn ? "Next →" : "下一站 →"}
              </button>
              <Link
                className="btn-secondary"
                href={`/species/${currentSp.id}`}
                onClick={closeTour}
              >
                {isEn ? "Open Entry ↗" : "查看词条 ↗"}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
