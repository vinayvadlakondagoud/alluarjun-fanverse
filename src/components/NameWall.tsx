"use client";

import { motion, AnimatePresence, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";
const ThreeHeading = dynamic(() => import("./ThreeHeading"), { ssr: false });
import ChapterKicker from "./ChapterKicker";

interface NameEntry {
  name: string;
  subtitle: string;
  detail: string;
  gradient: string;
  accentColor: string;
  glowColor: string;
  symbol: string;
}

const NAMES: NameEntry[] = [
  {
    name: "ICON STAR",
    subtitle: "The Industry Title",
    detail: "The official title of Telugu cinema's National Award winner — a premium, earned honorific.",
    gradient: "linear-gradient(135deg, #f0d68a, #d4a843, #8a6f2a)",
    accentColor: "#d4a843",
    glowColor: "rgba(212,168,67,0.25)",
    symbol: "★",
  },
  {
    name: "STYLISH STAR",
    subtitle: "The Fashion Icon",
    detail: "The name that started it all — Indian cinema's most fashion-forward leading man.",
    gradient: "linear-gradient(135deg, #e8e8e8, #ffffff, #a0a0a0, #ffffff, #e8e8e8)",
    accentColor: "#c0c0c0",
    glowColor: "rgba(255,255,255,0.12)",
    symbol: "◆",
  },
  {
    name: "PAN-INDIA STAR",
    subtitle: "Beyond Borders",
    detail: "From Tollywood to the world — the Pushpa wave made him a phenomenon in every language.",
    gradient: "linear-gradient(135deg, #ff9933, #ffffff, #138808)",
    accentColor: "#ff9933",
    glowColor: "rgba(255,153,51,0.18)",
    symbol: "●",
  },
  {
    name: "MALLU ARJUN",
    subtitle: "Kerala's Own",
    detail: "So beloved in Kerala that Malayalam cinema adopted him as one of their own.",
    gradient: "linear-gradient(135deg, #2ecc71, #27ae60, #d4a843)",
    accentColor: "#2ecc71",
    glowColor: "rgba(46,204,113,0.18)",
    symbol: "♦",
  },
  {
    name: "BUNNY",
    subtitle: "The Original",
    detail: "The childhood nickname that stuck — raw, mass, street-level energy his fans chant loudest.",
    gradient: "linear-gradient(135deg, #e84c3d, #c0392b, #8b0000)",
    accentColor: "#e84c3d",
    glowColor: "rgba(232,76,61,0.25)",
    symbol: "▲",
  },
];

const CYCLE_MS = 4000;

/** Compact selector chip for each identity. */
function NameChip({
  entry,
  index,
  isActive,
  onSelect,
}: {
  entry: NameEntry;
  index: number;
  isActive: boolean;
  onSelect: () => void;
}) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      aria-pressed={isActive}
      className="relative w-full text-left group focus-visible:outline-2 focus-visible:outline-gold"
      style={{ perspective: "800px" }}
    >
      <motion.div
        animate={{
          opacity: isActive ? 1 : 0.55,
          rotateX: isActive ? 0 : 4,
          scale: isActive ? 1 : 0.97,
        }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className={`relative overflow-hidden border p-4 md:p-5 bg-gradient-to-b from-[#0c0c14] to-[#080610] transition-colors duration-500 ${
          isActive ? "border-gold/30" : "border-gold/8 group-hover:border-gold/20"
        }`}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* accent top bar */}
        <div
          className="absolute top-0 left-0 right-0 h-[3px] transition-opacity duration-500"
          style={{ background: entry.gradient, opacity: isActive ? 1 : 0.35 }}
        />

        {/* progress bar — fills across the accent while active */}
        {isActive && (
          <motion.div
            key={entry.name}
            className="absolute top-0 left-0 h-[3px] bg-white/40 mix-blend-overlay"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: CYCLE_MS / 1000, ease: "linear" }}
          />
        )}

        {/* glow bed */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-700"
          style={{
            background: `radial-gradient(ellipse at 50% 0%, ${entry.glowColor}, transparent 70%)`,
            opacity: isActive ? 0.35 : 0.08,
          }}
        />

        <div className="relative flex items-center justify-between gap-2 mb-2">
          <span
            className="font-mono text-[9px] tracking-[0.3em]"
            style={{ color: entry.accentColor, opacity: isActive ? 0.9 : 0.4 }}
          >
            {num}
          </span>
          <span
            className="text-sm leading-none"
            style={{
              background: entry.gradient,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              opacity: isActive ? 0.9 : 0.35,
            }}
          >
            {entry.symbol}
          </span>
        </div>

        <p
          className="relative font-mass text-sm md:text-base tracking-[0.06em] leading-tight"
          style={{
            background: entry.gradient,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: isActive ? `drop-shadow(0 0 12px ${entry.glowColor})` : "none",
          }}
        >
          {entry.name}
        </p>
        <p
          className="relative font-mono text-[8px] md:text-[9px] tracking-[0.22em] uppercase mt-1.5 transition-opacity duration-300"
          style={{ color: entry.accentColor, opacity: isActive ? 0.65 : 0.3 }}
        >
          {entry.subtitle}
        </p>
      </motion.div>
    </motion.button>
  );
}

