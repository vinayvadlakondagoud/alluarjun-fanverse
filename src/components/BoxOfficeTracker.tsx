"use client";

import EditorialHeader from "./EditorialHeader";
import { FILM_COUNT } from "@/lib/site";
import {
  LEDGER_FILMS as films,
  LEDGER_TOTAL as totalWorldwide,
  LAST_UPDATED,
  LAST_UPDATED_LABEL,
  BOX_OFFICE_SOURCE,
  BOX_OFFICE_METHOD,
  adjustedWorldwide,
} from "@/data/boxOffice";

/**
 * The box-office chapter as a ledger.
 *
 * It used to be a pinned scroll story: one film per 45vh, the lifetime total
 * climbing as you travelled. In practice the section's height utility never
 * resolved, so the pin had no scroll distance and ten films were unreachable.
 * A ledger is both more honest and more useful — every film, one screen, no
 * theatre. The numbers stay inflation-adjusted so old releases are comparable.
 *
 * The figures and their provenance live in `src/data/boxOffice.ts`; this file
 * only draws them. The closing source note is part of the design, not a legal
 * footnote: a fan archive that cites its numbers reads as an archive.
 */
export default function BoxOfficeTracker() {
  const maxWW = Math.max(...films.map(adjustedWorldwide));
  const topFilm = films[0];
  const topWW = adjustedWorldwide(topFilm);

  return (
    <section
      id="boxoffice"
      className="relative py-20 md:py-28 bg-obsidian bg-grain overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[18%] left-[8%] w-[500px] h-[500px] rounded-full bg-gold/[0.035] blur-[120px]" />
        <div className="absolute bottom-[12%] right-[5%] w-[400px] h-[400px] rounded-full bg-ember/[0.03] blur-[120px]" />
      </div>

      <EditorialHeader
        chapter="06"
        kicker="The Numbers"
        title={
          <>
            THE NUMBERS <span className="text-gold">SPEAK</span>
          </>
        }
        lede="Every film, one ledger. Worldwide theatrical gross, adjusted for inflation so a 2004 hit can stand beside a 2024 record."
        meta={`${films.length} of ${FILM_COUNT} films · inflation-adjusted to 2026`}
        className="relative z-10"
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10 pt-10 md:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* ═══ Summary column ═══ */}
          <div className="lg:col-span-4">
            <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-ivory/60">
              Worldwide lifetime gross
            </p>
            <p className="mt-3 font-mass text-5xl md:text-6xl leading-none text-ivory tabular-nums">
              ₹{totalWorldwide.toLocaleString("en-IN")}
              <span className="text-2xl md:text-3xl align-top text-gold/80 ml-1">Cr</span>
            </p>
            <p className="mt-3 font-body text-[15px] leading-relaxed text-ivory/70 max-w-[42ch]">
              Across {films.length} reported releases, restated in 2026 rupees. Not a
              box-office record claim — a way to read the career at a glance.
            </p>

            <div className="mt-8 border-t border-ivory/10">
              <div className="flex items-baseline justify-between gap-4 border-b border-ivory/10 py-3">
                <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-ivory/60">
                  Highest
                </span>
                <span className="font-mono text-xs text-ivory/80 text-right">
                  {topFilm.title}
                  <span className="block text-[10px] text-gold/70 mt-0.5">
                    ₹{topWW.toLocaleString("en-IN")} Cr
                  </span>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-ivory/10 py-3">
                <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-ivory/60">
                  National Award
                </span>
                <span className="font-mono text-xs text-ivory/80 text-right">
                  Best Actor
                  <span className="block text-[10px] text-ivory/40 mt-0.5">2023</span>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-ivory/60">
                  Years active
                </span>
                <span className="font-mono text-xs text-ivory/80">2003 — present</span>
              </div>
            </div>
          </div>

          {/* ═══ The ledger ═══ */}
          <div className="lg:col-span-8">
            <div className="flex items-baseline justify-between border-b border-ivory/15 pb-3">
              <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-ivory/60">
                Film
              </span>
              <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-ivory/60">
                Worldwide
              </span>
            </div>

            {films.map((film) => {
              const ww = adjustedWorldwide(film);
              const barW = (ww / maxWW) * 100;

              return (
                <div
                  key={film.title}
                  className="grid grid-cols-[1.25rem_1fr_auto] md:grid-cols-[1.5rem_1fr_auto] items-baseline gap-x-3 md:gap-x-4 border-b border-ivory/[0.07] py-3"
                >
                  <span className="font-mono text-[10px] text-ivory/45 tabular-nums">
                    {String(film.rank).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <p className="font-heading text-[12px] md:text-[13px] tracking-wide uppercase text-ivory/90 leading-snug">
                        {film.title}
                      </p>
                      <span className="font-mono text-[9px] text-ivory/50">{film.year}</span>
                      <span className="hidden sm:inline font-mono text-[9px] tracking-[0.16em] uppercase text-ivory/50 border border-ivory/15 px-1.5 py-px">
                        {film.verdict}
                      </span>
                    </div>
                    <div className="mt-2 h-px bg-ivory/[0.08]">
                      <div
                        className="h-px bg-gold/50"
                        style={{ width: `${barW}%` }}
                      />
                    </div>
                  </div>

                  <span className="font-mono text-[11px] md:text-xs text-gold/90 tabular-nums">
                    ₹{adjustedWorldwide(film).toLocaleString("en-IN")}
                    <span className="text-[9px] text-gold/75 ml-1">Cr</span>
                  </span>
                </div>
              );
            })}

            <div className="mt-5 border-t border-ivory/10 pt-4 space-y-1.5">
              <p className="font-mono text-[10px] leading-relaxed text-ivory/60">
                <span className="uppercase tracking-[0.2em] text-gold/80">Source</span>{" "}
                {BOX_OFFICE_SOURCE}
              </p>
              <p className="font-mono text-[10px] leading-relaxed text-ivory/50">
                {BOX_OFFICE_METHOD} Last updated{" "}
                <time dateTime={LAST_UPDATED}>{LAST_UPDATED_LABEL}</time>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
