"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────
   GodzillaStage — the Countdown Zone's kaiju, built from the REAL artwork
   (public/godzilla.webp) but staged as a LIVING creature, not a flat photo.

   We never hand-draw the beast (that never reads right blind). Instead the
   artwork is graded, given 3D depth (mouse-tracked perspective tilt +
   parallax layers), and wrapped in effects that WE animate on top of it so
   it breathes and burns:
     · a flame crest that licks and flickers along the dorsal spines
     · molten lava-veins that pulse and glow across the hide
     · a blazing, throbbing eye
     · an ember storm rising through the frame (parallax per-spark)
     · heat-haze shimmer + drifting smoke + film grain
     · an auto-roar heartbeat so it's fierce even without interaction
   Hover ("awaken the beast") pushes everything to a full FIRE-MODE roar.

   Pure CSS/Framer → renders identically everywhere, no WebGL needed.
   ──────────────────────────────────────────────────────────────────────── */

interface GodzillaStageProps {
  hovered: boolean;
  imageSrc?: string;
}

/* Head + dual-eye positions per image — each artwork has unique geometry */
const HEAD_POSITIONS: Record<string, { headLeft: number; headTop: number; eyeLeft: { x: number; y: number }; eyeRight: { x: number; y: number } }> = {
  "/godzilla.webp": {
    headLeft: 74.5, headTop: 37.5,
    eyeLeft:  { x: 71.2, y: 36 },
    eyeRight: { x: 77.5, y: 37 },
  },
  "/godzilla1.webp": {
    headLeft: 68, headTop: 34,
    eyeLeft:  { x: 64.5, y: 32.5 },
    eyeRight: { x: 71,   y: 33.5 },
  },
};

/* ── Ember storm (deterministic → no hydration mismatch) ─────────────────── */
const EMBERS = Array.from({ length: 120 }).map((_, i) => ({
  size: 2 + (i % 8),
  left: (i * 1.21 + 2) % 94,
  bottom: (i * 1.3 + 1) % 65,
  driftY: -180 - (i % 9) * 38,
  driftX: ((i % 7) - 3) * 28,
  duration: 1.6 + (i % 8) * 0.5,
  delay: (i % 12) * 0.2,
  depth: 0.3 + (i % 5) * 0.38,
  hue: i % 4,
}));
const EMBER_COLORS = ["#ff3a1c", "#ff9a44", "#ffdd66", "#ff5a2c"];

/* ── Precomputed halo positions (rounded to 1dp → hydration safe across Node/browser) ─ */
const round1 = (n: number) => Math.round(n * 10) / 10;
const HALO1 = Array.from({ length: 12 }).map((_, i) => {
  const a = (i / 12) * 360;
  const r = 50;
  const rad = (a * Math.PI) / 180;
  return { cx: round1(50 + r * Math.cos(rad)), cy: round1(50 + r * Math.sin(rad)) };
});
const HALO2 = Array.from({ length: 8 }).map((_, i) => {
  const a = (i / 8) * 360;
  const r = 45;
  const rad = (a * Math.PI) / 180;
  return { cx: round1(50 + r * Math.cos(rad)), cy: round1(50 + r * Math.sin(rad)) };
});
/* Crown flame angles — precomputed and rounded */
const CROWN_ANGLES = [0, 1, 2, 3, 4].map((i) => {
  const angle = (i / 4) * Math.PI - Math.PI / 2;
  return { cos: round1(Math.cos(angle)), sin: round1(Math.sin(angle)) };
});
/* Eye scanning beam bounds — precomputed per image to avoid render-time Math.min/abs */
const EYE_BEAMS: Record<string, { beamLeft: number; beamTop: number; beamW: number; beamH: number }> = {};
for (const [img, pos] of Object.entries(HEAD_POSITIONS)) {
  const minX = Math.min(pos.eyeLeft.x, pos.eyeRight.x);
  const minY = Math.min(pos.eyeLeft.y, pos.eyeRight.y);
  EYE_BEAMS[img] = {
    beamLeft: round1(minX - 0.5),
    beamTop: round1(minY - 0.5),
    beamW: round1(Math.abs(pos.eyeRight.x - pos.eyeLeft.x) + 1.5),
    beamH: round1(Math.abs(pos.eyeRight.y - pos.eyeLeft.y) + 1.5),
  };
}

