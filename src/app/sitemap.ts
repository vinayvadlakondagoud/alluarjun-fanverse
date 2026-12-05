import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { STATIC_ROUTES } from "@/lib/nav";
import { films } from "@/data/films";
import { updates } from "@/data/updates";
import { movies } from "@/app/movies/data";

/**
 * Every URL is derived from the same list the navigation reads, so a new route
 * cannot be added to the site and forgotten here (which is how /fan-art and
 * /quotes previously went missing).
 */
const CHANGE_FREQUENCY: Record<string, MetadataRoute.Sitemap[number]["changeFrequency"]> = {
  "/fan-wall": "weekly",
  "/fan-pulse": "weekly",
  "/fan-art": "weekly",
  "/countdown": "weekly",
};

/** Routes that exist for legal/utility reasons and do not belong in the nav. */
const EXTRA_ROUTES = ["/privacy"];

const PRIORITY: Record<string, number> = {
  "/about": 0.9,
  "/filmography": 0.9,
  "/videos": 0.9,
  "/explore": 0.8,
  "/awards": 0.8,
  "/timeline": 0.8,
  "/gallery": 0.8,
  "/fan-wall": 0.8,
  "/fan-art": 0.8,
  "/fan-pulse": 0.7,
  "/quotes": 0.7,
  "/collaborators": 0.7,
  "/pushpa": 0.7,
  "/countdown": 0.7,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const home: MetadataRoute.Sitemap[number] = {
    url: SITE_URL,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 1,
  };

  const staticPages = [...STATIC_ROUTES, ...EXTRA_ROUTES].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: CHANGE_FREQUENCY[path] ?? ("monthly" as const),
    priority: PRIORITY[path] ?? 0.6,
  }));

  const filmPages = films.map((film) => ({
    url: `${SITE_URL}/filmography/${film.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const projectPages = movies.map((movie) => ({
    url: `${SITE_URL}/movies/${movie.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  /**
   * One URL per archived update. `lastModified` is the update's own date, not
   * the build date — a rebuild should not tell crawlers that old reporting
   * changed.
   */
  const updatePages = updates.map((update) => ({
    url: `${SITE_URL}/fan-pulse/${update.slug}`,
    lastModified: new Date(`${update.date}T00:00:00Z`),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  return [home, ...staticPages, ...projectPages, ...filmPages, ...updatePages];
}
