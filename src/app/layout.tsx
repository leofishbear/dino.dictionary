import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { catalog, species } from "@/lib/catalog";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "古生物百科",
    template: "%s · 古生物百科",
  },
  description: `面向读者与学生的中文古生物图鉴，跨越寒武纪至更新世，已收录 ${species.length} 个代表性古生物物种。`,
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#221c17",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@0,500;1,450;1,550&family=Noto+Sans+SC:wght@400;500;600&family=Noto+Serif+SC:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body>
        <div className="shell">
          <Link className="spine" href="/" aria-label="古生物百科首页">
            <span className="spine-title">古生物百科</span>
            <span className="spine-ver">{catalog.version}</span>
          </Link>
          <div className="sheet">
            <nav className="top-nav" aria-label="全站栏目">
              <div className="top-nav-inner">
                <Link className="top-nav-link" href="/">
                  目录图鉴
                </Link>
                <Link className="top-nav-link" href="/map">
                  化石地图
                </Link>
                <Link className="top-nav-link" href="/timeline">
                  地质时间轴
                </Link>
                <Link className="top-nav-link" href="/compare">
                  体型对比
                </Link>
                <Link className="top-nav-link" href="/quiz">
                  看图猜物
                </Link>
              </div>
            </nav>
            <main className="wrap">{children}</main>
            <footer className="colophon">
              <p>
                古生物百科 · 目录 {catalog.version} · 共 {species.length} 条。信息条和简介按已核条目显示。
              </p>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
