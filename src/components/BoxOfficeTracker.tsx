"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { TrendingUp, Globe, IndianRupee, Film, Trophy, BarChart3 } from "lucide-react";

interface FilmCollection {
  title: string;
  year: number;
  india: number;
  overseas: number;
  worldwide: number;
  inflationMultiplier: number;
  verdict: string;
  rank: number;
}

const films: FilmCollection[] = [
  { title: "Pushpa 2: The Rule", year: 2024, india: 1471, overseas: 271, worldwide: 1742, inflationMultiplier: 1.05, verdict: "All-Time Blockbuster", rank: 1 },
  { title: "Pushpa: The Rise", year: 2021, india: 265, overseas: 85, worldwide: 350, inflationMultiplier: 1.20, verdict: "Blockbuster", rank: 2 },
  { title: "Ala Vaikunthapurramuloo", year: 2020, india: 240, overseas: 29, worldwide: 269, inflationMultiplier: 1.30, verdict: "Blockbuster", rank: 3 },
  { title: "Sarrainodu", year: 2016, india: 115, overseas: 11, worldwide: 126, inflationMultiplier: 1.60, verdict: "Blockbuster", rank: 4 },
  { title: "Duvvada Jagannadham", year: 2017, india: 102, overseas: 12, worldwide: 114, inflationMultiplier: 1.50, verdict: "Average", rank: 5 },
  { title: "Race Gurram", year: 2014, india: 98, overseas: 12, worldwide: 110, inflationMultiplier: 1.80, verdict: "Blockbuster", rank: 6 },
  { title: "Naa Peru Surya", year: 2018, india: 88, overseas: 12, worldwide: 100, inflationMultiplier: 1.45, verdict: "Average", rank: 7 },
  { title: "S/O Satyamurthy", year: 2015, india: 76, overseas: 9, worldwide: 85, inflationMultiplier: 1.70, verdict: "Super Hit", rank: 8 },
  { title: "Julayi", year: 2012, india: 75, overseas: 10, worldwide: 85, inflationMultiplier: 2.00, verdict: "Super Hit", rank: 9 },
  { title: "Iddarammayilatho", year: 2013, india: 55, overseas: 7, worldwide: 62, inflationMultiplier: 1.90, verdict: "Hit", rank: 10 },
  { title: "Arya", year: 2004, india: 27, overseas: 3, worldwide: 30, inflationMultiplier: 3.50, verdict: "Blockbuster", rank: 11 },
];

const verdictStyles: Record<string, string> = {
  "All-Time Blockbuster": "text-ember border-ember/40 bg-ember/10",
  Blockbuster: "text-ember border-ember/30 bg-ember/5",
  "Super Hit": "text-gold border-gold/40 bg-gold/10",
  Hit: "text-emerald-accent border-emerald-accent/40 bg-emerald-accent/10",
  Average: "text-smoke border-smoke/30 bg-smoke/10",
};

function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (!isInView) return;
    const duration = 2200;
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(eased * value));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString("en-IN")}{suffix}
    </span>
  );
}

function BarFill({ percentage, isInView }: { percentage: number; isInView: boolean }) {
  return (
    <div className="h-1.5 bg-charcoal/60 rounded-full overflow-hidden w-full">
      <motion.div
        initial={{ width: 0 }}
        animate={isInView ? { width: `${percentage}%` } : {}}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="h-full rounded-full"
        style={{
          background: percentage > 80
            ? "linear-gradient(90deg, #d4a843, #e84c3d)"
            : percentage > 40
              ? "linear-gradient(90deg, #d4a843, #f0d68a)"
              : "linear-gradient(90deg, #8a6f2a, #d4a843)",
        }}
      />
    </div>
  );
}

