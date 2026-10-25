import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun Awards — Filmfare, Nandi & the National Award",
  description:
    "Every major honour in Allu Arjun's career: the National Film Award for Pushpa, seven Filmfare Awards South, five Nandi Awards, and the CineMAA honours in between.",
  path: "/awards",
});

export default function AwardsLayout({ children }: { children: ReactNode }) {
  return children;
}
