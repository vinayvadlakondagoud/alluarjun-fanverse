import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/**
 * Closes a homepage chapter with a route to the full story.
 *
 * The audit's core complaint was that the homepage tried to *be* every page:
 * nineteen full sections with no way out. Each chapter now ends by naming
 * what lives behind it and handing the visitor the door.
 */
export default function ExploreCta({
  href,
  label,
  note,
}: {
  href: string;
  label: string;
  note?: string;
}) {
  return (
    <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
      <div className="border-t border-gold/10 pt-5 pb-10 flex flex-wrap items-center justify-between gap-4">
        {/* 9px at smoke/35 measured 1.64:1 against obsidian. Gold at 75% keeps
            the muted, archival tone at 5.4:1 and is large enough to read. */}
        <p className="font-mono text-[10px] md:text-[11px] tracking-[0.3em] text-gold/75 uppercase">
          {note ?? "The full story lives on its own page"}
        </p>
        <Link
          href={href}
          className="group inline-flex items-center gap-3 border border-gold/25 bg-gold/[0.04] px-5 py-2.5 font-mono text-[10px] tracking-[0.28em] uppercase text-gold/80 transition-all duration-300 hover:border-gold/60 hover:bg-gold/[0.09] hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold/60"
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
