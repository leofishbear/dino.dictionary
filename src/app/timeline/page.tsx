import type { Metadata } from "next";
import { TimelineView } from "@/components/TimelineView";

export const metadata: Metadata = {
  title: "地质时间轴",
  description: "跨越寒武纪至第四纪更新世，按百万年前年代排布 174 种古生物。",
};

export default function TimelinePage() {
  return <TimelineView />;
}
