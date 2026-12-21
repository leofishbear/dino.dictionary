"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { species, type Species } from "@/lib/catalog";
import {
  displayDiet,
  displayDistribution,
  displayEra,
  displayIntro,
  displayName,
  displaySizeText,
  useLang,
} from "@/lib/i18n";
import { sceneSrc, skeletonSrc } from "@/lib/plates";
import { useCollectionState } from "@/lib/userState";
import { hasGeneratedPlate } from "@/lib/platedIds";

type StrataSite = {
  id: string;
  nameZh: string;
  nameEn: string;
  ageZh: string;
  ageEn: string;
  rockColor: string;
  grainColor: string;
  dustHighlight: string;
  eras: string[];
};

type DustParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
};

const SITES: StrataSite[] = [
  {
    id: "burgess",
    nameZh: "布尔吉斯与澄江页岩",
    nameEn: "Burgess & Chengjiang Shales",
    ageZh: "寒武纪—奥陶纪",
    ageEn: "Cambrian–Ordovician",
    rockColor: "#4f585c",
    grainColor: "#3a4245",
    dustHighlight: "#9aa4a8",
    eras: ["埃迪卡拉纪", "寒武纪", "奥陶纪", "志留纪"],
  },
  {
    id: "morrison",
    nameZh: "莫里森与沙溪庙砂岩",
    nameEn: "Morrison & Shaximiao Sandstones",
    ageZh: "三叠纪—侏罗纪",
    ageEn: "Triassic–Jurassic",
    rockColor: "#9c7c54",
    grainColor: "#7a5e3c",
    dustHighlight: "#dfc7a4",
    eras: ["泥盆纪", "石炭纪", "二叠纪", "三叠纪", "侏罗纪"],
  },
  {
    id: "hellcreek",
    nameZh: "地狱溪与热河泥岩",
    nameEn: "Hell Creek & Jehol Mudstones",
    ageZh: "白垩纪",
    ageEn: "Cretaceous",
    rockColor: "#7a5b47",
    grainColor: "#5c4232",
    dustHighlight: "#c9ad97",
    eras: ["白垩纪"],
  },
  {
    id: "labrea",
    nameZh: "拉布雷亚与西伯利亚冻土",
    nameEn: "La Brea & Siberian Permafrost",
    ageZh: "古近纪—第四纪",
    ageEn: "Paleogene–Quaternary",
    rockColor: "#544c44",
    grainColor: "#3b352f",
    dustHighlight: "#a69c91",
    eras: ["古近纪", "新近纪", "第四纪"],
  },
];

const EXCAVATED_KEY = "dino-excavated";

