import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Fan Pulse — What the Fandom Is Watching",
  description:
    "The buzz around Allu Arjun: what fans are rewatching, ranking and arguing about right now.",
  path: "/fan-pulse",
});

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
