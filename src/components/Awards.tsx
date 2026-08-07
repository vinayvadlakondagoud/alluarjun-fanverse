"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Trophy,
  Award as AwardIcon,
  Medal,
  Star,
  Crown,
  Sparkles,
  BadgeCheck,
} from "lucide-react";
import CubeBlock from "./CubeBlock";
import CounterBlock from "./CounterBlock";
import ChapterKicker from "./ChapterKicker";

/**
 * Trophy cabinet — categories ranked by prestige, the way official
 * award pages order National honours first, then industry awards.
 */
const trophyWall = [
  {
    category: "Filmfare Awards South",
    count: "07",
    icon: Trophy,
    tier: "Industry Honour",
    items: [
      { title: "Best Actor", detail: "Pushpa 2: The Rule", year: "2026" },
      { title: "Best Actor", detail: "Pushpa: The Rise", year: "2022" },
      { title: "Best Actor", detail: "Ala Vaikunthapurramuloo", year: "2021" },
      { title: "Best Supporting Actor", detail: "Rudhramadevi", year: "2016" },
      { title: "Best Actor", detail: "Race Gurram", year: "2015" },
      { title: "Best Actor", detail: "Vedam", year: "2011" },
      { title: "Best Actor", detail: "Parugu", year: "2009" },
    ],
  },
  {
    category: "Nandi Awards",
    count: "05",
    icon: AwardIcon,
    tier: "State Honour",
    items: [
      { title: "Best Actor", detail: "Ala Vaikunthapurramuloo", year: "2020" },
      { title: "Best Actor", detail: "Naa Peru Surya", year: "2018" },
      { title: "Special Jury Award", detail: "Arya", year: "2004" },
      { title: "Best Popular Feature Film", detail: "Multiple wins", year: "—" },
    ],
  },
  {
    category: "SIIMA Awards",
    count: "05",
    icon: Medal,
    tier: "South Indian Cinema",
    items: [
      { title: "Best Actor", detail: "Pushpa 2: The Rule", year: "2025" },
      { title: "Best Actor", detail: "Pushpa: The Rise", year: "2022" },
      { title: "Best Actor", detail: "Ala Vaikunthapurramuloo", year: "2021" },
      { title: "Best Actor", detail: "Race Gurram", year: "2015" },
      { title: "Style Icon Award", detail: "Multiple years", year: "—" },
    ],
  },
  {
    category: "CineMAA Awards",
    count: "06",
    icon: Star,
    tier: "Telugu Cinema",
    items: [
      { title: "Best Actor", detail: "Race Gurram", year: "2015" },
      { title: "Best Actor – Jury", detail: "Rudhramadevi", year: "2016" },
      { title: "Best Actor", detail: "Parugu", year: "2009" },
      { title: "Best Actor – Jury", detail: "Desamuduru", year: "2008" },
      { title: "Best Actor – Jury", detail: "Arya", year: "2005" },
      { title: "Best Male Debut", detail: "Gangotri", year: "2004" },
    ],
  },
  {
    category: "Other Major Awards",
    count: "26+",
    icon: Sparkles,
    tier: "Across Two Decades",
    items: [
      { title: "IFFI Special Recognition", detail: "55th IFFI, Goa", year: "2024" },
      { title: "Santosham Film Awards", detail: "3 wins", year: "—" },
      { title: "IIFA Utsavam", detail: "1 win", year: "—" },
      { title: "South Scope Lifestyle Awards", detail: "3 wins", year: "—" },
      { title: "Forbes India Celebrity 100", detail: "Featured annually", year: "2014+" },
    ],
  },
];

const nationalAwardWins = [
  { title: "Best Actor", detail: "Pushpa: The Rise — 69th National Film Awards", year: "2023" },
  { title: "Historic First", detail: "First Telugu actor ever to win National Best Actor", year: "" },
];

