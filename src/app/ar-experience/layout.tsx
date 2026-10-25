import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "AR Poster Experience — Take a Photo with the Icon Star",
  description:
    "Pick a poster frame, point your camera, and capture yourself alongside Allu Arjun's most iconic looks. Runs entirely in your browser — nothing is uploaded.",
  path: "/ar-experience",
});

export default function ArExperienceLayout({ children }: { children: ReactNode }) {
  return children;
}
