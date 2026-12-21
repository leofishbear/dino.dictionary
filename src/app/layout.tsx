import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PwaRegister } from "@/components/PwaRegister";
import { FooterColophon, SpineLink } from "@/components/ShellChrome";
import { TopNav } from "@/components/TopNav";
import { catalog, species } from "@/lib/catalog";
import { LangProvider } from "@/lib/i18n";
import "./globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim();
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();
const UMAMI_SCRIPT_URL =
  process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim() || "https://cloud.umami.is/script.js";

export const metadata: Metadata = {
  metadataBase: new URL("https://dinosaur-encyclopedia.pages.dev"),
  title: {
    default: "古生物百科 · Prehistoric Life Encyclopedia",
    template: "%s · 古生物百科",
  },
  description: `Bilingual Chinese & English natural-history encyclopedia spanning the Ediacaran to the Quaternary, featuring ${species.length} prehistoric species. 面向读者与学生的中英双语古生物图鉴，跨越埃迪卡拉纪至更新世，已收录 ${species.length} 个代表性古生物物种。`,
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "zh_CN",
    alternateLocale: ["en_US"],
    siteName: "古生物百科 · Prehistoric Life Encyclopedia",
    title: "古生物百科 · Prehistoric Life Encyclopedia (573 Species)",
    description: `Spanning the Ediacaran to the Quaternary: ${species.length} prehistoric species with ecological scenes, lateral plates, and skeletal reconstructions.`,
    images: [{ url: "/scenes/tyrannosaurus-rex.jpg", width: 1280, height: 720, alt: "Prehistoric Life Encyclopedia" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "古生物百科 · Prehistoric Life Encyclopedia (573 Species)",
    description: `Spanning the Ediacaran to the Quaternary: ${species.length} prehistoric species with ecological scenes, lateral plates, and skeletal reconstructions.`,
    images: ["/scenes/tyrannosaurus-rex.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#221c17",
  width: "device-width",
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('dino-theme');if(t==='dark'){document.documentElement.dataset.theme='dark';}}catch(e){}})();`;

const LANG_INIT_SCRIPT = `(function(){try{var q=new URLSearchParams(location.search).get('lang');var l=q==='en'||q==='zh'?q:localStorage.getItem('dino-lang');if(l!=='en'&&l!=='zh'){l=((navigator.language||'').toLowerCase().indexOf('zh')===0)?'zh':'en';}document.documentElement.dataset.lang=l;document.documentElement.lang=l==='en'?'en':'zh-CN';if(q==='en'||q==='zh'){localStorage.setItem('dino-lang',q);}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LANG_INIT_SCRIPT }} />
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
        <LangProvider>
          <div className="shell">
            <SpineLink version={catalog.version} />
            <div className="sheet">
              <TopNav />
              <main className="wrap">{children}</main>
              <FooterColophon version={catalog.version} total={species.length} />
            </div>
          </div>
          <MobileBottomNav />
          <PwaRegister />
        </LangProvider>
      </body>
    </html>
  );
}
