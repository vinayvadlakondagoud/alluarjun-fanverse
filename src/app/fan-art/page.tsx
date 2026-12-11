"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import FanArtGallery from "@/components/FanArtGallery";
import ScrollReveal from "@/components/ScrollReveal";

export default function FanArtPage() {
  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
      {/* ═══ Hero ═══ */}
      <section className="relative pt-32 md:pt-44 pb-8 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-gold/[0.03] blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-flex items-center gap-3 mb-6">
              <span className="w-10 h-px bg-gradient-to-r from-transparent to-gold/40" />
              <span className="font-mono text-[10px] tracking-[0.5em] text-gold/80 uppercase inline-flex items-center gap-2">
                <Sparkles size={11} className="text-gold/75" />
                Community
              </span>
              <span className="w-10 h-px bg-gradient-to-l from-transparent to-gold/40" />
            </span>

            <h1 className="font-mass text-6xl md:text-8xl lg:text-9xl tracking-wide uppercase text-ivory text-embossed">
              FAN ART
            </h1>

            <p className="font-display italic text-lg md:text-xl text-smoke mt-6 max-w-xl mx-auto">
              The Icon Star, reimagined by fans worldwide.
            </p>

            <p className="text-smoke text-sm mt-4 max-w-2xl mx-auto leading-relaxed">
              A hand-curated gallery of community artwork celebrating Allu Arjun.
              Nothing here is seeded or borrowed — every published piece is
              credited to the fan who made it. Submissions are open.
            </p>

            <div className="mt-8 mx-auto w-32 md:w-48 divider-3d" />
          </motion.div>
        </div>
      </section>

      {/* ═══ Gallery ═══ */}
      <ScrollReveal direction="up" delay={0}>
        <FanArtGallery />
      </ScrollReveal>
    </main>
  );
}
