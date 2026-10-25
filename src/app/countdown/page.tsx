import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Mass Entry Countdown — Allu Arjun's Next Release",
  description:
    "Counting down to Allu Arjun's next theatrical release, with cast, crew and release details for every announced project.",
  path: "/countdown",
});


const MassEntryCountdown = dynamic(() => import("@/components/MassEntryCountdown"), {
  loading: () => (
    <div className="min-h-screen bg-obsidian flex items-center justify-center">
      <div className="w-12 h-12 border border-gold/30 border-t-gold rounded-full animate-spin" />
    </div>
  ),
});

export default function CountdownPage() {
  return (
    <main id="main-content" className="min-h-screen bg-obsidian">
      <h1 className="sr-only">
        Mass Entry Countdown — Allu Arjun&apos;s next release
      </h1>
      <MassEntryCountdown />
    </main>
  );
}
