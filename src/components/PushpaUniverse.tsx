"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Flame, Quote, TrendingUp, Clapperboard } from "lucide-react";
import ChapterKicker from "./ChapterKicker";

const pushpaTimeline = [
  {
    chapter: "Chapter I",
    year: "2021",
    title: "Pushpa: The Rise",
    subtitle: "Where It All Began",
    description:
      "Introducing Pushpa Raj — a red sandalwood smuggler who rises from nothing. Allu Arjun's rugged avatar redefined mass cinema.",
    boxOffice: "₹350+ Cr Worldwide",
    boxOfficePct: 20, // relative to franchise peak
    status: "Blockbuster" as const,
    dialogues: ["Jhukega nahi saala", "Pushpa ante flower ahh? — Fire-u!"],
  },
  {
    chapter: "Chapter II",
    year: "2024",
    title: "Pushpa 2: The Rule",
    subtitle: "The Wildfire Rises",
    description:
      "Pushpa Raj takes on Bhanwar Singh Shekhawat. The most expensive Indian film at the time became a cultural phenomenon.",
    boxOffice: "₹1800+ Cr Worldwide",
    boxOfficePct: 100,
    status: "All-Time Record" as const,
    dialogues: ["Pushpa ante peru kadhu — Pushpa ante brand-u!", "I am not fire, I am wildfire!"],
  },
  {
    chapter: "Chapter III",
    year: "TBA",
    title: "Pushpa 3: The Rampage",
    subtitle: "The Final War",
    description:
      "The epic conclusion. Pushpa Raj returns for the final showdown. Confirmed by Sukumar — the saga reaches its climax.",
    boxOffice: "Upcoming",
    boxOfficePct: 0,
    status: "Announced" as const,
    dialogues: [],
  },
];

const iconicElements = [
  { label: "Red Sandalwood", emoji: "🪵" },
  { label: "Lal Chhilta", emoji: "🔴" },
  { label: "Wildfire", emoji: "🔥" },
  { label: "Srivalli", emoji: "❤️" },
  { label: "Jhukega Nahi", emoji: "💪" },
];

