import type { Metadata } from "next";
import { RankingsView } from "@/components/RankingsView";

export const metadata: Metadata = {
  title: "古生物榜单",
  description:
    "全站 256 种古生物多维度排行榜：体长、体重、袖珍微缩、天空翼展、肉食恐龙、深海巨兽、最古老物种、最早与最新命名及中国化石巨兽榜。",
};

export default function RankingsPage() {
  return <RankingsView />;
}
