import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Fan Wall — Tributes from Allu Arjun Fans",
  description:
    "Read tributes from Allu Arjun fans and add your own. Messages are saved in this browser only — there is no account and nothing is uploaded.",
  path: "/fan-wall",
});

export default function FanWallLayout({ children }: { children: ReactNode }) {
  return children;
}
