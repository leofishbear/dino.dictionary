import type { Metadata } from "next";
import { FossilDigView } from "@/components/FossilDigView";

export const metadata: Metadata = {
  title: "地层发掘现场",
  description: "亲手刷开布尔吉斯页岩、莫里森砂岩与地狱溪泥岩，发掘 347 种古生物骨骼化石并收入私人博物馆。",
};

export default function DigPage() {
  return <FossilDigView />;
}
