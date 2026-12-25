"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

const EXPLORE_LINKS = [
  {
    href: "/daily",
    labelZh: "每日古生物猜谜",
    labelEn: "Daily Dino Wordle",
    descZh: "每日一题 · 6 次推理分享战绩",
    descEn: "Daily mystery species in 6 clues",
  },
  {
    href: "/exhibitions",
    labelZh: "史前生态特展",
    labelEn: "Exhibitions",
    descZh: "8 大化石产地 · 支持语音导览",
    descEn: "8 fossil formations with audio tours",
  },
  {
    href: "/extinctions",
    labelZh: "五次生物大灭绝",
    labelEn: "Big Five Extinctions",
    descZh: "灭绝代表、幸存谱系与灾后赢家",
    descEn: "Casualties, survivors & winners",
  },
  {
    href: "/quiz",
    labelZh: "博物多题型挑战",
    labelEn: "Species Quiz Arena",
    descZh: "看骨骼猜真身、体型与年代对决",
    descEn: "Skeleton ID, Size Duel & Era modes",
  },
  {
    href: "/dig",
    labelZh: "地层发掘现场",
    labelEn: "Fossil Dig Site",
    descZh: "拿毛刷刮岩层挖骨骼化石",
    descEn: "Brush rock layers to uncover fossils",
  },
  {
    href: "/survive",
    labelZh: "穿越史前生存",
    labelEn: "Prehistoric Survival",
    descZh: "五大纪元 · 5 轮生死抉择",
    descEn: "5 eras · 5 survival choices",
  },
  {
    href: "/museum",
    labelZh: "私人博物馆",
    labelEn: "My Museum",
    descZh: "13 纪进度、展柜与徽章",
    descEn: "13-period progress, gallery & badges",
  },
  {
    href: "/tree",
    labelZh: "生命演化树",
    labelEn: "Tree of Life",
    descZh: "573 种亲缘谱系逐层展开",
    descEn: "Browse all 573 evolutionary lineages",
  },
  {
    href: "/compare",
    labelZh: "体型参照对比",
    labelEn: "Size Comparison",
    descZh: "公交车 / 篮球场同框尺子",
    descEn: "Compare species side-by-side to scale",
  },
  {
    href: "/references",
    labelZh: "权威文献与来源",
    labelEn: "References",
    descZh: "同行评议期刊与 573 种来源",
    descEn: "Peer-reviewed journals & sources",
  },
] as const;

export function MobileBottomNav() {
  const { isEn, toggleLang } = useLang();
  const pathname = usePathname() || "/";
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  const isCatalog =
    pathname === "/" || pathname.startsWith("/species") || pathname.startsWith("/era");
  const isRankings = pathname === "/rankings" || pathname.startsWith("/rankings/");
  const isMap = pathname === "/map" || pathname.startsWith("/map/");
  const isTimeline = pathname === "/timeline" || pathname.startsWith("/timeline/");
  const isExplore = EXPLORE_LINKS.some(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );

  return (
    <>
      {sheetOpen ? (
        <div
          className="mobile-sheet-bg"
          onClick={() => setSheetOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {sheetOpen ? (
        <div
          className="mobile-sheet"
          role="dialog"
          aria-label={isEn ? "Explore & Interactive" : "探索与互动栏目"}
        >
          <div className="mobile-sheet-head">
            <span>{isEn ? "Explore & Interactive" : "探索与互动"}</span>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <button
                type="button"
                className="theme-toggle-btn lang-toggle-btn"
                onClick={toggleLang}
              >
                {isEn ? "中文" : "EN"}
              </button>
              <button
                type="button"
                className="mobile-sheet-close"
                onClick={() => setSheetOpen(false)}
                aria-label={isEn ? "Close" : "关闭"}
              >
                ×
              </button>
            </div>
          </div>
          <div className="mobile-sheet-grid">
            {EXPLORE_LINKS.map(({ href, labelZh, labelEn, descZh, descEn }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`mobile-sheet-card ${active ? "is-active" : ""}`}
                  onClick={() => setSheetOpen(false)}
                >
                  <strong>{isEn ? labelEn : labelZh}</strong>
                  <small>{isEn ? descEn : descZh}</small>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      <nav className="mobile-tabbar" aria-label={isEn ? "Mobile navigation" : "手机端底部导航"}>
        <Link href="/" className={`mb-tab ${isCatalog ? "is-active" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="7" height="7" rx="1.2" />
            <rect x="14" y="4" width="7" height="7" rx="1.2" />
            <rect x="3" y="14" width="7" height="7" rx="1.2" />
            <rect x="14" y="14" width="7" height="7" rx="1.2" />
          </svg>
          <span>{isEn ? "Catalog" : "图鉴"}</span>
        </Link>

        <Link href="/rankings" className={`mb-tab ${isRankings ? "is-active" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 19V11M12 19V5M19 19V9" strokeLinecap="round" />
          </svg>
          <span>{isEn ? "Records" : "榜单"}</span>
        </Link>

        <Link href="/map" className={`mb-tab ${isMap ? "is-active" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
          <span>{isEn ? "Map" : "地图"}</span>
        </Link>

        <Link href="/timeline" className={`mb-tab ${isTimeline ? "is-active" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{isEn ? "Timeline" : "时间轴"}</span>
        </Link>

        <button
          type="button"
          className={`mb-tab ${isExplore || sheetOpen ? "is-active" : ""}`}
          aria-expanded={sheetOpen}
          onClick={() => setSheetOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.4-4.2 6-.8L12 3z" strokeLinejoin="round" />
          </svg>
          <span>{isEn ? "Explore" : "互动"}</span>
        </button>
      </nav>
    </>
  );
}
