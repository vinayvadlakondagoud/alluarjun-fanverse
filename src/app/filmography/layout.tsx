import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun Filmography — Every Film from Gangotri to Pushpa 2",
  description:
    "Browse the complete Allu Arjun filmography: cast, director, genre, verdict and box office for every film, from Gangotri (2003) to Pushpa 2: The Rule.",
  path: "/filmography",
});

export default function FilmographyLayout({ children }: { children: ReactNode }) {
  return children;
}
