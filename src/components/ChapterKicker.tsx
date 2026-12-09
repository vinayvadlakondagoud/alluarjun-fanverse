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
  /**
   * Width of the section's own content column. The kicker is a margin note in
   * the chapter's grid, so it has to sit on the same left edge as the heading
   * underneath it. Getting this wrong was the source of the page's most
   * visible misalignment (a 16px kicker over a 24px container).
   */
  width?: "wide" | "7xl" | "6xl" | "5xl" | "4xl";
  /** Render in the document flow instead of pinned to the section's top edge. */
  inline?: boolean;
  /**
   * Set false when a parent already runs the entrance (the hero does, in CSS,
   * so the kicker is visible before hydration). Defaults to the framer
   * `whileInView` reveal used by the rest of the chapters.
   */
  animate?: boolean;
  /**
   * Lift the type when the kicker sits on a photograph instead of a flat
   * section. The default 55 % gold and 35 % ivory are a margin note on black;
   * over the hero's lit portrait they disappear. Only the hero asks for this.
   */
  emphasis?: boolean;
}

const WIDTHS: Record<NonNullable<ChapterKickerProps["width"]>, string> = {
  wide: "max-w-[1400px]",
  "7xl": "max-w-7xl",
  "6xl": "max-w-6xl",
  "5xl": "max-w-5xl",
  "4xl": "max-w-4xl",
};

/**
 * Chapter-based narrative marker — the cinematic "Chapter 01 — The Arrival"
 * kicker from premium tribute sites, paired with a giant ghost numeral
 * bleeding off the section edge.
 *
 * Pinned absolutely by default, inside a container that matches the section's
 * content width, so the kicker, the heading and the body copy all share one
 * left edge at every breakpoint. `inline` drops it into normal flow for the
 * hero, where it belongs to the centred title stack rather than the section
 * chrome.
 */
export default function ChapterKicker({
  chapter,
  title,
  ghost,
  tone = "gold",
  width = "7xl",
  inline = false,
  animate = true,
  emphasis = false,
}: ChapterKickerProps) {
  const accent = emphasis
    ? tone === "crimson"
      ? "text-crimson/85"
      : "text-gold/85"
    : tone === "crimson"
      ? "text-crimson/60"
      : "text-gold/55";
  const bar = emphasis
    ? tone === "crimson"
      ? "bg-crimson/55"
      : "bg-gold/45"
    : tone === "crimson"
      ? "bg-crimson/40"
      : "bg-gold/30";
  const titleTone = emphasis ? "text-ivory/65" : "text-ivory/35";
  const stroke =
    tone === "crimson"
      ? "[-webkit-text-stroke:1px_rgba(220,20,60,0.09)]"
      : "[-webkit-text-stroke:1px_rgba(212,168,67,0.08)]";

  const row = (
    <div className={`flex items-center gap-3 ${inline ? "justify-center" : ""}`}>
      <span
        className={`font-mono text-[8px] md:text-[10px] tracking-[0.4em] uppercase ${accent}`}
      >
        {chapter ? `Chapter ${chapter}` : "More"}
      </span>
      <span className={`w-6 md:w-10 h-px ${bar}`} />
      <span className={`font-display italic text-[11px] md:text-sm ${titleTone}`}>
        {title}
      </span>
    </div>
  );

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

      {inline ? (
        animate ? (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, y: -8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 mb-5 md:mb-7"
          >
            {row}
          </motion.div>
        ) : (
          <div aria-hidden="true" className="relative z-20 mb-5 md:mb-7">
            {row}
          </div>
        )
      ) : (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, y: -8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 top-5 md:top-7 z-20"
        >
          <div className={`mx-auto ${WIDTHS[width]} px-6 lg:px-10`}>
            {row}
          </div>
        </motion.div>
      )}
    </>
  );
}
