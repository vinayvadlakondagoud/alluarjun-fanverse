"use client";

import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import KineticText from "./KineticText";
import TitleCycler from "./TitleCycler";
import ErrorBoundary from "./ErrorBoundary";
import ChapterKicker from "./ChapterKicker";
import ParallaxSection from "./ParallaxSection";
import { InstagramIcon, XIcon, YoutubeIcon } from "./icons/SocialIcons";
import { FILM_COUNT, AWARD_COUNT } from "@/lib/site";

// Three.js scenes are heavy WebGL bundles — load them client-side only,
// after hydration, so they never block the initial render and can't SSR-crash.
const ThreeName = dynamic(() => import("./ThreeName"), { ssr: false });
const SignatureAA3D = dynamic(() => import("./SignatureAA3D"), { ssr: false });

// Deterministic particle data (no Math.random at render time)
const PARTICLES = Array.from({ length: 22 }).map((_, i) => ({
  size: 2 + (i % 4) * 0.8,
  left: ((i * 17 + 5) % 100),
  top: ((i * 23 + 12) % 100),
  drift: 40 + (i % 5) * 20,
  duration: 6 + (i % 4) * 2,
  delay: (i % 6) * 0.7,
  ember: i % 5 === 0,
}));

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "55%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.6 });
  const smy = useSpring(my, { stiffness: 60, damping: 18, mass: 0.6 });

  const handleMouse = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const resetMouse = () => { mx.set(0); my.set(0); };

  const glowX = useTransform(smx, [-0.5, 0.5], [-50, 50]);
  const glowYm = useTransform(smy, [-0.5, 0.5], [-32, 32]);
  const gridRotX = useTransform(smy, [-0.5, 0.5], [63, 57]);
  const gridRotZ = useTransform(smx, [-0.5, 0.5], [-2, 2]);

  return (
    <section
      ref={containerRef}
      id="hero"
      onMouseMove={handleMouse}
      onMouseLeave={resetMouse}
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-obsidian pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      style={{ perspective: "1600px" }}
    >
      {/* ===== CINEMATIC STAGE ===== */}
      <div className="absolute inset-0 z-0">
        {/* RESPONSIVE HERO MEDIA — a different frame for every screen:
            desktop uses the wide hero shot, mobile swaps to a dedicated
            portrait crop via <picture>, exactly like premium tribute sites */}
        <div className="absolute inset-0 overflow-hidden">
          <ParallaxSection speed={0.3} className="absolute -inset-y-[8%] inset-x-0 scale-[1.08]">
            <picture className="relative block h-full w-full">
              {/* A raw <source> bypasses next/image, so this crop is pre-encoded
                  to WebP: 119 KB JPEG -> 35 KB, the single largest mobile win. */}
              <source media="(max-width: 767px)" srcSet="/images/hero-mobile.webp" />
              <Image
                src="/images/hero-bg.jpg"
                alt=""
                fill
                preload
                sizes="100vw"
                /* The portrait is the emotional anchor — it used to be buried
                   under three opaque layers, leaving a flat gradient. It now
                   reads through as a desaturated presence in the smoke, masked
                   to an ellipse so the studio backdrop never becomes a grey box. */
                className="w-full h-full object-cover object-[50%_30%] md:object-center saturate-0 contrast-[1.14] brightness-[0.72] opacity-60 [mask-image:radial-gradient(ellipse_58%_62%_at_50%_38%,black_0%,black_36%,transparent_74%)]"
              />
            </picture>
          </ParallaxSection>
          {/* readability scrim so the WebGL letters stay punchy over the photo */}
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/20 to-obsidian/90" />
        </div>

        {/* deep crimson atmosphere — dark maroon core melting into obsidian,
            so the red letters sit in matching hot light instead of dead black.
            Alpha (not opaque) so the portrait underneath still reads. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 95% 75% at 50% 40%, rgba(43,13,10,0.42) 0%, rgba(28,8,6,0.5) 32%, rgba(16,5,4,0.68) 62%, rgba(6,4,5,0.9) 100%)",
          }}
        />

        {/* smouldering light shafts — angled crimson beams falling across the stage */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              "linear-gradient(115deg, transparent 22%, rgba(232,41,28,0.07) 34%, transparent 46%, rgba(232,41,28,0.05) 58%, transparent 70%), linear-gradient(245deg, transparent 30%, rgba(255,90,60,0.045) 46%, transparent 62%)",
          }}
        />

        {/* spotlight cone from above onto the name — near-white, faint rose */}
        <div
          className="absolute inset-x-0 top-0 h-[75%] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 42% 100% at 50% 0%, rgba(255,235,230,0.08) 0%, rgba(232,41,28,0.035) 55%, transparent 80%)",
          }}
        />

        {/* mouse-tracked colour washes — scarlet core, blood-red kick */}
        <motion.div style={{ x: glowX, y: glowYm }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[80vw] max-w-[1100px] h-[50vh] max-h-[560px] rounded-full bg-[#e8291c]/[0.13] blur-[120px]" />
          <div className="absolute bottom-[12%] left-[10%] sm:left-[16%] w-[50vw] max-w-[420px] aspect-square rounded-full bg-[#8f0d06]/[0.14] blur-[150px]" />
          <div className="absolute top-[8%] right-[6%] sm:right-[12%] w-[45vw] max-w-[360px] aspect-square rounded-full bg-[#ff6a55]/[0.08] blur-[140px]" />
        </motion.div>

        {/* 3D perspective floor grid receding under the letters */}
        <div className="absolute inset-x-0 bottom-0 h-[46%] overflow-hidden [mask-image:linear-gradient(to_top,black_30%,transparent_95%)]">
          <motion.div
            className="absolute -inset-x-[40%] -bottom-[62%] top-0 origin-bottom"
            style={{
              rotateX: gridRotX,
              rotateZ: gridRotZ,
              backgroundImage:
                "linear-gradient(rgba(232,41,28,0.13) 1px, transparent 1px), linear-gradient(90deg, rgba(232,41,28,0.13) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
              transformStyle: "preserve-3d",
            }}
          />
          {/* horizon glow where grid meets darkness */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#e8291c]/[0.07] to-transparent" />
        </div>

        {/* giant ghost monogram watermark, barely-there depth layer */}
        <motion.div
          style={{ x: glowX }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <span className="font-mass text-[46vw] leading-none text-transparent select-none [-webkit-text-stroke:1px_rgba(232,41,28,0.05)]">
            AA
          </span>
        </motion.div>
      </div>

      {/* Floating crimson spark particles */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        {PARTICLES.map((p, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full ${p.ember ? "bg-[#ff5a3c]/40" : "bg-[#e8291c]/30"}`}
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              top: `${p.top}%`,
            }}
            animate={{
              y: [0, -p.drift],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Grain */}
      <div className="absolute inset-0 z-10 bg-grain pointer-events-none" />

      {/* Cinematic bars */}
      <div className="absolute top-0 left-0 w-full h-[12vh] bg-gradient-to-b from-obsidian to-transparent z-30 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-[15vh] bg-gradient-to-t from-obsidian to-transparent z-30 pointer-events-none" />

      {/* Decorative lines */}
      <div className="absolute top-[20%] left-0 w-[200px] h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent z-20" />
      <div className="absolute top-[80%] right-0 w-[200px] h-px bg-gradient-to-l from-transparent via-gold/20 to-transparent z-20" />

      {/* Social icons — fixed top-right */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-40 flex flex-col items-center gap-2 sm:gap-3">
        {[
          { Icon: InstagramIcon, href: "https://www.instagram.com/alluarjun" },
          { Icon: YoutubeIcon, href: "https://www.youtube.com/@alluarjun" },
          { Icon: XIcon, href: "https://x.com/AlluArjun" },
        ].map(({ Icon, href }) => (
          <motion.a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 2.5, duration: 0.6 }}
            className="w-10 h-10 flex items-center justify-center text-gold/30 hover:text-ember transition-colors duration-300 touch-manipulation"
            aria-label={`Follow on ${href.includes("instagram") ? "Instagram" : href.includes("youtube") ? "YouTube" : "X"}`}
          >
            <Icon size={16} />
          </motion.a>
        ))}
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <motion.div
        style={{ y: textY, opacity }}
        className="relative z-40 h-full flex flex-col items-center justify-center text-center px-4"
      >
        {/* Chapter kicker — narrative marker */}
        <ChapterKicker chapter="01" title="The Arrival" />

        {/* Kinetic eyebrow */}
        <KineticText
          text="A FAN TRIBUTE TO"
          className="mb-3 md:mb-5"
        />

        {/* WebGL 3D extruded name — one uniform signature red across BOTH
            words, freestanding letters. Full-width stage, name scaled to ~78%
            of viewport width so it reads bold yet balanced. The canvas is
            decorative, so the page's real heading is the text below it. */}
        <h1 className="sr-only">
          Allu Arjun — The Icon Star
        </h1>
        <div className="w-screen relative">
          <ErrorBoundary
            label="ThreeName"
            fallback={
              <div className="w-full h-[220px] sm:h-[260px] md:h-[350px] lg:h-[410px] flex items-center justify-center">
                <span className="font-mass text-[11vw] md:text-[8vw] lg:text-[7vw] leading-[0.85] tracking-[-0.01em] uppercase whitespace-nowrap text-gradient-ruby glow-red-text">
                  ALLU&nbsp;ARJUN
                </span>
              </div>
            }
          >
            <ThreeName className="w-full h-[220px] sm:h-[260px] md:h-[350px] lg:h-[410px]" />
          </ErrorBoundary>

          {/* AA monogram autograph — real WebGL 3D molten-gold ink,
              signed over the lower-right of the name */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.1, duration: 0.4 }}
            className="absolute -bottom-3 right-2 sm:-bottom-8 sm:right-[6%] md:-bottom-14 md:right-[10%] lg:right-[13%] w-[124px] sm:w-[190px] md:w-[270px] lg:w-[320px] h-[68px] sm:h-[110px] md:h-[150px] lg:h-[175px] pointer-events-none"
            style={{ transform: "rotate(-6deg)" }}
          >
            <ErrorBoundary label="SignatureAA3D">
              <SignatureAA3D delay={2.2} className="w-full h-full" />
            </ErrorBoundary>
          </motion.div>
        </div>

        {/* Rotating screen names — each with its own colour grade */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.6 }}
          className="mt-6 md:mt-8 w-full"
        >
          <TitleCycler />
        </motion.div>

        {/* Tags */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.9 }}
          className="mt-6 md:mt-8 flex flex-wrap justify-center gap-3 md:gap-5"
        >
          {["Actor", "Dancer", "NFA Winner", "Pan-Indian", `${FILM_COUNT} Films`, `${AWARD_COUNT} Awards`].map(
            (tag, i) => (
              <motion.span
                key={tag}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.0 + i * 0.1 }}
                className="text-[10px] md:text-xs font-mono tracking-[0.2em] text-smoke/40 uppercase flex items-center gap-2"
              >
                <span className="w-1 h-1 bg-gold/30 rounded-full" />
                {tag}
              </motion.span>
            )
          )}
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5, duration: 1 }}
          className="mt-10 md:mt-14"
        >
          <p className="font-mono text-[8px] tracking-[0.4em] text-smoke/20 uppercase mb-3">
            Scroll to explore
          </p>
        </motion.div>
      </motion.div>

      {/* Giant ghost birth-year numeral — bottom-left, bleeding off-canvas */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.2, duration: 1.2 }}
        className="pointer-events-none absolute bottom-[-2%] -left-[2%] z-10 select-none"
      >
        <span className="block font-mass leading-none text-transparent [-webkit-text-stroke:1px_rgba(212,168,67,0.08)] text-[34vw] md:text-[22vw]">
          1982
        </span>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-5 h-8 border border-gold/30 rounded-full flex items-start justify-center p-1.5"
        >
          <motion.div className="w-1 h-1.5 bg-gold/50 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}