/* ── Flame crest — flames marching up the dorsal ridge (image space %) ────
   The blazing spines in the artwork run from lower-left up to the crown.
   We lay animated flame tongues along that diagonal so the crest LIVES.   */
const FLAMES = Array.from({ length: 15 }).map((_, i) => {
  const t = i / 14;
  return {
    left: 10 + t * 35,
    top: 58 - t * 46,
    w: 30 + (i % 4) * 12,
    h: 110 + ((i * 41) % 70),
    delay: (i % 6) * 0.18,
    dur: 0.9 + (i % 5) * 0.3,
    sway: ((i % 5) - 2) * 7,
    hue: i % 4,
  };
});
const FLAME_COLORS = [
  "rgba(255,60,20,1)",
  "rgba(255,140,40,0.95)",
  "rgba(255,220,80,0.95)",
  "rgba(255,90,30,0.95)",
];

/* ── Molten veins — glowing lava pools that pulse across the hide ────────── */
const VEINS = [
  { left: 30, top: 42, w: 24, h: 30, delay: 0, dur: 2.2 },
  { left: 44, top: 54, w: 20, h: 26, delay: 0.4, dur: 2.8 },
  { left: 56, top: 46, w: 22, h: 28, delay: 0.8, dur: 2.5 },
  { left: 38, top: 64, w: 26, h: 24, delay: 0.2, dur: 3.0 },
  { left: 64, top: 58, w: 18, h: 24, delay: 1.2, dur: 2.4 },
  { left: 48, top: 38, w: 16, h: 20, delay: 0.6, dur: 3.2 },
  { left: 72, top: 50, w: 14, h: 18, delay: 1.0, dur: 2.6 },
];

