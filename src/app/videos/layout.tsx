import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun Videos — Trailers, Songs & Interviews",
  description:
    "A curated hub of Allu Arjun trailers, chart-topping songs, dance numbers and interviews, in one place.",
  path: "/videos",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
