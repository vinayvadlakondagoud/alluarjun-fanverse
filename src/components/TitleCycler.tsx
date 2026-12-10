"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * TitleCycler — cycles through Allu Arjun's many screen names, one at a
 * time. Letters flip in like a marquee board; a thin gold rail frames the
 * active title.
 *
 * The hero stays in one metal family on purpose: the rainbow of reds, greens
 * and tricolours that used to live here made a gilded title card look like a
 * fan banner. Each identity still gets its own colour where it is explained,
 * in NameWall; here the words carry the variety, and chrome is the only
 * departure from gold.
 */
const TITLES: { text: string; grad: string; glow: string }[] = [
  { text: "THE ICON STAR", grad: "text-gradient-icon-star", glow: "glow-gold-text" },
  { text: "THE STYLISH STAR", grad: "text-gradient-chrome", glow: "glow-gold-text" },
  { text: "PAN INDIA STAR", grad: "text-gradient-gold", glow: "glow-gold-text" },
  { text: "MALLU ARJUN", grad: "text-gradient-gold", glow: "glow-gold-text" },
  { text: "BUNNY", grad: "text-gradient-gold", glow: "glow-gold-text" },
  { text: "PUSHPA RAJ", grad: "text-gradient-gold", glow: "glow-gold-text" },
];

const HOLD_MS = 3200;

export default function TitleCycler({ className = "" }: { className?: string }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % TITLES.length), HOLD_MS);
    return () => clearInterval(id);
  }, []);

  const title = TITLES[idx];

  return (
    <div className={`flex items-center justify-center gap-4 md:gap-8 ${className}`}>
      <motion.div
        layout
        className="w-12 md:w-24 h-px bg-gradient-to-r from-transparent to-gold/60"
      />
      <div className="relative h-[2.2em] min-w-[12ch] flex items-center justify-center overflow-hidden">
        {/* popLayout, not wait: with `wait` the rails framed an empty box for
            half a second between titles, which read as a broken hero. Now the
            outgoing title leaves while the next one arrives. */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={title.text}
            initial={{ y: "105%", opacity: 0, rotateX: -55 }}
            animate={{ y: 0, opacity: 1, rotateX: 0 }}
            exit={{ y: "-105%", opacity: 0, rotateX: 55 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className={`font-heading font-semibold uppercase whitespace-nowrap tracking-[0.28em] text-base md:text-2xl ${title.grad} ${title.glow}`}
            style={{ transformPerspective: 600 }}
          >
            {title.text}
          </motion.p>
        </AnimatePresence>
      </div>
      <motion.div
        layout
        className="w-12 md:w-24 h-px bg-gradient-to-l from-transparent to-gold/60"
      />
    </div>
  );
}
