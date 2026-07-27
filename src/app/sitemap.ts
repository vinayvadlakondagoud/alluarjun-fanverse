import type { MetadataRoute } from "next";

const BASE_URL = "https://alluarjun.com";

const movieSlugs = ["raaka", "aa23", "pushpa-3", "aa24", "aa25"];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 1.0 },
  ];

  const moviePages = movieSlugs.map((slug) => ({
    url: `${BASE_URL}/movies/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticPages, ...moviePages];
}
