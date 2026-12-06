import type { CSSProperties } from "react";

/**
 * KineticText — a line of small caps that flips up letter by letter.
 *
 * This used to be a framer-motion component. That meant the eyebrow was
 * invisible until React hydrated (up to ~3 s on a mid-range phone) and stayed
 * invisible forever if JavaScript failed. The same flip is now one CSS
 * animation over server-rendered spans, so it starts at first paint and costs
 * no animation runtime.
 */
export default function KineticText({
  text = "THE ICON STAR PRESENTS",
  className = "",
  /** Milliseconds before the first glyph turns — lets the hero hold a beat. */
  delay = 0,
}: {
  text?: string;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={`aa-hero-eyebrow flex items-center justify-center overflow-hidden ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-end">
        {text.split("").map((char, i) =>
          char === " " ? (
            <span key={`space-${i}`} className="aa-hero-eyebrow-space" />
          ) : (
            <span
              key={`${char}-${i}`}
              className="aa-hero-eyebrow-letter font-mono text-[9px] md:text-[11px] tracking-[0.4em] uppercase text-gradient-gold"
              style={
                {
                  "--aa-i": i,
                  "--aa-eyebrow-delay": `${delay}ms`,
                } as CSSProperties
              }
            >
              {char}
            </span>
          ),
        )}
      </span>
    </div>
  );
}
