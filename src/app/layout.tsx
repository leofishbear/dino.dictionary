import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Script from "next/script";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PwaRegister } from "@/components/PwaRegister";
import { TopNav } from "@/components/TopNav";
import { catalog, species } from "@/lib/catalog";
import "./globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim();
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();
const UMAMI_SCRIPT_URL =
  process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim() || "https://cloud.umami.is/script.js";

export const metadata: Metadata = {
  metadataBase: new URL("https://dinosaur-encyclopedia.pages.dev"),
  title: {
    default: "古生物百科",
    template: "%s · 古生物百科",
  },
  description: `面向读者与学生的中文古生物图鉴，跨越埃迪卡拉纪至更新世，已收录 ${species.length} 个代表性古生物物种。`,
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "古生物百科",
    title: "古生物百科 · 347 种跨时代自然史图鉴",
    description: `跨越埃迪卡拉纪至更新世，收录 ${species.length} 种古生物生态复原图、侧视图版与骨骼复原图。`,
    images: [{ url: "/scenes/tyrannosaurus-rex.jpg", width: 1280, height: 720, alt: "古生物百科" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "古生物百科 · 347 种跨时代自然史图鉴",
    description: `跨越埃迪卡拉纪至更新世，收录 ${species.length} 种古生物生态复原图、侧视图版与骨骼复原图。`,
    images: ["/scenes/tyrannosaurus-rex.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#221c17",
  width: "device-width",
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('dino-theme');if(t==='dark'){document.documentElement.dataset.theme='dark';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@0,500;1,450;1,550&family=Noto+Sans+SC:wght@400;500;600&family=Noto+Serif+SC:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body>
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        ) : null}
        {UMAMI_WEBSITE_ID ? (
          <Script
            src={UMAMI_SCRIPT_URL}
            data-website-id={UMAMI_WEBSITE_ID}
            strategy="afterInteractive"
          />
        ) : null}
        <div className="shell">
          <Link className="spine" href="/" aria-label="古生物百科首页">
            <span className="spine-title">古生物百科</span>
            <span className="spine-ver">{catalog.version}</span>
          </Link>
          <div className="sheet">
            <TopNav />
            <main className="wrap">{children}</main>
            <footer className="colophon">
              <p>
                古生物百科 · 目录 {catalog.version} · 共 {species.length} 条。信息条和简介按已核条目显示。{" "}
                <Link className="colophon-link" href="/references">
                  权威文献与资料来源 →
                </Link>
              </p>
            </footer>
          </div>
        </div>
        <MobileBottomNav />
        <PwaRegister />
      </body>
    </html>
  );
}
