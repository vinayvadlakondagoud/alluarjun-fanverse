import { films } from "@/data/films";

/**
 * Single source of truth for anything that must stay consistent across the
 * whole site: the canonical origin, the display name, and the headline
 * counts. Import from here instead of hard-coding numbers in copy — that is
 * how "21 films" and "22 films" ended up disagreeing on the same page.
 */

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  // Vercel exposes the production domain automatically at build time.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;

  // Last resort for a build that ran outside Vercel (local `next build`).
  // Keep this pointing at the live production deployment so a local build
  // cannot emit canonicals for a domain that does not resolve — the previous
  // value here was a 404.
  return "https://alluarjun-website.vercel.app";
}

export const SITE_URL = resolveSiteUrl();

export const SITE_NAME = "Allu Arjun — The Icon Star";

export const SITE_TITLE = "ALLU ARJUN — The Icon Star | Fan Tribute";

/** Derived from the filmography data so the number can never drift again. */
export const FILM_COUNT = films.length;

export const AWARD_COUNT = "50+";

export const SITE_DESCRIPTION =
  `A fan tribute to Allu Arjun — India's Icon Star. Explore his cinematic journey through ` +
  `${FILM_COUNT} films, the National Film Award, and his legacy in Indian cinema.`;

export const SITE_DESCRIPTION_SHORT =
  `Explore the cinematic legacy of Allu Arjun, the Icon Star of Indian cinema. ` +
  `${FILM_COUNT} films. ${AWARD_COUNT} awards. 1 National Award. A fan-made tribute.`;

/** Shown wherever the site could be mistaken for an official property. */
export const FAN_DISCLAIMER =
  "Unofficial fan project. Not affiliated with Allu Arjun, his family, or his representatives.";
