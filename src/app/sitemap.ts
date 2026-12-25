import type { MetadataRoute } from "next";
import { orderedSpecies } from "@/lib/catalog";
import { ERA_PAGES } from "@/lib/eras";

export const dynamic = "force-static";

const BASE = "https://dinosaur-encyclopedia.pages.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/daily",
    "/exhibitions",
    "/extinctions",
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

  const eraRoutes = ERA_PAGES.map((era) => ({
    url: `${BASE}/era/${era.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const speciesRoutes = orderedSpecies.map((item) => ({
    url: `${BASE}/species/${item.id}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...eraRoutes, ...speciesRoutes];
}
