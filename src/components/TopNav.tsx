"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "./LangToggle";
import { QuickSearchModal } from "./QuickSearchModal";
import { ThemeToggle } from "./ThemeToggle";

const PRIMARY_NAV = [
  { href: "/", labelZh: "图鉴", labelEn: "Catalog" },
  { href: "/rankings", labelZh: "榜单", labelEn: "Records" },
  { href: "/map", labelZh: "地图", labelEn: "Map" },
  { href: "/timeline", labelZh: "时间轴", labelEn: "Timeline" },
] as const;

const EXPLORE_NAV = [
  {
    href: "/daily",
    labelZh: "每日古生物猜谜",
    labelEn: "Daily Dino Wordle",
    descZh: "每日一题 · 6 次推理 + 战绩分享",
    descEn: "Daily mystery species in 6 clues",
  },
  {
    href: "/exhibitions",
    labelZh: "史前生态特展",
    labelEn: "Exhibitions",
    descZh: "8 大化石产地 · 支持沉浸语音导览",
    descEn: "8 fossil formations with guided audio tours",
  },
  {
    href: "/extinctions",
    labelZh: "五次生物大灭绝",
    labelEn: "Big Five Extinctions",
    descZh: "灭绝代表、幸存谱系与灾后赢家档案",
    descEn: "Casualties, survivors & post-crisis winners",
  },
  {
    href: "/quiz",
    labelZh: "博物多题型挑战",
    labelEn: "Species Quiz Arena",
    descZh: "图鉴、看骨骼猜真身、体型与年代对决",
    descEn: "Plate, Skeleton ID, Size Duel & Era modes",
  },
  {
    href: "/dig",
    labelZh: "地层发掘现场",
    labelEn: "Fossil Dig Site",
    descZh: "亲手刷开岩层挖化石并复活",
    descEn: "Brush away rock strata to excavate fossils",
  },
  {
    href: "/survive",
    labelZh: "穿越史前生存",
    labelEn: "Prehistoric Survival",
    descZh: "5 轮真实物种生死抉择",
    descEn: "5 rounds of prehistoric survival choices",
  },
  {
    href: "/museum",
    labelZh: "我的私人博物馆",
    labelEn: "My Museum",
    descZh: "13 纪收集进度与博物徽章",
    descEn: "13-period progress, gallery & badges",
  },
  {
    href: "/tree",
    labelZh: "生命演化树",
    labelEn: "Tree of Life",
    descZh: "573 种亲缘谱系展开",
    descEn: "Explore all 573 evolutionary lineages",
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
    descZh: "同行评议期刊与 573 种维基百科索引",
    descEn: "Peer-reviewed journals & 573 Wikipedia entries",
  },
] as const;

export function TopNav() {
  const { isEn } = useLang();
  const pathname = usePathname() || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const exploreActive = EXPLORE_NAV.some(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  return (
    <nav className="top-nav" aria-label={isEn ? "Main navigation" : "全站栏目"}>
      <div className="top-nav-inner">
        {PRIMARY_NAV.map(({ href, labelZh, labelEn }) => {
          const active =
            href === "/"
              ? pathname === "/" || pathname.startsWith("/species") || pathname.startsWith("/era")
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              className="top-nav-link"
              href={href}
              aria-current={active ? "page" : undefined}
            >
              {isEn ? labelEn : labelZh}
            </Link>
          );
        })}

        <div className="nav-dropdown" ref={menuRef}>
          <button
            type="button"
            className={`top-nav-link nav-dropdown-trigger ${exploreActive ? "is-active" : ""}`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {isEn ? "Explore ▾" : "互动 ▾"}
          </button>
          {menuOpen ? (
            <div className="nav-dropdown-menu" role="menu">
              {EXPLORE_NAV.map(({ href, labelZh, labelEn, descZh, descEn }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    role="menuitem"
                    className={`nav-dropdown-item ${active ? "is-active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <strong>{isEn ? labelEn : labelZh}</strong>
                    <small>{isEn ? descEn : descZh}</small>
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="top-nav-tools">
          <QuickSearchModal />
          <LangToggle />
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
