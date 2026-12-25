import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeciesDetailView } from "@/components/SpeciesDetailView";
import { getSpecies, species } from "@/lib/catalog";
import { hasPlate, hasScene, plateSrc, sceneSrc } from "@/lib/plates";

const SITE_BASE = "https://dinosaur-encyclopedia.pages.dev";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return species.map((item) => ({ id: item.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = getSpecies(id);
  if (!item) return { title: "Not Found · 未找到条目" };
  const plateAbs = hasPlate(item.id)
    ? `${SITE_BASE}${plateSrc(item.id)}`
    : `${SITE_BASE}/plates/tyrannosaurus-rex.jpg`;
  const sceneAbs = hasScene(item.id)
    ? `${SITE_BASE}${sceneSrc(item.id)}`
    : `${SITE_BASE}/scenes/tyrannosaurus-rex.jpg`;
  const desc = `${item.nameZh} (${item.nameSci}) · ${item.era} · ${item.diet} · ${item.distribution}`;
  return {
    title: `${item.nameZh} (${item.nameSci})`,
    description: desc,
    alternates: {
      canonical: `${SITE_BASE}/species/${item.id}`,
    },
    openGraph: {
      type: "article",
      url: `${SITE_BASE}/species/${item.id}`,
      title: `${item.nameZh} (${item.nameSci}) · Prehistoric Life Encyclopedia`,
      description: desc,
      images: [
        { url: plateAbs, width: 1280, height: 720, alt: `${item.nameZh} (${item.nameSci}) plate` },
        { url: sceneAbs, width: 1280, height: 720, alt: `${item.nameZh} (${item.nameSci}) scene` },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.nameZh} (${item.nameSci}) · Prehistoric Life Encyclopedia`,
      description: desc,
      images: [plateAbs],
    },
  };
}

export default async function SpeciesPage({ params }: Props) {
  const { id } = await params;
  const item = getSpecies(id);
  if (!item) notFound();

  const pageUrl = `${SITE_BASE}/species/${item.id}`;
  const images = [
    hasPlate(item.id) ? `${SITE_BASE}${plateSrc(item.id)}` : null,
    hasScene(item.id) ? `${SITE_BASE}${sceneSrc(item.id)}` : null,
  ].filter(Boolean) as string[];

  const sameAs = (item.sources ?? [])
    .map((s) => s.url)
    .filter((u) => typeof u === "string" && u.startsWith("http"));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        headline: `${item.nameZh} (${item.nameSci})`,
        alternativeHeadline: item.aliases?.length ? item.aliases.join(" / ") : undefined,
        description: item.intro || `${item.nameZh} (${item.nameSci}) · ${item.era} · ${item.diet}`,
        inLanguage: ["zh-CN", "en"],
        mainEntityOfPage: pageUrl,
        image: images.length ? images : undefined,
        about: { "@id": `${pageUrl}#taxon` },
        isPartOf: {
          "@type": "WebSite",
          name: "恐龙与古生物百科 · Dinosaur & Prehistoric Life Encyclopedia",
          url: SITE_BASE,
        },
      },
      {
        "@type": "Taxon",
        "@id": `${pageUrl}#taxon`,
        name: item.nameSci,
        scientificName: item.nameSci,
        alternateName: [item.nameZh, ...(item.aliases ?? [])],
        description: item.intro || undefined,
        image: images[0],
        url: pageUrl,
        sameAs: sameAs.length ? sameAs : undefined,
        additionalProperty: [
          { "@type": "PropertyValue", name: "Geological Period", value: item.eraDetail || item.era },
          { "@type": "PropertyValue", name: "Diet", value: item.dietNote || item.diet },
          { "@type": "PropertyValue", name: "Distribution", value: item.distribution },
          item.clade ? { "@type": "PropertyValue", name: "Clade", value: item.clade } : null,
          item.sizeText ? { "@type": "PropertyValue", name: "Size", value: item.sizeText } : null,
        ].filter(Boolean),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\u003c"),
        }}
      />
      <SpeciesDetailView id={item.id} />
    </>
  );
}
