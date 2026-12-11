/**
 * The box-office ledger — the single source of truth for every rupee figure on
 * the site.
 *
 * Chapter 06 used to own this array privately while the filmography chapter
 * hard-coded a different career total (₹3,853 Cr) and a different inflation
 * story. Two totals on one homepage is the fastest way to lose a reader's
 * trust, so the ledger now lives here: the homepage table, the filmography
 * stat row and the footer provenance line all derive from it.
 *
 * Method, stated on the page rather than implied:
 *   - `worldwide` is reported theatrical gross in the year of release, in ₹ Cr.
 *   - `inflationMultiplier` restates it in 2026 rupees (CPI-style, rounded).
 *   - Only releases with a public worldwide figure are tracked; 11 of the 22
 *     films qualify. This is a reading aid, not a record claim.
 *   - All figures are rounded and indicative; where trades disagree the lower
 *     reported figure is used.
 */

export interface LedgerFilm {
  title: string;
  year: number;
  india: number;
  overseas: number;
  worldwide: number;
  inflationMultiplier: number;
  verdict: string;
  rank: number;
}

export const LEDGER_FILMS: LedgerFilm[] = [
  { title: "Pushpa 2: The Rule", year: 2024, india: 1471, overseas: 271, worldwide: 1742, inflationMultiplier: 1.05, verdict: "All-Time Blockbuster", rank: 1 },
  { title: "Pushpa: The Rise", year: 2021, india: 265, overseas: 85, worldwide: 350, inflationMultiplier: 1.2, verdict: "Blockbuster", rank: 2 },
  { title: "Ala Vaikunthapurramuloo", year: 2020, india: 240, overseas: 29, worldwide: 269, inflationMultiplier: 1.3, verdict: "Blockbuster", rank: 3 },
  { title: "Sarrainodu", year: 2016, india: 115, overseas: 11, worldwide: 126, inflationMultiplier: 1.6, verdict: "Blockbuster", rank: 4 },
  { title: "Duvvada Jagannadham", year: 2017, india: 102, overseas: 12, worldwide: 114, inflationMultiplier: 1.5, verdict: "Average", rank: 5 },
  { title: "Race Gurram", year: 2014, india: 98, overseas: 12, worldwide: 110, inflationMultiplier: 1.8, verdict: "Blockbuster", rank: 6 },
  { title: "Naa Peru Surya", year: 2018, india: 88, overseas: 12, worldwide: 100, inflationMultiplier: 1.45, verdict: "Average", rank: 7 },
  { title: "S/O Satyamurthy", year: 2015, india: 76, overseas: 9, worldwide: 85, inflationMultiplier: 1.7, verdict: "Super Hit", rank: 8 },
  { title: "Julayi", year: 2012, india: 75, overseas: 10, worldwide: 85, inflationMultiplier: 2.0, verdict: "Super Hit", rank: 9 },
  { title: "Iddarammayilatho", year: 2013, india: 55, overseas: 7, worldwide: 62, inflationMultiplier: 1.9, verdict: "Hit", rank: 10 },
  { title: "Arya", year: 2004, india: 27, overseas: 3, worldwide: 30, inflationMultiplier: 3.5, verdict: "Blockbuster", rank: 11 },
];

/** Each row restated in 2026 rupees. */
export const adjustedWorldwide = (film: LedgerFilm) =>
  Math.round(film.worldwide * film.inflationMultiplier);

export const LEDGER_TOTAL = LEDGER_FILMS.reduce(
  (sum, film) => sum + adjustedWorldwide(film),
  0,
);

/**
 * Provenance. Bump LAST_UPDATED whenever a figure, date or status changes —
 * "last updated" that never moves is worse than no date at all.
 */
export const LAST_UPDATED = "2026-12-11";

export const LAST_UPDATED_LABEL = "11 December 2026";

export const BOX_OFFICE_SOURCE =
  "Studio press releases and trade reports (Box Office India, Sacnilk, The Numbers), cross-checked against year-end industry summaries.";

export const BOX_OFFICE_METHOD =
  "Worldwide theatrical gross, ₹ crore, rounded. Restated in 2026 rupees with a per-year inflation multiplier. Indicative, not audited.";
