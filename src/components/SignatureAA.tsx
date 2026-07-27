"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

/**
 * SignatureAA — Allu Arjun's actual "AA" autograph, traced from the real
 * signature (public/aa-signature.jpg). Two pen strokes, in his true signing order:
 *   1. The RIGHT A first — left leg up to the apex, right leg bowing
 *      outward as it sweeps down.
 *   2. Then the LEFT A in one continuous motion — up the left leg to
 *      the apex, down to a bottom V, kicking back up-left to a sharp
 *      point, and WITHOUT lifting the pen the same stroke slashes on
 *      as the long crossbar clean through both letterforms to the far
 *      right, completing the signature smoothly.
 * Signed on stroke-by-stroke in molten gold ink.
 */
export default function SignatureAA({
  className = "",
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  const draw = (order: number, dur: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: isInView ? { pathLength: 1, opacity: 1 } : {},
    transition: {
      pathLength: { delay: delay + order, duration: dur, ease: [0.65, 0, 0.35, 1] as const },
      opacity: { delay: delay + order, duration: 0.01 },
    },
  });

  return (
    <div ref={ref} className={`relative select-none ${className}`} aria-hidden="true">
      {/* soft glow bed behind the mark */}
      <div className="absolute inset-0 blur-2xl bg-gold/[0.08] rounded-full" />
      <svg
        viewBox="0 0 480 330"
        fill="none"
        className="relative w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id="aa-ink" x1="0" y1="0" x2="480" y2="330" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#f0d68a" />
            <stop offset="0.55" stopColor="#d4a843" />
            <stop offset="1" stopColor="#b8922e" />
          </linearGradient>
          <linearGradient id="aa-sheen" x1="0" y1="0" x2="480" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff5e0" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff5e0" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff5e0" stopOpacity="0" />
          </linearGradient>
          <filter id="aa-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g stroke="url(#aa-ink)" strokeLinecap="round" strokeLinejoin="round" filter="url(#aa-glow)">
          {/* Stroke 1 — the RIGHT A first: left leg to apex, right leg
              bowing outward on the way down */}
          <motion.path
            d="M 193 305 L 291 25 Q 301 189 375 315"
            strokeWidth="12"
            {...draw(0, 0.7)}
          />

          {/* Stroke 2 — then the LEFT A in one continuous motion: leg
              up to apex, down to the bottom V, kicking back up-left to
              the sharp point, and without lifting the pen flowing on
              as the long crossbar through both letterforms to the far
              right */}
          <motion.path
            d="M 46 286 L 146 20 L 156 265 L 14 163 L 459 153"
            strokeWidth="12"
            {...draw(0.85, 1.15)}
          />
        </g>

        {/* sheen pass — a light glint tracing the crossbar after signing */}
        <motion.path
          d="M 14 163 L 459 153"
          stroke="url(#aa-sheen)"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
          animate={isInView ? { pathLength: [0, 0.4, 0], pathOffset: [0, 0.6, 1], opacity: [0, 1, 0] } : {}}
          transition={{ delay: delay + 2.2, duration: 1.2, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}
