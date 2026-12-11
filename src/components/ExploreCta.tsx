import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/**
 * Closes a homepage chapter with a route to the full story.
 *
 * The homepage used to end every chapter with the same bordered button band,
 * nine times. That made the end of each section feel like a repeated footer
 * and gave nine destinations the same weight. Now there is one primary door
 * and the rest are quiet inline links: a reader can leave, but the page keeps
 * its rhythm.
 */
export default function ExploreCta({
  href,
  label,
  note,
  variant = "quiet",
}: {
  href: string;
  label: string;
  note?: string;
  variant?: "primary" | "quiet";
}) {
  const copy = note ?? "The full story lives on its own page.";

  if (variant === "primary") {
    return (
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
        <div className="border-t border-gold/15 pt-6 pb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="font-mono text-[9px] tracking-[0.32em] uppercase text-gold/80">
              The full archive
            </p>
            <p className="mt-1.5 font-body text-sm md:text-[15px] text-ivory/65 max-w-xl leading-relaxed">
              {copy}
            </p>
          </div>
          <Link
            href={href}
            className="group inline-flex items-center gap-3 border border-gold/40 bg-gold/[0.06] px-5 py-3 font-mono text-[10px] tracking-[0.22em] uppercase text-gold transition-all duration-300 hover:border-gold/70 hover:bg-gold/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold/60"
          >
            Explore {label}
            <ArrowUpRight
              size={13}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
      <div className="border-t border-ivory/[0.08] py-7 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <p className="font-body text-[13px] md:text-sm text-ivory/45 max-w-2xl leading-relaxed">
          {copy}
        </p>
        <Link
          href={href}
          className="group inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-gold/70 transition-colors duration-300 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold/60"
        >
          {label}
          <ArrowUpRight
            size={12}
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </Link>
      </div>
    </div>
  );
}
