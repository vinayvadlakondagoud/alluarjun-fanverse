"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect, Fragment } from "react";
import { createPortal } from "react-dom";
import GodzillaPoster from "./GodzillaPoster";
import dynamic from "next/dynamic";
import { useMediaQuery } from "@/lib/useMediaQuery";
const ThreeGodzillaExhibit = dynamic(() => import("./ThreeGodzillaExhibit"), { ssr: false });
import ChapterKicker from "./ChapterKicker";

/** The 3D statue needs the left column, which only exists from `lg` up. */
const STAGE_3D_QUERY = "(min-width: 1024px) and (pointer: fine)";

/* ── Deterministic background fire embers ───────────────────────────────── */
const BG_EMBERS = Array.from({ length: 40 }).map((_, i) => ({
  size: 2 + (i % 6) * 1,
  left: (i * 2.6 + 2) % 100,
  bottom: (i * 1.5 + 1) % 45,
  drift: -90 - (i % 7) * 22,
  driftX: (i % 5 - 2) * 18,
  duration: 1.8 + (i % 6) * 0.6,
  delay: (i % 8) * 0.25,
  hue: i % 3,
}));

/* ── Dorsal spine data — jagged ridges rising from bottom ───────────────── */
const SPINES = [
  { left: "3%", h: 90, w: 22, skew: -8 },
  { left: "7%", h: 130, w: 26, skew: -5 },
  { left: "12%", h: 170, w: 30, skew: -3 },
  { left: "18%", h: 210, w: 34, skew: 0 },
  { left: "24%", h: 240, w: 36, skew: 2 },
  { left: "30%", h: 220, w: 32, skew: 5 },
  { left: "35%", h: 180, w: 28, skew: 8 },
  { left: "40%", h: 140, w: 24, skew: 10 },
  { left: "44%", h: 100, w: 20, skew: 12 },
];

