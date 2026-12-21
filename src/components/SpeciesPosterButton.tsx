"use client";

import { useCallback, useEffect, useState } from "react";
import { displayNoById, getSpecies } from "@/lib/catalog";
import { getEraSeal } from "@/lib/eraSeal";
import {
  displayDiet,
  displayDistribution,
  displayEra,
  displayEraDetail,
  displayIntro,
  displayName,
  displaySizeText,
  useLang,
} from "@/lib/i18n";
import { plateSrc, sceneSrc, skeletonSrc } from "@/lib/plates";
import { hasGeneratedPlate } from "@/lib/platedIds";

type PosterMode = "scene" | "plate" | "skeleton";

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  wordWrap = false,
): string[] {
  const lines: string[] = [];
  if (wordWrap) {
    const words = text.split(/\s+/);
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        lines.push(line);
        line = w;
        if (lines.length === maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
    if (lines.length === maxLines && text.length > lines.join(" ").length) {
      lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:\s]+$/, "")}…`;
    }
    return lines;
  }

  let line = "";
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines && text.length > lines.join("").length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}…`;
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawArchivalSeal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  era: string,
  isDark: boolean,
) {
  const seal = getEraSeal(era);
  const sealCol = isDark ? seal.darkColor : seal.color;
  const size = 84;
  const chars = Array.from(seal.short);
  const subChars = Array.from(seal.sub);

  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate((-4 * Math.PI) / 180);
  ctx.globalAlpha = isDark ? 0.88 : 0.84;

  ctx.strokeStyle = sealCol;
  ctx.lineWidth = 3;
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.lineWidth = 1;
  ctx.strokeRect(-size / 2 + 5, -size / 2 + 5, size - 10, size - 10);

  ctx.fillStyle = sealCol;
  ctx.font = '700 26px "Noto Serif SC", "Songti SC", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(chars[0] ?? "", 18, -16);
  ctx.fillText(chars[1] ?? "", 18, 17);
  ctx.fillText(subChars[0] ?? "", -18, -16);
  ctx.fillText(subChars[1] ?? "", -18, 17);

  ctx.restore();
}

