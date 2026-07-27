"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

interface QuoteDividerProps {
  quote: string;
  author?: string;
}

export default function QuoteDivider({ quote, author }: QuoteDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="relative py-20 md:py-28 bg-onyx overflow-hidden"
      style={{ perspective: "1200px" }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-onyx to-obsidian pointer-events-none" />

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-gold/3 blur-[200px] pointer-events-none" />

      {/* Floating 3D blocks */}
      <div className="absolute inset-0 pointer-events-none preserve-3d">
        <motion.div
          animate={{ rotateY: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[20%] left-[8%] w-6 h-6 border border-gold/6"
        />
        <motion.div
          animate={{ rotateX: [0, 360] }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[25%] right-[10%] w-4 h-4 border border-gold/4 rotate-45"
        />
      </div>

      <div className="max-w-4xl mx-auto px-6 lg:px-10 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="relative perspective-1000"
        >
          {/* 3D quote mark */}
          <div className="text-gold/15 font-display text-[80px] md:text-[120px] leading-none select-none pointer-events-none text-embossed">
            &ldquo;
          </div>

          {/* Quote with 3D depth */}
          <div className="relative -mt-12 md:-mt-16">
            <div className="absolute inset-0 translate-z-[-2px] bg-charcoal/20 border border-gold/3 m-2" />
            <blockquote className="relative font-display text-xl md:text-3xl italic text-ivory/80 leading-relaxed p-6 md:p-8 border border-charcoal/50 bg-obsidian/40 text-floating">
              {quote}
            </blockquote>
          </div>

          {author && (
            <p className="mt-6 font-mono text-xs tracking-[0.3em] text-gold/40 uppercase">
              — {author}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
