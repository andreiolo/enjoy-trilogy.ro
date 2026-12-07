import type { MetadataRoute } from "next";
import { povestiData } from "./povesti-data";
import { comandaActiva } from "./sarbatori/lib/ordo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.enjoytrilogy.ro",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://www.enjoytrilogy.ro/trilogy-box",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: "https://www.enjoytrilogy.ro/povesti-din-vale",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: "https://www.enjoytrilogy.ro/valori-nutritionale",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ...(comandaActiva()
      ? [{ url: "https://www.enjoytrilogy.ro/sarbatori", lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.9 }]
      : []),
    ...["termeni", "anulare-rambursare", "confidentialitate", "contact"].map((p) => ({
      url: `https://www.enjoytrilogy.ro/${p}`,
      lastModified: new Date("2026-12-02"),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
    ...povestiData.map((a) => ({
      url: `https://www.enjoytrilogy.ro/povesti-din-vale/${a.slug}`,
      lastModified: new Date(a.publishedDate),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
