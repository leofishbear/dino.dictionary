import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EraLandingView } from "@/components/EraLandingView";
import { ERA_PAGES, getEraBySlug, speciesInEra } from "@/lib/eras";

const SITE_BASE = "https://dinosaur-encyclopedia.pages.dev";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ERA_PAGES.map((e) => ({ slug: e.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const meta = getEraBySlug(slug);
  if (!meta) return { title: "Not Found · 未找到纪元" };
  const count = speciesInEra(meta.eraZh).length;
  const img = `${SITE_BASE}/scenes/${meta.coverId}.jpg`;
  const title = `${meta.eraZh}古生物图鉴 (${meta.eraEn}, ${meta.rangeMa})`;
  const desc = `${meta.headlineZh}——收录 ${count} 种${meta.eraZh}（${meta.eraEn}）代表性古生物复原图鉴、骨骼图与生态场景。`;
  return {
    title,
    description: desc,
    alternates: { canonical: `${SITE_BASE}/era/${meta.slug}` },
    openGraph: {
      title,
      description: desc,
      images: [{ url: img, width: 1280, height: 720, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [img],
    },
  };
}

export default async function EraPage({ params }: Props) {
  const { slug } = await params;
  const meta = getEraBySlug(slug);
  if (!meta) notFound();

  const list = speciesInEra(meta.eraZh);
  const pageUrl = `${SITE_BASE}/era/${meta.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${meta.eraZh}古生物图鉴 · ${meta.eraEn} Prehistoric Life`,
    description: meta.summaryZh,
    url: pageUrl,
    image: `${SITE_BASE}/scenes/${meta.coverId}.jpg`,
    numberOfItems: list.length,
    inLanguage: ["zh-CN", "en"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\u003c"),
        }}
      />
      <EraLandingView meta={meta} />
    </>
  );
}
