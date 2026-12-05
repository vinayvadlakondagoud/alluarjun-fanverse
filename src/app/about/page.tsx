"use client";

import {
  motion,
  useInView,
  useScroll,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Calendar,
  MapPin,
  Heart,
  Baby,
  Clapperboard,
  Sparkles,
  Trophy,
  Star,
  Film,
  Quote,
} from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import { FILM_COUNT, AWARD_COUNT } from "@/lib/site";

/* ════════════════════════ DATA ════════════════════════ */

const stats = [
  { value: 22, suffix: "", label: "Feature Films", sub: "2003 — present" },
  { value: 50, suffix: "+", label: "Awards", sub: "incl. National Award" },
  { value: 28, suffix: "M+", label: "Followers", sub: "Instagram" },
  { value: 20, suffix: "+", label: "Years", sub: "and counting" },
];

const bioGroups: {
  group: string;
  code: string;
  items: { label: string; value: string; icon: typeof User }[];
}[] = [
  {
    group: "The Person",
    code: "01",
    items: [
      { label: "Born", value: "Allu Arjun", icon: User },
      { label: "Date", value: "8 April 1982", icon: Calendar },
      { label: "Birthplace", value: "Chennai, Tamil Nadu", icon: MapPin },
      { label: "Nicknames", value: "Icon Star, Stylish Star, Bunny", icon: Star },
      { label: "Spouse", value: "Allu Sneha Reddy (m. 2011)", icon: Heart },
      { label: "Children", value: "Ayaan & Arha", icon: Baby },
    ],
  },
  {
    group: "The Artist",
    code: "02",
    items: [
      { label: "Debut", value: "Gangotri (2003)", icon: Clapperboard },
      { label: "Breakthrough", value: "Arya (2004)", icon: Sparkles },
      { label: "Style", value: "Dance, Action, Intense Dialogue", icon: Star },
      { label: "Signature", value: "Freestyle Movement", icon: Film },
    ],
  },
  {
    group: "The Legacy",
    code: "03",
    items: [
      { label: "National Award", value: "Best Actor — Vedam", icon: Trophy },
      { label: "Industry Hits", value: "Pushpa Franchise", icon: Sparkles },
      { label: "Pan-Indian", value: `${FILM_COUNT} Films — Telugu/Hindi`, icon: Film },
      { label: "Cultural Impact", value: "Forbes Celebrity 100", icon: Star },
    ],
  },
];

const achievements = [
  {
    icon: Trophy,
    accent: "gold" as const,
    kicker: "National Honour",
    title: "National Film Award",
    desc: "Best Actor for Vedam — the first Telugu actor to win Best Actor in decades.",
  },
  {
    icon: Clapperboard,
    accent: "crimson" as const,
    kicker: "Seven Wins",
    title: "Filmfare Awards South",
    desc: "Multiple Best Actor (Telugu) wins — Parugu, Vedam, Race Gurram, Ala Vaikunthapurramuloo, Pushpa.",
  },
  {
    icon: Sparkles,
    accent: "gold" as const,
    kicker: "Pan-India",
    title: "Pushpa Phenomenon",
    desc: "The Pushpa franchise redefined Telugu cinema's reach — a true pan-Indian blockbuster series.",
  },
  {
    icon: Star,
    accent: "crimson" as const,
    kicker: "Forbes List",
    title: "Celebrity 100",
    desc: "Featured year after year in Forbes India's Celebrity 100, reflecting pan-Indian cultural influence.",
  },
];

/* ════════════════════════ COUNT-UP STAT ════════════════════════ */

function CountUp({
  value,
  suffix,
  play,
  delay = 0,
}: {
  value: number;
  suffix: string;
  play: boolean;
  delay?: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!play) return;
    let start = 0;
    const end = value;
    const duration = 1800;
    const startTime = performance.now() + delay * 1000;

    const tick = (now: number) => {
      if (now < startTime) {
        requestAnimationFrame(tick);
        return;
      }
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * end);
      setDisplay(start);
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [play, value, delay]);

  return (
    <span className="font-mass text-4xl md:text-5xl lg:text-6xl text-gradient-gold leading-none tabular-nums">
      {display}
      <span className="text-gold">{suffix}</span>
    </span>
  );
}

/* ════════════════════════ PAGE ════════════════════════ */

