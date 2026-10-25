"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const NAME_LETTERS = "ALLU ARJUN".split("");

const LETTER_OFFSETS = NAME_LETTERS.map((_, i) => ({
  x: Math.sin(i * 7.3 + 1.1) * 300,
  y: Math.cos(i * 5.7 + 2.3) * 200,
  rotate: Math.sin(i * 3.9 + 0.7) * 180,
}));

export default function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<"line" | "letters" | "tagline" | "exit">("line");
  const [done, setDone] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem("aa-preloaded")) {
      setDone(true);
      onComplete?.();
      return;
    }
    setMounted(true);
    setDone(false);
    // A 2.6 s curtain in front of a tribute site is 2.6 s of nothing. This is
    // now a 0.5 s establishing beat: enough to feel cinematic, short enough
    // that it cannot own the LCP.
    const t1 = setTimeout(() => setPhase("letters"), 90);
    const t2 = setTimeout(() => setPhase("tagline"), 260);
    const t3 = setTimeout(() => setPhase("exit"), 380);
    const t4 = setTimeout(() => {
      setDone(true);
      sessionStorage.setItem("aa-preloaded", "true");
      onComplete?.();
    }, 520);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  if (!mounted) return null;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[99999] bg-obsidian flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Ambient glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-gold/5 blur-[120px] pointer-events-none" />

          {/* Gold horizontal line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold to-transparent origin-center"
          />

          {/* Letter assembly */}
          <div className="relative flex items-center justify-center gap-[2px] md:gap-1 z-10">
            {NAME_LETTERS.map((char, i) => {
              const { x: rx, y: ry, rotate: rr } = LETTER_OFFSETS[i];
              return (
                <motion.span
                  key={`${char}-${i}`}
                  initial={{ x: rx, y: ry, rotate: rr, opacity: 0, scale: 0.3 }}
                  animate={
                    phase === "line" || phase === "exit" || phase === "letters"
                      ? { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
                      : {}
                  }
                  transition={{ duration: 0.4, delay: i * 0.02, ease: [0.16, 1, 0.3, 1] }}
                  className={`font-mass text-3xl md:text-5xl lg:text-7xl leading-none select-none ${
                    char === " " ? "w-3 md:w-5" : "text-gradient-gold"
                  }`}
                >
                  {char === " " ? "" : char}
                </motion.span>
              );
            })}
          </div>

          {/* Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={phase === "tagline" || phase === "exit" ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mt-4 md:mt-6"
          >
            <p className="font-display text-sm md:text-lg italic text-gold/60 tracking-[0.3em]">
              The Icon Star
            </p>
          </motion.div>

          {/* Exit sweep */}
          {phase === "exit" && (
            <motion.div
              initial={{ x: "-110%", skewX: "-15deg" }}
              animate={{ x: "110%", skewX: "-15deg" }}
              transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-0 z-20 pointer-events-none"
              style={{
                background: "linear-gradient(135deg, #d4a843 0%, #f0d68a 40%, #d4a843 60%, #8a6f2a 100%)",
              }}
            />
          )}

          {/* Decorative corners */}
          <div className="absolute top-8 left-8 w-8 h-8 border-t border-l border-gold/20" />
          <div className="absolute top-8 right-8 w-8 h-8 border-t border-r border-gold/20" />
          <div className="absolute bottom-8 left-8 w-8 h-8 border-b border-l border-gold/20" />
          <div className="absolute bottom-8 right-8 w-8 h-8 border-b border-r border-gold/20" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
