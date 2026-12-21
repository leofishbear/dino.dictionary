import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeciesDetailView } from "@/components/SpeciesDetailView";
import { getSpecies, species } from "@/lib/catalog";
import { hasScene, sceneSrc } from "@/lib/plates";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return species.map((item) => ({ id: item.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = getSpecies(id);
  if (!item) return { title: "Not Found · 未找到条目" };
  const img = hasScene(item.id) ? sceneSrc(item.id) : "/scenes/tyrannosaurus-rex.jpg";
  const desc = `${item.nameZh} (${item.nameSci}) · ${item.era} · ${item.diet} · ${item.distribution}`;
  return {
    title: `${item.nameZh} (${item.nameSci})`,
    description: desc,
    openGraph: {
      title: `${item.nameZh} (${item.nameSci}) · Prehistoric Life Encyclopedia`,
      description: desc,
      images: [{ url: img, width: 1280, height: 720, alt: `${item.nameSci}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.nameZh} (${item.nameSci}) · Prehistoric Life Encyclopedia`,
      description: desc,
      images: [img],
    },
  };
}

export default async function SpeciesPage({ params }: Props) {
  const { id } = await params;
  const item = getSpecies(id);
  if (!item) notFound();

  return <SpeciesDetailView id={item.id} />;
}
