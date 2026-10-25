import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun Quotes — On Craft, Dance & Fame",
  description:
    "Paraphrased lines from Allu Arjun interviews on reinvention, dance, Pushpa and pan-Indian cinema — labelled as paraphrase, not verbatim.",
  path: "/quotes",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
