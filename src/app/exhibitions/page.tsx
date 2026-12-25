import type { Metadata } from "next";
import { ExhibitionsView } from "@/components/ExhibitionsView";

export const metadata: Metadata = {
  title: "史前生态特展馆 · Curated Exhibitions",
  description:
    "8 大世界著名古生物特展：布尔吉斯页岩与澄江、泥盆—石炭纪登陆与巨虫、盘古大陆合弓纲、莫里森组、中国热河生物群、地狱溪组、中生代深海巨兽与冰河世纪巨兽。",
};

export default function ExhibitionsPage() {
  return <ExhibitionsView />;
}
