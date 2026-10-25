import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun Photo Gallery — On Screen & Off Duty",
  description:
    "A curated gallery of Allu Arjun through the years — film stills, red carpets, dance rehearsals, and the quiet moments between them.",
  path: "/gallery",
});

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return children;
}