export default function PushpaUniverse() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const [particles, setParticles] = useState<
    { left: string; yEnd: number; xEnd: number; dur: number; delay: number; color: string; shadowColor: string }[]
  >([]);

  useEffect(() => {
    const p = Array.from({ length: 15 }).map(() => {
      const color = Math.random() > 0.5 ? "#ff4500" : "#ff6b35";
      return {
        left: `${10 + Math.random() * 80}%`,
        yEnd: -200 - Math.random() * 400,
        xEnd: (Math.random() - 0.5) * 100,
        dur: 4 + Math.random() * 4,
        delay: Math.random() * 5,
        color,
        shadowColor: `0 0 ${4 + Math.random() * 6}px ${color}`,
      };
    });
    setParticles(p);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="pushpa"
      className="relative py-24 md:py-32 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #0A0A0C 0%, #1a0a05 30%, #2a0f08 60%, #0A0A0C 100%)",
      }}
    >
      <ChapterKicker chapter="12" title="The Universe" ghost="2" tone="crimson" />
      {/* Ember particles overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, p.yEnd],
              x: [0, p.xEnd],
              opacity: [0, 0.8, 0],
              scale: [0.5, 1, 0.3],
            }}
            transition={{
              duration: p.dur,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeOut",
            }}
            className="absolute w-1 h-1 rounded-full"
            style={{
              left: p.left,
              bottom: "10%",
              backgroundColor: p.color,
              boxShadow: p.shadowColor,
            }}
          />
        ))}
      </div>

      {/* smouldering heat-haze grade at the base */}
      <div
        className="absolute inset-x-0 bottom-0 h-[40%] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 100% at 50% 100%, rgba(255,69,0,0.06), transparent 70%)",
        }}
      />

      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-500/20 to-transparent" />

      <div className="max-w-6xl mx-auto px-6 lg:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-orange-500/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-orange-400/60 uppercase">
              The Franchise
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-orange-500/40" />
          </span>
          <h2 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
            PUSHPA{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500 glow-ember-text">
              UNIVERSE
            </span>
          </h2>
          <p className="text-smoke text-sm mt-4 max-w-xl mx-auto">
            The saga of Pushpa Raj — from nothing to everything
          </p>
          <div className="mt-5 mx-auto w-40 md:w-56 h-[2px] bg-gradient-to-r from-transparent via-orange-500/60 to-transparent" />
        </motion.div>

        {/* ═══ Saga timeline — three chapters, official trilogy style ═══ */}
        <div className="relative">
          {/* Vertical fuse line burning downward */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-orange-500/50 via-orange-500/15 to-transparent" />

          {pushpaTimeline.map((item, i) => {
            const isLeft = i % 2 === 0;
            const isUpcoming = item.status === "Announced";
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: isLeft ? -60 : 60 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.2 + i * 0.2 }}
                className={`relative flex flex-col md:flex-row items-start md:items-center gap-6 mb-16 last:mb-0 ${
                  isLeft ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                {/* Timeline node — burning ember */}
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 z-10">
                  <div className="relative w-3.5 h-3.5">
                    <div className="absolute inset-0 rounded-full bg-orange-500/70 border border-orange-400/50 shadow-[0_0_14px_rgba(255,69,0,0.5)]" />
                    {!isUpcoming && (
                      <div className="absolute inset-[-5px] rounded-full border border-orange-500/20 animate-pulse-slow" />
                    )}
                  </div>
                </div>

                {/* Chapter card */}
                <div
                  className={`ml-12 md:ml-0 md:w-[calc(50%-2rem)] ${
                    isLeft ? "md:pr-8 md:text-right" : "md:pl-8"
                  }`}
                >
                  <div className="relative group border border-orange-500/15 bg-charcoal/40 backdrop-blur-sm overflow-hidden hover:border-orange-500/40 transition-all duration-500 hover:translate-y-[-2px] hover:shadow-[0_14px_36px_rgba(0,0,0,0.5)]">
                    {/* top ember hairline */}
                    <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-orange-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {/* heat wash on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-orange-500/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                    {/* ghost year */}
                    <span className="absolute -bottom-5 -right-2 font-mass text-8xl text-orange-500/[0.04] leading-none select-none pointer-events-none">
                      {item.year}
                    </span>

                    <div className="relative p-6">
                      {/* chapter label + year */}
                      <div
                        className="flex items-center gap-3 mb-3 flex-wrap"
                        style={{ justifyContent: isLeft ? "flex-end" : "flex-start" }}
                      >
                        <span className="font-mono text-[9px] tracking-[0.35em] uppercase text-orange-400/60 border border-orange-500/25 bg-orange-500/5 px-2.5 py-1">
                          {item.chapter}
                        </span>
                        <span className="font-mass text-3xl text-transparent bg-clip-text bg-gradient-to-b from-orange-300 to-orange-600">
                          {item.year}
                        </span>
                      </div>

                      <h3 className="font-heading text-lg md:text-xl tracking-wide uppercase text-ivory mb-1 group-hover:text-orange-100 transition-colors">
                        {item.title}
                      </h3>
                      <p className="font-mono text-[10px] tracking-[0.3em] text-orange-400/55 uppercase mb-3">
                        {item.subtitle}
                      </p>

                      <p className="text-smoke/55 text-sm leading-relaxed mb-4">
                        {item.description}
                      </p>

                      {/* box office plate + status */}
                      <div
                        className="flex items-center gap-2 mb-2 flex-wrap"
                        style={{ justifyContent: isLeft ? "flex-end" : "flex-start" }}
                      >
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-mono tracking-wider bg-orange-500/10 border border-orange-500/25 text-orange-300/85">
                          <TrendingUp size={10} />
                          {item.boxOffice}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-mono tracking-wider uppercase border ${
                            isUpcoming
                              ? "border-smoke/20 bg-smoke/5 text-smoke/50"
                              : "border-red-500/30 bg-red-500/10 text-red-300/80"
                          }`}
                        >
                          <Flame size={10} />
                          {item.status}
                        </span>
                      </div>

                      {/* box-office fire bar */}
                      {item.boxOfficePct > 0 && (
                        <div
                          className={`h-[3px] bg-orange-500/10 mb-4 overflow-hidden ${
                            isLeft ? "md:ml-auto" : ""
                          } max-w-[240px]`}
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            animate={isInView ? { width: `${item.boxOfficePct}%` } : {}}
                            transition={{ duration: 1.2, delay: 0.6 + i * 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="h-full bg-gradient-to-r from-orange-600 via-orange-400 to-red-500 shadow-[0_0_8px_rgba(255,69,0,0.5)]"
                          />
                        </div>
                      )}

                      {/* iconic dialogues — quoted plates */}
                      {item.dialogues.length > 0 && (
                        <div className="space-y-1.5" style={{ textAlign: isLeft ? "right" : "left" }}>
                          {item.dialogues.map((d) => (
                            <p
                              key={d}
                              className={`text-[11px] italic text-orange-200/55 font-display inline-flex items-baseline gap-1.5 w-full ${
                                isLeft ? "md:justify-end" : ""
                              }`}
                            >
                              <Quote size={9} className="text-orange-500/40 shrink-0 translate-y-[1px]" />
                              &ldquo;{d}&rdquo;
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* bottom burn sweep */}
                    <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r from-orange-500 to-red-500/40 group-hover:w-full transition-all duration-700" />
                  </div>
                </div>

                {/* Spacer for other side */}
                <div className="hidden md:block md:w-[calc(50%-2rem)]" />
              </motion.div>
            );
          })}

          {/* saga end cap */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 1 }}
            className="relative flex justify-center pt-4"
          >
            <span className="font-mono text-[10px] tracking-[0.4em] text-orange-400/40 uppercase inline-flex items-center gap-2">
              <Clapperboard size={11} />
              The wildfire never dies
            </span>
          </motion.div>
        </div>

        {/* Iconic elements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-16 flex flex-wrap justify-center gap-3 md:gap-4"
        >
          {iconicElements.map((el) => (
            <div
              key={el.label}
              className="group px-4 py-2 border border-orange-500/15 bg-orange-500/5 flex items-center gap-2 hover:border-orange-500/40 hover:bg-orange-500/10 transition-all duration-400"
            >
              <span className="text-lg group-hover:scale-110 transition-transform duration-300">{el.emoji}</span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-orange-400/55 group-hover:text-orange-300/85 uppercase transition-colors">
                {el.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