/* Legacy CSS monster — retained but unused now the real artwork drives the
   scene via GodzillaStage. Kept for reference / quick rollback. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function MonsterBackground({ isHovered }: { isHovered: boolean }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Deep ominous atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 110% 85% at 30% 55%, #1c0705 0%, #130504 25%, #0a0304 50%, #050406 100%)",
        }}
      />

      {/* ═══ GODZILLA BODY MASS — massive dark shape on the left ═══ */}
      <motion.div
        initial={{ opacity: 0, x: -60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute left-0 bottom-0 w-[42%] h-full pointer-events-none"
      >
        {/* Main body — dark mass */}
        <div
          className="absolute bottom-0 left-0 w-full h-[75%]"
          style={{
            background: "linear-gradient(135deg, #0d0504 0%, #080303 40%, #050202 100%)",
            clipPath: "polygon(0% 100%, 0% 15%, 8% 5%, 18% 0%, 30% 8%, 40% 20%, 50% 35%, 60% 45%, 70% 55%, 80% 65%, 100% 100%)",
          }}
        />
        {/* Body rim glow — fiery edge */}
        <div
          className="absolute bottom-0 left-0 w-full h-[75%]"
          style={{
            background: "linear-gradient(135deg, transparent 0%, transparent 70%, rgba(232,76,61,0.15) 85%, rgba(255,90,60,0.08) 100%)",
            clipPath: "polygon(0% 100%, 0% 15%, 8% 5%, 18% 0%, 30% 8%, 40% 20%, 50% 35%, 60% 45%, 70% 55%, 80% 65%, 100% 100%)",
          }}
        />

        {/* Head mass — top left */}
        <div
          className="absolute top-[8%] left-[2%] w-[35%] h-[25%]"
          style={{
            background: "#0a0403",
            clipPath: "polygon(0% 80%, 10% 30%, 30% 0%, 60% 10%, 80% 40%, 100% 70%, 90% 100%)",
          }}
        />

        {/* ═══ EYES — fierce glowing ember pair ═══ */}
        <motion.div
          animate={{
            opacity: [0.6, 1, 0.6],
            boxShadow: [
              "0 0 15px 5px rgba(232,76,61,0.4), 0 0 40px 10px rgba(255,90,60,0.2)",
              "0 0 20px 8px rgba(232,76,61,0.6), 0 0 50px 15px rgba(255,90,60,0.3)",
              "0 0 15px 5px rgba(232,76,61,0.4), 0 0 40px 10px rgba(255,90,60,0.2)",
            ],
          }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[18%] left-[18%] w-3 h-3 rounded-full bg-[#e84c3d]"
          style={{ boxShadow: "0 0 15px 5px rgba(232,76,61,0.4), 0 0 40px 10px rgba(255,90,60,0.2)" }}
        />
        <motion.div
          animate={{
            opacity: [0.6, 1, 0.6],
            boxShadow: [
              "0 0 15px 5px rgba(232,76,61,0.4), 0 0 40px 10px rgba(255,90,60,0.2)",
              "0 0 20px 8px rgba(232,76,61,0.6), 0 0 50px 15px rgba(255,90,60,0.3)",
              "0 0 15px 5px rgba(232,76,61,0.4), 0 0 40px 10px rgba(255,90,60,0.2)",
            ],
          }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          className="absolute top-[16%] left-[26%] w-3 h-3 rounded-full bg-[#e84c3d]"
          style={{ boxShadow: "0 0 15px 5px rgba(232,76,61,0.4), 0 0 40px 10px rgba(255,90,60,0.2)" }}
        />
        {/* Eye inner bright core */}
        <div className="absolute top-[18.5%] left-[18.5%] w-1.5 h-1.5 rounded-full bg-[#ff5a3c]" />
        <div className="absolute top-[16.5%] left-[26.5%] w-1.5 h-1.5 rounded-full bg-[#ff5a3c]" />

        {/* Mouth — fiery breath line */}
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3], scaleX: [1, 1.15, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[28%] left-[3%] w-[18%] h-[3px] origin-left"
          style={{
            background: "linear-gradient(to right, rgba(255,90,60,0.8), rgba(232,76,61,0.4), transparent)",
            boxShadow: "0 0 12px 3px rgba(255,90,60,0.3)",
          }}
        />
      </motion.div>

      {/* ═══ DORSAL SPINES — jagged ridges rising from bottom ═══ */}
      {SPINES.map((spine, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 + i * 0.08 }}
          className="absolute bottom-0 pointer-events-none"
          style={{
            left: spine.left,
            width: spine.w,
            height: spine.h,
            transform: `skewX(${spine.skew}deg)`,
          }}
        >
          {/* Spine body — dark triangular */}
          <div
            className="absolute bottom-0 left-0 w-full h-full"
            style={{
              background: "linear-gradient(to top, #0d0504 0%, #080303 60%, transparent 100%)",
              clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
            }}
          />
          {/* Spine fiery edge glow */}
          <motion.div
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 1.5 + i * 0.2, repeat: Infinity, ease: "easeInOut", delay: i * 0.12 }}
            className="absolute bottom-0 left-0 w-full h-full"
            style={{
              background: "linear-gradient(to top, rgba(255,90,60,0.25) 0%, rgba(232,76,61,0.1) 50%, transparent 100%)",
              clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
            }}
          />
          {/* Spine tip glow */}
          <motion.div
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 1.8 + i * 0.15, repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }}
            className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#ff5a3c]"
            style={{ boxShadow: "0 0 8px 3px rgba(255,90,60,0.4)" }}
          />
        </motion.div>
      ))}

      {/* ═══ GROUND FIRE — intense ember ridge ═══ */}
      <div
        className="absolute bottom-0 left-0 w-full h-48"
        style={{
          background:
            "linear-gradient(to top, rgba(255,90,60,0.25) 0%, rgba(232,76,61,0.12) 20%, rgba(212,168,67,0.05) 45%, transparent 100%)",
        }}
      />

      {/* ═══ RISING FIRE EMBERS ═══ */}
      {BG_EMBERS.slice(0, 20).map((p, i) => {
        const colors = ["#ff5a3c", "#d4a843", "#ff9a44"];
        return (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              bottom: `${p.bottom}%`,
              background: colors[p.hue],
              boxShadow: `0 0 ${p.size * 2}px ${colors[p.hue]}88, 0 0 ${p.size * 4}px ${colors[p.hue]}44`,
            }}
            animate={{
              y: [0, p.drift],
              x: [0, p.driftX],
              opacity: [0.15, 0.9, 0],
              scale: [0.5, 1.1, 0.2],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeOut",
            }}
          />
        );
      })}
      <div className="hidden sm:block">
        {BG_EMBERS.slice(20).map((p, i) => {
          const colors = ["#ff5a3c", "#d4a843", "#ff9a44"];
          return (
            <motion.div
              key={i + 20}
              className="absolute rounded-full"
              style={{
                width: p.size,
                height: p.size,
                left: `${p.left}%`,
                bottom: `${p.bottom}%`,
                background: colors[p.hue],
                boxShadow: `0 0 ${p.size * 2}px ${colors[p.hue]}88, 0 0 ${p.size * 4}px ${colors[p.hue]}44`,
              }}
              animate={{
                y: [0, p.drift],
                x: [0, p.driftX],
                opacity: [0.15, 0.9, 0],
                scale: [0.5, 1.1, 0.2],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
                ease: "easeOut",
              }}
            />
          );
        })}
      </div>

      {/* ═══ SMOKE WISPS ═══ */}
      <motion.div
        animate={{ x: ["-8%", "8%"] }}
        transition={{ duration: 14, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        className="absolute bottom-[6%] left-0 w-full h-52 opacity-[0.08]"
        style={{
          background:
            "linear-gradient(90deg, transparent 5%, rgba(232,76,61,0.4) 25%, transparent 45%, rgba(212,168,67,0.3) 65%, transparent 85%)",
          filter: "blur(25px)",
        }}
      />

      {/* ═══ FIRE BLOOM — bottom right ═══ */}
      <motion.div
        animate={{ opacity: isHovered ? 0.4 : 0.15 }}
        transition={{ duration: 0.8 }}
        className="absolute bottom-0 right-0 w-[40%] h-[50%]"
        style={{
          background:
            "radial-gradient(ellipse at 80% 85%, rgba(255,90,60,0.35) 0%, rgba(232,76,61,0.15) 30%, transparent 65%)",
        }}
      />

      {/* ═══ HEAT DISTORTION ═══ */}
      <motion.div
        animate={{ opacity: [0.03, 0.08, 0.03] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[25%] left-0 w-full h-24"
        style={{
          background:
            "linear-gradient(90deg, transparent 10%, rgba(255,154,68,0.15) 30%, transparent 50%, rgba(255,90,60,0.1) 70%, transparent 90%)",
          filter: "blur(18px)",
        }}
      />

      {/* ═══ TOP DARKNESS VIGNETTE ═══ */}
      <div
        className="absolute inset-x-0 top-0 h-[20%]"
        style={{
          background: "linear-gradient(to bottom, #050406 0%, transparent 100%)",
        }}
      />
    </div>
  );
}

const releases = [
  {
    title: "Raaka (AA22 x A6)",
    director: "Atlee",
    status: "In Production",
    // No officially announced date. The old hard-coded 2027-12-31 read as a
    // confirmed release; the makers have only signalled a 2027 window.
    releaseDate: null,
    releaseWindow: "Expected 2027",
    description: "A massive pan-Indian sci-fi epic by Atlee. Allu Arjun reportedly plays a triple role in one of his most ambitious performances. Produced by Sun Pictures.",
  },
  {
    title: "AA23 x Lokesh Kanagaraj",
    director: "Lokesh Kanagaraj",
    status: "Confirmed",
    releaseDate: null,
    releaseWindow: "Date TBA",
    description: "First collaboration with Lokesh Kanagaraj (Kaithi, Vikram, Leo). A gritty pan-Indian action thriller by Mythri Movie Makers. Music by Anirudh Ravichander.",
  },
];

function CountdownRing({ days }: { days: number; hours: number; minutes: number; seconds: number }) {
  const total = 365;
  const progress = days / total;

  return (
    <div className="relative w-44 h-44 md:w-56 md:h-56">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
        {/* Track */}
        <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(212,168,67,0.06)" strokeWidth="3" />
        {/* Glow track */}
        <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(212,168,67,0.02)" strokeWidth="14" />
        {/* Progress */}
        <circle
          cx="100" cy="100" r="88" fill="none"
          stroke="url(#countdownGrad)" strokeWidth="4"
          strokeDasharray={`${2 * Math.PI * 88}`}
          strokeDashoffset={`${2 * Math.PI * 88 * (1 - progress)}`}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
        {/* Glow effect */}
        <circle
          cx="100" cy="100" r="88" fill="none"
          stroke="url(#countdownGrad)" strokeWidth="8"
          strokeDasharray={`${2 * Math.PI * 88}`}
          strokeDashoffset={`${2 * Math.PI * 88 * (1 - progress)}`}
          strokeLinecap="round"
          opacity="0.15"
          className="blur-md"
        />
        <defs>
          <linearGradient id="countdownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d4a843" />
            <stop offset="50%" stopColor="#f5e6c8" />
            <stop offset="100%" stopColor="#d4a843" />
          </linearGradient>
        </defs>
      </svg>

      {/* Center content */}
      <div aria-live="polite" aria-atomic="true" className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-center">
          <span className="block font-mono text-[7px] tracking-[0.45em] text-gold/35 uppercase mb-1.5">
            T&#8202;&minus;&#8202;Minus
          </span>
          <span className="font-mass text-4xl md:text-[52px] text-gradient-gold glow-gold-text leading-none tracking-tight">
            {days}
          </span>
          <span className="block font-mono text-[8px] tracking-[0.45em] text-gold/35 uppercase mt-1.5">
            Days
          </span>
        </div>
      </div>

      {/* Rotating ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold shadow-[0_0_6px_rgba(212,168,67,0.6)]" />
      </motion.div>
    </div>
  );
}

const pad2 = (n: number) => String(Math.max(0, n)).padStart(2, "0");

/* Premium launch-console time tiles — DAYS : HRS : MIN : SEC */
function TimeTiles({ days, hours, minutes, seconds }: { days: number; hours: number; minutes: number; seconds: number }) {
  const items = [
    { label: "Days", value: days > 99 ? String(days) : pad2(days) },
    { label: "Hrs", value: pad2(hours) },
    { label: "Min", value: pad2(minutes) },
    { label: "Sec", value: pad2(seconds) },
  ];
  return (
    <div aria-live="polite" aria-atomic="true" className="flex items-stretch gap-2 sm:gap-3">
      {items.map((it, i) => (
        <Fragment key={it.label}>
          <div className="group/tile relative flex-1 min-w-[60px] px-2.5 py-3.5 text-center bg-obsidian/70 border border-gold/10 overflow-hidden hover:border-gold/20 transition-colors duration-500">
            <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/10 to-transparent" />
            <span
              className="block font-mono font-bold text-2xl md:text-[30px] leading-none text-gradient-gold group-hover/tile:text-[#ff9a44] transition-colors duration-400"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {it.value}
            </span>
            <span className="block font-mono text-[7px] tracking-[0.4em] text-smoke/80 uppercase mt-2.5">
              {it.label}
            </span>
          </div>
          {i < 3 && <span className="self-center font-mass text-xl text-gold/20">:</span>}
        </Fragment>
      ))}
    </div>
  );
}

export default function MassEntryCountdown() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [selectedRelease, setSelectedRelease] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [stageReady, setStageReady] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  /* Phones never get the inline 3D exhibit: it costs a WebGL context plus the
     GLB model, and the poster still is indistinguishable at this size. They can
     still open the real thing on demand via the "Inspect the beast" button,
     which lazy-loads the same exhibit into a full-screen viewer.

     The inline statue is gated at `lg`, not at the hero's 768 px. The console
     only leaves the left column free from 1024 px up; below that the card spans
     the full width and the animal — 11.5 units nose-to-tail — would be framed
     behind it at a third of the section's height. The poster crops full-bleed
     instead, which is the better composition there. */
  const showWebGL = useMediaQuery(STAGE_3D_QUERY);
  const stage3d = stageReady && showWebGL;

  const target = releases[selectedRelease];

  /* The kaiju is expensive: a 1.85 MB GLB plus the fallback artwork. This
     section sits ~40,000 px down the page, so neither belongs in the initial
     payload — mount it when the visitor gets within a screen of it. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || stageReady) return;
    if (typeof IntersectionObserver === "undefined") {
      setStageReady(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStageReady(true);
          io.disconnect();
        }
      },
      { rootMargin: "700px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [stageReady]);

  useEffect(() => {
    if (!target.releaseDate) {
      return;
    }

    const tick = () => {
      const diff = new Date(target.releaseDate!).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  /* Full-screen 3D viewer: close on Escape and keep the page behind it still. */
  useEffect(() => {
    if (!viewerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setViewerOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [viewerOpen]);

  const statusColors: Record<string, string> = {
    "Confirmed": "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    "In Production": "bg-amber-500/15 text-amber-400 border-amber-500/30",
    "Announced": "bg-blue-500/15 text-blue-400 border-blue-500/30",
    "Rumored": "bg-smoke/10 text-smoke/85 border-smoke/20",
  };

  return (
    <section
      ref={sectionRef}
      id="countdown"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative overflow-hidden bg-grain py-20 md:py-32"
      style={{ perspective: "1200px" }}
    >
      <ChapterKicker chapter="09" title="The Mass Entry" ghost="2027" tone="crimson" width="6xl" />

      {/* Base atmosphere. On every width the section sits on the same
          charcoal-to-ember falloff, so the chapter never changes colour when
          the 3D stage swaps in or out. */}
      <div
        aria-hidden
        className="absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 120% 95% at 32% 56%, #200806 0%, #140504 30%, #0a0304 58%, #050406 100%)",
        }}
      />

      {/* Real 3D kaiju statue — Godzilla (2014) by Pumpkin (CC-BY). From `lg`
          it is the section's own backdrop, behind the console. Below that the
          console spans the full width, so the animal gets its own framed plate
          in the flow instead of being cropped behind the type. The still is a
          capture of this exact scene, so the creature is identical either way.
          Deferred mount: see the observer above. */}
      <div className="absolute inset-0 z-0 hidden lg:block" aria-hidden>
        {stage3d ? (
          <ThreeGodzillaExhibit fallback={<GodzillaPoster />} />
        ) : stageReady ? (
          <GodzillaPoster />
        ) : null}
      </div>

      <div className="max-w-6xl mx-auto px-6 lg:px-10 relative z-10">
        {/* Header — extra breathing room */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-8 md:mb-20"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={isInView ? { width: "100%" } : {}}
            transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
            className="h-px max-w-[160px] mx-auto mb-6 bg-gradient-to-r from-transparent via-gold/30 to-transparent"
          />
          <span className="font-mono text-[9px] tracking-[0.55em] text-gold/40 uppercase inline-flex items-center gap-4 mb-5">
            <span className="w-6 h-px bg-gold/20" />
            Next Mass Entry
            <span className="w-6 h-px bg-gold/20" />
          </span>
          <h2 className="font-mass text-[clamp(1.75rem,8vw,2.75rem)] sm:text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory leading-none text-balance">
            COUNTDOWN{" "}
            <span
              className="text-gradient-fire glow-ember-text transition-all duration-700"
              style={{
                filter: isHovered ? "drop-shadow(0 0 24px rgba(255,90,60,0.6)) drop-shadow(0 0 60px rgba(255,60,30,0.3))" : "none",
                WebkitTextStroke: isHovered ? "1px rgba(255,90,60,0.3)" : "0px transparent",
              }}
            >
              ZONE
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-[24rem] font-mono text-[9px] tracking-[0.24em] leading-relaxed text-smoke/85 uppercase sm:max-w-none">
            The next mass entry is loading — stay ready
          </p>
          <motion.p
            className="mt-3 hidden font-mono text-[7px] tracking-[0.45em] uppercase text-[#ff9a44]/50 lg:block"
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          >
            · hover to awaken the beast ·
          </motion.p>
        </motion.div>

        {/* Exhibit plate — phones and tablets. The console owns the full width
            below `lg`, so the kaiju gets its own framed plate instead of a
            background crop fighting the headline. Tapping it opens the real
            GLB in a full-screen viewer; the plate itself is a ~45 KB still. */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mb-10 lg:hidden"
        >
          <div className="relative overflow-hidden border border-gold/15 bg-obsidian shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
            <div className="group relative aspect-[4/5] sm:aspect-[16/10]">
              {stageReady ? (
                <GodzillaPoster variant="card" />
              ) : (
                <div className="absolute inset-0 animate-pulse bg-charcoal/25" />
              )}

              {/* One target for the whole plate. A 10 px-tall pill is a poor
                  thumb target, and a small button parked in the bottom-right
                  corner sat directly under the floating "back to top" control. */}
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                aria-haspopup="dialog"
                aria-label="Inspect the Godzilla 3D exhibit"
                className="absolute inset-0 z-10 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold/60"
              />

              <span className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-2 border border-gold/20 bg-obsidian/70 px-2.5 py-1.5 font-mono text-[8px] tracking-[0.3em] uppercase text-gold/75 backdrop-blur-sm">
                <span
                  aria-hidden
                  className="h-1 w-1 rounded-full bg-[#ff5a3c]"
                  style={{ boxShadow: "0 0 6px 2px rgba(255,90,60,0.5)" }}
                />
                3D exhibit
              </span>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2.5 bg-gradient-to-t from-obsidian via-obsidian/80 to-transparent px-3 pb-3.5 pt-16">
                <span className="inline-flex min-h-9 items-center gap-2 border border-gold/30 bg-obsidian/70 px-4 py-2 font-mono text-[9px] tracking-[0.28em] uppercase text-gold/90 backdrop-blur-sm transition-colors duration-300 group-hover:border-gold/60 group-hover:text-gold">
                  Inspect in 3D
                  <span aria-hidden className="text-[12px] leading-none">↗</span>
                </span>
                <p className="font-mono text-[8px] tracking-[0.14em] uppercase text-smoke/65">
                  <a
                    href="https://sketchfab.com/3d-models/godzilla-ca862e19cad04f95af49263405ee04dd"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pointer-events-auto underline decoration-smoke/25 underline-offset-2 transition-colors hover:text-gold/80"
                  >
                    Godzilla (2014) by Pumpkin
                  </a>{" "}
                  · CC BY 4.0
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Launch console — weighted to the right so the beast owns the left */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-7 lg:col-start-6 relative"
          >
            {/* targeting corner brackets — refined premium look */}
            <span aria-hidden className="pointer-events-none absolute -top-3 -left-3 w-9 h-9 border-t border-l border-gold/20" />
            <span aria-hidden className="pointer-events-none absolute -bottom-3 -right-3 w-9 h-9 border-b border-r border-gold/20" />
            <span aria-hidden className="pointer-events-none absolute top-3 left-3 w-2 h-px bg-gold/15" />
            <span aria-hidden className="pointer-events-none absolute top-3 left-3 w-px h-2 bg-gold/15" />
            <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 w-2 h-px bg-gold/15" />
            <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 w-px h-2 bg-gold/15" />

            <div
              className="relative border border-gold/20 bg-gradient-to-br from-obsidian/95 via-[#0a0808]/90 to-obsidian/96 backdrop-blur-sm p-7 md:p-9"
              style={{ boxShadow: "0 25px 80px -18px rgba(0,0,0,0.95), 0 0 0 1px rgba(212,168,67,0.06) inset, 0 1px 0 rgba(212,168,67,0.1) inset, 0 0 80px rgba(255,70,40,0.04)" }}
            >
              {/* console header row: status + release tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-5 border-b border-gold/12">
                <div className="flex items-center gap-3">
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full bg-[#ff5a3c]"
                    style={{ boxShadow: "0 0 8px 2px rgba(255,90,60,0.6)" }}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <span className="font-mono text-[10px] tracking-[0.45em] text-gold/45 uppercase">Launch Console</span>
                  <span className="hidden sm:inline font-mono text-[7px] tracking-[0.4em] text-smoke/15 uppercase ml-1">v2.0</span>
                </div>
                <div className="flex gap-2">
                  {releases.map((r, i) => (
                    <button
                      key={r.title}
                      onClick={() => setSelectedRelease(i)}
                      className={`px-4 py-2.5 min-h-11 font-mono text-[10px] tracking-[0.25em] uppercase border transition-all duration-500 relative ${
                        selectedRelease === i
                          ? "border-gold/50 text-gold bg-gradient-to-b from-gold/8 to-gold/2 shadow-[inset_0_1px_0_rgba(212,168,67,0.12)]"
                          : "border-charcoal/60 text-smoke/80 hover:border-gold/25 hover:text-smoke/85 bg-charcoal/20 hover:bg-charcoal/40"
                      }`}
                      style={selectedRelease === i ? { boxShadow: "inset 0 1px 0 rgba(212,168,67,0.12), 0 0 20px rgba(212,168,67,0.04)" } : {}}
                    >
                      {selectedRelease === i && (
                        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
                      )}
                      {r.title.split(/[(x]/i)[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              {/* ring + release dossier */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 md:gap-8">
                <div className="relative shrink-0">
                  <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full pointer-events-none transition-opacity duration-700"
                    style={{
                      opacity: isHovered ? 0.35 : 0.1,
                      background: "radial-gradient(circle, rgba(255,90,60,0.22) 0%, rgba(212,168,67,0.1) 40%, transparent 70%)",
                      filter: "blur(28px)",
                    }}
                  />
                  {target.releaseDate ? (
                    <CountdownRing {...timeLeft} />
                  ) : (
                    <div className="w-40 h-40 md:w-52 md:h-52 rounded-full border border-gold/20 flex items-center justify-center bg-charcoal/40">
                      <div className="text-center px-4">
                        <span className="font-mass text-3xl text-gold/70">
                          {target.releaseWindow.match(/\d{4}/)?.[0] ?? "TBA"}
                        </span>
                        <span className="block font-mono text-[10px] tracking-[0.25em] text-smoke/85 uppercase mt-1.5">
                          {target.releaseWindow.match(/\d{4}/) ? "Expected" : "Date TBA"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 text-center sm:text-left space-y-3.5">
                  <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2.5">
                    <span className={`inline-block px-2.5 py-0.5 text-[8px] font-mono tracking-[0.25em] uppercase border ${statusColors[target.status] || statusColors["Rumored"]}`}>
                      {target.status}
                    </span>
                    {target.releaseDate ? (
                      <span className="font-mono text-[9px] tracking-[0.3em] text-smoke/85 uppercase">
                        Est. {new Date(target.releaseDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    ) : (
                      <span className="font-mono text-[9px] tracking-[0.3em] text-smoke/85 uppercase">
                        {target.releaseWindow}
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading text-[22px] md:text-[28px] tracking-wide uppercase text-ivory leading-tight">
                    {target.title}
                  </h3>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-x-6 gap-y-1 text-smoke/80 font-mono text-[9px] tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-px bg-gold/20" />
                      <span>Director · <span className="text-ivory/50">{target.director}</span></span>
                    </span>
                  </div>
                  <div className="h-px bg-gradient-to-r from-gold/10 via-gold/5 to-transparent max-w-[180px] mx-auto sm:mx-0" />
                  <p className="text-smoke/85 text-[12px] md:text-[13px] leading-relaxed tracking-wide max-w-[520px] mx-auto sm:mx-0">
                    {target.description}
                  </p>
                </div>
              </div>

              {/* big countdown tiles */}
              <div className="mt-7">
                {target.releaseDate ? (
                  <TimeTiles {...timeLeft} />
                ) : (
                  <div className="border border-dashed border-gold/15 bg-obsidian/30 px-4 py-4 text-center">
                    <p className="font-mono text-[11px] tracking-[0.3em] text-gold/75 uppercase">
                      {target.releaseWindow}
                    </p>
                    <p className="mt-2 text-[12px] text-smoke/70 leading-relaxed max-w-[440px] mx-auto">
                      No official release date has been announced. This is the
                      makers&apos; public window, not a locked date.
                    </p>
                  </div>
                )}
              </div>

              {/* Notify Me button with gold ripple */}
              {target.releaseDate && (
                <div className="mt-7 flex justify-center sm:justify-start">
                  <button
                    onClick={() => {
                      const btn = document.createElement("div");
                      btn.className = "ripple-effect";
                      const el = document.activeElement as HTMLElement;
                      if (el) el.appendChild(btn);
                      setTimeout(() => btn.remove(), 600);
                    }}
                    className="relative overflow-hidden inline-flex items-center gap-2.5 px-7 py-3.5 border border-gold/25 text-gold font-mono text-[10px] tracking-[0.25em] uppercase hover:border-[#ff5a3c]/40 hover:text-[#ff9a44] transition-all duration-500 group bg-gradient-to-r from-gold/5 to-transparent"
                    style={{ animation: "none" }}
                  >
                    <span className="relative z-10">Notify Me</span>
                    <svg
                      width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                      className="relative z-10 group-hover:animate-pulse"
                    >
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    <span
                      className="absolute inset-0 bg-gradient-to-r from-[#ff5a3c]/0 via-[#ff5a3c]/15 to-[#d4a843]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      aria-hidden
                    />
                    <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-gradient-to-r from-[#ff5a3c] via-[#d4a843] to-transparent group-hover:w-full transition-all duration-700 pointer-events-none" />
                  </button>
                </div>
              )}
            </div>
            <p className="mt-4 hidden justify-end text-center font-mono text-[9px] tracking-[0.18em] uppercase text-smoke/55 lg:flex">
              3D model ·{" "}
              <a
                href="https://sketchfab.com/3d-models/godzilla-ca862e19cad04f95af49263405ee04dd"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-smoke/20 underline-offset-2 hover:text-gold/70 transition-colors"
              >
                Godzilla (2014) by Pumpkin
              </a>{" "}
              · CC BY 4.0
            </p>
          </motion.div>
        </div>
      </div>

      {/* Full-screen exhibit for phones and tablets: the real GLB, loaded only
          on demand, so the initial payload stays poster-only. */}
      {viewerOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Godzilla 3D exhibit"
            className="fixed inset-0 z-[300] bg-obsidian"
          >
            <ThreeGodzillaExhibit fallback={<GodzillaPoster />} />

            {/* Chrome. The exhibit's own top 17 % is reserved for the crest, so
                the plate's title lives there instead of over the animal. */}
            <div className="absolute left-4 top-4 z-20 max-w-[62%] pointer-events-none">
              <p className="font-mono text-[9px] tracking-[0.4em] uppercase text-[#ff9a44]/75">
                3D exhibit
              </p>
              <p className="mt-1.5 font-mass text-lg leading-none uppercase tracking-wide text-ivory/90">
                Godzilla <span className="text-ivory/45">(2014)</span>
              </p>
              <p className="mt-2 font-mono text-[8px] tracking-[0.16em] uppercase text-smoke/60">
                <a
                  href="https://sketchfab.com/3d-models/godzilla-ca862e19cad04f95af49263405ee04dd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto underline decoration-smoke/25 underline-offset-2 transition-colors hover:text-gold/80"
                >
                  Model by Pumpkin
                </a>{" "}
                · CC BY 4.0
              </p>
            </div>

            <button
              ref={closeRef}
              type="button"
              onClick={() => setViewerOpen(false)}
              className="absolute top-4 right-4 z-20 inline-flex min-h-10 items-center gap-2 border border-gold/30 bg-obsidian/80 px-4 py-2.5 font-mono text-[9px] tracking-[0.3em] uppercase text-gold/85 backdrop-blur-sm hover:border-gold/60 hover:text-gold transition-colors"
              aria-label="Close 3D exhibit"
            >
              Close
              <span aria-hidden className="text-[13px] leading-none">×</span>
            </button>
          </div>,
          document.body
        )}
    </section>
  );
}
