"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { HERO_LAYERS } from "@/lib/heroLayers";

/**
 * HeroDiorama — the 2.5D replacement for the flat hero photo.
 *
 * Three pre-cut planes derived from one still, separated by a few pixels of
 * pointer parallax and a little scroll drift. No WebGL, no three.js, no
 * framer-motion: the whole thing is CSS custom properties written from a single
 * requestAnimationFrame loop, so the cost is one compositor layer per plane.
 *
 * The measurement that justifies it: this ships ~86 KB of pictures to a phone
 * and replaces two live WebGL contexts plus the 149 KB three.js chunk that used
 * to sit in this exact slot.
 *
 * Contract with the rest of the hero: it owns `--hx` (pointer x), `--hy`
 * (pointer y) and `--sy` (scroll 0..1) on its root element. Anything else may
 * add `--aa-whistle` (0..1) — the hold gesture — and the overlays below react
 * without a single re-render.
 */
export default function HeroDiorama({
  stageRef,
  className = "",
}: {
  /** Share a ref with HeroWhistle so the hold gesture can drive `--aa-whistle`. */
  stageRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}) {
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = stageRef ?? ownRef;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let scroll = 0;
    let frame = 0;

    const writeScroll = () => {
      scroll = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
      el.style.setProperty("--sy", scroll.toFixed(4));
    };

    const onPointerMove = (event: PointerEvent) => {
      // Touch has no hover, and moving the planes while a thumb scrolls reads as
      // instability rather than depth. Pointer parallax is a fine-pointer reward.
      if (!fine.matches) return;
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const onPointerOut = () => {
      targetX = 0;
      targetY = 0;
    };

    writeScroll();

    if (reduce.matches) {
      // No spring, no loop. The planes stay put; the exit drift still works, so
      // the section does not feel frozen — it simply does not anticipate you.
      el.style.setProperty("--hx", "0");
      el.style.setProperty("--hy", "0");
      window.addEventListener("scroll", writeScroll, { passive: true });
      return () => window.removeEventListener("scroll", writeScroll);
    }

    const tick = () => {
      // Critically-damped-ish follow. 0.08 is slow enough to feel like weight
      // and fast enough that a fast flick does not smear.
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      el.style.setProperty("--hx", currentX.toFixed(4));
      el.style.setProperty("--hy", currentY.toFixed(4));
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerOut);
    window.addEventListener("scroll", writeScroll, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerOut);
      window.removeEventListener("scroll", writeScroll);
    };
  }, [ref]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={
        {
          "--hx": 0,
          "--hy": 0,
          "--sy": 0,
        } as React.CSSProperties
      }
    >
      {/* ── the three planes ─────────────────────────────────────────────── */}
      {HERO_LAYERS.map((layer) => (
        <div
          key={layer.name}
          className="absolute inset-0 will-change-transform"
          style={{
            transform: [
              `translate3d(calc(var(--hx) * ${layer.parallax}px),`,
              `calc(var(--hy) * ${layer.parallax}px - var(--sy) * ${Math.round(
                layer.scroll * 100
              )}vh), 0)`,
              `scale(${layer.scale})`,
            ].join(" "),
          }}
        >
          {/* A raw <source> keeps the phone on the 700w encode regardless of DPR.
              A srcset at `sizes="100vw"` would hand a 390 px DPR-3 phone the
              desktop plane (700 * 3 = 2100 > 1280), which is the exact waste the
              old hero was fixed for. Slightly softer on a 3x screen is the right
              trade for a 60 % smaller download. */}
          <picture className="relative block h-full w-full">
            <source media="(max-width: 767px)" srcSet={layer.src.mobile} />
            <Image
              src={layer.src.desktop}
              alt=""
              fill
              sizes="100vw"
              /* Pre-encoded by scripts/build-hero-layers.mjs. Letting the
                 optimizer re-encode an already-tuned WebP only adds a hop. */
              unoptimized
              loading={layer.eager ? "eager" : "lazy"}
              fetchPriority={layer.eager ? "high" : "auto"}
              decoding="async"
              className="h-full w-full object-cover object-[50%_30%] md:object-center"
            />
          </picture>
        </div>
      ))}

      {/* ── tonal grade ──────────────────────────────────────────────────── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 92% 72% at 50% 38%, rgba(43,13,10,0.30) 0%, rgba(26,8,6,0.44) 34%, rgba(14,5,4,0.66) 64%, rgba(5,5,8,0.92) 100%)",
        }}
      />

      {/* Type plate. Without it the wordmark sits on a lit cheek and loses its
          edge — the photo must be a presence, never a competitor. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 62% 42% at 50% 47%, rgba(5,5,8,0.62) 0%, rgba(5,5,8,0.34) 52%, transparent 78%)",
        }}
      />

      {/* light shafts — angled, static, cheap */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "linear-gradient(114deg, transparent 24%, rgba(232,41,28,0.075) 36%, transparent 48%, rgba(255,90,60,0.05) 60%, transparent 72%)",
        }}
      />

      {/* ── rim light: follows the pointer, brightens on the whistle ─────── */}
      <div
        className="absolute inset-0"
        style={{
          transform:
            "translate3d(calc(var(--hx) * -46px), calc(var(--hy) * -28px), 0)",
          background:
            "radial-gradient(circle at 62% 34%, rgba(255,214,170,0.20) 0%, rgba(232,41,28,0.10) 26%, transparent 58%)",
          opacity: "calc(0.55 + var(--aa-whistle, 0) * 0.85)",
          mixBlendMode: "screen",
        }}
      />

      {/* ── whistle burst: a ring that blooms out of the frame centre ────── */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          opacity: "calc(var(--aa-whistle, 0) * 0.9)",
        }}
      >
        <div
          className="aspect-square w-[64vmin] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,236,200,0.34) 0%, rgba(232,41,28,0.18) 42%, transparent 70%)",
            transform: "scale(calc(0.5 + var(--aa-whistle, 0) * 1.5))",
            filter: "blur(28px)",
          }}
        />
      </div>

      {/* ── dust ─────────────────────────────────────────────────────────── */}
      <div
        className="absolute inset-0"
        style={{ transform: "translateY(calc(var(--aa-whistle, 0) * -22px))" }}
      >
        {DUST.map((mote, index) => (
          <span
            key={index}
            className="aa-dust absolute rounded-full"
            style={{
              left: `${mote.left}%`,
              top: `${mote.top}%`,
              width: mote.size,
              height: mote.size,
              background: mote.warm
                ? "rgba(255,150,110,0.55)"
                : "rgba(232,41,28,0.4)",
              animation: `aa-dust-rise ${mote.duration}s linear ${mote.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* floor haze where the planes meet the dark */}
      <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-obsidian via-obsidian/55 to-transparent" />

      {/* grain + vignette */}
      <div className="absolute inset-0 bg-grain" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 78% 68% at 50% 46%, transparent 42%, rgba(5,5,8,0.72) 100%)",
        }}
      />
    </div>
  );
}

/**
 * Deterministic mote field. No Math.random at render time — otherwise the server
 * and the client disagree and React complains about the mismatch.
 */
const DUST = Array.from({ length: 18 }).map((_, index) => ({
  left: (index * 37 + 11) % 100,
  top: 56 + ((index * 23) % 42),
  size: 1 + (index % 3) * 0.9,
  duration: 7 + (index % 4) * 2.5,
  delay: (index % 7) * 1.4,
  warm: index % 4 === 0,
}));
