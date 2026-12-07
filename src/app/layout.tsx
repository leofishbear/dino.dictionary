import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { catalog, species } from "@/lib/catalog";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "恐龙百科",
    template: "%s · 恐龙百科",
  },
  description: "面向读者与学生的中文恐龙图鉴。第一批目录收录三叠纪、侏罗纪与白垩纪的物种。",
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
          <Link className="spine" href="/" aria-label="恐龙百科首页">
            <span className="spine-title">恐龙百科</span>
            <span className="spine-ver">{catalog.version}</span>
          </Link>
          <div className="sheet">
            <main className="wrap">{children}</main>
            <footer className="colophon">
              <p>
                恐龙百科 · 目录 {catalog.version} · 共 {species.length} 条。信息条和简介按已核条目显示。
              </p>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
