import type { ReactNode } from "react";

/**
 * The homepage's chapter masthead.
 *
 * One editorial system for chapters 02–08: the chapter number and narrative
 * title sit in a left rail, the display heading and its deck align to the
 * section's own content column. The hero and the closing chapter stay centred
 * on purpose — those are the two loud moments; the rest are pages in a book.
 *
 * Before this, every chapter opened with a centred kicker, a 5xl–8xl headline
 * and a gradient second word. Nine identical openings in a row is what made a
 * well-built page read as a template.
 */
const WIDTHS = {
  wide: "max-w-[1400px]",
  "7xl": "max-w-7xl",
  "5xl": "max-w-5xl",
} as const;

interface EditorialHeaderProps {
  /** "02", "03", ... — homepage chapter number. */
  chapter: string;
  /** Narrative name of the chapter, e.g. "The Many Faces". */
  kicker: string;
  /** The display heading. Wrap the accent phrase in a span yourself. */
  title: ReactNode;
  /** One-sentence deck under the heading. */
  lede?: ReactNode;
  /** Optional archival metadata under the chapter rail. */
  meta?: string;
  /** Gold for the archive chapters, ember for the "now" chapters. */
  tone?: "gold" | "crimson";
  /** Must match the section's own content column. */
  width?: keyof typeof WIDTHS;
  className?: string;
}

export default function EditorialHeader({
  chapter,
  kicker,
  title,
  lede,
  meta,
  tone = "gold",
  width = "7xl",
  className,
}: EditorialHeaderProps) {
  const accent = tone === "crimson" ? "text-ember/90" : "text-gold/85";
  const rule = tone === "crimson" ? "bg-ember/40" : "bg-gold/35";

  return (
    <div className={className}>
      <div className={`mx-auto ${WIDTHS[width]} px-6 lg:px-10`}>
        <div className="border-t border-ivory/10 pt-6 md:pt-8">
          <div className="grid gap-5 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-3">
              <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-3">
                <span
                  className={`font-mono text-[10px] tracking-[0.42em] uppercase ${accent}`}
                >
                  Chapter {chapter}
                </span>
                <span className={`hidden lg:block h-px w-10 ${rule}`} />
                <span className="font-display italic text-[14px] md:text-[15px] text-ivory/70">
                  {kicker}
                </span>
              </div>
              {meta && (
                <p className="mt-3 font-mono text-[10px] tracking-[0.22em] uppercase text-ivory/60">
                  {meta}
                </p>
              )}
            </div>

            <div className="lg:col-span-9">
              <h2 className="font-mass text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[0.94] tracking-wide uppercase text-ivory text-embossed">
                {title}
              </h2>
              {lede && (
                <p className="mt-4 max-w-[62ch] font-body text-[15px] md:text-base leading-relaxed text-ivory/75">
                  {lede}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
