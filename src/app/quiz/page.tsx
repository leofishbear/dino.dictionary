import type { Metadata } from "next";
import { QuizView } from "@/components/QuizView";

export const metadata: Metadata = {
  title: "看图猜龙",
  description: "根据 108 张博物侧视图版辨认恐龙物种的互动小测验。",
};

export default function QuizPage() {
  return <QuizView />;
}
