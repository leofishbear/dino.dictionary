import type { Metadata } from "next";
import { ReferencesView } from "@/components/ReferencesView";
import { orderedSpecies } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "权威文献与资料来源",
  description:
    "古生物百科全站 347 种物种引用的 Nature、Science、Palaeontologia Electronica、Diversity 等同行评议期刊论文、自然史博物馆数据库及中英文维基百科完整索引。",
};

export default function ReferencesPage() {
  return <ReferencesView items={orderedSpecies} />;
}
