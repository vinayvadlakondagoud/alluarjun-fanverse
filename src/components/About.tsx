"use client";

import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  animate,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Trophy,
  Clapperboard,
  Sparkles,
  Music4,
  MapPin,
  Calendar,
  GraduationCap,
  Users,
  Heart,
  Ruler,
  Briefcase,
  Film,
  User,
  Star,
  Baby,
} from "lucide-react";
import dynamic from "next/dynamic";
const ThreeHeading = dynamic(() => import("./ThreeHeading"), { ssr: false });
import ChapterKicker from "./ChapterKicker";
import SignatureAA from "./SignatureAA";

/* ════════════════════════ DATA ════════════════════════ */

const stats = [
  { value: 22, suffix: "", label: "Feature Films", sub: "2003 — present" },
  { value: 50, suffix: "+", label: "Awards Won", sub: "incl. National Award" },
  { value: 28, suffix: "M+", label: "Followers", sub: "Instagram" },
  { value: 20, suffix: "+", label: "Years of Reign", sub: "and counting" },
];

/* Bio details grouped like an official press-kit dossier */
const bioGroups: {
  group: string;
  code: string;
  items: { label: string; value: string; icon: typeof User }[];
}[] = [
  {
    group: "The Person",
    code: "01",
    items: [
      { label: "Full Name", value: "Allu Arjun", icon: User },
      { label: "Born", value: "8 April 1982", icon: Calendar },
      { label: "Birthplace", value: "Chennai, Tamil Nadu", icon: MapPin },
      { label: "Height", value: "5'9\" (175 cm)", icon: Ruler },
      { label: "Education", value: "BBA, MSR College, Hyderabad", icon: GraduationCap },
    ],
  },
  {
    group: "The Craft",
    code: "02",
    items: [
      { label: "Occupation", value: "Actor", icon: Briefcase },
      { label: "Years Active", value: "2003 – Present", icon: Film },
      { label: "Debut (Lead)", value: "Gangotri (2003)", icon: Clapperboard },
      { label: "Breakout", value: "Arya (2004)", icon: Sparkles },
    ],
  },
  {
    group: "The Family",
    code: "03",
    items: [
      { label: "Spouse", value: "Sneha Reddy (m. 2011)", icon: Heart },
      { label: "Children", value: "Ayaan & Arha", icon: Baby },
      { label: "Father", value: "Allu Aravind (Producer)", icon: Users },
      { label: "Uncle", value: "Chiranjeevi (Megastar)", icon: Star },
    ],
  },
];

const achievements = [
  {
    icon: Trophy,
    accent: "gold" as const,
    kicker: "National Honour",
    title: "National Film Award",
    desc: "Best Actor for Vedam (2010) — the first Telugu actor ever to win Best Actor.",
  },
  {
    icon: Clapperboard,
    accent: "crimson" as const,
    kicker: "Two Decades",
    title: "Filmfare Awards South",
    desc: "Multiple Best Actor (Telugu) wins — Parugu, Vedam, Race Gurram, Ala Vaikunthapurramuloo, Pushpa.",
  },
  {
    icon: Sparkles,
    accent: "gold" as const,
    kicker: "Since 2014",
    title: "Forbes Celebrity 100",
    desc: "Featured year after year in Forbes India's Celebrity 100, reflecting pan-Indian cultural influence.",
  },
  {
    icon: Music4,
    accent: "crimson" as const,
    kicker: "The Movement",
    title: "Iconic Dancer",
    desc: "Regarded among Indian cinema's finest dancers — signature freestyle movement and magnetic energy.",
  },
];

const lesserKnownFacts = [
  "Made his first screen appearance as a child artist in Chiranjeevi's Vijetha (1985), at age 3.",
  "His grandfather Allu Rama Lingaiah was a legendary Telugu comedian who acted in over 1,000 films.",
  "Known as \"Bunny\" to close friends and family — a childhood nickname that became a screen identity.",
  "One of the first Telugu stars to embrace a pan-Indian release strategy with the Pushpa franchise.",
  "His Instagram following has crossed 28 million — among the most-followed South Indian actors.",
  "Follows exactly one account on Instagram: his wife, Sneha Reddy.",
  "Runs philanthropy initiatives through his fan community and family trusts.",
  "His dubbed Hindi films on YouTube have collectively amassed billions of views.",
];

