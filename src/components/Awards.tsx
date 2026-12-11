"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Trophy, Crown, BadgeCheck } from "lucide-react";
import EditorialHeader from "./EditorialHeader";
import AwardGlyph from "./AwardGlyph";
import { AWARD_TEASER, NATIONAL_AWARD_WINS } from "@/data/awards";

const awardStats = [
  { value: "50+", label: "Awards", sub: "total honours" },
  { value: "01", label: "National Award", sub: "Best Actor" },
  { value: "07", label: "Filmfare", sub: "South wins" },
  { value: "22", label: "Years", sub: "on screen" },
];

export default function Awards() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section
      ref={sectionRef}
      id="awards"
      className="relative py-20 md:py-28 bg-onyx bg-grain overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* ═══ Museum spotlight from above ═══ */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px]"
          style={{
            background:
              "radial-gradient(ellipse 50% 100% at 50% 0%, rgba(212,168,67,0.05), transparent 70%)",
          }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gold/[0.035] blur-[120px]" />
      </div>

      <EditorialHeader
        chapter="07"
        kicker="The Recognition"
        title={
          <>
            THE TROPHY <span className="text-gold">WALL</span>
          </>
        }
        lede="Fifty-plus honours across two decades — one National Award, seven Filmfare wins, and a cabinet that keeps growing."
        meta="50+ honours · 2003 — 2026"
        className="relative z-10"
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10 pt-10 md:pt-14">
        {/* ═══ The tally — a quiet ledger, not four spinning cubes ═══ */}
        <div className="grid grid-cols-2 md:grid-cols-4 border-y border-ivory/10">
          {awardStats.map((stat, i) => (
            <div
              key={stat.label}
              className={`px-1 py-5 md:px-5 md:py-6 border-ivory/10 ${
                i > 0 ? "md:border-l" : ""
              } ${i % 2 === 1 ? "border-l" : ""} ${
                i > 1 ? "border-t md:border-t-0" : ""
              }`}
            >
              <p className="font-mass text-3xl md:text-4xl leading-none text-ivory tabular-nums">
                {stat.value}
              </p>
              <p className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-ivory/70">
                {stat.label}
              </p>
              <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-ivory/35 mt-0.5">
                {stat.sub}
              </p>
            </div>
          ))}
        </div>

        {/* ═══ National Award — the centrepiece ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative border border-ivory/10 bg-charcoal/30 mt-10 md:mt-12"
        >
          <div className="grid md:grid-cols-[auto_1fr_auto] gap-6 md:gap-8 p-6 md:p-8 items-center">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border border-gold/35 bg-gradient-to-b from-gold/10 to-transparent flex items-center justify-center">
              <Crown size={30} className="text-gold/85" />
            </div>

            <div>
              <span className="font-mono text-[9px] tracking-[0.36em] uppercase text-gold/70 inline-flex items-center gap-2">
                <BadgeCheck size={12} className="text-gold/80" />
                Highest honour · Government of India
              </span>
              <h3 className="mt-2 font-mass text-2xl md:text-4xl uppercase tracking-wide text-ivory leading-tight">
                National Film Award
              </h3>
              <div className="mt-3 space-y-1.5">
                {NATIONAL_AWARD_WINS.map((w) => (
                  <p key={w.title} className="font-body text-[15px] text-ivory/70 leading-relaxed">
                    <span className="text-ivory/90">{w.title}</span>
                    {" — "}
                    {w.detail}
                    {w.year && (
                      <span className="font-mono text-[10px] text-gold/80 ml-2">({w.year})</span>
                    )}
                  </p>
                ))}
              </div>
            </div>

            <div className="md:border-l md:border-ivory/10 md:pl-8 text-center md:text-left">
              <p className="font-mass text-4xl md:text-5xl text-gold leading-none">01</p>
              <p className="mt-2 font-mono text-[10px] tracking-[0.26em] uppercase text-ivory/60">
                Best Actor
              </p>
            </div>
          </div>
        </motion.div>

        {/* ═══ The cabinet ═══ */}
        <div className="mt-10 md:mt-12">
          <p className="font-mono text-[10px] tracking-[0.34em] uppercase text-ivory/60">
            The cabinet
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {AWARD_TEASER.map((item, i) => (
              <motion.div
                key={item.category}
                initial={{ opacity: 0, y: 18 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.07 }}
                className="relative border border-ivory/10 bg-obsidian/40 p-5 md:p-6 hover:border-gold/25 transition-colors duration-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="shrink-0 w-8 h-8 flex items-center justify-center border border-gold/20 text-gold/80">
                      <AwardGlyph name={item.icon} size={14} />
                    </span>
                    <div>
                      <h3 className="font-heading text-sm md:text-[15px] tracking-wide uppercase text-ivory leading-tight">
                        {item.category}
                      </h3>
                      <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-ivory/60 mt-1 block">
                        {item.tier}
                      </span>
                    </div>
                  </div>
                  <span className="font-mass text-2xl text-gold/70 leading-none">
                    {item.count}
                  </span>
                </div>

                <div className="mt-4 border-t border-ivory/10 pt-1">
                  <ul>
                    {item.items.map((award) => (
                      <li
                        key={award.title + award.detail}
                        className="flex items-baseline gap-2 border-b border-ivory/[0.06] py-2 last:border-0"
                      >
                        <Trophy size={9} className="text-gold/80 shrink-0" />
                        <span className="text-[12px] text-ivory/80 font-body leading-relaxed">
                          {award.title}
                          <span className="text-ivory/60"> — {award.detail}</span>
                        </span>
                        <span className="ml-auto font-mono text-[10px] text-gold/80 shrink-0">
                          {award.year}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="border border-ivory/10 bg-charcoal/20 flex flex-col justify-center p-6"
            >
              <p className="font-mass text-3xl text-ivory leading-none">50+</p>
              <p className="mt-2 font-mono text-[10px] tracking-[0.26em] uppercase text-gold/80">
                Awards &amp; counting
              </p>
              <p className="mt-3 font-display italic text-[15px] text-ivory/70 leading-relaxed max-w-[32ch]">
                &ldquo;Every trophy tells the story of a frame he refused to lose.&rdquo;
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
