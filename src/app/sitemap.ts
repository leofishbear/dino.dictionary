import type { MetadataRoute } from "next";
import { orderedSpecies } from "@/lib/catalog";

export const dynamic = "force-static";

const BASE = "https://dinosaur-encyclopedia.pages.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/rankings",
    "/dig",
    "/museum",
    "/survive",
    "/tree",
    "/map",
    "/timeline",
    "/compare",
    "/quiz",
    "/references",
  ].map((path) => ({
    url: `${BASE}${path || "/"}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1.0 : 0.85,
  }));

  const speciesRoutes = orderedSpecies.map((item) => ({
    url: `${BASE}/species/${item.id}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...speciesRoutes];
}
