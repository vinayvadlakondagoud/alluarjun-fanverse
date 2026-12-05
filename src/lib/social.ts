/**
 * The official accounts, in one place.
 *
 * These were previously copy-pasted into the footer, the update archive and the
 * person JSON-LD — and all three disagreed. The footer linked
 * `instagram.com/alluarjun`, the archive displayed `@alluarjunonline`, and the
 * structured data pointed at `instagram.com/alluarjunofficial`. One of those is
 * the verified account; the others are not.
 *
 * Only profiles that can be checked against the platform are listed. Follower
 * counts are deliberately absent: they change daily and a stale number reads as
 * a claim, which is exactly what an unofficial tribute site cannot afford.
 */

export interface SocialProfile {
  platform: "Instagram" | "X" | "YouTube";
  handle: string;
  href: string;
}

export const SOCIAL_PROFILES: SocialProfile[] = [
  {
    platform: "Instagram",
    handle: "@alluarjunonline",
    href: "https://www.instagram.com/alluarjunonline",
  },
  {
    platform: "X",
    handle: "@AlluArjun",
    href: "https://x.com/AlluArjun",
  },
  {
    platform: "YouTube",
    handle: "@alluarjun",
    href: "https://www.youtube.com/@alluarjun",
  },
];

/** Canonical profile URLs, for `sameAs` in structured data. */
export const SOCIAL_URLS: string[] = SOCIAL_PROFILES.map((profile) => profile.href);
