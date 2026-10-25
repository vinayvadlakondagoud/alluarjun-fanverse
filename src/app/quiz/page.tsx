import type { Metadata } from "next";
import dynamic from "next/dynamic";
import ScrollReveal from "@/components/ScrollReveal";
import { pageMetadata } from "@/lib/metadata";

const CharacterQuiz = dynamic(() => import("@/components/CharacterQuiz"), {
  loading: () => (
    <div className="min-h-screen bg-obsidian flex items-center justify-center">
      <div className="w-12 h-12 border border-gold/30 border-t-gold rounded-full animate-spin" />
    </div>
  ),
});

export const metadata: Metadata = pageMetadata({
  title: "Which Allu Arjun Character Are You? | Quiz",
  description:
    "Take the ultimate Allu Arjun personality quiz! Answer 10 questions and discover which iconic character matches your personality — Pushpa Raj, Bantu, Lucky, Arya, Cable Raju, or Bunny.",
  path: "/quiz",
});

export default function QuizPage() {
  return (
    <main id="main-content" className="min-h-screen bg-obsidian">
      <ScrollReveal direction="up" delay={0}>
        <CharacterQuiz />
      </ScrollReveal>
    </main>
  );
}

