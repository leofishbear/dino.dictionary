import type { Metadata } from "next";
import { FossilMapView } from "@/components/FossilMapView";

export const metadata: Metadata = {
  title: "全球化石产地地图",
  description: "按大洲与著名地层在交互地图上探索跨越寒武纪至更新世的古生物化石产地。",
};

export default function FossilMapPage() {
  return <FossilMapView />;
}
