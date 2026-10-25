import type { Metadata } from "next";
import SoundtrackPlayer from "@/components/SoundtrackPlayer";
import ScrollReveal from "@/components/ScrollReveal";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Soundtracks — Allu Arjun's Greatest Songs",
  description:
    "The music that defined a generation of Telugu cinema — from Butta Bomma to Srivalli and Daakko Daakko Meka. Every Allu Arjun soundtrack in one player.",
  path: "/soundtrack",
});

export default function SoundtrackPage() {
  return (
    <main id="main-content" className="min-h-screen bg-obsidian">
      <ScrollReveal direction="up" delay={0}>
        <SoundtrackPlayer />
      </ScrollReveal>
    </main>
  );
}
