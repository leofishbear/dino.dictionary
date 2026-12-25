import type { Metadata } from "next";
import { DailyWordleView } from "@/components/DailyWordleView";

const SITE_BASE = "https://dinosaur-encyclopedia.pages.dev";

export const metadata: Metadata = {
  title: "每日古生物猜谜 · Daily Dino Wordle",
  description:
    "每日一题古生物猜谜（Dino Wordle）：6 次机会内通过地质年代、类群、食性、体长与化石分布线索推理 573 种史前生命，并支持一键复制战绩分享。",
  openGraph: {
    title: "每日古生物猜谜 · Daily Dino Wordle",
    description:
      "6 次机会猜出今日隐藏古生物，从 573 种双语图鉴中通过年代、类群、食性与体长线索推理。",
    images: [{ url: `${SITE_BASE}/scenes/tyrannosaurus-rex.jpg`, width: 1280, height: 720 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "每日古生物猜谜 · Daily Dino Wordle",
    images: [`${SITE_BASE}/scenes/tyrannosaurus-rex.jpg`],
  },
};

export default function DailyPage() {
  return <DailyWordleView />;
}