/** The arc of the career in four acts. */
const milestones = [
  { year: "1985", label: "First Frame", detail: "Child artist in Vijetha", hot: false },
  { year: "2003", label: "The Debut", detail: "Lead debut with Gangotri", hot: false },
  { year: "2004", label: "The Breakout", detail: "Arya changes everything", hot: false },
  { year: "2021", label: "The Phenomenon", detail: "Pushpa goes pan-India", hot: true },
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
    const controls = animate(0, value, {
      delay,
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [play, value, delay]);

  return (
    <span className="font-mass text-4xl md:text-5xl lg:text-6xl text-gradient-gold leading-none tabular-nums">
      {display}
      <span className="text-ember">{suffix}</span>
    </span>
  );
}

/* ════════════════════ CINEMATIC PORTRAIT ════════════════════
   One clean museum frame: gold hairline, cursor-tracked 3D tilt with
   glass glare, Ken Burns on hover, a single floating National Award
   seal, and an in-image billing caption. Quiet chrome — the face is
   the hero, everything else supports it. */

function CinematicPortrait({ inView }: { inView: boolean }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 120, damping: 16, mass: 0.4 });
  const sry = useSpring(ry, { stiffness: 120, damping: 16, mass: 0.4 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(35);
  const glare = useTransform([gx, gy], (v) => {
    const [x, y] = v as number[];
    return `radial-gradient(circle at ${x}% ${y}%, rgba(245,240,232,0.13), transparent 55%)`;
  });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 8);
    rx.set(-py * 6);
    gx.set(50 + px * 70);
    gy.set(35 + py * 60);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    gx.set(50);
    gy.set(35);
  };

  return (
    <div className="relative group lg:sticky lg:top-28" style={{ perspective: "1100px" }}>
      {/* soft key aura — warms up on hover */}
      <div className="absolute -inset-2 bg-gradient-to-br from-gold/20 via-transparent to-crimson/15 opacity-40 group-hover:opacity-90 transition-opacity duration-700 blur-lg" />

      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
        className="relative"
      >
        {/* single offset ghost frame — depth without clutter */}
        <div
          className="absolute inset-0 border border-gold/15"
          style={{ transform: "translateZ(-18px) translate(10px, 10px)" }}
        />

        {/* THE FRAME */}
        <div className="relative bg-charcoal border border-gold/25 group-hover:border-gold/60 transition-colors duration-700 overflow-hidden shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)]">
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-dark to-charcoal">
            <Image
              src="/images/about-portrait.jpg"
              alt="Allu Arjun — The Icon Star"
              width={800}
              height={1068}
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="w-full h-auto block opacity-95 grayscale-[0.25] contrast-[1.05] group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-[1.05] transition-all duration-[1200ms] ease-out"
            />
            {/* cinematic grade — gold key from below, teal fill from above */}
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent z-10" />
            <div className="absolute inset-0 bg-gradient-to-tr from-gold/10 via-transparent to-[#12495c]/16 opacity-60 group-hover:opacity-100 transition-opacity duration-700 z-10 mix-blend-overlay" />
            {/* cursor-tracked museum-glass glare */}
            <motion.div className="absolute inset-0 z-10 pointer-events-none" style={{ background: glare }} />
            {/* light sweep on hover */}
            <div className="absolute inset-x-0 -top-full h-1/3 bg-gradient-to-b from-transparent via-ivory/[0.06] to-transparent z-10 group-hover:translate-y-[400%] transition-transform duration-[1400ms] ease-out" />

            {/* billing caption — sits on the image like a poster credit */}
            <div className="absolute bottom-0 inset-x-0 z-20 px-6 pb-5 pt-14">
              <p className="font-mono text-[9px] tracking-[0.5em] text-gold/80 uppercase mb-1.5">
                The Icon Star
              </p>
              <p className="font-mass text-3xl md:text-4xl text-ivory uppercase tracking-wide text-embossed leading-none">
                Allu Arjun
              </p>
              <div className="mt-3 flex items-center justify-between gap-4">
                <p className="font-mono text-[8px] md:text-[9px] tracking-[0.3em] text-ivory/50 uppercase">
                  Actor · Dancer · Pan-Indian Phenomenon
                </p>
                <SignatureAA className="w-[62px] h-[30px] shrink-0 opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </div>
          </div>
        </div>

        {/* National Award laurel seal — one floating accent, top-right */}
        <motion.div
          initial={{ opacity: 0, scale: 0.6, rotate: -14 }}
          animate={inView ? { opacity: 1, scale: 1, rotate: 6 } : {}}
          transition={{ delay: 0.8, duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
          className="absolute -top-5 -right-4 md:-right-6 z-30 w-[92px] h-[92px] md:w-[104px] md:h-[104px]"
          style={{ transform: "translateZ(30px)" }}
        >
          <div className="relative w-full h-full rounded-full border border-gold/45 bg-obsidian/95 shadow-[0_0_34px_rgba(212,168,67,0.25)] flex flex-col items-center justify-center text-center backdrop-blur-sm">
            <motion.div
              className="absolute inset-[3px] rounded-full border border-dashed border-gold/25"
              animate={{ rotate: 360 }}
              transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
            />
            <Trophy size={15} className="text-gold mb-1" />
            <p className="font-mono text-[6.5px] md:text-[7px] tracking-[0.22em] text-gold/85 uppercase leading-[1.5]">
              National
              <br />
              Film Award
            </p>
            <p className="font-mono text-[6px] tracking-[0.2em] text-crimson/75 uppercase mt-0.5">
              Best Actor
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* corner brackets — two, not four */}
      <div className="absolute -top-2 -left-2 w-6 h-6 border-t border-l border-gold/30 group-hover:border-gold/60 transition-colors duration-500" />
      <div className="absolute -bottom-2 -right-2 w-6 h-6 border-b border-r border-gold/30 group-hover:border-gold/60 transition-colors duration-500" />
    </div>
  );
}

