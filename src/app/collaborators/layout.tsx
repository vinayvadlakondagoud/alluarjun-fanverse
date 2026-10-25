import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun Collaborators — Directors, Composers & Co-Stars",
  description:
    "The filmmakers behind the Icon Star: Sukumar, Trivikram, Venu Sriram, DSP, Thaman and the co-stars he keeps returning to.",
  path: "/collaborators",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
