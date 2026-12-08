"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "目录图鉴" },
  { href: "/map", label: "化石地图" },
  { href: "/timeline", label: "地质时间轴" },
  { href: "/compare", label: "体型对比" },
  { href: "/quiz", label: "看图猜物" },
] as const;

export function TopNav() {
  const pathname = usePathname() || "/";
  return (
    <nav className="top-nav" aria-label="全站栏目">
      <div className="top-nav-inner">
        {NAV_ITEMS.map(({ href, label }) => {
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
      </div>
    </nav>
  );
}
