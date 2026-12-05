"use client";

import { useEffect, useState } from "react";

const NAME_LETTERS = "ALLU ARJUN".split("");

/**
 * Deterministic per-letter entry offsets. Kept as inline custom properties so
 * the animation itself is CSS (`aa-preloader-letter` in globals.css).
 */
const LETTER_OFFSETS = NAME_LETTERS.map((_, i) => ({
  x: Math.round(Math.sin(i * 7.3 + 1.1) * 300),
  y: Math.round(Math.cos(i * 5.7 + 2.3) * 200),
  rotate: Math.round(Math.sin(i * 3.9 + 0.7) * 180),
}));

/**
 * A 0.6 s establishing beat before the hero.
 *
 * Three deliberate changes from the framer-motion version:
 *  - it never renders on a phone (the slowest devices paid the most for it);
 *  - it is one-shot CSS, so no animation runtime is shipped;
 *  - the whole overlay is `aria-hidden` and unmounts on a timer.
 */
export default function Preloader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("aa-preloaded")) return;

    setShow(true);
    const t = setTimeout(() => {
      setShow(false);
      sessionStorage.setItem("aa-preloaded", "true");
    }, 640);

    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[99999] bg-obsidian flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-gold/5 blur-[120px] pointer-events-none" />

      {/* Gold horizontal line */}
      <div className="aa-preloader-line absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold to-transparent origin-center" />

      {/* Letter assembly */}
      <div className="relative flex items-center justify-center gap-[2px] md:gap-1 z-10">
        {NAME_LETTERS.map((char, i) => {
          const { x, y, rotate } = LETTER_OFFSETS[i];
          return (
            <span
              key={`${char}-${i}`}
              className={`aa-preloader-letter font-mass text-3xl md:text-5xl lg:text-7xl leading-none select-none ${
                char === " " ? "w-3 md:w-5" : "text-gradient-gold"
              }`}
              style={
                {
                  "--aa-i": i,
                  "--aa-lx": `${x}px`,
                  "--aa-ly": `${y}px`,
                  "--aa-lr": `${rotate}deg`,
                } as React.CSSProperties
              }
            >
              {char === " " ? "" : char}
            </span>
          );
        })}
      </div>

      {/* Tagline */}
      <div className="aa-preloader-tagline relative z-10 mt-4 md:mt-6">
        <p className="font-display text-sm md:text-lg italic text-gold/60 tracking-[0.3em]">
          The Icon Star
        </p>
      </div>

      {/* Exit sweep */}
      <div
        className="aa-preloader-sweep absolute inset-0 z-20 pointer-events-none"
        style={{
          background:
            "linear-gradient(135deg, #d4a843 0%, #f0d68a 40%, #d4a843 60%, #8a6f2a 100%)",
        }}
      />

      {/* Decorative corners */}
      <div className="absolute top-8 left-8 w-8 h-8 border-t border-l border-gold/20" />
      <div className="absolute top-8 right-8 w-8 h-8 border-t border-r border-gold/20" />
      <div className="absolute bottom-8 left-8 w-8 h-8 border-b border-l border-gold/20" />
      <div className="absolute bottom-8 right-8 w-8 h-8 border-b border-r border-gold/20" />
    </div>
  );
}
