"use client";

import EditorialHeader from "./EditorialHeader";
import {
  TIMELINE_HIGHLIGHTS,
  MILESTONE_COUNT,
  ERA_META,
  ERA_ORDER,
  type Era,
} from "@/data/timeline";

/**
 * The homepage chapter is a four-column era rail, not the full chronology.
 *
 * The old version alternated cards along a spine: fourteen turning points read
 * as fourteen screens, and the chapter became taller than the rest of the page.
 * A reader needs the shape of the career here — four movements, the moments
 * that changed it — and /timeline is the place for all 24 entries.
 */
const eraTone: Record<Era, { accent: string; rule: string }> = {
  early: { accent: "text-gold/80", rule: "bg-gold/40" },
  mid: { accent: "text-gold/80", rule: "bg-gold/40" },
  peak: { accent: "text-ember/85", rule: "bg-ember/45" },
  upcoming: { accent: "text-ember/85", rule: "bg-ember/45" },
};

export default function Timeline() {
  return (
    <section
      id="timeline"
      className="relative py-20 md:py-28 bg-obsidian bg-grain overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* ═══ Cinematic grade — warm through the career, cool at the edge ═══ */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[8%] left-[8%] w-[420px] h-[420px] rounded-full bg-gold/[0.04] blur-[120px]" />
        <div className="absolute bottom-[6%] right-[6%] w-[460px] h-[460px] rounded-full bg-ember/[0.035] blur-[120px]" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 120% 90% at 50% 40%, transparent 55%, rgba(3,3,4,0.55) 100%)",
          }}
        />
      </div>

      <EditorialHeader
        chapter="08"
        kicker="The Journey"
        title={
          <>
            THE <span className="text-gold">TIMELINE</span>
          </>
        }
        lede={`From a child artist in 1985 to India's Icon Star — ${TIMELINE_HIGHLIGHTS.length} turning points across four chapters. The full chronology lives on the timeline page.`}
        meta={`${MILESTONE_COUNT} entries · 1985 — 2026`}
        className="relative z-10"
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10 pt-10 md:pt-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-ivory/10 border border-ivory/10">
          {ERA_ORDER.map((era) => {
            const meta = ERA_META[era];
            const tone = eraTone[era];
            const items = TIMELINE_HIGHLIGHTS.filter((m) => m.era === era);

            return (
              <div key={era} className="bg-obsidian p-5 md:p-6">
                <p
                  className={`font-mono text-[9px] tracking-[0.3em] uppercase ${tone.accent}`}
                >
                  {meta.label}
                </p>
                <p className="mt-1.5 font-mass text-xl md:text-2xl tracking-wide text-ivory leading-none">
                  {meta.range}
                </p>
                <span className={`block h-px w-8 mt-4 ${tone.rule}`} />

                <ul className="mt-1">
                  {items.map((m) => (
                    <li
                      key={`${m.year}-${m.title}`}
                      className="group border-b border-ivory/[0.07] py-3 last:border-0"
                    >
                      <span className="font-mono text-[10px] tracking-[0.2em] text-ivory/60">
                        {m.year}
                      </span>
                      <p className="mt-1 font-heading text-[13px] md:text-[14px] tracking-wide uppercase leading-snug text-ivory/85 transition-colors duration-300 group-hover:text-gold">
                        {m.title}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <p className="mt-6 font-mono text-[10px] tracking-[0.25em] uppercase text-ivory/60">
          {MILESTONE_COUNT} moments in the full chronology · four eras
        </p>
      </div>
    </section>
  );
}
