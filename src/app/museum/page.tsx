import type { Metadata } from "next";
import { MuseumView } from "@/components/MuseumView";

export const metadata: Metadata = {
  title: "我的私人博物馆",
  description: "查看你的 13 个地质纪古生物探索进度、解锁博物成就徽章、管理收藏展柜与亲手出土的化石标本。",
};

export default function MuseumPage() {
  return <MuseumView />;
}