/* ════════════════════════ SECTION ════════════════════════ */

export default function About() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-60px" });
  const dossierRef = useRef<HTMLDivElement>(null);
  const dossierInView = useInView(dossierRef, { once: true, margin: "-80px" });

  /* scroll-linked parallax for the colour-grade layers */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const gradeY1 = useTransform(scrollYProgress, [0, 1], [90, -110]);
  const gradeY2 = useTransform(scrollYProgress, [0, 1], [-70, 120]);
  const gradeY3 = useTransform(scrollYProgress, [0, 1], [50, -70]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative py-24 md:py-32 bg-onyx bg-grain overflow-hidden"
    >
      <ChapterKicker chapter="03" title="The Rise" ghost="2003" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* ═══ Cinematic colour grade — gold key, crimson kick (echoing the
             red hero name), teal counter-grade — drifting on scroll ═══ */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          style={{ y: gradeY1 }}
          className="absolute top-20 right-0 w-[620px] h-[620px] rounded-full bg-gold/[0.07] blur-[120px]"
        />
        <motion.div
          style={{ y: gradeY2 }}
          className="absolute bottom-16 left-0 w-[480px] h-[480px] rounded-full bg-crimson/[0.06] blur-[120px]"
        />
        <motion.div
          style={{ y: gradeY3 }}
          className="absolute top-[38%] left-[24%] w-[560px] h-[440px] rounded-full bg-[#12495c]/[0.11] blur-[120px]"
        />
        {/* projector cone falling from the top */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[540px]"
          style={{
            background:
              "radial-gradient(ellipse 50% 100% at 50% 0%, rgba(212,168,67,0.05), transparent 70%)",
          }}
        />
        {/* edge vignette keeps the eye centred */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 120% 90% at 50% 45%, transparent 55%, rgba(3,3,4,0.66) 100%)",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        {/* ═══ Section header — WebGL 3D extruded typography ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-14 md:mb-16"
        >
          <span className="inline-flex items-center gap-3 mb-5">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase">
              Profile — Est. 2003
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          <ThreeHeading
            segments={[
              { text: "THE ICON ", tone: "ivory" },
              { text: "STAR", tone: "gold" },
            ]}
            heightClass="h-[80px] md:h-[128px] lg:h-[156px]"
            fallback={
              <h2 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
                THE ICON <span className="text-gradient-gold glow-gold-text">STAR</span>
              </h2>
            }
          />
          <div className="mt-5 mx-auto w-40 md:w-56 divider-3d" />
          <p className="mt-5 font-body text-smoke text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            Two decades. One name. The story of how a producer&apos;s son from Chennai
            became Indian cinema&apos;s most-watched phenomenon.
          </p>
        </motion.div>

        {/* ═══ Career in numbers — hairline editorial band ═══ */}
        <motion.div
          ref={statsRef}
          initial={{ opacity: 0, y: 30 }}
          animate={statsInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="relative mb-16 md:mb-24"
        >
          {/* marquee light strip along the top hairline */}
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

        {/* ═══ THE EDITORIAL SPREAD — portrait left, story right ═══ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <CinematicPortrait inView={isInView} />
          </div>

          {/* Narrative column */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-9"
          >
            {/* chapter heading */}
            <div className="relative pl-6 md:pl-7">
              {/* gold→crimson spine for the narrative block */}
              <div className="absolute left-0 top-1 bottom-1 w-[2px] bg-gradient-to-b from-gold/60 via-crimson/30 to-transparent" />

              <p className="font-mono text-[9px] tracking-[0.45em] text-crimson/60 uppercase mb-2">
                Chapter One
              </p>
              <h3 className="font-heading text-3xl md:text-4xl lg:text-[2.75rem] tracking-wide uppercase text-gradient-gold text-embossed leading-tight">
                The Rise of an Icon
              </h3>

              <p className="mt-5 font-body text-ivory/85 text-base md:text-lg leading-relaxed">
                From the son of legendary producer{" "}
                <span className="text-gold font-medium">Allu Aravind</span> to Indian
                cinema&apos;s most stylish superstar — Allu Arjun&apos;s journey is a
                masterclass in reinvention. He doesn&apos;t just act. He{" "}
                <span className="text-gradient-gold font-semibold">owns every frame</span>.
              </p>

              <p className="mt-4 font-body text-smoke text-sm md:text-base leading-relaxed">
                Born <span className="text-gold">8 April 1982</span> in Chennai, he belongs
                to the prestigious Allu family of Telugu cinema — nephew of megastar{" "}
                <span className="text-ivory font-medium">Chiranjeevi</span>, grandson of
                legendary comedian{" "}
                <span className="text-ivory font-medium">Allu Rama Lingaiah</span>, who
                appeared in over 1,000 films. Cinema isn&apos;t just his career; it&apos;s
                his inheritance.
              </p>

              <p className="mt-4 font-body text-smoke text-sm md:text-base leading-relaxed">
                From his lead debut in <span className="text-gold">Gangotri</span> (2003)
                through <span className="text-gold">Arya</span>,{" "}
                <span className="text-gold">Vedam</span>, and{" "}
                <span className="text-gold">Ala Vaikunthapurramuloo</span>, to the
                pan-Indian storm of the <span className="text-gold">Pushpa</span> franchise
                — he became the{" "}
                <span className="text-ivory font-medium">
                  first Telugu actor to win the National Film Award for Best Actor
                </span>
                , cementing his place among the most versatile actors in Indian cinema.
              </p>
            </div>

            {/* ═══ Cinematic pull-quote band ═══ */}
            <motion.blockquote
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.45, duration: 0.8 }}
              className="relative border-3d bg-gradient-to-br from-charcoal/70 via-obsidian/60 to-charcoal/50 px-6 md:px-9 py-6 md:py-8 overflow-hidden"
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
              <footer className="relative mt-3 font-mono text-[9px] tracking-[0.35em] text-gold/45 uppercase">
                — The Icon Star
              </footer>
            </motion.blockquote>

            {/* signature identity line */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pl-6 md:pl-7">
              {["A Force", "A Style Icon", "A Legacy"].map((word, i) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.55 + i * 0.15, duration: 0.5 }}
                  className="flex items-center gap-3"
                >
                  <span className="font-heading text-sm md:text-base tracking-[0.3em] uppercase text-gradient-gold">
                    {word}
                  </span>
                  {i < 2 && <span className="w-1 h-1 rounded-full bg-crimson/60" />}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ═══ Press-kit dossier — three clean ledger panels, full width ═══ */}
        <div ref={dossierRef} className="mt-16 md:mt-24">
          <p className="font-mono text-[10px] tracking-[0.5em] text-gold/55 uppercase text-center mb-8 flex items-center justify-center gap-3">
            <span className="w-10 h-px bg-gradient-to-r from-transparent to-gold/40" />
            The Dossier
            <span className="w-10 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {bioGroups.map((bg, gi) => (
              <motion.div
                key={bg.group}
                initial={{ opacity: 0, y: 22 }}
                animate={dossierInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: gi * 0.12, duration: 0.6 }}
                className="group relative border-3d bg-charcoal/40 hover:bg-charcoal/60 transition-colors duration-500 p-5 md:p-6"
              >
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-gold/0 via-gold/40 to-gold/0 opacity-40 group-hover:opacity-100 transition-opacity duration-500" />
                {/* group masthead */}
                <p className="font-mono text-[9px] tracking-[0.4em] text-gold/60 uppercase mb-4 flex items-center gap-2.5">
                  <span className="text-crimson/60">{bg.code}</span>
                  {bg.group}
                  <span className="flex-1 h-px bg-gradient-to-r from-gold/20 to-transparent" />
                </p>
                {/* ledger rows */}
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

        {/* ═══ Milestone filmstrip — four acts on a lit rail ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative mt-16 md:mt-24"
          style={{ perspective: "1200px" }}
        >
          <p className="font-mono text-[10px] tracking-[0.5em] text-gold/55 uppercase text-center mb-8 flex items-center justify-center gap-3">
            <span className="w-10 h-px bg-gradient-to-r from-transparent to-gold/40" />
            The Arc — Four Acts
            <span className="w-10 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </p>

          {/* connecting rail that lights up left-to-right */}
          <div className="hidden md:block absolute top-[58%] left-[4%] right-[4%] h-px overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={isInView ? { scaleX: 1 } : {}}
              transition={{ delay: 0.45, duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full origin-left bg-gradient-to-r from-gold/0 via-gold/30 to-crimson/30"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 relative">
            {milestones.map((m, i) => (
              <motion.div
                key={m.year}
                initial={{ opacity: 0, rotateX: 18, y: 24 }}
                animate={isInView ? { opacity: 1, rotateX: 0, y: 0 } : {}}
                transition={{ delay: 0.4 + i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ rotateX: -4, rotateY: 3, translateZ: 14 }}
                className={`group relative border-3d backdrop-blur-sm p-4 md:p-6 overflow-hidden transition-colors duration-500 ${
                  m.hot
                    ? "bg-charcoal/70 hover:border-crimson/40"
                    : "bg-charcoal/60 hover:border-gold/35"
                }`}
                style={{ transformStyle: "preserve-3d" }}
              >
                <span
                  className={`absolute top-3 right-3 font-mono text-[9px] tracking-[0.25em] transition-colors ${
                    m.hot
                      ? "text-crimson/40 group-hover:text-crimson/80"
                      : "text-gold/25 group-hover:text-gold/60"
                  }`}
                >
                  ACT {String(i + 1).padStart(2, "0")}
                </span>
                <div
                  className={`absolute inset-x-0 top-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                    m.hot
                      ? "bg-gradient-to-r from-transparent via-crimson/60 to-transparent"
                      : "bg-gradient-to-r from-transparent via-gold/50 to-transparent"
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-gold/0 via-gold/[0.05] to-gold/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <p
                  className={`font-mass text-3xl md:text-4xl leading-none ${
                    m.hot ? "text-gradient-fire" : "text-gradient-gold"
                  }`}
                >
                  {m.year}
                </p>
                <p className="font-heading text-[11px] md:text-xs tracking-[0.2em] uppercase text-ivory/85 mt-2.5">
                  {m.label}
                </p>
                <p className="font-body text-[10px] md:text-[11px] text-smoke/55 mt-1">
                  {m.detail}
                </p>
                <span
                  className={`hidden md:block absolute top-[58%] -right-[8px] w-[6px] h-[6px] rounded-full transition-all duration-500 last:hidden ${
                    m.hot
                      ? "bg-crimson/40 group-hover:bg-crimson/90"
                      : "bg-gold/30 group-hover:bg-gold/80 group-hover:glow-gold"
                  }`}
                />
                <span className="absolute -bottom-3 -right-2 font-mass text-6xl text-ivory/[0.03] select-none pointer-events-none">
                  {m.year.slice(2)}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ═══ Award plaques — honours row ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-16 md:mt-24"
        >
          <p className="font-mono text-[10px] tracking-[0.5em] text-gold/55 uppercase text-center mb-8 flex items-center justify-center gap-3">
            <span className="w-10 h-px bg-gradient-to-r from-transparent to-gold/40" />
            Honours &amp; Recognition
            <span className="w-10 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5" style={{ perspective: "1100px" }}>
            {achievements.map((ach, i) => {
              const Icon = ach.icon;
              const isCrimson = ach.accent === "crimson";
              return (
                <motion.div
                  key={ach.title}
                  initial={{ opacity: 0, y: 24, rotateX: 12 }}
                  animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
                  transition={{ delay: 0.7 + i * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ rotateX: -4, translateZ: 12 }}
                  className="group relative h-full bg-charcoal/50 border-3d p-5 md:p-6 hover:bg-charcoal/70 transition-all duration-500 overflow-hidden"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${
                      isCrimson
                        ? "from-crimson/0 via-crimson/60 to-crimson/0"
                        : "from-gold/0 via-gold/60 to-gold/0"
                    } opacity-40 group-hover:opacity-100 transition-opacity duration-500`}
                  />
                  <div
                    className={`absolute -top-10 -right-10 w-28 h-28 rounded-full blur-[45px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 ${
                      isCrimson ? "bg-crimson/10" : "bg-gold/10"
                    }`}
                  />
                  <span
                    className={`inline-flex w-11 h-11 items-center justify-center border transition-all duration-500 mb-4 ${
                      isCrimson
                        ? "border-crimson/25 bg-crimson/5 text-crimson/70 group-hover:border-crimson/50 group-hover:text-crimson"
                        : "border-gold/25 bg-gold/5 text-gold/70 group-hover:border-gold/50 group-hover:text-gold"
                    }`}
                  >
                    <Icon size={17} />
                  </span>
                  <p className={`font-mono text-[8px] tracking-[0.3em] uppercase mb-1.5 ${isCrimson ? "text-crimson/50" : "text-gold/50"}`}>
                    {ach.kicker}
                  </p>
                  <h4 className="font-heading text-sm md:text-[15px] tracking-wide text-ivory uppercase group-hover:text-gold transition-colors">
                    {ach.title}
                  </h4>
                  <p className="font-body text-[11px] md:text-xs text-smoke/60 mt-2 leading-relaxed">
                    {ach.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* ═══ Lesser known facts — dossier file ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.9, duration: 0.7 }}
          className="relative border-3d bg-obsidian/50 p-6 md:p-9 overflow-hidden mt-16 md:mt-24"
        >
          <span className="absolute top-2 left-2 w-5 h-5 border-t border-l border-gold/25" />
          <span className="absolute bottom-2 right-2 w-5 h-5 border-b border-r border-gold/25" />
          <div className="absolute top-0 right-0 w-44 h-44 bg-gold/[0.04] rounded-full blur-[60px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-36 h-36 bg-[#12495c]/[0.08] rounded-full blur-[60px] pointer-events-none" />

          <div className="flex items-center justify-between mb-7 gap-4">
            <h4 className="font-heading text-sm md:text-base tracking-[0.15em] text-ivory uppercase flex items-center gap-2.5">
              <span className="w-6 h-px bg-gold/50" />
              Lesser Known Facts
            </h4>
            <span className="font-mono text-[8px] tracking-[0.3em] text-gold/35 uppercase border border-gold/15 px-2.5 py-1">
              Fan Dossier — 08
            </span>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
            {lesserKnownFacts.map((fact, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 1 + i * 0.05, duration: 0.4 }}
                className="text-xs md:text-[13px] text-smoke/60 font-body leading-relaxed flex items-start gap-3 group"
              >
                <span className="font-mono text-[9px] text-crimson/45 group-hover:text-crimson/85 transition-colors mt-[2px] shrink-0 tracking-wider">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="group-hover:text-smoke/90 transition-colors">{fact}</span>
              </motion.li>
            ))}
          </ul>

          {/* signature sign-off anchoring the dossier */}
          <div className="mt-9 flex items-end justify-between gap-6">
            <p className="font-mono text-[9px] tracking-[0.35em] text-smoke/30 uppercase">
              Remember the name.
            </p>
            <SignatureAA className="w-[130px] md:w-[170px] h-[62px] md:h-[80px] opacity-90" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
