"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const EXPLORE_LINKS = [
  { href: "/dig", label: "地层发掘现场", desc: "拿毛刷刮岩层挖骨骼化石" },
  { href: "/survive", label: "穿越史前生存", desc: "五大纪元 · 5 轮生死抉择" },
  { href: "/museum", label: "私人博物馆", desc: "13 纪进度、展柜与徽章" },
  { href: "/tree", label: "生命演化树", desc: "256 种亲缘谱系逐层展开" },
  { href: "/compare", label: "体型参照对比", desc: "公交车 / 篮球场同框尺子" },
  { href: "/quiz", label: "看图猜古生物", desc: "三视角图版全题库挑战" },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname() || "/";
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  const isCatalog = pathname === "/" || pathname.startsWith("/species");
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
        <div className="mobile-sheet" role="dialog" aria-label="探索与互动栏目">
          <div className="mobile-sheet-head">
            <span>探索与互动</span>
            <button
              type="button"
              className="mobile-sheet-close"
              onClick={() => setSheetOpen(false)}
              aria-label="关闭"
            >
              ×
            </button>
          </div>
          <div className="mobile-sheet-grid">
            {EXPLORE_LINKS.map(({ href, label, desc }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`mobile-sheet-card ${active ? "is-active" : ""}`}
                  onClick={() => setSheetOpen(false)}
                >
                  <strong>{label}</strong>
                  <small>{desc}</small>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      <nav className="mobile-tabbar" aria-label="手机端底部导航">
        <Link href="/" className={`mb-tab ${isCatalog ? "is-active" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="7" height="7" rx="1.2" />
            <rect x="14" y="4" width="7" height="7" rx="1.2" />
            <rect x="3" y="14" width="7" height="7" rx="1.2" />
            <rect x="14" y="14" width="7" height="7" rx="1.2" />
          </svg>
          <span>图鉴</span>
        </Link>

        <Link href="/rankings" className={`mb-tab ${isRankings ? "is-active" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 19V11M12 19V5M19 19V9" strokeLinecap="round" />
          </svg>
          <span>榜单</span>
        </Link>

        <Link href="/map" className={`mb-tab ${isMap ? "is-active" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
          <span>地图</span>
        </Link>

        <Link href="/timeline" className={`mb-tab ${isTimeline ? "is-active" : ""}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>时间轴</span>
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
          <span>互动</span>
        </button>
      </nav>
    </>
  );
}
