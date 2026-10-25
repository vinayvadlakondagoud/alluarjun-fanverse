import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Pushpa Universe — The World of Pushpa Raj",
  description:
    "The factions, the red sandalwood, the rise and the rule — a guide to the Pushpa universe and Allu Arjun as Pushpa Raj.",
  path: "/pushpa",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