export default function Awards() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section
      ref={sectionRef}
      id="awards"
      className="relative py-24 md:py-32 bg-onyx bg-grain overflow-hidden"
      style={{ perspective: "1500px" }}
    >
      <ChapterKicker chapter="09" title="The Recognition" ghost="50" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* ═══ Cinematic grade — museum spotlight from above ═══ */}
      <div className="absolute inset-0 pointer-events-none">
        {/* central spotlight cone */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px]"
          style={{
            background:
              "radial-gradient(ellipse 50% 100% at 50% 0%, rgba(212,168,67,0.06), transparent 70%)",
          }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gold/[0.04] blur-[250px]" />
        <div className="absolute bottom-10 right-[8%] w-[380px] h-[380px] rounded-full bg-ember/[0.03] blur-[180px]" />
        {/* vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 120% 90% at 50% 40%, transparent 55%, rgba(3,3,4,0.6) 100%)",
          }}
        />
      </div>

      {/* Floating 3D blocks */}
      <div className="absolute inset-0 pointer-events-none preserve-3d">
        <motion.div
          animate={{ rotateY: [0, 360] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute top-[8%] left-[3%] w-10 h-10 border border-gold/6"
        />
        <motion.div
          animate={{ rotateX: [0, 360] }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[12%] right-[5%] w-8 h-8 border border-gold/5 rotate-45"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase">
              Recognition
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          <h2 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
            TROPHY <span className="text-gradient-gold glow-gold-text">WALL</span>
          </h2>
          <p className="text-smoke text-sm mt-4 max-w-xl mx-auto">
            50+ awards — a testament to unmatched versatility and excellence across 22 years of cinema
          </p>
          <div className="mt-5 mx-auto w-40 md:w-56 divider-3d" />
        </motion.div>

        {/* 3D rotating cubes display */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="flex justify-center gap-6 md:gap-10 mb-14 flex-wrap"
        >
          <CubeBlock
            faces={{ front: "50+", right: "Awards", back: "Career", left: "Excellence" }}
            size={100}
            label="Total Awards"
          />
          <CubeBlock
            faces={{ front: "1", right: "2023", back: "Best", left: "Actor" }}
            size={100}
            label="National Award"
          />
          <CubeBlock
            faces={{ front: "7", right: "Filmfare", back: "South", left: "Best" }}
            size={100}
            label="Filmfare Wins"
          />
          <CubeBlock
            faces={{ front: "22+", right: "Years", back: "Active", left: "Star" }}
            size={100}
            label="Years Active"
          />
        </motion.div>

        {/* Stats row with animated counters — framed strip
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mb-16 border-y border-gold/10 py-8 grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-4"
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/25 to-transparent" />
          <CounterBlock value={50} suffix="+" label="Total Awards" />
          <CounterBlock value={1} label="National Award" />
          <CounterBlock value={7} label="Filmfare Awards" />
          <CounterBlock value={5} label="Nandi Awards" />
          <CounterBlock value={22} suffix="+" label="Years Active" />
        </motion.div> */}

        {/* ═══ National Award — centrepiece spotlight exhibit ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-6 group"
        >
          {/* halo */}
          <div className="absolute -inset-1 bg-gradient-to-r from-gold/20 via-gold/40 to-gold/20 blur-md opacity-40 group-hover:opacity-70 transition-opacity duration-700" />

          <div className="relative border border-gold/35 bg-gradient-to-br from-charcoal/90 via-obsidian/95 to-charcoal/90 overflow-hidden">
            {/* top spotlight beam inside the card */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[70%] h-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 50% 80% at 50% 0%, rgba(212,168,67,0.08), transparent 70%)",
              }}
            />
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-gold/70 to-transparent" />

            {/* ghost laurel numeral */}
            <span className="absolute -bottom-8 -right-4 font-mass text-[160px] text-gold/[0.04] leading-none select-none pointer-events-none">
              69
            </span>

            <div className="relative p-6 md:p-10 flex flex-col md:flex-row items-center gap-6 md:gap-10">
              {/* trophy medallion */}
              <div className="shrink-0 relative">
                <div className="absolute inset-[-14px] rounded-full border border-gold/15 animate-pulse-slow" />
                <div className="absolute inset-[-26px] rounded-full border border-gold/8 animate-pulse-slow" style={{ animationDelay: "0.5s" }} />
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border border-gold/40 bg-gradient-to-b from-gold/15 to-transparent flex items-center justify-center glow-gold">
                  <Crown size={38} className="text-gold" />
                </div>
              </div>

              <div className="text-center md:text-left flex-1">
                <span className="font-mono text-[9px] tracking-[0.4em] text-gold/60 uppercase inline-flex items-center gap-2 mb-3">
                  <BadgeCheck size={12} className="text-gold/60" />
                  Highest Honour — Government of India
                </span>
                <h3 className="font-mass text-3xl md:text-5xl uppercase tracking-wide text-gradient-gold glow-gold-text leading-tight">
                  National Film Award
                </h3>
                <div className="mt-4 space-y-2">
                  {nationalAwardWins.map((w) => (
                    <p key={w.title} className="font-body text-sm text-smoke/70 leading-relaxed">
                      <span className="text-ivory font-medium">{w.title}</span>
                      {" — "}
                      {w.detail}
                      {w.year && <span className="font-mono text-[10px] text-gold/50 ml-2">({w.year})</span>}
                    </p>
                  ))}
                </div>
              </div>

              {/* count plate */}
              <div className="shrink-0 text-center border-l-0 md:border-l border-gold/15 md:pl-10">
                <span className="font-mass text-6xl md:text-7xl text-gradient-gold glow-gold-text leading-none block">
                  01
                </span>
                <span className="font-mono text-[9px] tracking-[0.3em] text-smoke/40 uppercase mt-2 block">
                  Historic Win
                </span>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r from-gold to-gold/30 group-hover:w-full transition-all duration-1000" />
          </div>
        </motion.div>

        {/* ═══ Trophy cabinet grid ═══ */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trophyWall.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.category}
                initial={{ opacity: 0, y: 40, rotateX: 10 }}
                animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
                transition={{
                  duration: 0.7,
                  delay: 0.45 + i * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group relative perspective-1000"
              >
                {/* 3D shadow */}
                <div className="absolute inset-0 translate-z-[-2px] bg-charcoal/30 border border-gold/3" />

                <div className="relative h-full border border-gold/12 bg-obsidian/70 backdrop-blur-[2px] hover:border-gold/35 transition-all duration-500 overflow-hidden preserve-3d hover:translate-y-[-3px] hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
                  {/* Top gold accent */}
                  <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-gold/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  {/* spotlight wash from top on hover */}
                  <div
                    className="absolute inset-x-0 top-0 h-24 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                    style={{
                      background:
                        "radial-gradient(ellipse 60% 100% at 50% 0%, rgba(212,168,67,0.07), transparent 70%)",
                    }}
                  />

                  <div className="p-6">
                    {/* Header — icon chip + category + count medallion */}
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 w-9 h-9 flex items-center justify-center border border-gold/25 bg-gold/5 text-gold/70 group-hover:text-gold group-hover:border-gold/50 group-hover:glow-gold transition-all duration-500">
                          <Icon size={15} />
                        </span>
                        <div>
                          <h3 className="font-heading text-base md:text-lg tracking-wide uppercase text-ivory group-hover:text-gold transition-colors leading-tight">
                            {item.category}
                          </h3>
                          <span className="font-mono text-[8px] tracking-[0.25em] text-smoke/35 uppercase mt-1 block">
                            {item.tier}
                          </span>
                        </div>
                      </div>
                      <span className="font-mass text-3xl text-gold/20 group-hover:text-gold/45 transition-colors leading-none translate-z-[5px]">
                        {item.count}
                      </span>
                    </div>

                    {/* divider */}
                    <div className="h-px bg-gradient-to-r from-gold/20 via-gold/5 to-transparent mb-4" />

                    {/* Award ledger — title / film / year rows */}
                    <ul className="space-y-2.5">
                      {item.items.map((award) => (
                        <li
                          key={award.title + award.detail}
                          className="flex items-baseline gap-2.5 group/row"
                        >
                          <Trophy size={9} className="text-gold/30 group-hover/row:text-gold/70 shrink-0 translate-y-[1px] transition-colors" />
                          <span className="text-[11px] text-ivory/75 font-body leading-relaxed">
                            {award.title}
                            <span className="text-smoke/45"> — {award.detail}</span>
                          </span>
                          <span className="ml-auto font-mono text-[9px] text-gold/35 shrink-0 tracking-wider">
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

          {/* closing plaque filling the 6th grid cell */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="relative border border-gold/12 bg-gradient-to-br from-gold/[0.05] to-transparent flex flex-col items-center justify-center text-center p-8 min-h-[220px] group hover:border-gold/30 transition-colors duration-500"
          >
            <Trophy size={22} className="text-gold/40 group-hover:text-gold/80 transition-colors mb-4" />
            <p className="font-mass text-4xl text-gradient-gold glow-gold-text leading-none">50+</p>
            <p className="font-mono text-[9px] tracking-[0.3em] text-smoke/40 uppercase mt-3">
              Awards &amp; counting
            </p>
            <p className="font-display italic text-xs text-gold/45 mt-3 max-w-[200px]">
              &ldquo;Every trophy tells the story of a frame he refused to lose.&rdquo;
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
