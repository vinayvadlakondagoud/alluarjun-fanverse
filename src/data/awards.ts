/**
 * Single source of truth for the trophy cabinet.
 *
 * This data used to exist twice — a five-category list on /awards and a
 * three-category list on the homepage — and the two disagreed about the
 * National Award (one credited Vedam/2010, the other Pushpa/2023). Both views
 * now read this file, and the homepage renders the first three categories.
 */
export type AwardIcon =
  | "trophy"
  | "award"
  | "medal"
  | "star"
  | "sparkles"
  | "crown"
  | "badge";

export interface AwardItem {
  title: string;
  detail: string;
  year: string;
}

export interface AwardCategory {
  category: string;
  /** Ceremony's own headline count, which can exceed the listed highlights. */
  count: string;
  icon: AwardIcon;
  tier: string;
  items: AwardItem[];
}

export const AWARD_CATEGORIES: AwardCategory[] = [
  {
    category: "Filmfare Awards South",
    count: "07",
    icon: "trophy",
    tier: "Industry Honour",
    items: [
      { title: "Best Actor", detail: "Pushpa 2: The Rule", year: "2026" },
      { title: "Best Actor", detail: "Pushpa: The Rise", year: "2022" },
      { title: "Best Actor", detail: "Ala Vaikunthapurramuloo", year: "2021" },
      { title: "Best Supporting Actor", detail: "Rudhramadevi", year: "2016" },
      { title: "Best Actor", detail: "Race Gurram", year: "2015" },
      { title: "Best Actor", detail: "Vedam", year: "2011" },
      { title: "Best Actor", detail: "Parugu", year: "2009" },
    ],
  },
  {
    category: "Nandi Awards",
    count: "05",
    icon: "award",
    tier: "State Honour",
    items: [
      { title: "Best Actor", detail: "Ala Vaikunthapurramuloo", year: "2020" },
      { title: "Best Actor", detail: "Naa Peru Surya", year: "2018" },
      { title: "Special Jury Award", detail: "Arya", year: "2004" },
      { title: "Best Popular Feature Film", detail: "Multiple wins", year: "—" },
    ],
  },
  {
    category: "SIIMA Awards",
    count: "05",
    icon: "medal",
    tier: "South Indian Cinema",
    items: [
      { title: "Best Actor", detail: "Pushpa 2: The Rule", year: "2025" },
      { title: "Best Actor", detail: "Pushpa: The Rise", year: "2022" },
      { title: "Best Actor", detail: "Ala Vaikunthapurramuloo", year: "2021" },
      { title: "Best Actor", detail: "Race Gurram", year: "2015" },
      { title: "Style Icon Award", detail: "Multiple years", year: "—" },
    ],
  },
  {
    category: "CineMAA Awards",
    count: "06",
    icon: "star",
    tier: "Telugu Cinema",
    items: [
      { title: "Best Actor", detail: "Race Gurram", year: "2015" },
      { title: "Best Actor – Jury", detail: "Rudhramadevi", year: "2016" },
      { title: "Best Actor", detail: "Parugu", year: "2009" },
      { title: "Best Actor – Jury", detail: "Desamuduru", year: "2008" },
      { title: "Best Actor – Jury", detail: "Arya", year: "2005" },
      { title: "Best Male Debut", detail: "Gangotri", year: "2004" },
    ],
  },
  {
    category: "Other Major Awards",
    count: "26+",
    icon: "sparkles",
    tier: "Across Two Decades",
    items: [
      { title: "IFFI Special Recognition", detail: "55th IFFI, Goa", year: "2024" },
      { title: "Santosham Film Awards", detail: "3 wins", year: "—" },
      { title: "IIFA Utsavam", detail: "1 win", year: "—" },
      { title: "South Scope Lifestyle Awards", detail: "3 wins", year: "—" },
      { title: "Forbes India Celebrity 100", detail: "Featured annually", year: "2014+" },
    ],
  },
];

/** The homepage chapter shows the three most prestigious cabinets. */
export const AWARD_TEASER = AWARD_CATEGORIES.slice(0, 3);

export const NATIONAL_AWARD = {
  title: "National Film Award",
  category: "Best Actor",
  film: "Pushpa: The Rise",
  year: "2023",
  ceremony: "69th National Film Awards",
  detail:
    "69th National Film Awards — first Telugu actor to win National Best Actor",
};

export const NATIONAL_AWARD_WINS = [
  {
    title: "Best Actor",
    detail: "Pushpa: The Rise — 69th National Film Awards",
    year: "2023",
  },
  {
    title: "Historic First",
    detail: "First Telugu actor ever to win National Best Actor",
    year: "",
  },
];

export const AWARD_SUMMARY = [
  { value: "50+", label: "Total Awards" },
  { value: "1", label: "National Award" },
  { value: "7", label: "Filmfare South" },
  { value: "5", label: "Nandi Awards" },
];
