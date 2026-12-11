"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import ScrollReveal from "@/components/ScrollReveal";
import AwardGlyph from "@/components/AwardGlyph";
import { Trophy, Crown, BadgeCheck } from "lucide-react";
import {
  AWARD_CATEGORIES,
  AWARD_SUMMARY,
  NATIONAL_AWARD,
} from "@/data/awards";

export default function AwardsPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const heroInView = useInView(heroRef, { once: true, margin: "-50px" });

  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-50px" });

  const nationalRef = useRef<HTMLDivElement>(null);
  const nationalInView = useInView(nationalRef, { once: true, margin: "-80px" });

  const gridRef = useRef<HTMLDivElement>(null);
  const gridInView = useInView(gridRef, { once: true, margin: "-80px" });

  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
      {/* ═══ Hero ═══ */}
      <section
        ref={heroRef}
        className="relative py-32 md:py-44 overflow-hidden"
      >
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-gold/[0.03] blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />
        </div>

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-flex items-center gap-3 mb-6">
              <span className="w-10 h-px bg-gradient-to-r from-transparent to-gold/40" />
              <span className="font-mono text-[10px] tracking-[0.5em] text-gold/80 uppercase">
                Recognition
              </span>
              <span className="w-10 h-px bg-gradient-to-l from-transparent to-gold/40" />
            </span>

            <h1 className="font-mass text-6xl md:text-8xl lg:text-9xl tracking-wide uppercase text-ivory text-embossed">
              AWARDS
            </h1>

            <p className="font-display italic text-lg md:text-xl text-smoke/70 mt-6 max-w-xl mx-auto">
              50+ Awards. One National Honour.
            </p>

            <div className="mt-8 mx-auto w-32 md:w-48 divider-3d" />
          </motion.div>
        </div>
      </section>

      {/* ═══ Summary Stats ═══ */}
      <ScrollReveal direction="up" delay={0}>
      <section ref={statsRef} className="relative pb-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="border-y border-gold/10 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
            {AWARD_SUMMARY.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={statsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="text-center"
              >
                <span className="font-mass text-4xl md:text-5xl text-gradient-gold glow-gold-text leading-none block">
                  {stat.value}
                </span>
                <span className="font-mono text-[9px] tracking-[0.3em] text-smoke/85 uppercase mt-3 block">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* ═══ National Award — centrepiece ═══ */}
      <ScrollReveal direction="up" delay={0.1}>
      <section ref={nationalRef} className="relative pb-16">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={nationalInView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative group"
          >
            {/* Halo glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-gold/20 via-gold/40 to-gold/20 blur-md opacity-40 group-hover:opacity-70 transition-opacity duration-700" />

            <div className="relative border border-gold/35 bg-gradient-to-br from-charcoal/90 via-obsidian/95 to-charcoal/90 overflow-hidden">
              {/* Top gold accent */}
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
              {/* Top spotlight */}
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[70%] h-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse 50% 80% at 50% 0%, rgba(212,168,67,0.08), transparent 70%)",
                }}
              />

              <div className="relative p-8 md:p-12 flex flex-col md:flex-row items-center gap-8 md:gap-12">
                {/* Crown medallion */}
                <div className="shrink-0 relative">
                  <div className="absolute inset-[-14px] rounded-full border border-gold/15 animate-pulse-slow" />
                  <div className="absolute inset-[-26px] rounded-full border border-gold/8 animate-pulse-slow" style={{ animationDelay: "0.5s" }} />
                  <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border border-gold/40 bg-gradient-to-b from-gold/15 to-transparent flex items-center justify-center glow-gold">
                    <Crown size={38} className="text-gold" />
                  </div>
                </div>

                <div className="text-center md:text-left flex-1">
                  <span className="font-mono text-[9px] tracking-[0.4em] text-gold/80 uppercase inline-flex items-center gap-2 mb-3">
                    <BadgeCheck size={12} className="text-gold/80" />
                    The Pinnacle — Government of India
                  </span>
                  <h2 className="font-mass text-3xl md:text-5xl uppercase tracking-wide text-gradient-gold glow-gold-text leading-tight">
                    National Film Award
                  </h2>
                  <p className="mt-4 text-smoke/70 text-sm leading-relaxed max-w-md">
                    <span className="text-ivory font-medium">{NATIONAL_AWARD.category}</span>
                    {" — "}
                    <span className="text-ivory/80">{NATIONAL_AWARD.film}</span>
                    <span className="font-mono text-[10px] text-gold/75 ml-2">({NATIONAL_AWARD.year})</span>
                  </p>
                  <p className="mt-2 font-body text-xs text-smoke/75 leading-relaxed max-w-md">
                    {NATIONAL_AWARD.detail}
                  </p>
                </div>

                {/* Count plate */}
                <div className="shrink-0 text-center border-l-0 md:border-l border-gold/15 md:pl-10">
                  <span className="font-mass text-6xl md:text-7xl text-gradient-gold glow-gold-text leading-none block">
                    01
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.3em] text-smoke/85 uppercase mt-2 block">
                    Historic Win
                  </span>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r from-gold to-gold/30 group-hover:w-full transition-all duration-1000" />
            </div>
          </motion.div>
        </div>
      </section>
      </ScrollReveal>

      {/* ═══ Trophy Categories Grid ═══ */}
      <ScrollReveal direction="up" delay={0.2}>
      <section ref={gridRef} className="relative pb-28">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AWARD_CATEGORIES.map((item, i) => {
              return (
                <motion.div
                  key={item.category}
                  initial={{ opacity: 0, y: 40 }}
                  animate={gridInView ? { opacity: 1, y: 0 } : {}}
                  transition={{
                    duration: 0.7,
                    delay: 0.15 + i * 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative"
                >
                  {/* 3D shadow */}
                  <div className="absolute inset-0 translate-z-[-2px] bg-charcoal/30 border border-gold/3" />

                  <div className="relative h-full border border-gold/12 bg-obsidian/70 backdrop-blur-[2px] hover:border-gold/35 transition-all duration-500 overflow-hidden hover:translate-y-[-3px] hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
                    {/* Top gold accent on hover */}
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-gold/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {/* Spotlight wash */}
                    <div
                      className="absolute inset-x-0 top-0 h-24 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                      style={{
                        background:
                          "radial-gradient(ellipse 60% 100% at 50% 0%, rgba(212,168,67,0.07), transparent 70%)",
                      }}
                    />

                    <div className="p-6">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3 mb-5">
                        <div className="flex items-start gap-3">
                          <span className="shrink-0 w-9 h-9 flex items-center justify-center border border-gold/25 bg-gold/5 text-gold/70 group-hover:text-gold group-hover:border-gold/50 transition-all duration-500">
                            <AwardGlyph name={item.icon} size={15} />
                          </span>
                          <div>
                            <h3 className="font-heading text-base md:text-lg tracking-wide uppercase text-ivory group-hover:text-gold transition-colors leading-tight">
                              {item.category}
                            </h3>
                            <span className="font-mono text-[8px] tracking-[0.25em] text-smoke/80 uppercase mt-1 block">
                              {item.tier}
                            </span>
                          </div>
                        </div>
                        <span className="font-mass text-3xl text-gold/20 group-hover:text-gold/75 transition-colors leading-none">
                          {item.count}
                        </span>
                      </div>

                      {/* Divider */}
                      <div className="h-px bg-gradient-to-r from-gold/20 via-gold/5 to-transparent mb-4" />

                      {/* Award list */}
                      <ul className="space-y-2.5">
                        {item.items.map((award) => (
                          <li
                            key={award.title + award.detail}
                            className="flex items-baseline gap-2.5 group/row"
                          >
                            <Trophy
                              size={9}
                              className="text-gold/30 group-hover/row:text-gold/70 shrink-0 translate-y-[1px] transition-colors"
                            />
                            <span className="text-[11px] text-ivory/75 leading-relaxed">
                              {award.title}
                              <span className="text-smoke/85">
                                {" — "}{award.detail}
                              </span>
                            </span>
                            <span className="ml-auto font-mono text-[9px] text-gold/75 shrink-0 tracking-wider">
                              {award.year}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Hover bottom line */}
                    <div className="absolute bottom-0 left-0 w-0 h-px bg-gradient-to-r from-gold to-gold/30 group-hover:w-full transition-all duration-700" />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Closing plaque */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={gridInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 relative border border-gold/12 bg-gradient-to-br from-gold/[0.05] to-transparent flex flex-col items-center justify-center text-center p-8 group hover:border-gold/30 transition-colors duration-500"
          >
            <Trophy
              size={22}
              className="text-gold/75 group-hover:text-gold/80 transition-colors mb-4"
            />
            <p className="font-mass text-4xl text-gradient-gold glow-gold-text leading-none">
              50+
            </p>
            <p className="font-mono text-[9px] tracking-[0.3em] text-smoke/85 uppercase mt-3">
              Awards &amp; counting
            </p>
            <p className="font-display italic text-xs text-gold/75 mt-3 max-w-[200px]">
              &ldquo;Every trophy tells the story of a frame he refused to
              lose.&rdquo;
            </p>
          </motion.div>
        </div>
      </section>
      </ScrollReveal>
    </main>
  );
}
