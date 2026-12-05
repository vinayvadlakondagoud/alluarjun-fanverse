"use client";

import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";
import {
  Film,
  Flame,
  Rocket,
  Star,
  Clapperboard,
} from "lucide-react";
import { FILM_COUNT } from "@/lib/site";
import {
  TIMELINE,
  ERA_META,
  ERA_ORDER,
  type Era,
  type Milestone,
} from "@/data/timeline";

const eraConfig: Record<Era, { label: string; color: string; icon: React.ReactNode }> = {
  early: {
    label: ERA_META.early.label,
    color: "text-gold/80",
    icon: <Rocket className="w-4 h-4" />,
  },
  mid: {
    label: ERA_META.mid.label,
    color: "text-gold-light",
    icon: <Film className="w-4 h-4" />,
  },
  peak: {
    label: ERA_META.peak.label,
    color: "text-ember",
    icon: <Flame className="w-4 h-4" />,
  },
  upcoming: {
    label: ERA_META.upcoming.label,
    color: "text-cyan-300",
    icon: <Star className="w-4 h-4" />,
  },
};

function MilestoneCard({
  milestone,
  index,
}: {
  milestone: Milestone;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const isLeft = index % 2 === 0;
  const isHighlight = Boolean(milestone.highlight);
  const era = eraConfig[milestone.era];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: isLeft ? -60 : 60 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.1 }}
      className={`relative flex items-center mb-12 md:mb-16 ${
        isLeft ? "md:flex-row" : "md:flex-row-reverse"
      }`}
    >
      {/* Content Card */}
      <div
        className={`w-full md:w-[calc(50%-2rem)] ${
          isLeft ? "md:pr-4 md:text-right" : "md:pl-4"
        }`}
      >
        <motion.div
          whileHover={{ scale: 1.02, y: -4 }}
          transition={{ duration: 0.2 }}
          className={`p-5 rounded-xl border transition-all duration-300 ${
            isHighlight
              ? "bg-[#1a1a1a]/90 border-gold/50 shadow-[0_0_20px_rgba(212,175,55,0.15)]"
              : "bg-[#1a1a1a]/70 border-[#2a2a2a] hover:border-[#3a3a3a]"
          }`}
        >
          {milestone.tag && (
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider mb-3 ${
                isHighlight
                  ? "bg-gold/20 text-gold"
                  : "bg-[#2a2a2a] text-smoke"
              }`}
            >
              {milestone.tag}
            </span>
          )}
          <h3 className="font-mass text-xl md:text-2xl text-ivory mb-2">
            {milestone.title}
          </h3>
          <p className="text-smoke text-sm leading-relaxed">
            {milestone.description}
          </p>
          <span
            className={`inline-block mt-3 text-xs font-mono ${era.color}`}
          >
            {era.label}
            <span className="block text-[10px] text-smoke/75 mt-0.5">
              {ERA_META[milestone.era].range}
            </span>
          </span>
        </motion.div>
      </div>

      {/* Center dot & year */}
      <div className="hidden md:flex flex-col items-center absolute left-1/2 -translate-x-1/2 z-10">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center font-mass text-sm border-2 ${
            isHighlight
              ? "bg-gold text-obsidian border-gold shadow-[0_0_16px_rgba(212,175,55,0.4)]"
              : "bg-obsidian text-gold border-gold/40"
          }`}
        >
          {milestone.year}
        </div>
      </div>

      {/* Mobile year badge */}
      <div className="md:hidden absolute -left-3 top-0">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center font-mass text-[10px] border-2 ${
            isHighlight
              ? "bg-gold text-obsidian border-gold shadow-[0_0_16px_rgba(212,175,55,0.4)]"
              : "bg-obsidian text-gold border-gold/40"
          }`}
        >
          {milestone.year.slice(-2)}
        </div>
      </div>

      {/* Spacer for the other side */}
      <div className="hidden md:block w-[calc(50%-2rem)]" />
    </motion.div>
  );
}

export default function TimelinePage() {
  const [activeEra, setActiveEra] = useState<Era | "all">("all");

  const filtered =
    activeEra === "all"
      ? TIMELINE
      : TIMELINE.filter((m) => m.era === activeEra);

  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
      {/* Hero */}
      <section className="text-center py-16 md:py-24 px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Clapperboard className="w-10 h-10 text-gold mx-auto mb-4" />
          <h1 className="font-mass text-5xl md:text-6xl text-gold tracking-wider mb-4">
            TIMELINE
          </h1>
          <p className="text-smoke text-lg md:text-xl max-w-xl mx-auto font-mono">
            Two Decades of Cinema. {FILM_COUNT} Films. One Legend.
          </p>
        </motion.div>
      </section>

      {/* Era Filter Tabs */}
      <ScrollReveal direction="up" delay={0}>
      <div className="flex flex-wrap justify-center gap-3 px-6 mb-12 md:mb-20">
        <button
          onClick={() => setActiveEra("all")}
          className={`px-4 py-2 rounded-full text-sm font-mono transition-all duration-300 border ${
            activeEra === "all"
              ? "bg-gold text-obsidian border-gold shadow-[0_0_12px_rgba(212,175,55,0.3)]"
              : "bg-transparent text-smoke border-[#333] hover:border-gold/50 hover:text-gold"
          }`}
        >
          All
        </button>
        {ERA_ORDER.map((era) => (
          <button
            key={era}
            onClick={() => setActiveEra(era)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-mono transition-all duration-300 border ${
              activeEra === era
                ? "bg-gold text-obsidian border-gold shadow-[0_0_12px_rgba(212,175,55,0.3)]"
                : "bg-transparent text-smoke border-[#333] hover:border-gold/50 hover:text-gold"
            }`}
          >
            {eraConfig[era].icon}
            {eraConfig[era].label}
          </button>
        ))}
      </div>
      </ScrollReveal>

      {/* Timeline */}
      <ScrollReveal direction="up" delay={0.1}>
      <div className="relative max-w-5xl mx-auto px-6 pb-24 overflow-x-clip">
        {/* Cards enter from ±60px, which on a 390px screen widens the document
            and lets the page scroll sideways before the reveal fires. Clipping
            the horizontal overflow keeps the animation without the jank. */}
        {/* Vertical gold gradient line */}
        <div className="hidden md:block absolute left-1/2 -translate-x-px top-0 bottom-0 w-[2px] bg-gradient-to-b from-gold/0 via-gold/60 to-gold/0" />

        {/* Mobile vertical line */}
        <div className="md:hidden absolute left-[18px] top-0 bottom-0 w-[2px] bg-gradient-to-b from-gold/0 via-gold/60 to-gold/0" />

        <motion.div
          key={activeEra}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {filtered.map((milestone, index) => (
            <MilestoneCard
              key={`${milestone.year}-${milestone.title}`}
              milestone={milestone}
              index={index}
            />
          ))}
        </motion.div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-smoke font-mono">
            No milestones in this era.
          </div>
        )}
      </div>
      </ScrollReveal>

      {/* Stats Footer */}
      <ScrollReveal direction="up" delay={0.2}>
      <section className="border-t border-[#222] py-16 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: "20+", label: "Years Active" },
            { value: String(FILM_COUNT), label: "Films" },
            { value: "7", label: "Blockbusters" },
            { value: "1", label: "National Award" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="font-mass text-3xl md:text-4xl text-gold mb-1">
                {stat.value}
              </div>
              <div className="text-smoke text-sm font-mono">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
      </ScrollReveal>
    </main>
  );
}
