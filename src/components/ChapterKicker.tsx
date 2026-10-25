"use client";

import { motion } from "framer-motion";

interface ChapterKickerProps {
  /**
   * "01", "02", ... — homepage chapter number. Omitted on standalone routes,
   * where a section is a destination rather than a chapter of the home story.
   */
  chapter?: string;
  /** "The Arrival", "The Vault", ... — narrative chapter title */
  title: string;
  /** Giant ghost numeral bleeding off the top-right of the section */
  ghost?: string;
  /** Tone of the kicker accent — gold (default) or crimson (Pushpa) */
  tone?: "gold" | "crimson";
}

/**
 * Chapter-based narrative marker — the cinematic "Chapter 01 — The Arrival"
 * kicker from premium tribute sites, paired with a giant ghost numeral
 * bleeding off the section edge. Rendered absolutely; parents must be
 * `relative` and (ideally) `overflow-hidden`.
 */
export default function ChapterKicker({
  chapter,
  title,
  ghost,
  tone = "gold",
}: ChapterKickerProps) {
  const accent =
    tone === "crimson" ? "text-crimson/60" : "text-gold/55";
  const bar =
    tone === "crimson" ? "bg-crimson/40" : "bg-gold/30";
  const stroke =
    tone === "crimson"
      ? "[-webkit-text-stroke:1px_rgba(220,20,60,0.09)]"
      : "[-webkit-text-stroke:1px_rgba(212,168,67,0.08)]";

  return (
    <>
      {/* Ghost numeral — bleeds off the top-right corner */}
      {ghost && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute -top-2 right-0 z-0 select-none overflow-hidden"
        >
          <span
            className={`block font-mass leading-none text-transparent ${stroke} text-[36vw] md:text-[22vw] translate-x-[10%] -translate-y-[4%]`}
          >
            {ghost}
          </span>
        </motion.div>
      )}

      {/* Kicker — top-left, above the section's own header */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: -8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute top-[76px] left-4 lg:top-9 lg:left-10 z-20 flex items-center gap-3"
      >
        <span
          className={`font-mono text-[8px] md:text-[10px] tracking-[0.4em] uppercase ${accent}`}
        >
          {chapter ? `Chapter ${chapter}` : "More"}
        </span>
        <span className={`w-6 md:w-10 h-px ${bar}`} />
        <span className="font-display italic text-[11px] md:text-sm text-ivory/35">
          {title}
        </span>
      </motion.div>
    </>
  );
}
