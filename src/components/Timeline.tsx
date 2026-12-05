"use client";

import { motion, useInView, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { Clapperboard } from "lucide-react";
import ChapterKicker from "./ChapterKicker";
import TimelineGlyph from "./TimelineGlyph";
import { FILM_COUNT } from "@/lib/site";
import {
  TIMELINE_HIGHLIGHTS,
  MILESTONE_COUNT,
  ERA_META,
  ERA_ORDER,
  type Era,
} from "@/data/timeline";

/**
 * Era design system — each career chapter has its own color grade,
 * the way official franchise timelines separate phases.
 */
const eraTheme: Record<
  Era,
  {
    label: string;
    range: string;
    accent: string; // main accent text
    accentDim: string; // dimmed accent text
    cardBorder: string; // card border + wash
    chip: string; // small tag chip
    node: string; // spine node border
    nodeGlow: string; // spine node glow shadow
    rail: string; // era header hairline gradient
    railVia: string; // same accent as a via-* stop (for top hairlines)
  }
> = {
  early: {
    label: ERA_META.early.label,
    range: ERA_META.early.range,
    accent: "text-gold-light",
    accentDim: "text-gold/60",
    cardBorder: "border-gold/20 hover:border-gold/45 bg-gradient-to-br from-gold/[0.05] to-transparent",
    chip: "border-gold/30 bg-gold/10 text-gold/80",
    node: "border-gold/60",
    nodeGlow: "shadow-[0_0_10px_rgba(212,168,67,0.35)]",
    rail: "from-gold/40",
    railVia: "via-gold/40",
  },
  mid: {
    label: ERA_META.mid.label,
    range: ERA_META.mid.range,
    accent: "text-gold-light",
    accentDim: "text-gold/70",
    cardBorder: "border-gold/25 hover:border-gold/50 bg-gradient-to-br from-gold/[0.07] to-transparent",
    chip: "border-gold/35 bg-gold/10 text-gold-light/80",
    node: "border-gold/70",
    nodeGlow: "shadow-[0_0_12px_rgba(212,168,67,0.45)]",
    rail: "from-gold/45",
    railVia: "via-gold/45",
  },
  peak: {
    label: ERA_META.peak.label,
    range: ERA_META.peak.range,
    accent: "text-ember",
    accentDim: "text-ember/70",
    cardBorder: "border-ember/25 hover:border-ember/50 bg-gradient-to-br from-ember/[0.06] to-transparent",
    chip: "border-ember/35 bg-ember/10 text-ember/85",
    node: "border-ember/70",
    nodeGlow: "shadow-[0_0_12px_rgba(232,76,61,0.45)]",
    rail: "from-ember/40",
    railVia: "via-ember/40",
  },
  upcoming: {
    label: ERA_META.upcoming.label,
    range: ERA_META.upcoming.range,
    accent: "text-cyan-300",
    accentDim: "text-cyan-400/70",
    cardBorder: "border-cyan-400/25 hover:border-cyan-400/50 bg-gradient-to-br from-cyan-400/[0.05] to-transparent",
    chip: "border-cyan-400/35 bg-cyan-400/10 text-cyan-300/85",
    node: "border-cyan-400/70",
    nodeGlow: "shadow-[0_0_12px_rgba(34,211,238,0.4)]",
    rail: "from-cyan-400/35",
    railVia: "via-cyan-400/35",
  },
};

const eraOrder: Era[] = ERA_ORDER;

export default function Timeline() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  // Scroll-linked progress along the spine — the timeline "fills" as you travel it
  const { scrollYProgress } = useScroll({
    target: spineRef,
    offset: ["start 0.75", "end 0.6"],
  });
  const spineProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 25 });

  /* The homepage chapter shows only the turning points. /timeline renders the
     full 24-entry chronology with era filters; mounting all of it here made
     this single chapter taller than the rest of the page combined. */
  const chapterMilestones = TIMELINE_HIGHLIGHTS;

  return (
    <section
      ref={sectionRef}
      id="timeline"
      className="relative py-24 md:py-32 bg-obsidian bg-grain overflow-hidden"
      style={{ perspective: "1200px" }}
    >
      <ChapterKicker
        chapter="08"
        title="The Journey"
        ghost={String(MILESTONE_COUNT)}
        width="5xl"
      />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* ═══ Cinematic color grade — the timeline warms from gold into ember, cools into cyan ═══ */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[5%] left-[10%] w-[420px] h-[420px] rounded-full bg-gold/[0.04] blur-[120px]" />
        <div className="absolute top-[45%] right-[5%] w-[460px] h-[460px] rounded-full bg-ember/[0.04] blur-[120px]" />
        <div className="absolute bottom-[4%] left-[15%] w-[400px] h-[400px] rounded-full bg-cyan-400/[0.03] blur-[120px]" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 120% 90% at 50% 40%, transparent 55%, rgba(3,3,4,0.55) 100%)",
          }}
        />
      </div>

      {/* Floating 3D blocks */}
      <div className="absolute inset-0 pointer-events-none preserve-3d">
        <motion.div
          animate={{ rotateY: [0, 360] }}
          transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
          className="absolute top-[10%] right-[4%] w-6 h-6 border border-gold/5"
        />
        <motion.div
          animate={{ rotateX: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[20%] left-[6%] w-4 h-4 border border-gold/4 rotate-45"
        />
      </div>

      <div className="max-w-5xl mx-auto px-6 lg:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase">
              Journey
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          <h2 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
            THE <span className="text-gradient-gold glow-gold-text">TIMELINE</span>
          </h2>
          <p className="text-smoke text-sm mt-4 max-w-xl mx-auto">
            From a child artist in 1985 to India&apos;s Icon Star —{" "}
            {chapterMilestones.length} turning points from {FILM_COUNT} films
            and two decades. The full chronology lives on the timeline page.
          </p>
          <div className="mt-5 mx-auto w-40 md:w-56 divider-3d" />
        </motion.div>

        {/* ═══ Era legend — chapter index ═══ */}
        <div className="flex justify-center gap-3 md:gap-4 mb-16 flex-wrap">
          {eraOrder.map((era) => {
            const t = eraTheme[era];
            return (
              <div
                key={era}
                className={`flex items-center gap-2.5 px-3.5 py-2 border ${t.cardBorder.split(" hover:")[0]} bg-obsidian/40 backdrop-blur-sm`}
              >
                <span className={`w-2 h-2 rounded-full border-2 ${t.node}`} />
                <div className="leading-tight">
                  <span className={`block font-mono text-[9px] tracking-[0.2em] uppercase ${t.accentDim}`}>
                    {t.label}
                  </span>
                  <span className="block font-mono text-[8px] tracking-[0.15em] text-smoke/80">
                    {t.range}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div ref={spineRef} className="relative">
          {/* Central spine — base track */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-ivory/[0.06]" />
          {/* Central spine — scroll-linked golden fill */}
          <motion.div
            className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px origin-top bg-gradient-to-b from-gold via-ember/70 to-cyan-400/50"
            style={{ scaleY: spineProgress }}
          />

          <div className="space-y-0">
            {chapterMilestones.map((m, i) => {
              const showEraBreak =
                i === 0 || m.era !== chapterMilestones[i - 1].era;
              const isHighlight = m.highlight;
              const t = eraTheme[m.era];
              const isLeft = i % 2 === 0;

              return (
                <div key={m.year + m.title}>
                  {/* ═══ Era chapter header — centered like an official phase divider ═══ */}
                  {showEraBreak && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-60px" }}
                      transition={{ duration: 0.6 }}
                      className="relative flex items-center py-8 md:py-10"
                    >
                      <div className="w-full flex items-center gap-4 pl-12 md:pl-0">
                        <div className={`hidden md:block h-px flex-1 bg-gradient-to-r ${t.rail} to-transparent rotate-180`} />
                        <div className={`relative px-5 py-2.5 border ${t.chip} bg-obsidian/80 backdrop-blur-sm`}>
                          <span className="font-heading text-xs md:text-sm tracking-[0.3em] uppercase">
                            {t.label}
                          </span>
                          <span className="block font-mono text-[8px] tracking-[0.25em] text-smoke/85 text-center mt-0.5">
                            {t.range}
                          </span>
                        </div>
                        <div className={`h-px flex-1 bg-gradient-to-l ${t.rail} to-transparent`} />
                      </div>
                    </motion.div>
                  )}

                  <motion.div
                    initial={{ opacity: 0, x: isLeft ? -30 : 30, y: 15 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.5 }}
                    className={`relative flex items-start gap-6 md:gap-10 pb-8 md:pb-10 ${
                      isLeft ? "md:flex-row" : "md:flex-row-reverse"
                    } flex-row`}
                  >
                    <div className="hidden md:block md:w-1/2" />

                    {/* Spine node — year marker */}
                    <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10 mt-2">
                      <div className="relative w-3 h-3">
                        <div
                          className={`absolute inset-0 bg-obsidian border-2 rounded-full ${t.node} ${
                            isHighlight ? t.nodeGlow : ""
                          }`}
                        />
                        {isHighlight && (
                          <>
                            <div className="absolute inset-[-5px] rounded-full bg-gold/20 animate-pulse-slow" />
                            <div
                              className="absolute inset-[-10px] rounded-full border border-gold/10 animate-pulse-slow"
                              style={{ animationDelay: "0.5s" }}
                            />
                          </>
                        )}
                      </div>
                    </div>

                    {/* connector from spine to card */}
                    <div
                      className={`hidden md:block absolute top-[13px] w-6 h-px bg-gradient-to-r ${t.rail} to-transparent ${
                        isLeft ? "left-1/2 ml-1.5" : "right-1/2 mr-1.5 rotate-180"
                      }`}
                    />

                    {/* ═══ Release block ═══ */}
                    <div className="ml-12 md:ml-0 md:w-1/2 perspective-1000 group/card">
                      <div
                        className={`relative border backdrop-blur-[2px] transition-all duration-500 overflow-hidden ${t.cardBorder} ${
                          isHighlight ? "shadow-[0_8px_30px_rgba(0,0,0,0.45)]" : ""
                        } group-hover/card:translate-y-[-2px]`}
                        style={{ transformStyle: "preserve-3d" }}
                      >
                        {/* top accent hairline on highlights */}
                        {isHighlight && (
                          <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent ${t.railVia} to-transparent`} />
                        )}

                        {/* ghost year watermark */}
                        <span className="absolute -bottom-4 -right-2 font-mass text-7xl text-ivory/[0.025] select-none pointer-events-none leading-none">
                          {m.year}
                        </span>

                        <div className="p-4 md:p-5">
                          {/* Header row — year plate + tag + icon */}
                          <div className="flex items-center gap-3 mb-2.5 flex-wrap">
                            <span className={`font-mass text-xl md:text-2xl tracking-wider leading-none ${t.accent}`}>
                              {m.year}
                            </span>
                            {m.tag && (
                              <span className={`text-[8px] font-mono tracking-[0.2em] uppercase px-2 py-[3px] border ${t.chip}`}>
                                {m.tag}
                              </span>
                            )}
                            <span className={`ml-auto ${t.accentDim} opacity-60 group-hover/card:opacity-100 transition-opacity`}>
                              <TimelineGlyph name={m.icon} size={12} />
                            </span>
                          </div>

                          <h3
                            className={`font-heading text-base md:text-lg tracking-wide uppercase leading-snug ${
                              m.era === "upcoming" ? "text-cyan-100 group-hover/card:text-cyan-50" : "text-ivory group-hover/card:text-gold-light"
                            } transition-colors duration-500`}
                          >
                            {m.title}
                          </h3>
                          <p className="text-[13px] text-smoke/80 leading-relaxed mt-2 font-body">
                            {m.description}
                          </p>
                        </div>

                        {/* hover bottom sweep */}
                        <div className={`absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r ${t.rail} to-transparent group-hover/card:w-full transition-all duration-700`} />
                      </div>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* ═══ End cap — the story continues ═══ */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative flex items-center justify-center pt-10 pb-2"
          >
            <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10">
              <div className="relative w-4 h-4">
                <div className="absolute inset-0 bg-gradient-to-br from-gold to-ember rounded-full animate-pulse-slow" />
                <div
                  className="absolute inset-[-6px] rounded-full border border-gold/20 animate-pulse-slow"
                  style={{ animationDelay: "0.3s" }}
                />
                <div
                  className="absolute inset-[-12px] rounded-full border border-gold/10 animate-pulse-slow"
                  style={{ animationDelay: "0.6s" }}
                />
              </div>
            </div>
            <div className="ml-12 md:ml-0 md:w-1/2 text-center md:text-left md:pl-12">
              <span className="font-mono text-[10px] tracking-[0.4em] text-gold/40 uppercase inline-flex items-center gap-2">
                <Clapperboard size={11} className="text-gold/40" />
                The story continues...
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