function loadExcavated(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(EXCAVATED_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function saveExcavated(set: Set<string>) {
  try {
    window.localStorage.setItem(EXCAVATED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore storage errors
  }
}

function pickSpecimen(site: StrataSite, excludeId?: string): Species {
  const plated = species.filter((s) => hasGeneratedPlate(s.id));
  const pool = plated.filter((s) => site.eras.includes(s.era) && s.id !== excludeId);
  const list = pool.length ? pool : plated;
  return list[Math.floor(Math.random() * list.length)];
}

export function FossilDigView() {
  const { lang, isEn } = useLang();
  const { markRead } = useCollectionState();
  const [site, setSite] = useState<StrataSite>(SITES[2]);
  const [target, setTarget] = useState<Species>(() => pickSpecimen(SITES[2]));
  const [brushSize, setBrushSize] = useState<number>(34);
  const [progress, setProgress] = useState<number>(0);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [revived, setRevived] = useState<boolean>(false);
  const [excavatedCount, setExcavatedCount] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<DustParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastVibrateRef = useRef<number>(0);
  const drawingRef = useRef<boolean>(false);
  const strokeCountRef = useRef<number>(0);

  useEffect(() => {
    setExcavatedCount(loadExcavated().size);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const stepParticles = useCallback(() => {
    const fx = fxCanvasRef.current;
    if (!fx) {
      rafRef.current = null;
      return;
    }
    const ctx = fx.getContext("2d");
    if (!ctx) {
      rafRef.current = null;
      return;
    }
    ctx.clearRect(0, 0, fx.width, fx.height);
    const list = particlesRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.vx *= 0.96;
      p.alpha -= 0.036;
      if (p.alpha <= 0.02) {
        list.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (list.length > 0) {
      rafRef.current = requestAnimationFrame(stepParticles);
    } else {
      rafRef.current = null;
    }
  }, []);

  const spawnDust = useCallback(
    (x: number, y: number, currentSite: StrataSite) => {
      const palette = [currentSite.rockColor, currentSite.grainColor, currentSite.dustHighlight];
      const count = 6;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.8 + Math.random() * 2.6;
        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.9,
          r: 1.4 + Math.random() * 2.6,
          alpha: 0.72 + Math.random() * 0.25,
          color: palette[i % palette.length],
        });
      }
      if (particlesRef.current.length > 140) {
        particlesRef.current.splice(0, particlesRef.current.length - 140);
      }
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(stepParticles);
      }
    },
    [stepParticles],
  );

  const paintRockLayer = useCallback(
    (s: StrataSite) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = s.rockColor;
      ctx.fillRect(0, 0, W, H);

      for (let y = 0; y < H; y += 14) {
        ctx.fillStyle = y % 28 === 0 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)";
        ctx.fillRect(0, y, W, 6);
      }
      ctx.fillStyle = s.grainColor;
      for (let i = 0; i < 420; i++) {
        const gx = Math.random() * W;
        const gy = Math.random() * H;
        const gr = 1 + Math.random() * 2.8;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(243, 238, 228, 0.65)";
      ctx.font = isEn ? '600 22px Georgia, serif' : '600 22px "Noto Serif SC", serif';
      ctx.textAlign = "center";
      ctx.fillText(
        isEn
          ? `Brush away the ${s.nameEn} rock layer`
          : `用手指或鼠标刷开「${s.nameZh}」岩层`,
        W / 2,
        H / 2,
      );
      ctx.textAlign = "left";
    },
    [isEn],
  );

  useEffect(() => {
    setProgress(0);
    setRevealed(false);
    setRevived(false);
    strokeCountRef.current = 0;
    particlesRef.current = [];
    paintRockLayer(site);
  }, [target, site, paintRockLayer]);

  const finishExcavation = useCallback(
    (sp: Species) => {
      setRevealed(true);
      setProgress(100);
      markRead(sp.id);
      const set = loadExcavated();
      set.add(sp.id);
      saveExcavated(set);
      setExcavatedCount(set.size);
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate([16, 40, 24]);
      }
    },
    [markRead],
  );

  function computeClearedPct(): number {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext("2d");
    if (!ctx) return 0;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 64) {
      total++;
      if (data[i] < 40) cleared++;
    }
    return total ? Math.round((cleared / total) * 100) : 0;
  }

  function brushAt(clientX: number, clientY: number) {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();

    spawnDust(x, y, site);

    const now = performance.now();
    if (
      now - lastVibrateRef.current > 75 &&
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate(8);
      lastVibrateRef.current = now;
    }

    strokeCountRef.current++;
    if (strokeCountRef.current % 8 === 0) {
      const pct = computeClearedPct();
      setProgress(pct);
      if (pct >= 62) {
        finishExcavation(target);
      }
    }
  }

  function selectSite(nextSite: StrataSite) {
    setSite(nextSite);
    setTarget(pickSpecimen(nextSite, target.id));
  }

  function nextDig() {
    setTarget(pickSpecimen(site, target.id));
  }

  const targetName = displayName(target, lang);
  const targetSize = displaySizeText(target, lang);

  return (
    <article className="dig-page">
      <div className="dig-head-row">
        <div>
          <p className="kicker">{isEn ? "ATLAS · FOSSIL DIG SITE" : "图鉴 · 化石盲盒发掘现场"}</p>
          <h1>{isEn ? "Excavate Prehistoric Fossils" : "亲手刷开岩层挖化石"}</h1>
        </div>
        <Link href="/museum" className="dig-museum-pill">
          {isEn
            ? `🏛 My Museum · ${excavatedCount} / ${species.length} Excavated`
            : `🏛 私人博物馆 · 已出土 ${excavatedCount} / ${species.length}`}
        </Link>
      </div>
      <p className="deck">
        {isEn
          ? "Pick a famous geological formation and brush away the sediment to uncover buried skeletons; clear over 62% to identify the specimen and bring it back to life."
          : "选择一处世界著名古生物地层，用毛刷清扫岩土让深埋亿年的骨骼化石逐渐显形；清理超过 62% 即可完成鉴定并触发「生态复活」。"}
      </p>

      <div className="dig-site-tabs" role="tablist" aria-label={isEn ? "Select formation" : "选择化石地层"}>
        {SITES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === site.id}
            className={`chip ${s.id === site.id ? "is-active" : ""}`}
            onClick={() => selectSite(s)}
          >
            {isEn ? `${s.nameEn} (${s.ageEn})` : `${s.nameZh}（${s.ageZh}）`}
          </button>
        ))}
      </div>

      <div className="dig-toolbar">
        <div className="dig-progress-wrap">
          <span>{isEn ? `Cleared: ${progress}%` : `发掘进度：${progress}%`}</span>
          <span className="dig-progress-track">
            <i style={{ width: `${Math.min(100, progress)}%` }} />
          </span>
        </div>
        <div className="dig-tools">
          <button
            type="button"
            className={`chip ${brushSize === 22 ? "is-active" : ""}`}
            onClick={() => setBrushSize(22)}
          >
            {isEn ? "Fine Brush" : "细毛刷"}
          </button>
          <button
            type="button"
            className={`chip ${brushSize === 34 ? "is-active" : ""}`}
            onClick={() => setBrushSize(34)}
          >
            {isEn ? "Wide Brush" : "宽毛刷"}
          </button>
          {!revealed ? (
            <button type="button" className="chip" onClick={() => finishExcavation(target)}>
              {isEn ? "Clear All" : "一键清岩"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="dig-stage">
        <img
          src={revived ? sceneSrc(target.id) : skeletonSrc(target.id)}
          alt={revealed ? targetName : isEn ? "Buried prehistoric skeleton" : "待发掘的史前化石骨骼"}
          className="dig-fossil-img"
          draggable={false}
        />
        {!revealed ? (
          <>
            <canvas
              ref={canvasRef}
              width={800}
              height={450}
              className="dig-rock-canvas"
              onPointerDown={(e) => {
                drawingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                brushAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (drawingRef.current) brushAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                drawingRef.current = false;
                const pct = computeClearedPct();
                setProgress(pct);
                if (pct >= 62) finishExcavation(target);
              }}
              onPointerCancel={() => {
                drawingRef.current = false;
              }}
            />
            <canvas
              ref={fxCanvasRef}
              width={800}
              height={450}
              className="dig-fx-canvas"
              aria-hidden="true"
            />
          </>
        ) : null}
      </div>

      {revealed ? (
        <section className="dig-result-card">
          <p className="kicker">
            {isEn
              ? "SPECIMEN IDENTIFIED · ADDED TO YOUR MUSEUM"
              : "出土鉴定成功 · 已收录入你的私人博物馆"}
          </p>
          <h2>
            {targetName} <em lang="la">{target.nameSci}</em>
          </h2>
          <p className="dig-result-meta">
            {displayEra(target.era, lang)} · {displayDiet(target.diet, lang)} ·{" "}
            {targetSize || (isEn ? "Fragmentary remains" : "残缺标本待定")} ·{" "}
            {isEn ? "Locality: " : "产地："}
            {displayDistribution(target, lang)}
          </p>
          <p className="dig-result-intro">{displayIntro(target, lang)}</p>
          <div className="dig-result-actions">
            <button
              type="button"
              className="survive-primary-btn"
              onClick={() => setRevived((v) => !v)}
            >
              {revived
                ? isEn
                  ? "Back to Skeleton"
                  : "切回骨骼标本"
                : isEn
                  ? "✨ Bring to Life (Scene)"
                  : "✨ 让化石复活（生态复原）"}
            </button>
            <button type="button" className="chip" onClick={nextDig}>
              {isEn ? "Excavate Next Specimen →" : "挖掘下一处盲盒 →"}
            </button>
            <Link href={`/species/${target.id}`} className="chip">
              {isEn ? "Full Species Entry ↗" : "查看完整词条 ↗"}
            </Link>
          </div>
        </section>
      ) : (
        <p className="dig-hint">
          {isEn
            ? `Strata clue: ${displayEra(target.era, lang)} · ${displayDiet(target.diet, lang)} · ${displayDistribution(target, lang)}`
            : `地层线索：${target.era} · 食性「${target.diet}」· 产于${target.distribution}`}
        </p>
      )}
    </article>
  );
}
