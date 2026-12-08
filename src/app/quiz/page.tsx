import type { Metadata } from "next";
import { QuizView } from "@/components/QuizView";

export const metadata: Metadata = {
  title: "看图猜物",
  description: "从 174 种古生物生态复原图与博物侧视图中随机抽题的互动辨认测验。",
};

export default function QuizPage() {
  return <QuizView />;
}
