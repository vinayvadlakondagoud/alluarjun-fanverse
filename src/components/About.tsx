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
import { Trophy } from "lucide-react";
import EditorialHeader from "./EditorialHeader";
import SignatureAA from "./SignatureAA";
import { FILM_COUNT } from "@/lib/site";

/* ════════════════════════ DATA ════════════════════════ */

const stats = [
  { value: FILM_COUNT, suffix: "", label: "Feature Films", sub: "2003 - present" },
  { value: 50, suffix: "+", label: "Awards Won", sub: "incl. National Award" },
  { value: 28, suffix: "M+", label: "Followers", sub: "Instagram" },
  { value: 20, suffix: "+", label: "Years of Reign", sub: "and counting" },
];

const identityLines = ["A Force", "A Style Icon", "A Legacy"];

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
    <span className="font-mass text-3xl md:text-4xl leading-none text-ivory tabular-nums">
      {display}
      <span className="text-gold/80">{suffix}</span>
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
    <div className="relative group" style={{ perspective: "1100px" }}>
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
              sizes="(max-width: 1024px) 100vw, 38vw"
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
                <p className="font-mono text-[9px] tracking-[0.3em] text-ivory/70 uppercase">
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
            <p className="font-mono text-[8px] tracking-[0.22em] text-gold/85 uppercase leading-[1.5]">
              National
              <br />
              Film Award
            </p>
            <p className="font-mono text-[7px] tracking-[0.2em] text-ivory/75 uppercase mt-0.5">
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
      className="relative py-20 md:py-28 bg-onyx bg-grain overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* ═══ Cinematic colour grade — gold key, crimson kick, teal counter-grade ═══ */}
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
      </div>

      <EditorialHeader
        chapter="03"
        kicker="The Rise"
        title={
          <>
            THE ICON <span className="text-gold">STAR</span>
          </>
        }
        lede="Two decades. One name. The story of how a producer's son from Chennai became Indian cinema's most-watched phenomenon."
        meta="Profile · est. 2003"
        className="relative z-10"
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10 pt-8 md:pt-12">
        {/* ═══ Career in numbers — hairline editorial band ═══ */}
        <motion.div
          ref={statsRef}
          initial={{ opacity: 0, y: 24 }}
          animate={statsInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="grid grid-cols-2 md:grid-cols-4 border-y border-ivory/10"
        >
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 14 }}
              animate={statsInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.5 }}
              className={`px-1 py-5 md:px-5 md:py-6 border-ivory/10 ${
                i > 0 ? "md:border-l" : ""
              } ${i % 2 === 1 ? "border-l" : ""} ${
                i > 1 ? "border-t md:border-t-0" : ""
              }`}
            >
              <CountUp value={s.value} suffix={s.suffix} play={statsInView} delay={0.2 + i * 0.12} />
              <p className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-ivory/70">
                {s.label}
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-ivory/60 mt-0.5">
                {s.sub}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* ═══ THE EDITORIAL SPREAD — portrait left, story right ═══ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mt-12 md:mt-16">
          <div className="lg:col-span-5">
            <CinematicPortrait inView={isInView} />
          </div>

          {/* Narrative column */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="relative pl-6 md:pl-7">
              <div className="absolute left-0 top-1 bottom-1 w-[2px] bg-gradient-to-b from-gold/60 via-crimson/30 to-transparent" />

              <p className="font-mono text-[10px] tracking-[0.4em] text-ivory/70 uppercase mb-2">
                The Story
              </p>
              <h3 className="font-heading text-2xl md:text-3xl tracking-wide uppercase text-ivory leading-tight">
                The Rise of an Icon
              </h3>

              <p className="mt-5 max-w-[62ch] font-body text-[15px] md:text-base text-ivory/80 leading-relaxed">
                From the son of legendary producer{" "}
                <span className="text-gold">Allu Aravind</span> to Indian cinema&apos;s most
                stylish superstar — Allu Arjun&apos;s journey is a masterclass in
                reinvention. He doesn&apos;t just act. He{" "}
                <span className="text-ivory">owns every frame</span>.
              </p>

              <p className="mt-4 max-w-[62ch] font-body text-[15px] md:text-base text-ivory/70 leading-relaxed">
                Born <span className="text-ivory/90">8 April 1982</span> in Chennai, he belongs
                to the Allu family of Telugu cinema — nephew of megastar{" "}
                <span className="text-ivory/80">Chiranjeevi</span>, grandson of comedian{" "}
                <span className="text-ivory/80">Allu Rama Lingaiah</span>, who appeared in over
                1,000 films. Cinema isn&apos;t just his career; it&apos;s his inheritance.
              </p>

              <p className="mt-4 max-w-[62ch] font-body text-[15px] md:text-base text-ivory/70 leading-relaxed">
                From his lead debut in <span className="text-gold">Gangotri</span> (2003)
                through <span className="text-gold">Arya</span>,{" "}
                <span className="text-gold">Vedam</span> and{" "}
                <span className="text-gold">Ala Vaikunthapurramuloo</span>, to the pan-Indian
                storm of <span className="text-gold">Pushpa</span> — he became the{" "}
                <span className="text-ivory/85">
                  first Telugu actor to win the National Film Award for Best Actor
                </span>
                .
              </p>
            </div>

            {/* ═══ Cinematic pull-quote band ═══ */}
            <motion.blockquote
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.45, duration: 0.8 }}
              className="relative border border-ivory/10 bg-charcoal/35 px-6 md:px-8 py-6 md:py-7 mt-8 overflow-hidden"
            >
              <span className="absolute -top-6 left-3 font-display text-[110px] leading-none text-gold/[0.08] select-none pointer-events-none">
                &ldquo;
              </span>
              <p className="relative font-display text-lg md:text-xl italic text-ivory/85 leading-snug">
                I never wanted to be the next anyone.
                <span className="text-gold not-italic font-heading tracking-wide">
                  {" "}I wanted to be the first Allu Arjun.
                </span>
              </p>
              <footer className="relative mt-3 font-mono text-[10px] tracking-[0.35em] text-gold/80 uppercase">
                — The Icon Star
              </footer>
            </motion.blockquote>

            {/* signature identity line */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pl-6 md:pl-7 mt-6">
              {identityLines.map((word, i) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.55 + i * 0.15, duration: 0.5 }}
                  className="flex items-center gap-3"
                >
                  <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-gold/85">
                    {word}
                  </span>
                  {i < identityLines.length - 1 && (
                    <span className="w-1 h-1 rounded-full bg-crimson/50" />
                  )}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
