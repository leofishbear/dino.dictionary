import type { Metadata } from "next";
import { ExtinctionsView } from "@/components/ExtinctionsView";

const SITE_BASE = "https://dinosaur-encyclopedia.pages.dev";

export const metadata: Metadata = {
  title: "地球五次生物大灭绝 · The Big Five Mass Extinctions",
  description:
    "奥陶纪末、晚泥盆世、二叠纪末、三叠纪末与白垩纪末五次生物大灭绝档案：灭绝代表、跨界幸存谱系与灾后生态赢家全图鉴对照。",
  openGraph: {
    title: "地球五次生物大灭绝 · The Big Five Mass Extinctions",
    description:
      "纵览 4.45 亿年前至 6,600 万年前的五次全球生物大灭绝事件与代表性史前物种。",
    images: [{ url: `${SITE_BASE}/scenes/inostrancevia-alexandri.jpg`, width: 1280, height: 720 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "地球五次生物大灭绝 · The Big Five Mass Extinctions",
    images: [`${SITE_BASE}/scenes/inostrancevia-alexandri.jpg`],
  },
};

export default function ExtinctionsPage() {
  return <ExtinctionsView />;
}
