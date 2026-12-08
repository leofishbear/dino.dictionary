import type { Metadata } from "next";
import { EvolutionTreeView } from "@/components/EvolutionTreeView";

export const metadata: Metadata = {
  title: "生命演化树",
  description: "按演化谱系逐层展开浏览 256 种跨时代古生物的亲缘关系与进化脉络。",
};

export default function TreePage() {
  return <EvolutionTreeView />;
}