export default function BoxOfficeTracker() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const totalWorldwide = films.reduce((sum, f) => sum + Math.round(f.worldwide * f.inflationMultiplier), 0);
  const totalIndia = films.reduce((sum, f) => sum + Math.round(f.india * f.inflationMultiplier), 0);
  const totalOverseas = films.reduce((sum, f) => sum + Math.round(f.overseas * f.inflationMultiplier), 0);
  const blockbusterCount = films.filter((f) => f.verdict.includes("Blockbuster")).length;

  return (
    <section
      ref={sectionRef}
      id="boxoffice"
      className="relative py-24 md:py-32 bg-obsidian bg-grain overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* Ambient lighting */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] rounded-full bg-gold/[0.03] blur-[250px]" />
        <div className="absolute bottom-[15%] right-[5%] w-[400px] h-[400px] rounded-full bg-ember/[0.03] blur-[200px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase inline-flex items-center gap-2">
              <BarChart3 size={11} className="text-gold/50" />
              Box Office Dominance
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          <h2 className="font-mass text-4xl md:text-6xl lg:text-7xl tracking-wide uppercase text-ivory text-embossed">
            THE <span className="text-gradient-gold glow-gold-text">NUMBERS</span> SPEAK
          </h2>
          <p className="font-mono text-[9px] tracking-[0.25em] text-smoke/40 uppercase mt-4">
            Lifetime worldwide theatrical gross · ₹ Crores · Sources: Sacnilk, Pinkvilla, Box Office India
          </p>
        </motion.div>

        {/* Hero stat — Pushpa 2 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative border border-gold/20 bg-charcoal/20 p-6 md:p-8 mb-12 text-center"
        >
          <div className="absolute -top-2 -left-2 w-5 h-5 border-t border-l border-gold/30" />
          <div className="absolute -bottom-2 -right-2 w-5 h-5 border-b border-r border-gold/30" />
          <p className="font-mono text-[9px] tracking-[0.3em] text-gold/50 uppercase mb-2">Highest-Grossing Indian Film of 2024</p>
          <p className="font-mass text-5xl md:text-7xl text-gold">
            <AnimatedNumber value={1829} suffix=" Cr" />
          </p>
          <p className="font-heading text-lg tracking-wider text-ivory/70 mt-2">Pushpa 2: The Rule — Worldwide Gross</p>
          <div className="flex justify-center gap-6 mt-4">
            <span className="font-mono text-[10px] text-smoke/50">India: <span className="text-ivory/80">₹1,545 Cr</span></span>
            <span className="font-mono text-[10px] text-smoke/50">Overseas: <span className="text-ivory/80">₹285 Cr</span></span>
          </div>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {[
            { label: "Career Total", value: totalWorldwide, icon: Globe, color: "text-gold", sub: "Worldwide" },
            { label: "India Gross", value: totalIndia, icon: IndianRupee, color: "text-ivory", sub: "All Films" },
            { label: "Overseas", value: totalOverseas, icon: Globe, color: "text-gold-light", sub: "International" },
            { label: "Blockbusters", value: blockbusterCount, icon: Trophy, color: "text-ember", sub: "Of 11 Films" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="relative border border-charcoal bg-charcoal/30 p-5 text-center group hover:border-gold/20 transition-all duration-500"
            >
              <div className="absolute -top-1.5 -left-1.5 w-3 h-3 border-t border-l border-gold/10" />
              <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 border-b border-r border-gold/10" />
              <stat.icon size={14} className="text-gold/30 mx-auto mb-2" />
              <p className={`font-mass text-2xl md:text-3xl ${stat.color}`}>
                <AnimatedNumber value={stat.value} suffix={stat.label === "Blockbusters" ? "" : " Cr"} />
              </p>
              <p className="font-mono text-[9px] tracking-[0.2em] text-smoke/40 uppercase mt-1">{stat.label}</p>
              <p className="font-mono text-[8px] text-smoke/25 mt-0.5">{stat.sub}</p>
            </div>
          ))}
        </motion.div>

        {/* Film table */}
        <div className="space-y-3">
          <div className="hidden lg:grid grid-cols-[2.5fr_0.7fr_1fr_1fr_1fr_1.2fr_1.2fr] gap-3 px-5 py-2 border-b border-charcoal">
            {["Film", "Year", "India", "Overseas", "Worldwide", "Collection", "Verdict"].map((h) => (
              <span key={h} className="font-mono text-[8px] tracking-[0.2em] text-gold/40 uppercase">{h}</span>
            ))}
          </div>

          {films.map((film, i) => {
            const displayWorldwide = Math.round(film.worldwide * film.inflationMultiplier);
            const displayIndia = Math.round(film.india * film.inflationMultiplier);
            const displayOverseas = Math.round(film.overseas * film.inflationMultiplier);
            const barWidth = (displayWorldwide / Math.max(...films.map((f) => Math.round(f.worldwide * f.inflationMultiplier)))) * 100;

            return (
              <motion.div
                key={film.title}
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.06 }}
                className="relative border border-charcoal/50 hover:border-gold/15 bg-charcoal/20 hover:bg-charcoal/40 transition-all duration-300 group overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-7 h-7 bg-gold/10 flex items-center justify-center border-r border-b border-gold/15">
                  <span className="font-mono text-[9px] text-gold/60">{film.rank}</span>
                </div>

                {/* Desktop: full table row */}
                <div className="hidden lg:grid grid-cols-[2.5fr_0.7fr_1fr_1fr_1fr_1.2fr_1.2fr] gap-3 pl-10 pr-5 py-3 items-center">
                  <span className="font-heading text-sm tracking-wide text-ivory group-hover:text-gold transition-colors truncate">
                    {film.title}
                  </span>
                  <span className="font-mono text-[10px] text-smoke/50">{film.year}</span>
                  <span className="font-mono text-[10px] text-ivory/60">
                    ₹{displayIndia.toLocaleString("en-IN")}
                  </span>
                  <span className="font-mono text-[10px] text-ivory/60">
                    ₹{displayOverseas.toLocaleString("en-IN")}
                  </span>
                  <span className="font-mono text-xs font-semibold text-gold">₹{displayWorldwide.toLocaleString("en-IN")}</span>
                  <div>
                    <BarFill percentage={barWidth} isInView={isInView} />
                  </div>
                  <span className={`font-mono text-[8px] tracking-wider uppercase px-2 py-0.5 border text-center w-fit ${verdictStyles[film.verdict] || verdictStyles.Average}`}>
                    {film.verdict}
                  </span>
                </div>

                {/* Mobile: compact card layout */}
                <div className="lg:hidden pl-10 pr-4 py-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-heading text-sm tracking-wide text-ivory group-hover:text-gold transition-colors truncate">
                      {film.title}
                    </span>
                    <span className="font-mono text-[10px] text-smoke/50 shrink-0">{film.year}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="text-ivory/60">₹{displayIndia.toLocaleString("en-IN")}</span>
                    <span className="text-smoke/20">·</span>
                    <span className="text-ivory/60">₹{displayOverseas.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-gold">₹{displayWorldwide.toLocaleString("en-IN")}</span>
                    <span className={`font-mono text-[8px] tracking-wider uppercase px-2 py-0.5 border text-center ${verdictStyles[film.verdict] || verdictStyles.Average}`}>
                      {film.verdict}
                    </span>
                  </div>
                  <BarFill percentage={barWidth} isInView={isInView} />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Career total */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8 }}
          className="mt-8 relative border border-gold/20 bg-charcoal/20 p-6 text-center"
        >
          <div className="absolute -top-2 -left-2 w-4 h-4 border-t border-l border-gold/20" />
          <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b border-r border-gold/20" />
          <p className="font-mono text-[9px] tracking-[0.3em] text-gold/50 uppercase mb-1">Career Total</p>
          <p className="font-mass text-4xl md:text-5xl text-gold">
            <AnimatedNumber value={totalWorldwide} suffix=" Cr" />
          </p>
          <p className="font-mono text-[8px] text-smoke/30 mt-2">
            11 films · Worldwide
          </p>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 1.5 }}
          className="mt-10 text-center"
        >
          <div className="inline-flex items-center gap-2 border border-charcoal/50 px-4 py-2 bg-charcoal/20">
            <TrendingUp size={10} className="text-gold/40" />
            <p className="font-mono text-[8px] text-smoke/30 tracking-wider">
              Lifetime theatrical gross · Excludes re-releases · Data as of 2025
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
