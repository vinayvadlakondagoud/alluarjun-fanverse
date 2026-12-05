"use client";

import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { TrendingUp } from "lucide-react";
import ChapterKicker from "./ChapterKicker";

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

/** Counter that glides toward the target whenever it changes (scroll-driven). */
function ScrollCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const from = prevRef.current;
    const duration = 650;
    const startTime = Date.now();
    let raf: number;

    const tick = () => {
      const p = Math.min((Date.now() - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    prevRef.current = value;
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className="tabular-nums">{display.toLocaleString("en-IN")}</span>;
}

/** Sticky scroll-storytelling: each scroll step reveals the next film and
    the lifetime total climbs in real time. One film costs 45vh of scroll —
    100vh per film (the original) made this a 12-screen chapter, longer than
    the rest of the homepage put together. */
export default function BoxOfficeTracker() {
  const outerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(films.length - 1, Math.max(0, Math.round(v * films.length)));
    setActive(idx);
  });

  const activeFilm = films[active];
  const maxWW = Math.max(...films.map((f) => Math.round(f.worldwide * f.inflationMultiplier)));
  const cumulative = films
    .slice(0, active + 1)
    .reduce((s, f) => s + Math.round(f.worldwide * f.inflationMultiplier), 0);
  const totalWorldwide = films.reduce((s, f) => s + Math.round(f.worldwide * f.inflationMultiplier), 0);

  const displayWW = Math.round(activeFilm.worldwide * activeFilm.inflationMultiplier);
  const displayIndia = Math.round(activeFilm.india * activeFilm.inflationMultiplier);
  const displayOverseas = Math.round(activeFilm.overseas * activeFilm.inflationMultiplier);
  const barWidth = (displayWW / maxWW) * 100;

  const ghostY = useTransform(scrollYProgress, [0, 1], ["3%", "-10%"]);

  return (
    <section
      ref={outerRef}
      id="boxoffice"
      className="relative bg-obsidian bg-grain md:h-[--boxoffice-h]"
      // On mobile: normal document flow (no pinned scroll height)
      // On md+: tall enough for scroll storytelling (11 films × 45vh + 1.5vh)
      style={{ ["--boxoffice-h" as string]: `${(films.length + 1.5) * 45}vh` } as React.CSSProperties}
    >
      {/* Ambient lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] rounded-full bg-gold/[0.04] blur-[120px]" />
        <div className="absolute bottom-[15%] right-[5%] w-[400px] h-[400px] rounded-full bg-ember/[0.04] blur-[120px]" />
      </div>

      {/* ═══ MOBILE LAYOUT (< md) — static card stack, no sticky pin ═══ */}
      <div className="md:hidden py-20 px-6 space-y-6">
        <ChapterKicker chapter="06" title="The Numbers" inline />
        <div className="pt-8">
          <p className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase inline-flex items-center gap-3 mb-3">
            <TrendingUp size={11} className="text-gold/50" />
            Box Office Dominance
          </p>
          <h2 className="font-mass text-3xl tracking-wide uppercase text-ivory text-embossed mb-6">
            THE <span className="text-gradient-gold glow-gold-text">NUMBERS</span> SPEAK
          </h2>
          {films.map((film) => {
            const ww = Math.round(film.worldwide * film.inflationMultiplier);
            const india = Math.round(film.india * film.inflationMultiplier);
            const overseas = Math.round(film.overseas * film.inflationMultiplier);
            const barW = (ww / Math.max(...films.map((f) => Math.round(f.worldwide * f.inflationMultiplier)))) * 100;
            const vStyle = verdictStyles[film.verdict];
            return (
              <div key={film.title} className="border border-gold/15 bg-charcoal/20 p-5 rounded-[4px]">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2">
                  <h3 className="font-heading text-base tracking-wide text-ivory uppercase">{film.title}</h3>
                  <span className="font-mono text-[10px] text-smoke/75">{film.year}</span>
                  {film.verdict && (
                    <span className={`font-mono text-[8px] tracking-wider uppercase px-2 py-0.5 border ${vStyle || verdictStyles.Average}`}>
                      {film.verdict}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10px] text-smoke/85 mb-3">
                  <span>India: <span className="text-ivory/80">₹{india.toLocaleString("en-IN")} Cr</span></span>
                  <span>Overseas: <span className="text-ivory/80">₹{overseas.toLocaleString("en-IN")} Cr</span></span>
                  <span>Worldwide: <span className="text-gold font-semibold">₹{ww.toLocaleString("en-IN")} Cr</span></span>
                </div>
                <div className="h-1.5 bg-charcoal/60 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${barW}%`,
                      background: barW > 80 ? "linear-gradient(90deg,#d4a843,#e84c3d)" : barW > 40 ? "linear-gradient(90deg,#d4a843,#f0d68a)" : "linear-gradient(90deg,#8a6f2a,#d4a843)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══ DESKTOP LAYOUT (md+) — PINNED STORY STAGE ═══ */}
      <div className="hidden md:block sticky top-0 h-screen overflow-hidden">
        <ChapterKicker chapter="06" title="The Numbers" ghost="3,852" />

        {/* Drifting ghost total */}
        <motion.div
          aria-hidden="true"
          style={{ y: ghostY }}
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center select-none"
        >
          <span className="font-mass text-[52vw] md:text-[38vw] leading-none text-transparent [-webkit-text-stroke:1px_rgba(212,168,67,0.05)]">
            ₹
          </span>
        </motion.div>

        <div className="relative z-10 h-full max-w-7xl mx-auto px-6 lg:px-10 flex flex-col justify-center gap-6 md:gap-10">
          {/* Heading */}
          <div className="text-center md:text-left">
            <p className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase inline-flex items-center gap-3">
              <TrendingUp size={11} className="text-gold/50" />
              Box Office Dominance
            </p>
            <h2 className="mt-3 font-mass text-3xl md:text-5xl tracking-wide uppercase text-ivory text-embossed">
              THE <span className="text-gradient-gold glow-gold-text">NUMBERS</span> SPEAK
            </h2>
          </div>

          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 md:gap-10 items-stretch">
            {/* Left — live story card */}
            <div className="relative border border-gold/20 bg-charcoal/20 p-6 md:p-8 overflow-hidden">
              <div className="absolute -top-2 -left-2 w-5 h-5 border-t border-l border-gold/30" />
              <div className="absolute -bottom-2 -right-2 w-5 h-5 border-b border-r border-gold/30" />

              <p className="font-mono text-[9px] tracking-[0.3em] text-gold/50 uppercase mb-3">
                Worldwide Lifetime Gross — Cumulative
              </p>

              {/* Giant climbing total */}
              <p className="font-mass text-5xl md:text-7xl lg:text-8xl text-gold glow-gold-text leading-none">
                <ScrollCounter value={cumulative} />
                <span className="text-2xl md:text-4xl align-top text-gold/60"> Cr</span>
              </p>
              <p className="mt-2 font-mono text-[9px] tracking-[0.2em] text-smoke/70 uppercase">
                {active + 1} of {films.length} films · target ₹{totalWorldwide.toLocaleString("en-IN")} Cr
              </p>

              {/* Active film — crossfades on each scroll step */}
              <div className="mt-6 md:mt-8 min-h-[120px] md:min-h-[110px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFilm.title}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -18 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-heading text-xl md:text-2xl tracking-wide text-ivory uppercase">
                        {activeFilm.title}
                      </h3>
                      <span className="font-mono text-[10px] text-smoke/75">{activeFilm.year}</span>
                      <span className={`font-mono text-[8px] tracking-wider uppercase px-2 py-0.5 border ${verdictStyles[activeFilm.verdict] || verdictStyles.Average}`}>
                        {activeFilm.verdict}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[10px] text-smoke/70">
                      <span>India: <span className="text-ivory/80">₹{displayIndia.toLocaleString("en-IN")} Cr</span></span>
                      <span>Overseas: <span className="text-ivory/80">₹{displayOverseas.toLocaleString("en-IN")} Cr</span></span>
                      <span>Worldwide: <span className="text-gold">₹{displayWW.toLocaleString("en-IN")} Cr</span></span>
                    </div>
                    <div className="mt-4 h-1.5 bg-charcoal/60 rounded-full overflow-hidden">
                      <motion.div
                        animate={{ width: `${barWidth}%` }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full"
                        style={{
                          background:
                            barWidth > 80
                              ? "linear-gradient(90deg, #d4a843, #e84c3d)"
                              : barWidth > 40
                                ? "linear-gradient(90deg, #d4a843, #f0d68a)"
                                : "linear-gradient(90deg, #8a6f2a, #d4a843)",
                        }}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right — the ledger (desktop) */}
            <div className="hidden lg:flex flex-col gap-2 justify-center">
              {films.map((film, i) => {
                const ww = Math.round(film.worldwide * film.inflationMultiplier);
                const isActive = i === active;
                const past = i < active;
                return (
                  <div
                    key={film.title}
                    className={`grid grid-cols-[1.2fr_0.8fr_auto] items-center gap-3 px-4 py-2.5 border transition-all duration-500 ${
                      isActive
                        ? "border-gold/40 bg-gold/10"
                        : past
                          ? "border-charcoal/40 bg-charcoal/15"
                          : "border-charcoal/25 bg-charcoal/10"
                    }`}
                  >
                    <span className={`font-heading text-sm tracking-wide truncate transition-colors ${isActive ? "text-gold" : past ? "text-ivory/45" : "text-ivory/70"}`}>
                      {film.title}
                    </span>
                    <span className={`font-mono text-[10px] transition-colors ${isActive ? "text-gold/80" : "text-smoke/85"}`}>
                      {film.year}
                    </span>
                    <span className={`font-mono text-xs transition-colors ${isActive ? "text-gold" : "text-smoke/75"}`}>
                      ₹{ww.toLocaleString("en-IN")}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Progress rail + readout */}
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[9px] tracking-[0.3em] text-gold/70 uppercase">
                Scroll to add to the ledger
              </span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-ivory/70">
                {String(active + 1).padStart(2, "0")} / {String(films.length).padStart(2, "0")}
              </span>
            </div>
            <div className="h-px bg-charcoal/60 relative">
              <motion.div
                style={{ scaleX: scrollYProgress }}
                className="absolute inset-0 origin-left bg-gradient-to-r from-gold-deep via-gold to-ember"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
