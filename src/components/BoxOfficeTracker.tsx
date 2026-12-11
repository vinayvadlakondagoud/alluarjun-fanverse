"use client";

import EditorialHeader from "./EditorialHeader";

interface FilmCollection {
  title: string;
  year: number;
  india: number;
  overseas: number;
  worldwide: number;
  inflationMultiplier: number;
  verdict: string;
  rank: number;
}

const films: FilmCollection[] = [
  { title: "Pushpa 2: The Rule", year: 2024, india: 1471, overseas: 271, worldwide: 1742, inflationMultiplier: 1.05, verdict: "All-Time Blockbuster", rank: 1 },
  { title: "Pushpa: The Rise", year: 2021, india: 265, overseas: 85, worldwide: 350, inflationMultiplier: 1.20, verdict: "Blockbuster", rank: 2 },
  { title: "Ala Vaikunthapurramuloo", year: 2020, india: 240, overseas: 29, worldwide: 269, inflationMultiplier: 1.30, verdict: "Blockbuster", rank: 3 },
  { title: "Sarrainodu", year: 2016, india: 115, overseas: 11, worldwide: 126, inflationMultiplier: 1.60, verdict: "Blockbuster", rank: 4 },
  { title: "Duvvada Jagannadham", year: 2017, india: 102, overseas: 12, worldwide: 114, inflationMultiplier: 1.50, verdict: "Average", rank: 5 },
  { title: "Race Gurram", year: 2014, india: 98, overseas: 12, worldwide: 110, inflationMultiplier: 1.80, verdict: "Blockbuster", rank: 6 },
  { title: "Naa Peru Surya", year: 2018, india: 88, overseas: 12, worldwide: 100, inflationMultiplier: 1.45, verdict: "Average", rank: 7 },
  { title: "S/O Satyamurthy", year: 2015, india: 76, overseas: 9, worldwide: 85, inflationMultiplier: 1.70, verdict: "Super Hit", rank: 8 },
  { title: "Julayi", year: 2012, india: 75, overseas: 10, worldwide: 85, inflationMultiplier: 2.00, verdict: "Super Hit", rank: 9 },
  { title: "Iddarammayilatho", year: 2013, india: 55, overseas: 7, worldwide: 62, inflationMultiplier: 1.90, verdict: "Hit", rank: 10 },
  { title: "Arya", year: 2004, india: 27, overseas: 3, worldwide: 30, inflationMultiplier: 3.50, verdict: "Blockbuster", rank: 11 },
];

/**
 * The box-office chapter as a ledger.
 *
 * It used to be a pinned scroll story: one film per 45vh, the lifetime total
 * climbing as you travelled. In practice the section's height utility never
 * resolved, so the pin had no scroll distance and ten films were unreachable.
 * A ledger is both more honest and more useful — every film, one screen, no
 * theatre. The numbers stay inflation-adjusted so old releases are comparable.
 */
export default function BoxOfficeTracker() {
  const maxWW = Math.max(
    ...films.map((f) => Math.round(f.worldwide * f.inflationMultiplier))
  );
  const totalWorldwide = films.reduce(
    (sum, f) => sum + Math.round(f.worldwide * f.inflationMultiplier),
    0
  );
  const topFilm = films[0];
  const topWW = Math.round(topFilm.worldwide * topFilm.inflationMultiplier);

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
        meta="11 films · inflation-adjusted to 2026"
        className="relative z-10"
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10 pt-10 md:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* ═══ Summary column ═══ */}
          <div className="lg:col-span-4">
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-ivory/40">
              Worldwide lifetime gross
            </p>
            <p className="mt-3 font-mass text-5xl md:text-6xl leading-none text-ivory tabular-nums">
              ₹{totalWorldwide.toLocaleString("en-IN")}
              <span className="text-2xl md:text-3xl align-top text-gold/70 ml-1">Cr</span>
            </p>
            <p className="mt-3 font-body text-sm text-ivory/45 leading-relaxed max-w-xs">
              Across 11 reported releases, adjusted to 2026 rupees. Not a box-office
              record claim — a way to read the career at a glance.
            </p>

            <div className="mt-8 border-t border-ivory/10">
              <div className="flex items-baseline justify-between gap-4 border-b border-ivory/10 py-3">
                <span className="font-mono text-[9px] tracking-[0.24em] uppercase text-ivory/40">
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
                <span className="font-mono text-[9px] tracking-[0.24em] uppercase text-ivory/40">
                  National Award
                </span>
                <span className="font-mono text-xs text-ivory/80 text-right">
                  Best Actor
                  <span className="block text-[10px] text-ivory/40 mt-0.5">2023</span>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <span className="font-mono text-[9px] tracking-[0.24em] uppercase text-ivory/40">
                  Years active
                </span>
                <span className="font-mono text-xs text-ivory/80">2003 — present</span>
              </div>
            </div>
          </div>

          {/* ═══ The ledger ═══ */}
          <div className="lg:col-span-8">
            <div className="flex items-baseline justify-between border-b border-ivory/15 pb-3">
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-ivory/40">
                Film
              </span>
              <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-ivory/40">
                Worldwide
              </span>
            </div>

            {films.map((film) => {
              const ww = Math.round(film.worldwide * film.inflationMultiplier);
              const barW = (ww / maxWW) * 100;

              return (
                <div
                  key={film.title}
                  className="grid grid-cols-[1.25rem_1fr_auto] md:grid-cols-[1.5rem_1fr_auto] items-baseline gap-x-3 md:gap-x-4 border-b border-ivory/[0.07] py-3"
                >
                  <span className="font-mono text-[10px] text-ivory/25 tabular-nums">
                    {String(film.rank).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <p className="font-heading text-[12px] md:text-[13px] tracking-wide uppercase text-ivory/90 leading-snug">
                        {film.title}
                      </p>
                      <span className="font-mono text-[9px] text-ivory/35">{film.year}</span>
                      <span className="hidden sm:inline font-mono text-[8px] tracking-[0.16em] uppercase text-ivory/30 border border-ivory/10 px-1.5 py-px">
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
                    ₹{ww.toLocaleString("en-IN")}
                    <span className="text-[9px] text-gold/45 ml-1">Cr</span>
                  </span>
                </div>
              );
            })}

            <p className="mt-4 font-mono text-[9px] tracking-[0.2em] uppercase text-ivory/30">
              Rounded reported gross · adjusted for inflation · figures are indicative
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
