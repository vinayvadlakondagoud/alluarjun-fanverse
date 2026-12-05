import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PRIMARY_NAV, SECONDARY_NAV } from "@/lib/nav";
import FanExperience from "@/components/FanExperience";

export const metadata: Metadata = {
  title: "Explore — Every Corner of the Allu Arjun Fan Verse",
  description:
    "One index for the whole tribute: biography, filmography, awards, timeline, gallery, videos, quotes, collaborators, the Pushpa universe, fan art and the interactive fan features.",
  alternates: { canonical: "/explore" },
  openGraph: {
    title: "Explore — Every Corner of the Allu Arjun Fan Verse",
    description:
      "One index for the whole tribute: biography, filmography, awards, timeline, gallery, videos, quotes, collaborators, the Pushpa universe and the interactive fan features.",
    url: "/explore",
    siteName: "Allu Arjun — The Icon Star",
    type: "website",
  },
};

/* The interactive playground cards already cover these five, so the directory
   below lists the editorial destinations only. */
const INTERACTIVE = new Set(["/quiz", "/soundtrack", "/ar-experience", "/fan-art", "/fan-wall"]);

const sections = [
  {
    heading: "The story",
    note: "Who he is, what he made, what it earned him.",
    links: PRIMARY_NAV.filter((l) => l.href !== "/explore"),
  },
  {
    heading: "The archive",
    note: "The material that did not fit on the homepage.",
    links: SECONDARY_NAV.filter((l) => !INTERACTIVE.has(l.href)),
  },
];

export default function ExplorePage() {
  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
      <section className="relative overflow-hidden pt-32 pb-16 md:pt-44">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.03] blur-[120px]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/15 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-5xl px-6 text-center">
          <span className="mb-6 inline-flex items-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] uppercase tracking-[0.5em] text-gold/60">
              Index
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/40" />
          </span>

          <h1 className="font-mass text-6xl uppercase tracking-wide text-ivory text-embossed md:text-8xl lg:text-9xl">
            EXPLORE
          </h1>

          <p className="mx-auto mt-6 max-w-xl font-display text-lg italic text-smoke/70 md:text-xl">
            The homepage is nine chapters. Everything else lives here.
          </p>

          <div className="divider-3d mx-auto mt-8 w-32 md:w-48" />
        </div>
      </section>

      {sections.map((group) => (
        <section key={group.heading} className="relative pb-16">
          <div className="mx-auto max-w-5xl px-6">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-gold/10 pb-3">
              <h2 className="font-heading text-sm uppercase tracking-[0.3em] text-gold/70">
                {group.heading}
              </h2>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-smoke/80">
                {group.note}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {group.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group relative flex items-start gap-4 border border-charcoal/60 bg-onyx/40 p-5 transition-all duration-300 hover:border-gold/30 hover:bg-onyx/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold/60"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 shrink-0 font-mono text-sm text-gold/40 transition-colors group-hover:text-gold/80"
                  >
                    {link.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading text-sm uppercase tracking-[0.18em] text-ivory transition-colors group-hover:text-gold">
                      {link.label}
                    </span>
                    <span className="mt-1.5 block text-[11px] leading-relaxed text-smoke/75">
                      {link.blurb}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={14}
                    aria-hidden
                    className="mt-1 shrink-0 text-gold/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold/70"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ))}

      <FanExperience />
    </main>
  );
}
