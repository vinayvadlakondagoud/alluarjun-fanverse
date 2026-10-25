import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun Fan Art — Illustrations by the Fandom",
  description:
    "A gallery of fan-made artwork celebrating Allu Arjun — portraits, poster reimaginings, and character studies from artists around the world.",
  path: "/fan-art",
});

export default function FanArtLayout({ children }: { children: ReactNode }) {
  return children;
}
