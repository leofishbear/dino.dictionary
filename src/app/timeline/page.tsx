import type { Metadata } from "next";
import { TimelineView } from "@/components/TimelineView";

export const metadata: Metadata = {
  title: "地质时间轴",
  description: "按三叠纪、侏罗纪与白垩纪百万年前年代排布 108 种恐龙。",
};

export default function TimelinePage() {
  return <TimelineView />;
}
