import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun — The Star | Biography, Career & Legacy",
  description:
    "The full story of Allu Arjun: from a producer's son in Chennai to the Icon Star of Indian cinema — his rise, his craft, and the National Film Award that crowned it.",
  path: "/about",
});

export default function AboutLayout({ children }: { children: ReactNode }) {
  return children;
}