export default function NameWall() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = NAMES[activeIndex];

  useEffect(() => {
    if (paused || !isInView) return;
    const id = setInterval(() => {
      setActiveIndex((p) => (p + 1) % NAMES.length);
    }, CYCLE_MS);
    return () => clearInterval(id);
  }, [paused, isInView]);

  return (
    <section
      ref={ref}
      id="name-wall"
      className="relative py-16 md:py-24 bg-obsidian bg-grain overflow-hidden"
    >
      <ChapterKicker chapter="02" title="The Many Faces" ghost="5" width="wide" />
      {/* ═══ Background — color-graded to the active identity ═══ */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/10 to-transparent" />
        {/* ambient wash keyed to active name colour */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full blur-[120px]"
          animate={{ backgroundColor: active.glowColor }}
          transition={{ duration: 1.2 }}
          style={{ opacity: 0.5 }}
        />
        {/* vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 110% 85% at 50% 50%, transparent 50%, rgba(3,3,4,0.6) 100%)",
          }}
        />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 relative z-10">
        {/* ═══ HEADER — WebGL 3D extruded typography ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-10 md:mb-14"
        >
          <span className="font-mono text-[9px] md:text-[10px] tracking-[0.5em] text-gold/40 uppercase block mb-3">
            Identities
          </span>
          <ThreeHeading
            segments={[
              { text: "THE MANY ", tone: "ivory" },
              { text: "FACES", tone: "gold" },
            ]}
            heightClass="h-[70px] md:h-[112px] lg:h-[136px]"
            fallback={
              <h2 className="font-mass text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-wide uppercase text-ivory text-embossed leading-[0.9]">
                THE MANY <span className="text-gradient-gold glow-gold-text">FACES</span>
              </h2>
            }
          />
          <div className="mt-4 flex items-center justify-center gap-4">
            <div className="w-10 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <p className="font-heading text-xs md:text-sm tracking-[0.3em] text-gold/50 uppercase">
              Of Allu Arjun
            </p>
            <div className="w-10 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </div>
          <p className="font-body text-xs md:text-sm text-smoke/80 mt-3">
            Not just one identity. Every single one hits different.
          </p>
        </motion.div>

        {/* ═══ SPOTLIGHT — the active identity, staged huge in 3D ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.15 }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative mb-8 md:mb-10"
          style={{ perspective: "1400px" }}
        >
          <div className="relative min-h-[190px] md:min-h-[240px] lg:min-h-[280px] flex flex-col items-center justify-center border-3d bg-onyx/40 overflow-hidden px-4">
            {/* stage floor line */}
            <div className="absolute bottom-10 inset-x-[12%] h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />

            {/* ghost symbol watermark */}
            <AnimatePresence mode="wait">
              <motion.span
                key={`sym-${active.name}`}
                initial={{ opacity: 0, scale: 0.7, rotate: -8 }}
                animate={{ opacity: 0.05, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 1.2 }}
                transition={{ duration: 0.6 }}
                className="absolute text-[180px] md:text-[240px] leading-none select-none pointer-events-none"
                style={{
                  background: active.gradient,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {active.symbol}
              </motion.span>
            </AnimatePresence>

            {/* the name itself — swings in with 3D rotation */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active.name}
                initial={{ opacity: 0, rotateX: 55, y: 40 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                exit={{ opacity: 0, rotateX: -40, y: -30 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="relative text-center"
                style={{ transformStyle: "preserve-3d" }}
              >
                <h3
                  className="font-mass text-5xl sm:text-6xl md:text-8xl lg:text-9xl tracking-[0.04em] uppercase leading-[0.9]"
                  style={{
                    background: active.gradient,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    filter: `drop-shadow(0 0 34px ${active.glowColor}) drop-shadow(0 12px 18px rgba(0,0,0,0.55))`,
                  }}
                >
                  {active.name}
                </h3>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25, duration: 0.5 }}
                  className="font-body text-[11px] md:text-sm text-smoke/80 mt-4 max-w-xl mx-auto leading-relaxed"
                >
                  {active.detail}
                </motion.p>
              </motion.div>
            </AnimatePresence>

            {/* corner brackets */}
            <div className="absolute top-3 left-3 w-5 h-5 border-t border-l border-gold/20" />
            <div className="absolute top-3 right-3 w-5 h-5 border-t border-r border-gold/20" />
            <div className="absolute bottom-3 left-3 w-5 h-5 border-b border-l border-gold/20" />
            <div className="absolute bottom-3 right-3 w-5 h-5 border-b border-r border-gold/20" />
          </div>
        </motion.div>

        {/* ═══ SELECTOR CHIPS — one per identity ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {NAMES.map((name, i) => (
            <motion.div
              key={name.name}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.07 }}
            >
              <NameChip
                entry={name}
                index={i}
                isActive={i === activeIndex}
                onSelect={() => setActiveIndex(i)}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* ═══ BOTTOM BAR — status ═══ */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-6 flex items-center justify-center gap-3"
        >
          <span className={`w-1.5 h-1.5 rounded-full ${paused ? "bg-smoke/20" : "bg-gold/50 animate-pulse"}`} />
          <span className="font-mono text-[8px] tracking-[0.25em] text-smoke/85 uppercase">
            {paused ? "Paused — hover off to resume" : "Auto-cycling identities"}
          </span>
        </motion.div>
      </div>
    </section>
  );
}