export function SpeciesPosterButton({ id }: { id: string }) {
  const { lang, isEn } = useLang();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<PosterMode>("scene");
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const item = getSpecies(id);

  const renderPoster = useCallback(
    async (selectedMode: PosterMode) => {
      if (!item) return;
      setBusy(true);
      setErr(null);
      try {
        const W = 900;
        const H = 1240;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");

        const isDark = selectedMode === "skeleton";
        const bg = isDark ? "#1a1714" : "#f3eee4";
        const cardBg = isDark ? "#24201c" : "#faf7f0";
        const ink = isDark ? "#ede6d8" : "#221c17";
        const muted = isDark ? "#afa496" : "#655b50";
        const accent = isDark ? "#d4a359" : "#8f3d2c";
        const lineCol = isDark ? "rgba(237,230,216,0.16)" : "rgba(34,28,23,0.15)";

        const titleText = displayName(item, lang);
        const eraText = displayEra(item.era, lang);
        const eraDetailText = displayEraDetail(item, lang);
        const dietText = displayDiet(item.diet, lang);
        const sizeText = displaySizeText(item, lang);
        const distText = displayDistribution(item, lang);
        const introText = displayIntro(item, lang);

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 2;
        ctx.strokeRect(28, 28, W - 56, H - 56);

        const no = displayNoById.get(item.id) ?? item.catalogNo;
        ctx.fillStyle = accent;
        ctx.font = isEn
          ? '600 20px Georgia, "Times New Roman", serif'
          : '600 22px "Noto Serif SC", "Songti SC", serif';
        ctx.fillText(isEn ? `PREHISTORIC ATLAS · NO.${no}` : `古生物百科 · NO.${no}`, 60, 82);

        ctx.fillStyle = muted;
        ctx.font = isEn ? '500 18px sans-serif' : '500 20px "Noto Sans SC", sans-serif';
        const eraLabel = `${eraText}${eraDetailText ? ` · ${eraDetailText.split("·")[0].trim()}` : ""}`;
        const eraW = ctx.measureText(eraLabel).width;
        ctx.fillText(eraLabel, W - 60 - eraW, 82);

        const imgX = 60;
        const imgY = 108;
        const imgW = W - 120;
        const imgH = Math.round((imgW * 9) / 16);
        if (hasGeneratedPlate(item.id)) {
          const imgUrl =
            selectedMode === "scene"
              ? sceneSrc(item.id)
              : selectedMode === "skeleton"
                ? skeletonSrc(item.id)
                : plateSrc(item.id);
          const img = await loadImage(imgUrl);
          ctx.fillStyle = "#1e1a17";
          ctx.fillRect(imgX, imgY, imgW, imgH);
          ctx.drawImage(img, imgX, imgY, imgW, imgH);
        } else {
          ctx.fillStyle = isDark ? "#231e19" : "#f3eadb";
          ctx.fillRect(imgX, imgY, imgW, imgH);
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(imgX + 18, imgY + 18, imgW - 36, imgH - 36);
          ctx.fillStyle = accent;
          ctx.font = '600 20px sans-serif';
          ctx.textAlign = "center";
          ctx.fillText(
            isEn ? "ARCHIVAL SPECIMEN · PLATE PENDING" : "博物档案 · 图版待补绘",
            imgX + imgW / 2,
            imgY + imgH / 2 - 44,
          );
          ctx.fillStyle = ink;
          ctx.font = '700 44px Georgia, "Noto Serif SC", serif';
          ctx.fillText(titleText, imgX + imgW / 2, imgY + imgH / 2 + 12);
          ctx.fillStyle = muted;
          ctx.font = 'italic 24px Georgia, serif';
          ctx.fillText(item.nameSci, imgX + imgW / 2, imgY + imgH / 2 + 54);
          ctx.textAlign = "left";
        }
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 2;
        ctx.strokeRect(imgX, imgY, imgW, imgH);

        let y = imgY + imgH + 68;
        ctx.fillStyle = ink;
        ctx.font = isEn
          ? '700 46px Georgia, "Times New Roman", serif'
          : '700 54px "Noto Serif SC", "Songti SC", serif';
        const titleFit = wrapLines(ctx, titleText, W - 230, 1, isEn)[0] ?? titleText;
        ctx.fillText(titleFit, 60, y);

        drawArchivalSeal(ctx, W - 60 - 88, imgY + imgH + 22, item.era, isDark);

        y += 40;
        ctx.fillStyle = muted;
        ctx.font = 'italic 26px Georgia, "Times New Roman", serif';
        ctx.fillText(item.nameSci, 60, y);

        y += 32;
        const boxH = 176;
        ctx.fillStyle = cardBg;
        ctx.fillRect(60, y, W - 120, boxH);
        ctx.strokeStyle = lineCol;
        ctx.strokeRect(60, y, W - 120, boxH);

        const facts: Array<[string, string]> = isEn
          ? [
              ["PERIOD", eraText],
              ["DIET", dietText],
              ["SIZE", sizeText || "Uncertain from fragmentary remains"],
              ["DISTRIBUTION", distText],
            ]
          : [
              ["时代", item.era],
              ["食性", item.diet],
              ["体型", item.sizeText || "依残缺标本待定"],
              ["分布", item.distribution],
            ];
        facts.forEach(([k, v], idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const fx = 86 + col * 390;
          const fy = y + 40 + row * 78;
          ctx.fillStyle = accent;
          ctx.font = isEn ? '600 15px sans-serif' : '600 18px "Noto Sans SC", sans-serif';
          ctx.fillText(k, fx, fy);
          ctx.fillStyle = ink;
          ctx.font = isEn ? '500 20px Georgia, serif' : '500 22px "Noto Serif SC", serif';
          const shortV = wrapLines(ctx, v, 355, 1, isEn)[0] ?? v;
          ctx.fillText(shortV, fx, fy + 32);
        });

        y += boxH + 46;
        ctx.fillStyle = ink;
        ctx.font = isEn
          ? '400 22px Georgia, "Times New Roman", serif'
          : '400 24px "Noto Serif SC", "Songti SC", serif';
        const introLines = wrapLines(ctx, introText, W - 120, 5, isEn);
        for (const l of introLines) {
          ctx.fillText(l, 60, y);
          y += 38;
        }

        ctx.strokeStyle = lineCol;
        ctx.beginPath();
        ctx.moveTo(60, H - 96);
        ctx.lineTo(W - 60, H - 96);
        ctx.stroke();

        ctx.fillStyle = muted;
        ctx.font = isEn ? '500 18px sans-serif' : '500 20px "Noto Sans SC", sans-serif';
        ctx.fillText(
          isEn ? "Prehistoric Life Encyclopedia · 573 Species" : "古生物百科 · 573 种跨时代自然史图鉴",
          60,
          H - 56,
        );
        const domain = "dinosaur-encyclopedia.pages.dev";
        const dw = ctx.measureText(domain).width;
        ctx.fillText(domain, W - 60 - dw, H - 56);

        setDataUrl(canvas.toDataURL("image/png"));
      } catch {
        setErr(isEn ? "Failed to render poster. Please try again." : "图版加载失败，请稍后重试。");
      } finally {
        setBusy(false);
      }
    },
    [item, lang, isEn],
  );

  useEffect(() => {
    if (open) {
      void renderPoster(mode);
    }
  }, [open, mode, renderPoster]);

  if (!item) return null;
  const titleName = displayName(item, lang);

  return (
    <>
      <button
        type="button"
        className="action-btn poster-btn"
        onClick={() => setOpen(true)}
      >
        {isEn ? "Create Poster" : "生成图鉴海报"}
      </button>

      {open ? (
        <div
          className="poster-modal-bg"
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? `${titleName} Poster` : `${item.nameZh} 图鉴海报`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="poster-modal">
            <div className="poster-modal-head">
              <strong>{isEn ? `${titleName} · Share Poster` : `${item.nameZh} · 分享海报`}</strong>
              <button
                type="button"
                className="poster-close"
                onClick={() => setOpen(false)}
                aria-label={isEn ? "Close poster preview" : "关闭海报预览"}
              >
                ×
              </button>
            </div>

            <div className="poster-mode-row">
              {(
                [
                  ["scene", isEn ? "Life Scene" : "生态复原"],
                  ["plate", isEn ? "Lateral Plate" : "侧视图版"],
                  ["skeleton", isEn ? "Dark Skeleton" : "暗夜骨骼"],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  className={`chip ${mode === m ? "is-active" : ""}`}
                  onClick={() => setMode(m)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="poster-preview-wrap">
              {busy ? (
                <p className="poster-status">
                  {isEn ? "Rendering high-res museum poster..." : "正在绘制高清图鉴海报…"}
                </p>
              ) : null}
              {err ? <p className="poster-status">{err}</p> : null}
              {dataUrl && !busy ? (
                <img
                  src={dataUrl}
                  alt={isEn ? `${titleName} poster preview` : `${item.nameZh} 图鉴海报预览`}
                  className="poster-preview-img"
                />
              ) : null}
            </div>

            <div className="poster-footer-actions">
              {dataUrl ? (
                <a
                  href={dataUrl}
                  download={isEn ? `${item.id}-poster.png` : `${item.nameZh}-古生物图鉴海报.png`}
                  className="poster-download-btn"
                >
                  {isEn ? "Download PNG" : "保存 PNG 海报"}
                </a>
              ) : null}
              <span className="poster-tip">
                {isEn
                  ? "On mobile, long-press the poster image to save directly."
                  : "手机端也可长按上方海报直接保存到相册"}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
