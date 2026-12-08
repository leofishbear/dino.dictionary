import type { Metadata } from "next";
import { CompareView } from "@/components/CompareView";

export const metadata: Metadata = {
  title: "体型对比",
  description: "按已核体长将任意两种古生物同框等比缩放对照。",
};

export default function ComparePage() {
  return <CompareView />;
}