export default function AboutPage() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-60px" });
  const dossierRef = useRef<HTMLDivElement>(null);
  const dossierInView = useInView(dossierRef, { once: true, margin: "-80px" });
  const awardsRef = useRef<HTMLDivElement>(null);
  const awardsInView = useInView(awardsRef, { once: true, margin: "-80px" });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const gradeY1 = useTransform(scrollYProgress, [0, 1], [90, -110]);
  const gradeY2 = useTransform(scrollYProgress, [0, 1], [-70, 120]);

  return (
    <main
      ref={sectionRef}
      id="main-content"
      className="relative min-h-screen bg-obsidian overflow-hidden"
    >
      {/* ═══ Cinematic colour grade ═══ */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          style={{ y: gradeY1 }}
          className="absolute top-20 right-0 w-[620px] h-[620px] rounded-full bg-gold/[0.06] blur-[120px]"
        />
        <motion.div
          style={{ y: gradeY2 }}
          className="absolute bottom-16 left-0 w-[480px] h-[480px] rounded-full bg-[#12495c]/[0.08] blur-[120px]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_30%,rgba(201,149,42,0.05),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_90%_at_50%_45%,transparent_55%,rgba(3,3,4,0.7)_100%)]" />
      </div>

      {/* ═══ Decorative corners ═══ */}
      <div className="absolute top-8 left-8 w-8 h-8 border-t border-l border-gold/20" />
      <div className="absolute top-8 right-8 w-8 h-8 border-t border-r border-gold/20" />
      <div className="absolute bottom-8 left-8 w-8 h-8 border-b border-l border-gold/20" />
      <div className="absolute bottom-8 right-8 w-8 h-8 border-b border-r border-gold/20" />

      {/* ═══ Grain overlay ═══ */}
      <div className="absolute inset-0 bg-grain pointer-events-none z-10" />

      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-10">
        {/* ═══════════════════════ HERO ═══════════════════════ */}
        <section className="relative min-h-[85vh] flex flex-col items-center justify-center text-center pt-24 pb-16 md:pt-32 md:pb-24">
          {/* Projector cone */}
          <div className="absolute inset-x-0 top-0 h-[60%] pointer-events-none bg-[radial-gradient(ellipse_50%_100%_at_50%_0%,rgba(201,149,42,0.08),transparent_70%)]" />

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-flex items-center gap-3 mb-6">
              <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
              <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase">
                Fan Tribute
              </span>
              <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
            </span>

            <h1 className="font-mass text-6xl md:text-8xl lg:text-[9rem] tracking-wide uppercase text-ivory text-embossed leading-none">
              ALLU
              <br />
              <span className="text-gradient-gold glow-gold-text">ARJUN</span>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="mt-6"
            >
              <p className="font-display italic text-xl md:text-2xl text-gold/70 tracking-wide">
                The Icon Star
              </p>
            </motion.div>

            {/* divider */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.6, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 mx-auto w-40 md:w-56 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent"
            />

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="mt-6 font-body text-smoke text-sm md:text-base max-w-xl mx-auto leading-relaxed"
            >
              Two decades. One name. The story of how a producer&apos;s son from Chennai
              became Indian cinema&apos;s most-watched phenomenon.
            </motion.p>
          </motion.div>

          {/* Ghost year watermark */}
          <div className="absolute bottom-0 right-0 pointer-events-none select-none overflow-hidden">
            <span className="block font-mass leading-none text-transparent [-webkit-text-stroke:1px_rgba(201,149,42,0.06)] text-[40vw] md:text-[28vw] translate-x-[10%] translate-y-[20%]">
              1982
            </span>
          </div>
        </section>

        {/* ═══════════════════════ STATS ═══════════════════════ */}
        <ScrollReveal direction="up" delay={0}>
          <motion.div
          ref={statsRef}
          initial={{ opacity: 0, y: 30 }}
          animate={statsInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="relative mb-16 md:mb-24"
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gold/[0.12] overflow-hidden">
            <motion.div
              initial={{ x: "-100%" }}
              animate={statsInView ? { x: "100%" } : {}}
              transition={{ duration: 2.2, ease: "easeInOut", delay: 0.3 }}
              className="h-full w-1/2 bg-gradient-to-r from-transparent via-gold/80 to-transparent"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/[0.14] to-transparent" />

          <div className="grid grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 18 }}
                animate={statsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.15 + i * 0.12, duration: 0.6 }}
                className="relative group px-5 py-8 md:py-10 text-center"
              >
                {i > 0 && (
                  <span className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 h-14 w-px bg-gradient-to-b from-transparent via-gold/20 to-transparent" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gold/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CountUp value={s.value} suffix={s.suffix} play={statsInView} delay={0.25 + i * 0.15} />
                <p className="font-heading text-[11px] md:text-xs tracking-[0.25em] uppercase text-ivory/85 mt-3">
                  {s.label}
                </p>
                <p className="font-mono text-[9px] tracking-[0.2em] text-gold/40 uppercase mt-1">
                  {s.sub}
                </p>
              </motion.div>
            ))}
          </div>
          </motion.div>
        </ScrollReveal>

        {/* ═══════════════════════ BIO DOSSIER ═══════════════════════ */}
        <ScrollReveal direction="up" delay={0.1}>
          <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center mb-10"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase">
              The Dossier
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          <h2 className="font-mass text-4xl md:text-5xl lg:text-6xl tracking-wide uppercase text-ivory text-embossed">
            THE MAN BEHIND <span className="text-gradient-gold glow-gold-text">THE STAR</span>
          </h2>
          <div className="mt-5 mx-auto w-40 md:w-56 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
          </motion.div>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={0.2}>
        <div ref={dossierRef} className="mb-16 md:mb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {bioGroups.map((bg, gi) => (
              <motion.div
                key={bg.group}
                initial={{ opacity: 0, y: 22 }}
                animate={dossierInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: gi * 0.12, duration: 0.6 }}
                className="group relative border border-ivory/[0.06] bg-charcoal/40 hover:bg-charcoal/60 transition-colors duration-500 p-5 md:p-6"
              >
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-gold/0 via-gold/40 to-gold/0 opacity-40 group-hover:opacity-100 transition-opacity duration-500" />
                <p className="font-mono text-[9px] tracking-[0.4em] text-gold/60 uppercase mb-4 flex items-center gap-2.5">
                  <span className="text-crimson/60">{bg.code}</span>
                  {bg.group}
                  <span className="flex-1 h-px bg-gradient-to-r from-gold/20 to-transparent" />
                </p>
                <dl>
                  {bg.items.map((detail) => {
                    const Icon = detail.icon;
                    return (
                      <div
                        key={detail.label}
                        className="group/row flex items-start justify-between gap-3 py-2.5 border-b border-ivory/[0.05] last:border-b-0 hover:border-gold/20 transition-colors duration-300"
                      >
                        <dt className="font-mono text-[9px] tracking-[0.18em] text-gold/50 uppercase group-hover/row:text-gold/85 transition-colors flex items-center gap-2 pt-0.5 shrink-0">
                          <Icon size={11} className="shrink-0 opacity-70" />
                          {detail.label}
                        </dt>
                        <dd className="font-body text-xs md:text-[13px] text-ivory/90 text-right leading-snug">
                          {detail.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </motion.div>
            ))}
          </div>
        </div>
        </ScrollReveal>

        {/* ═══════════════════════ QUOTE ═══════════════════════ */}
        <ScrollReveal direction="up" delay={0.3}>
        <motion.blockquote
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="relative border border-ivory/[0.06] bg-gradient-to-br from-charcoal/70 via-obsidian/60 to-charcoal/50 px-6 md:px-9 py-6 md:py-8 mb-16 md:mb-24 overflow-hidden"
        >
          <span className="absolute -top-6 left-3 font-display text-[110px] leading-none text-gold/[0.08] select-none pointer-events-none">
            &ldquo;
          </span>
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-gold/0 via-gold/40 to-crimson/30" />
          <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-gold/[0.05] blur-[50px]" />
          <p className="relative font-display text-lg md:text-2xl italic text-ivory/90 leading-snug">
            I never wanted to be the next anyone.
            <span className="text-gradient-gold not-italic font-heading tracking-wide">
              {" "}I wanted to be the first Allu Arjun.
            </span>
          </p>
          <footer className="relative mt-3 font-mono text-[9px] tracking-[0.35em] text-gold/45 uppercase flex items-center gap-2">
            <Quote size={10} className="text-gold/30" />
            — The Icon Star
          </footer>
        </motion.blockquote>
        </ScrollReveal>

        {/* ═══════════════════════ AWARDS ═══════════════════════ */}
        <ScrollReveal direction="up" delay={0.4}>
        <div ref={awardsRef}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={awardsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center mb-10"
          >
            <span className="inline-flex items-center gap-3 mb-4">
              <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
              <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase">
                Honours &amp; Recognition
              </span>
              <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
            </span>
            <h2 className="font-mass text-4xl md:text-5xl lg:text-6xl tracking-wide uppercase text-ivory text-embossed">
              CAREER <span className="text-gradient-gold glow-gold-text">ACHIEVEMENTS</span>
            </h2>
            <p className="mt-3 font-body text-smoke text-sm md:text-base max-w-xl mx-auto">
              50+ awards across two decades — a testament to unmatched versatility and excellence
            </p>
            <div className="mt-5 mx-auto w-40 md:w-56 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 mb-16 md:mb-24">
            {achievements.map((ach, i) => {
              const Icon = ach.icon;
              const isCrimson = ach.accent === "crimson";
              return (
                <motion.div
                  key={ach.title}
                  initial={{ opacity: 0, y: 24 }}
                  animate={awardsInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.2 + i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative h-full bg-charcoal/50 border border-ivory/[0.06] p-5 md:p-6 hover:bg-charcoal/70 transition-all duration-500 overflow-hidden"
                >
                  <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${isCrimson ? "from-crimson/0 via-crimson/60 to-crimson/0" : "from-gold/0 via-gold/60 to-gold/0"} opacity-40 group-hover:opacity-100 transition-opacity duration-500`} />
                  <div className={`absolute -top-10 -right-10 w-28 h-28 rounded-full blur-[45px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 ${isCrimson ? "bg-crimson/10" : "bg-gold/10"}`} />
                  <span className={`inline-flex w-11 h-11 items-center justify-center border transition-all duration-500 mb-4 ${isCrimson ? "border-crimson/25 bg-crimson/5 text-crimson/70 group-hover:border-crimson/50 group-hover:text-crimson" : "border-gold/25 bg-gold/5 text-gold/70 group-hover:border-gold/50 group-hover:text-gold"}`}>
                    <Icon size={17} />
                  </span>
                  <p className={`font-mono text-[8px] tracking-[0.3em] uppercase mb-1.5 ${isCrimson ? "text-crimson/50" : "text-gold/50"}`}>
                    {ach.kicker}
                  </p>
                  <h4 className="font-heading text-sm md:text-[15px] tracking-wide text-ivory uppercase group-hover:text-gold transition-colors">
                    {ach.title}
                  </h4>
                  <p className="font-body text-[11px] md:text-xs text-smoke/85 mt-2 leading-relaxed">
                    {ach.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
        </ScrollReveal>

        {/* ═══════════════════════ CLOSING ═══════════════════════ */}
        <ScrollReveal direction="up" delay={0.5}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="relative border border-ivory/[0.06] bg-obsidian/50 p-6 md:p-9 mb-16 overflow-hidden"
        >
          <span className="absolute top-2 left-2 w-5 h-5 border-t border-l border-gold/25" />
          <span className="absolute bottom-2 right-2 w-5 h-5 border-b border-r border-gold/25" />
          <div className="absolute top-0 right-0 w-44 h-44 bg-gold/[0.04] rounded-full blur-[60px] pointer-events-none" />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h4 className="font-heading text-sm md:text-base tracking-[0.15em] text-ivory uppercase flex items-center gap-2.5 mb-3">
                <span className="w-6 h-px bg-gold/50" />
                Remember the Name
              </h4>
              <p className="font-body text-smoke/75 text-sm md:text-base max-w-lg leading-relaxed">
                Allu Arjun — the Icon Star. {FILM_COUNT} films. {AWARD_COUNT} awards. One legacy.
                The story continues.
              </p>
            </div>
            <Link
              href="/"
              className="shrink-0 group flex items-center gap-2 px-4 py-2.5 border border-gold/20 hover:border-gold/50 transition-all duration-300"
            >
              <span className="font-mono text-[10px] tracking-[0.3em] text-gold/60 group-hover:text-gold uppercase transition-colors">
                Back to Home
              </span>
              <ArrowLeft size={12} className="text-gold/60 group-hover:text-gold group-hover:-translate-x-1 transition-all duration-300" />
            </Link>
          </div>
        </motion.div>
        </ScrollReveal>
      </div>
    </main>
  );
}
