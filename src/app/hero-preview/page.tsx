import type { Metadata } from "next";
import HeroPreviewClient from "@/components/HeroPreviewClient";

/**
 * Hero study — not part of the site. Noindex, not in the sitemap, not in nav.
 *
 * It exists so the diorama and the hold gesture can be judged on a real phone
 * before the art direction is committed. Delete this route once the treatment is
 * folded into `Hero.tsx`.
 */
export const metadata: Metadata = {
  title: "Hero study — depth diorama",
  description:
    "Internal study: a three-plane depth diorama hero with a hold-to-whistle gesture.",
  robots: { index: false, follow: false },
};

export default function HeroPreviewPage() {
  return <HeroPreviewClient />;
}
