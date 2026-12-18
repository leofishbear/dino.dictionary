"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { QuickSearchModal } from "./QuickSearchModal";
import { ThemeToggle } from "./ThemeToggle";

const PRIMARY_NAV = [
  { href: "/", label: "图鉴" },
  { href: "/rankings", label: "榜单" },
  { href: "/map", label: "地图" },
  { href: "/timeline", label: "时间轴" },
] as const;

const EXPLORE_NAV = [
  { href: "/dig", label: "地层发掘现场", desc: "亲手刷开岩层挖化石并复活" },
  { href: "/survive", label: "穿越史前生存", desc: "5 轮真实物种生死抉择" },
  { href: "/museum", label: "我的私人博物馆", desc: "13 纪收集进度与博物徽章" },
  { href: "/tree", label: "生命演化树", desc: "347 种亲缘谱系展开" },
  { href: "/compare", label: "体型参照对比", desc: "公交车 / 篮球场同框尺子" },
  { href: "/quiz", label: "看图猜古生物", desc: "全题库图版识别挑战" },
  { href: "/references", label: "权威文献与来源", desc: "同行评议期刊与 347 种维基百科索引" },
] as const;

export function TopNav() {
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
    <nav className="top-nav" aria-label="全站栏目">
      <div className="top-nav-inner">
        {PRIMARY_NAV.map(({ href, label }) => {
          const active =
            href === "/"
              ? pathname === "/" || pathname.startsWith("/species")
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              className="top-nav-link"
              href={href}
              aria-current={active ? "page" : undefined}
            >
              {label}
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
            互动 ▾
          </button>
          {menuOpen ? (
            <div className="nav-dropdown-menu" role="menu">
              {EXPLORE_NAV.map(({ href, label, desc }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    role="menuitem"
                    className={`nav-dropdown-item ${active ? "is-active" : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <strong>{label}</strong>
                    <small>{desc}</small>
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="top-nav-tools">
          <QuickSearchModal />
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