/* tiny SVG grain (fractal noise) — kills the "flat photo" feel */
const GRAIN =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`
  );

/* ── HUGE FIRE BURST — mega radial flash on hover ────────────────────────── */
type EmberConfig = (typeof EMBERS)[number];

function Ember({
  e,
  px,
  py,
  hovered,
}: {
  e: EmberConfig;
  px: MotionValue<number>;
  py: MotionValue<number>;
  hovered: boolean;
}) {
  const x = useTransform(px, (v) => v * e.depth * 36);
  const y = useTransform(py, (v) => v * e.depth * 24);
  const color = EMBER_COLORS[e.hue];
  return (
    <motion.div
      className="absolute"
      style={{ left: `${e.left}%`, bottom: `${e.bottom}%`, x, y }}
    >
      <motion.span
        className="block rounded-full"
        style={{
          width: e.size,
          height: e.size,
          background: color,
          boxShadow: `0 0 ${e.size * 2}px ${color}, 0 0 ${e.size * 6}px ${color}77`,
        }}
        animate={{
          y: [0, e.driftY * (hovered ? 1.6 : 1)],
          x: [0, e.driftX * (hovered ? 1.3 : 1)],
          opacity: [0, hovered ? 1 : 0.75, 0],
          scale: [0.3, hovered ? 1.8 : 1.1, 0.1],
        }}
        transition={{
          duration: e.duration * (hovered ? 0.55 : 1),
          repeat: Infinity,
          delay: e.delay,
          ease: "easeOut",
        }}
      />
    </motion.div>
  );
}

export default function GodzillaStage({ hovered, imageSrc = "/godzilla.webp" }: GodzillaStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const head = HEAD_POSITIONS[imageSrc] || HEAD_POSITIONS["/godzilla.webp"];
  const { headLeft, headTop, eyeLeft, eyeRight } = head;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 55, damping: 18, mass: 0.6 });
  const py = useSpring(rawY, { stiffness: 55, damping: 18, mass: 0.6 });

  // slab tilt (whole scene gains depth)
  const rotateY = useTransform(px, (v) => v * 7);
  const rotateX = useTransform(py, (v) => -v * 5);
  // layered parallax: image drifts least, mid layers more, embers most
  const imgX = useTransform(px, (v) => v * -16);
  const imgY = useTransform(py, (v) => v * -10);
  const midX = useTransform(px, (v) => v * 26);
  const midY = useTransform(py, (v) => v * 16);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (r.height === 0) return;
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      rawX.set(Math.max(-0.5, Math.min(0.5, nx)));
      rawY.set(Math.max(-0.5, Math.min(0.5, ny)));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [rawX, rawY]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="absolute inset-0 pointer-events-none overflow-hidden z-0"
      style={{ perspective: "1400px" }}
    >
      {/* deep volcanic atmosphere so the artwork melts into the section */}
      <motion.div
        className="absolute inset-0"
        animate={hovered ? { x: [0, -2, 3, -1, 2, 0], y: [0, 1, -2, 3, -1, 0] } : { x: 0, y: 0 }}
        transition={{ duration: 0.35, repeat: Infinity, ease: "easeInOut" }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 120% 95% at 32% 56%, #200806 0%, #140504 30%, #0a0304 58%, #050406 100%)",
          }}
        />
      </motion.div>

      {/* ═══ FIRE BURST — mega radial flash when the beast roars ═══ */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={hovered ? { scale: [1, 1.8, 1.2, 1], opacity: [0, 0.4, 0.25, 0] } : { opacity: 0 }}
        transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.2, ease: "easeOut" }}
        style={{
          background:
            "radial-gradient(ellipse 50% 50% at 36% 50%, rgba(255,80,40,0.5) 0%, rgba(255,200,80,0.25) 30%, transparent 60%)",
          transformOrigin: "36% 50%",
        }}
      />

      {/* ═══ THE BEAST — real artwork on a tilting 3D slab ═══ */}
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: "preserve-3d", rotateX, rotateY }}
      >
        {/* molten red bloom BEHIND the beast, pushed back in Z */}
        <motion.div
          className="absolute inset-0"
          style={{ z: -140 }}
          animate={{ opacity: hovered ? 0.95 : 0.5 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        >
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 68% 78% at 38% 48%, rgba(255,55,25,0.55) 0%, rgba(180,25,12,0.24) 40%, transparent 72%)",
            }}
            animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.08, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>

        {/* the Godzilla image — graded, entrance rise, breathe + hover FIRE */}
        <motion.div
          className="absolute inset-0"
          style={{ x: imgX, y: imgY, z: 30 }}
          initial={{ opacity: 0, scale: 1.14 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            className="absolute inset-0 bg-cover bg-no-repeat"
            style={{
              backgroundImage: `url('${imageSrc}')`,
              backgroundPosition: "30% 42%",
              transformOrigin: "38% 52%",
              WebkitMaskImage:
                "radial-gradient(ellipse 96% 108% at 38% 54%, #000 52%, transparent 100%)",
              maskImage:
                "radial-gradient(ellipse 96% 108% at 38% 54%, #000 52%, transparent 100%)",
            }}
            animate={{
              scale: hovered ? 1.07 : 1,
              filter: hovered
                ? "brightness(1.28) contrast(1.42) saturate(1.7) hue-rotate(-3deg) drop-shadow(0 0 60px rgba(255,50,20,0.6))"
                : "brightness(0.92) contrast(1.16) saturate(1.22) drop-shadow(0 0 0 rgba(255,70,35,0))",
            }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
          {/* crimson duotone unify wash — ties tones so it reads as art */}
          <div
            className="absolute inset-0 mix-blend-color opacity-25"
            style={{
              background:
                "linear-gradient(120deg, rgba(255,60,30,0.6), rgba(120,20,10,0.5))",
              WebkitMaskImage:
                "radial-gradient(ellipse 96% 108% at 38% 54%, #000 52%, transparent 100%)",
              maskImage:
                "radial-gradient(ellipse 96% 108% at 38% 54%, #000 52%, transparent 100%)",
            }}
          />
          {/* slow living Ken-Burns breathe */}
          <motion.div
            className="absolute inset-0"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>

        {/* ═══ MOLTEN VEINS — pulsing lava pools across the hide ═══ */}
        <motion.div
          className="absolute inset-0 mix-blend-screen"
          style={{ x: midX, y: midY, z: 46 }}
        >
          {VEINS.slice(0, 4).map((v, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${v.left}%`,
                top: `${v.top}%`,
                width: `${v.w}%`,
                height: `${v.h}%`,
                background:
                  "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,160,50,0.6) 0%, rgba(255,60,25,0.3) 45%, transparent 72%)",
                filter: "blur(8px)",
              }}
              animate={{
                opacity: hovered ? [0.4, 1, 0.4] : [0.15, 0.6, 0.15],
                scale: [1, 1.15, 1],
              }}
              transition={{
                duration: v.dur,
                repeat: Infinity,
                delay: v.delay,
                ease: "easeInOut",
              }}
            />
          ))}
          <div className="hidden sm:block">
            {VEINS.slice(4).map((v, i) => (
              <motion.div
                key={i + 4}
                className="absolute rounded-full"
                style={{
                  left: `${v.left}%`,
                  top: `${v.top}%`,
                  width: `${v.w}%`,
                  height: `${v.h}%`,
                  background:
                    "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,160,50,0.6) 0%, rgba(255,60,25,0.3) 45%, transparent 72%)",
                  filter: "blur(8px)",
                }}
                animate={{
                  opacity: hovered ? [0.4, 1, 0.4] : [0.15, 0.6, 0.15],
                  scale: [1, 1.15, 1],
                }}
                transition={{
                  duration: v.dur,
                  repeat: Infinity,
                  delay: v.delay,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* ═══ FLAME CREST — flames licking up the dorsal spines ═══ */}
        <motion.div
          className="absolute inset-0 mix-blend-screen"
          style={{ x: midX, y: midY, z: 62 }}
        >
          {FLAMES.slice(0, 8).map((f, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                left: `${f.left}%`,
                top: `${f.top}%`,
                width: f.w,
                height: f.h,
                transformOrigin: "50% 100%",
                background: `radial-gradient(ellipse 45% 60% at 50% 78%, ${FLAME_COLORS[f.hue]} 0%, rgba(255,60,25,0.35) 42%, transparent 74%)`,
                filter: "blur(5px)",
                clipPath: "polygon(50% 0%, 78% 42%, 66% 100%, 34% 100%, 22% 42%)",
              }}
              animate={{
                scaleY: hovered ? [1, 1.7, 1.2, 1.5, 1] : [1, 1.28, 1],
                scaleX: [1, 0.82, 1.08, 0.88, 1],
                x: [0, f.sway, -f.sway * 0.6, f.sway * 0.4, 0],
                opacity: hovered ? [0.6, 1, 0.8, 1, 0.6] : [0.35, 0.85, 0.35],
              }}
              transition={{
                duration: f.dur * (hovered ? 0.65 : 1),
                repeat: Infinity,
                delay: f.delay,
                ease: "easeInOut",
              }}
            />
          ))}
          <div className="hidden sm:block">
            {FLAMES.slice(8).map((f, i) => (
              <motion.div
                key={i + 8}
                className="absolute"
                style={{
                  left: `${f.left}%`,
                  top: `${f.top}%`,
                  width: f.w,
                  height: f.h,
                  transformOrigin: "50% 100%",
                  background: `radial-gradient(ellipse 45% 60% at 50% 78%, ${FLAME_COLORS[f.hue]} 0%, rgba(255,60,25,0.35) 42%, transparent 74%)`,
                  filter: "blur(5px)",
                  clipPath: "polygon(50% 0%, 78% 42%, 66% 100%, 34% 100%, 22% 42%)",
                }}
                animate={{
                  scaleY: hovered ? [1, 1.7, 1.2, 1.5, 1] : [1, 1.28, 1],
                  scaleX: [1, 0.82, 1.08, 0.88, 1],
                  x: [0, f.sway, -f.sway * 0.6, f.sway * 0.4, 0],
                  opacity: hovered ? [0.6, 1, 0.8, 1, 0.6] : [0.35, 0.85, 0.35],
                }}
                transition={{
                  duration: f.dur * (hovered ? 0.65 : 1),
                  repeat: Infinity,
                  delay: f.delay,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* ═══ HEAD ILLUMINATION — professional divine glow around the beast's head ═══ */}

        {/* Outer head radiance — soft golden halo */}
        <motion.div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${headLeft - 18}%`,
            top: `${headTop - 18}%`,
            width: "36%",
            height: "36%",
            z: 60,
            background:
              "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,220,130,0.12) 0%, rgba(255,160,60,0.06) 35%, rgba(255,100,40,0.02) 60%, transparent 100%)",
            filter: "blur(0)",
          }}
          animate={{
            opacity: hovered ? [0.5, 0.9, 0.5] : [0.2, 0.4, 0.2],
            scale: [1, 1.06, 1],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Inner head glow — hot spotlight on the cranium */}
        <motion.div
          className="absolute rounded-full pointer-events-none mix-blend-screen"
          style={{
            left: `${headLeft - 10}%`,
            top: `${headTop - 12}%`,
            width: "22%",
            height: "24%",
            z: 65,
            background:
              "radial-gradient(ellipse 50% 55% at 50% 45%, rgba(255,200,100,0.25) 0%, rgba(255,120,50,0.12) 30%, rgba(255,60,20,0.04) 60%, transparent 100%)",
            filter: "blur(4px)",
          }}
          animate={{
            opacity: hovered ? [0.6, 1, 0.6] : [0.25, 0.5, 0.25],
            scale: [1, 1.08, 1],
          }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Hot spot — intense white-gold center on the crown */}
        <motion.div
          className="absolute rounded-full pointer-events-none mix-blend-screen"
          style={{
            left: `${headLeft - 4}%`,
            top: `${headTop - 6}%`,
            width: "10%",
            height: "12%",
            z: 70,
            background:
              "radial-gradient(ellipse 50% 50% at 50% 40%, rgba(255,245,200,0.18) 0%, rgba(255,200,120,0.08) 40%, transparent 80%)",
            filter: "blur(2px)",
          }}
          animate={{
            opacity: hovered ? [0.5, 1, 0.5] : [0.15, 0.35, 0.15],
            scale: [1, 1.12, 1],
          }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* ═══ CROWN FLAME — fiery crest arc above the head ═══ */}
        {CROWN_ANGLES.map((ca, i) => {
          return (
            <motion.div
              key={`crown-${i}`}
              className="absolute pointer-events-none"
              style={{
                left: `${headLeft + ca.cos * 8}%`,
                top: `${headTop + ca.sin * 8 - 2}%`,
                width: 14 + i * 4,
                height: 40 + i * 10,
                z: 75,
                transformOrigin: "50% 100%",
                background: `radial-gradient(ellipse 40% 50% at 50% 70%, rgba(255,${180 - i * 30},${50 - i * 10},0.75) 0%, rgba(255,90,30,0.2) 40%, transparent 70%)`,
                filter: `blur(${3 + i * 0.5}px)`,
                clipPath: "polygon(50% 0%, 80% 40%, 70% 100%, 30% 100%, 20% 40%)",
              }}
              animate={{
                scaleY: hovered ? [1, 1.6, 1.2, 1.4, 1] : [1, 1.2, 1],
                scaleX: [1, 0.9, 1.05, 0.95, 1],
                opacity: hovered ? [0.5, 0.9, 0.6, 0.85, 0.5] : [0.2, 0.5, 0.2],
                x: [0, (i % 3 - 1) * 3, -(i % 3 - 1) * 2, 0],
              }}
              transition={{
                duration: 1.2 + i * 0.15,
                repeat: Infinity,
                delay: i * 0.12,
                ease: "easeInOut",
              }}
            />
          );
        })}

        {/* ═══ DUAL EYE SYSTEM — fierce, glowing predator eyes ═══ */}
        {[
          { pos: eyeLeft, id: "L" },
          { pos: eyeRight, id: "R" },
        ].map(({ pos, id }) => (
          <div key={`eye-${id}`}>
            {/* Outer red aura — burning socket glow */}
            <motion.div
              className="absolute rounded-full pointer-events-none"
              style={{
                left: `${pos.x - 2}%`,
                top: `${pos.y - 2.5}%`,
                width: "5%",
                height: "6%",
                z: 75,
                background:
                  "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,40,15,0.45) 0%, rgba(200,20,8,0.2) 45%, transparent 75%)",
                filter: "blur(4px)",
              }}
              animate={{
                opacity: hovered ? [0.3, 0.8, 0.3] : [0.1, 0.4, 0.1],
                scale: [1, 1.15, 1],
              }}
              transition={{
                duration: 1.4 + (id === "R" ? 0.3 : 0),
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Pupil — vertical slit, dangerous */}
            <motion.div
              className="absolute rounded-full"
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                width: "0.9%",
                height: "1.8%",
                z: 80,
                background:
                  "radial-gradient(ellipse 50% 50% at 50% 50%, #1a0505 0%, #0a0202 60%, #000 100%)",
              }}
              animate={{
                scaleY: hovered ? [1, 0.6, 1] : [1, 0.8, 1],
                scaleX: [1, 1.2, 1],
              }}
              transition={{
                duration: 1.8 + (id === "R" ? 0.25 : 0),
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Iris — molten gold-orange ring */}
            <motion.div
              className="absolute rounded-full"
              style={{
                left: `${pos.x - 0.6}%`,
                top: `${pos.y - 0.8}%`,
                width: "1.5%",
                height: "1.8%",
                z: 79,
                background:
                  "radial-gradient(ellipse 55% 50% at 50% 50%, #ff9a44 0%, #ff5a2c 40%, #cc3008 70%, transparent 100%)",
              }}
              animate={{
                scale: hovered ? [1, 1.3, 0.9, 1.2, 1] : [1, 1.1, 1],
                opacity: [0.7, 1, 0.7],
              }}
              transition={{
                duration: 1.2 + (id === "R" ? 0.2 : 0),
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Eye glow — the blazing light that makes it shine */}
            <motion.div
              className="absolute rounded-full"
              style={{
                left: `${pos.x - 1.2}%`,
                top: `${pos.y - 1.5}%`,
                width: "2.8%",
                height: "3.2%",
                z: 78,
                background:
                  "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,200,80,0.5) 0%, rgba(255,120,40,0.25) 30%, rgba(255,50,15,0.1) 55%, transparent 80%)",
              }}
              animate={{
                scale: hovered ? [1, 1.6, 0.9, 1.4, 1] : [1, 1.15, 1],
                opacity: hovered ? [0.4, 1, 0.5, 0.9, 0.4] : [0.15, 0.4, 0.15],
              }}
              transition={{
                duration: 0.9 + (id === "R" ? 0.15 : 0),
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Highlight reflection — gives the eye a glossy dangerous sheen */}
            <motion.div
              className="absolute rounded-full"
              style={{
                left: `${pos.x - 0.15}%`,
                top: `${pos.y - 0.3}%`,
                width: "0.7%",
                height: "0.65%",
                z: 82,
                background: "#fffbe6",
              }}
              animate={{
                opacity: [0.3, 0.9, 0.3],
                scale: [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: 1.6 + (id === "R" ? 0.3 : 0),
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>
        ))}

        {/* ═══ EYE SCANNING BEAM — fierce light beam sweeping from the eyes ═══ */}
        <motion.div
          className="absolute pointer-events-none"
          style={{
            left: `${EYE_BEAMS[imageSrc]?.beamLeft ?? 64}%`,
            top: `${EYE_BEAMS[imageSrc]?.beamTop ?? 32}%`,
            width: `${EYE_BEAMS[imageSrc]?.beamW ?? 14}%`,
            height: `${EYE_BEAMS[imageSrc]?.beamH ?? 6}%`,
            z: 83,
          }}
        >
          {/* Left beam — diagonal sweep outward */}
          <motion.div
            className="absolute rounded-full"
            style={{
              left: "-40%",
              top: "-10%",
              width: "60%",
              height: "120%",
              background:
                "linear-gradient(135deg, rgba(255,200,100,0.12) 0%, rgba(255,80,30,0.06) 30%, transparent 60%)",
              filter: "blur(8px)",
              transformOrigin: "100% 50%",
            }}
            animate={{
              opacity: hovered ? [0, 0.5, 0] : [0, 0.15, 0],
              scale: hovered ? [0.8, 1.2, 0.8] : [0.8, 1, 0.8],
              rotate: [-5, 5, -5],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          {/* Right beam — diagonal sweep outward */}
          <motion.div
            className="absolute rounded-full"
            style={{
              right: "-40%",
              top: "-10%",
              width: "60%",
              height: "120%",
              background:
                "linear-gradient(225deg, rgba(255,200,100,0.12) 0%, rgba(255,80,30,0.06) 30%, transparent 60%)",
              filter: "blur(8px)",
              transformOrigin: "0% 50%",
            }}
            animate={{
              opacity: hovered ? [0, 0.5, 0] : [0, 0.15, 0],
              scale: hovered ? [0.8, 1.2, 0.8] : [0.8, 1, 0.8],
              rotate: [5, -5, 5],
            }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>
      </motion.div>

      {/* ═══ AUTO-ROAR HEARTBEAT — periodic heat flash (alive without hover) ═══ */}
      <motion.div
        className="absolute inset-0 mix-blend-screen pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 70% at 36% 50%, rgba(255,70,30,0.4) 0%, transparent 66%)",
        }}
        animate={hovered ? { opacity: [0.2, 0.6, 0.2] } : { opacity: [0, 0.28, 0] }}
        transition={hovered
          ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
          : { duration: 6.5, repeat: Infinity, ease: "easeInOut" }
        }
      />

      {/* ═══ HEAT SHIMMER — ripples up off the burning beast ═══ */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-[72%] pointer-events-none"
        animate={{ opacity: hovered ? 0.25 : 0.07 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className="absolute inset-0"
          style={{
            background:
              "repeating-linear-gradient(90deg, transparent 0px, rgba(255,150,80,0.2) 12px, transparent 28px)",
            filter: "blur(9px)",
          }}
          animate={{ backgroundPositionX: ["0px", "60px"], scaleY: [1, 1.08, 1] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>

      {/* ═══ DRIFTING SMOKE ═══ */}
      <motion.div
        className="absolute bottom-[6%] left-0 w-full h-56 pointer-events-none"
        animate={{
          opacity: hovered ? [0.12, 0.2, 0.12] : [0.08, 0.12, 0.08],
          x: ["-6%", "6%"],
        }}
        transition={{ duration: 12, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        style={{
          background:
            "linear-gradient(90deg, transparent 5%, rgba(232,76,45,0.6) 25%, transparent 45%, rgba(212,120,50,0.5) 65%, transparent 88%)",
          filter: "blur(26px)",
        }}
      />

      {/* ═══ PARALLAX EMBER STORM (front) ═══ */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {EMBERS.slice(0, 40).map((e, i) => (
          <Ember key={i} e={e} px={px} py={py} hovered={hovered} />
        ))}
        <div className="hidden sm:block">
          {EMBERS.slice(40).map((e, i) => (
            <Ember key={i + 40} e={e} px={px} py={py} hovered={hovered} />
          ))}
        </div>
      </div>

      {/* ═══ GROUND FIRE — molten light along the base ═══ */}
      <motion.div
        className="absolute bottom-0 left-0 w-full h-56"
        animate={{
          opacity: hovered ? [0.8, 1, 0.8] : 0.55,
          scaleY: hovered ? [1, 1.12, 1] : 1,
        }}
        transition={{ duration: hovered ? 1.2 : 0.8, repeat: hovered ? Infinity : 0, ease: "easeInOut" }}
        style={{
          background:
            "linear-gradient(to top, rgba(255,70,35,0.45) 0%, rgba(232,60,30,0.2) 28%, rgba(212,120,50,0.08) 55%, transparent 100%)",
        }}
      />

      {/* ═══ FILM GRAIN — subtle, kills the flat-photo feel ═══ */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: `url("${GRAIN}")`, backgroundSize: "160px 160px" }}
      />

      {/* ═══ READABILITY ZONE — strong dark wedge under the console ═══ */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(100deg, transparent 26%, rgba(8,4,5,0.35) 46%, rgba(6,4,6,0.78) 66%, rgba(5,4,6,0.94) 82%, rgba(5,4,6,0.97) 100%)",
        }}
      />

      {/* ═══ HEAD HALO — rotating ember ring around the crown ═══ */}
        <motion.div
          className="absolute pointer-events-none"
          style={{
            left: `${headLeft - 14}%`,
            top: `${headTop - 18}%`,
            width: "30%",
            height: "36%",
            z: 62,
          }}
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        >
          {HALO1.map((h, i) => {
            return (
              <motion.div
                key={`halo-${i}`}
                className="absolute rounded-full"
                style={{
                  left: `${h.cx}%`,
                  top: `${h.cy}%`,
                  width: 3 + (i % 3),
                  height: 3 + (i % 3),
                  background: i % 2 === 0 ? "#ff9a44" : "#d4a843",
                  boxShadow: `0 0 ${4 + (i % 3) * 2}px ${i % 2 === 0 ? "rgba(255,154,68,0.6)" : "rgba(212,168,67,0.4)"}`,
                }}
                animate={{
                  opacity: hovered ? [0.2, 0.9, 0.2] : [0.05, 0.4, 0.05],
                  scale: [0.5, 1.2, 0.5],
                }}
                transition={{
                  duration: 2.4 + (i % 4) * 0.3,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut",
                }}
              />
            );
          })}
        </motion.div>

        {/* Counter-rotating halo layer */}
        <div className="hidden sm:block">
          <motion.div
            className="absolute pointer-events-none"
            style={{
              left: `${headLeft - 10}%`,
              top: `${headTop - 13}%`,
              width: "22%",
              height: "26%",
              z: 61,
            }}
            animate={{ rotate: [360, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          >
            {HALO2.map((h, i) => {
              return (
                <motion.div
                  key={`halo-2-${i}`}
                  className="absolute rounded-full"
                  style={{
                    left: `${h.cx}%`,
                    top: `${h.cy}%`,
                    width: 2 + (i % 2),
                    height: 2 + (i % 2),
                    background: i % 2 === 0 ? "#ffdd66" : "#ff5a3c",
                    boxShadow: `0 0 ${3 + (i % 2) * 2}px ${i % 2 === 0 ? "rgba(255,221,102,0.5)" : "rgba(255,90,60,0.4)"}`,
                  }}
                  animate={{
                    opacity: [0.1, 0.6, 0.1],
                    scale: [0.5, 1.1, 0.5],
                  }}
                  transition={{
                    duration: 3 + (i % 3) * 0.4,
                    repeat: Infinity,
                    delay: i * 0.25,
                    ease: "easeInOut",
                  }}
                />
              );
            })}
          </motion.div>
        </div>

      {/* ═══ CINEMATIC VIGNETTES ═══ */}
      <div
        className="absolute inset-x-0 top-0 h-[24%]"
        style={{ background: "linear-gradient(to bottom, #050406 0%, transparent 100%)" }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[16%]"
        style={{ background: "linear-gradient(to top, #050406 0%, transparent 100%)" }}
      />
    </div>
  );
}
