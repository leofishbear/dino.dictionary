import type { Metadata } from "next";
import { SurviveView } from "@/components/SurviveView";

export const metadata: Metadata = {
  title: "穿越史前生存模拟",
  description: "空降寒武纪至更新世五大远古时代，依据 256 种古生物真实习性进行 5 轮生存抉择。",
};

export default function SurvivePage() {
  return <SurviveView />;
}
