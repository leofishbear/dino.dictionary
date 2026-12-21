"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { sceneThumbSrc, thumbSrc } from "@/lib/catalog";
import { useLang } from "@/lib/i18n";
import { SpecimenPlaceholder } from "@/components/SpecimenPlaceholder";

type Phase = "try" | "ok" | "miss";
type MediaTab = "scene" | "plate" | "skeleton" | "xray";
type XrayBase = "plate" | "scene";

export function SpeciesPlate({
  id,
  name,
  nameSci,
  src,
  known,
  sceneUrl,
  sceneCaption,
  skeletonUrl,
  skeletonCaption,
  skeletonLabel = "骨骼复原",
}: {
  id: string;
  name: string;
  nameSci?: string;
  src: string;
  known: boolean;
  sceneUrl?: string;
  sceneCaption?: string;
  skeletonUrl?: string;
  skeletonCaption?: string;
  skeletonLabel?: string;
}) {
  const { isEn } = useLang();
  const [phase, setPhase] = useState<Phase>(known ? "ok" : "miss");
  const [activeTab, setActiveTab] = useState<MediaTab>(sceneUrl ? "scene" : "plate");
  const [zoomed, setZoomed] = useState(false);
  const [xrayPos, setXrayPos] = useState<number>(50);
  const [xrayBase, setXrayBase] = useState<XrayBase>("plate");
  const touchStartX = useRef<number | null>(null);
  const xrayStageRef = useRef<HTMLDivElement | null>(null);
  const xrayDraggingRef = useRef<boolean>(false);

  const availableTabs = useMemo<MediaTab[]>(() => {
    const tabs: MediaTab[] = [];
    if (sceneUrl) tabs.push("scene");
    tabs.push("plate");
    if (skeletonUrl) {
      tabs.push("skeleton");
      tabs.push("xray");
    }
    return tabs;
  }, [sceneUrl, skeletonUrl]);

  const showingScene = activeTab === "scene" && Boolean(sceneUrl);
  const showingSkeleton = activeTab === "skeleton" && Boolean(skeletonUrl);
  const showingXray = activeTab === "xray" && Boolean(skeletonUrl);

  const xrayBaseUrl = xrayBase === "scene" && sceneUrl ? sceneUrl : src;
  const xrayBaseLabel =
    xrayBase === "scene" && sceneUrl
      ? isEn
        ? "Life Scene"
        : "生态复原"
      : isEn
        ? "Lateral Plate"
        : "侧视复原";

  const currentSrc = showingSkeleton
    ? skeletonUrl!
    : showingScene
      ? sceneUrl!
      : src;

  const currentAlt = isEn
    ? showingXray
      ? `${name} X-ray comparison: ${xrayBaseLabel} vs. ${skeletonLabel}`
      : showingSkeleton
        ? `${name} ${skeletonLabel}`
        : showingScene
          ? `${name} ecological life reconstruction`
          : `${name} lateral profile plate`
    : showingXray
      ? `${name} X 光透视对比：左为${xrayBaseLabel}，右为${skeletonLabel}`
      : showingSkeleton
        ? `${name}${skeletonLabel}图：${skeletonCaption || "博物馆结构与体廓复原"}`
        : showingScene
          ? `${name}生态复原图：${sceneCaption || "古生态环境复原"}`
          : `${name}，面朝左的全身侧视`;

  const currentCaption = isEn
    ? showingXray
      ? `${name} · X-Ray Overlay (drag slider to compare ${xrayBaseLabel} and ${skeletonLabel})`
      : showingSkeleton
        ? `${name} · ${skeletonLabel}`
        : showingScene
          ? `${name} · Ecological Reconstruction`
          : `${name} · Lateral Profile Plate`
    : showingXray
      ? `${name} · X 光透视对比（左右拖动滑块对比${xrayBaseLabel}与${skeletonLabel}）`
      : showingSkeleton
        ? `${name} · ${skeletonLabel}${skeletonCaption ? `（${skeletonCaption}）` : ""}`
        : showingScene
          ? `${name} · 生态复原${sceneCaption ? `（${sceneCaption}）` : ""}`
          : `${name} · 侧视`;

  const hasMultiple = availableTabs.length > 1;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (showingXray) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (showingXray || !hasMultiple || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 42) return;
    setActiveTab((prev) => {
      const idx = availableTabs.indexOf(prev);
      const step = dx < 0 ? 1 : -1;
      return availableTabs[(idx + step + availableTabs.length) % availableTabs.length];
    });
  };

  const updateXrayFromClientX = (clientX: number) => {
    const el = xrayStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setXrayPos(Math.max(4, Math.min(96, Math.round(pct * 10) / 10)));
  };

  useEffect(() => {
    if (!zoomed) return;
    const lightboxTabs: MediaTab[] = availableTabs.filter((t) => t !== "xray");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setZoomed(false);
      } else if (
        lightboxTabs.length > 1 &&
        (event.key === "ArrowRight" || event.key === "ArrowLeft")
      ) {
        event.preventDefault();
        event.stopPropagation();
        setActiveTab((prev) => {
          const idx = Math.max(0, lightboxTabs.indexOf(prev));
          const step = event.key === "ArrowRight" ? 1 : -1;
          return lightboxTabs[(idx + step + lightboxTabs.length) % lightboxTabs.length];
        });
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [zoomed, availableTabs]);

  return (
    <>
      <figure
        className="plate-frame"
        data-mode={activeTab}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {hasMultiple ? (
          <div className="plate-tabs" role="tablist" aria-label={isEn ? "Switch plate view" : "切换图版视图"}>
            {sceneUrl ? (
              <button
                type="button"
                role="tab"
                className="plate-tab"
                aria-selected={activeTab === "scene"}
                onClick={() => setActiveTab("scene")}
              >
                {isEn ? "Life Scene" : "生态复原"}
              </button>
            ) : null}
            <button
              type="button"
              role="tab"
              className="plate-tab"
              aria-selected={activeTab === "plate"}
              onClick={() => setActiveTab("plate")}
            >
              {isEn ? "Lateral Plate" : "侧视图版"}
            </button>
            {skeletonUrl ? (
              <>
                <button
                  type="button"
                  role="tab"
                  className="plate-tab"
                  aria-selected={activeTab === "skeleton"}
                  onClick={() => setActiveTab("skeleton")}
                >
                  {skeletonLabel}
                </button>
                <button
                  type="button"
                  role="tab"
                  className="plate-tab plate-tab-xray"
                  aria-selected={activeTab === "xray"}
                  onClick={() => setActiveTab("xray")}
                >
                  {isEn ? "X-Ray" : "X 光透视"}
                </button>
              </>
            ) : null}
          </div>
        ) : null}

        <div
          className={`plate phase-${phase}${showingSkeleton ? " plate-skeleton" : ""}${showingXray ? " plate-xray" : ""}`}
        >
          {phase !== "miss" ? (
            showingXray && skeletonUrl ? (
              <div
                ref={xrayStageRef}
                className="xray-stage"
                onPointerDown={(e) => {
                  xrayDraggingRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateXrayFromClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (xrayDraggingRef.current) {
                    updateXrayFromClientX(e.clientX);
                  }
                }}
                onPointerUp={() => {
                  xrayDraggingRef.current = false;
                }}
                onPointerCancel={() => {
                  xrayDraggingRef.current = false;
                }}
              >
                <img
                  src={xrayBaseUrl}
                  width={1280}
                  height={720}
                  alt={currentAlt}
                  className="xray-layer xray-base"
                  draggable={false}
                  onLoad={() => setPhase("ok")}
                  onError={() => setPhase("miss")}
                />
                <div
                  className="xray-skeleton-wrap"
                  style={{ clipPath: `inset(0 0 0 ${xrayPos}%)` }}
                  aria-hidden="true"
                >
                  <img
                    src={skeletonUrl}
                    width={1280}
                    height={720}
                    alt=""
                    className="xray-layer xray-skeleton-img"
                    draggable={false}
                  />
                </div>

                <div
                  className="xray-divider"
                  style={{ left: `${xrayPos}%` }}
                  aria-hidden="true"
                >
                  <span className="xray-handle">⇔</span>
                </div>

                <span className="xray-badge xray-badge-left">{xrayBaseLabel}</span>
                <span className="xray-badge xray-badge-right">{skeletonLabel}</span>

                <input
                  type="range"
                  min={4}
                  max={96}
                  step={1}
                  value={Math.round(xrayPos)}
                  onChange={(e) => setXrayPos(Number(e.target.value))}
                  className="xray-range-sr"
                  aria-label={isEn ? "Adjust X-ray slider" : "拖动调节复原图与骨骼透视比例"}
                />
              </div>
            ) : (
              <button
                type="button"
                className="plate-trigger"
                onClick={() => setZoomed(true)}
                aria-label={isEn ? `Zoom ${name} plate` : `放大查看${name}图版`}
              >
                <img
                  src={currentSrc}
                  width={1280}
                  height={720}
                  alt={currentAlt}
                  fetchPriority="high"
                  onLoad={() => setPhase("ok")}
                  onError={() => setPhase("miss")}
                />
              </button>
            )
          ) : null}
          <div className="plate-fallback">
            <SpecimenPlaceholder variant="hero" nameZh={name} />
          </div>
        </div>

        {hasMultiple ? (
          <div className="plate-strip" aria-label={isEn ? "Plate thumbnails" : "图版缩略切换"}>
            {sceneUrl ? (
              <button
                type="button"
                className={`strip-thumb ${activeTab === "scene" ? "strip-thumb-active" : ""}`}
                onClick={() => setActiveTab("scene")}
              >
                <img
                  src={sceneThumbSrc(id)}
                  alt={isEn ? "Life scene thumbnail" : "生态复原缩略图"}
                  loading="lazy"
                  decoding="async"
                />
                <span>{isEn ? "Life Scene" : "生态复原"}</span>
              </button>
            ) : null}
            <button
              type="button"
              className={`strip-thumb ${activeTab === "plate" ? "strip-thumb-active" : ""}`}
              onClick={() => setActiveTab("plate")}
            >
              <img
                src={thumbSrc(id)}
                alt={isEn ? "Lateral plate thumbnail" : "侧视图版缩略图"}
                loading="lazy"
                decoding="async"
              />
              <span>{isEn ? "Lateral" : "侧视图版"}</span>
            </button>
            {skeletonUrl ? (
              <>
                <button
                  type="button"
                  className={`strip-thumb ${activeTab === "skeleton" ? "strip-thumb-active" : ""}`}
                  onClick={() => setActiveTab("skeleton")}
                >
                  <img
                    src={skeletonUrl}
                    alt={isEn ? "Skeleton thumbnail" : "骨骼复原缩略图"}
                    loading="lazy"
                    decoding="async"
                  />
                  <span>{skeletonLabel}</span>
                </button>
                <button
                  type="button"
                  className={`strip-thumb strip-thumb-xray ${activeTab === "xray" ? "strip-thumb-active" : ""}`}
                  onClick={() => setActiveTab("xray")}
                >
                  <span className="strip-xray-preview" aria-hidden="true">
                    <img src={thumbSrc(id)} alt="" loading="lazy" decoding="async" />
                    <img
                      src={skeletonUrl}
                      alt=""
                      className="strip-xray-half"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span>{isEn ? "X-Ray" : "X 光透视"}</span>
                </button>
              </>
            ) : null}
          </div>
        ) : null}

        {phase === "ok" ? (
          <figcaption className="plate-caption">
            <span>{currentCaption}</span>
            <div className="plate-caption-actions">
              {showingXray && sceneUrl ? (
                <button
                  type="button"
                  className="plate-zoom-btn"
                  onClick={() => setXrayBase((prev) => (prev === "plate" ? "scene" : "plate"))}
                >
                  {xrayBase === "plate"
                    ? isEn
                      ? "Use Scene Base"
                      : "换生态底图"
                    : isEn
                      ? "Use Plate Base"
                      : "换侧视底图"}
                </button>
              ) : (
                <button
                  type="button"
                  className="plate-zoom-btn"
                  onClick={() => setZoomed(true)}
                >
                  {isEn ? "Full Size" : "查看大图"}
                </button>
              )}
            </div>
          </figcaption>
        ) : null}
      </figure>

      {zoomed && phase === "ok" && !showingXray ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? `${name} full-size plate` : `${name}图版大图`}
          onClick={() => setZoomed(false)}
        >
          <div className="lightbox-inner" onClick={(event) => event.stopPropagation()}>
            <div className="lightbox-bar">
              <div className="lightbox-title">
                <strong>{name}</strong>
                {nameSci ? (
                  <span className="lightbox-sci" lang="la">
                    {nameSci}
                  </span>
                ) : null}
              </div>
              <div className="lightbox-actions">
                {hasMultiple ? (
                  <span className="lightbox-hint">
                    {isEn ? "← / → Switch view" : "← / → 切换视图"}
                  </span>
                ) : null}
                <button
                  type="button"
                  className="lightbox-close"
                  onClick={() => setZoomed(false)}
                  aria-label={isEn ? "Close" : "关闭大图"}
                >
                  {isEn ? "Close" : "关闭"}
                </button>
              </div>
            </div>
            <img
              className="lightbox-img"
              src={currentSrc}
              width={1280}
              height={720}
              alt={currentAlt}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
