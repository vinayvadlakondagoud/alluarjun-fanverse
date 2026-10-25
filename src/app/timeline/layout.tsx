import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun Timeline — The Icon Star's Journey, Year by Year",
  description:
    "A year-by-year timeline of Allu Arjun's career: the Arya breakthrough, the mass-era blockbusters, the Pushpa phenomenon, and the National Award.",
  path: "/timeline",
});

export default function TimelineLayout({ children }: { children: ReactNode }) {
  return children;
}
