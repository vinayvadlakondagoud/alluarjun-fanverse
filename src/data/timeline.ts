/**
 * Single source of truth for the career chronology.
 *
 * Two views render these entries: the homepage "Journey" chapter (highlights
 * only, as a teaser) and /timeline (the full chronology with era filters).
 * Before this file existed the two lists disagreed about dates, awards and
 * even which film won the National Award, so both now read one array.
 */
export type Era = "early" | "mid" | "peak" | "upcoming";

export type TimelineIcon = "star" | "film" | "award" | "flame" | "rocket";

export interface Milestone {
  year: string;
  title: string;
  description: string;
  era: Era;
  icon: TimelineIcon;
  /** Turning point — the homepage chapter shows only these. */
  highlight?: boolean;
  /** Official-style verdict / status chip shown on the block. */
  tag?: string;
}

export const ERA_ORDER: Era[] = ["early", "mid", "peak", "upcoming"];

export const ERA_META: Record<Era, { label: string; range: string }> = {
  early: { label: "Early Career", range: "1985 — 2006" },
  mid: { label: "Rise to Stardom", range: "2007 — 2013" },
  peak: { label: "Icon Star Era", range: "2014 — 2025" },
  upcoming: { label: "The Next Chapter", range: "2026 →" },
};

export const TIMELINE: Milestone[] = [
  {
    year: "1985",
    title: "Child Artist Debut",
    description:
      "First screen appearance in Chiranjeevi's Vijetha at age 3 — a glimpse of the star to come.",
    era: "early",
    icon: "star",
    tag: "The Beginning",
  },
  {
    year: "2003",
    title: "Gangotri — Lead Debut",
    description:
      "Lead debut under K. Raghavendra Rao. Commercial success established him as a promising newcomer in Telugu cinema.",
    era: "early",
    icon: "film",
    highlight: true,
    tag: "Debut",
  },
  {
    year: "2004",
    title: "Arya — The Breakthrough",
    description:
      "Sukumar's cult classic Arya became a Blockbuster. Won the Nandi Special Jury Award. Cemented his reputation as a stylish performer.",
    era: "early",
    icon: "award",
    highlight: true,
    tag: "Blockbuster",
  },
  {
    year: "2005",
    title: "Bunny",
    description:
      "Action-romance with V.V. Vinayak. Super Hit. The film that gave him the enduring nickname 'Bunny' among fans.",
    era: "early",
    icon: "film",
    tag: "Super Hit",
  },
  {
    year: "2006",
    title: "Happy",
    description:
      "Romantic drama with A. Karunakaran and music by Yuvan Shankar Raja. Showed his softer, romantic side early in his career.",
    era: "early",
    icon: "film",
  },
  {
    year: "2007",
    title: "Desamuduru — Action Star",
    description:
      "Puri Jagannadh's blockbuster established him as a mass action hero. Won the Filmfare Best Actor Jury Award.",
    era: "mid",
    icon: "flame",
    highlight: true,
    tag: "Blockbuster",
  },
  {
    year: "2008",
    title: "Parugu — First Filmfare",
    description:
      "Won Filmfare Best Actor – Telugu for the first time. A romantic drama that showed his range beyond action.",
    era: "mid",
    icon: "award",
    highlight: true,
    tag: "Filmfare Win",
  },
  {
    year: "2009",
    title: "Arya 2",
    description:
      "Reunion with Sukumar. A darker, more intense sequel. Cult following grew over the years and cemented the Sukumar–Bunny partnership.",
    era: "mid",
    icon: "film",
    tag: "Cult Classic",
  },
  {
    year: "2010",
    title: "Varudu",
    description:
      "Action-drama directed by Balasekaran. A commercial entertainer that kept his box office momentum going.",
    era: "mid",
    icon: "film",
  },
  {
    year: "2010",
    title: "Vedam — Critical Masterpiece",
    description:
      "Acclaimed performance as Cable Raju in Krish's multi-starrer. Won Filmfare Best Actor and is widely considered his finest acting performance.",
    era: "mid",
    icon: "award",
    highlight: true,
    tag: "Filmfare Win",
  },
  {
    year: "2011",
    title: "Badrinath",
    description:
      "Action entertainer with V.V. Vinayak. Keeravani's music stood out. Maintained his mass hero positioning.",
    era: "mid",
    icon: "film",
  },
  {
    year: "2012",
    title: "Julayi — Trivikram Era Begins",
    description:
      "First collaboration with Trivikram Srinivas. Super Hit. Marked the beginning of a legendary director-actor partnership.",
    era: "mid",
    icon: "star",
    highlight: true,
    tag: "Super Hit",
  },
  {
    year: "2013",
    title: "Iddarammayilatho",
    description:
      "Puri Jagannadh reunion. Action-romance set in Spain, visually stylish but met with mixed reviews commercially.",
    era: "mid",
    icon: "film",
  },
  {
    year: "2014",
    title: "Race Gurram — Megastar Status",
    description:
      "Biggest blockbuster at the time. Third Filmfare Best Actor. Surender Reddy's action-comedy elevated him to confirmed megastar status.",
    era: "peak",
    icon: "flame",
    highlight: true,
    tag: "Blockbuster",
  },
  {
    year: "2015",
    title: "S/O Satyamurthy",
    description:
      "Second Trivikram collaboration. Super Hit family entertainer with mass appeal that proved his range in emotional roles.",
    era: "peak",
    icon: "film",
    tag: "Super Hit",
  },
  {
    year: "2015",
    title: "Rudhramadevi — Versatility Proven",
    description:
      "Filmfare Best Supporting Actor as Gona Ganna Reddy in Gunasekhar's historical epic. Showed his range in period cinema alongside Anushka.",
    era: "peak",
    icon: "award",
    highlight: true,
    tag: "Filmfare Win",
  },
  {
    year: "2016",
    title: "Sarrainodu",
    description:
      "Boyapati Srinu's mass action entertainer. Blockbuster collecting ₹125+ Cr and reinforcing his dominance in the mass-action space.",
    era: "peak",
    icon: "flame",
    tag: "₹125+ Cr",
  },
  {
    year: "2017",
    title: "DJ: Duvvada Jagannadham",
    description:
      "Harish Shankar's action-comedy. Super Hit. He played a Brahmin chef turned vigilante — a unique mass character.",
    era: "peak",
    icon: "film",
    tag: "Super Hit",
  },
  {
    year: "2018",
    title: "Naa Peru Surya — Military Action",
    description:
      "Vakkantham Vamsi's directorial debut. A patriotic military drama that showed his commitment to intense, physically demanding roles.",
    era: "peak",
    icon: "film",
  },
  {
    year: "2020",
    title: "Ala Vaikunthapurramuloo",
    description:
      "Trivikram's entertainer became a cultural phenomenon. One of the highest-grossing Telugu films ever (₹280+ Cr), and 'Butta Bomma' became a national anthem.",
    era: "peak",
    icon: "star",
    highlight: true,
    tag: "₹280+ Cr",
  },
  {
    year: "2021",
    title: "Pushpa: The Rise — Pan-Indian Icon",
    description:
      "Pan-Indian phenomenon. Sukumar's direction, DSP's music and his iconic Pushpa Raj made it a sensation and turned him into a national star.",
    era: "peak",
    icon: "flame",
    highlight: true,
    tag: "Pan-India Breakout",
  },
  {
    year: "2023",
    title: "National Film Award — Best Actor",
    description:
      "The 69th National Film Awards named him Best Actor for Pushpa: The Rise — the first Telugu actor ever to win the honour.",
    era: "peak",
    icon: "award",
    highlight: true,
    tag: "National Award",
  },
  {
    year: "2024",
    title: "Pushpa 2: The Rule — Record Breaker",
    description:
      "Third highest-grossing Indian film of all time (₹1,800+ Cr worldwide). Won Filmfare Best Actor and redefined pan-Indian cinema scale entirely.",
    era: "peak",
    icon: "flame",
    highlight: true,
    tag: "₹1,800+ Cr",
  },
  {
    year: "2025",
    title: "IFFI Special Recognition",
    description:
      "Honoured at the 55th IFFI Goa for Outstanding Contribution to Bharatiya Cinema — a national acknowledgment of his pan-Indian impact.",
    era: "peak",
    icon: "award",
    tag: "Honour",
  },
  {
    year: "2027",
    title: "Raaka — Atlee Collaboration",
    description:
      "Massive pan-Indian sci-fi epic with Atlee (director) and Deepika Padukone. Sun Pictures, Anirudh scoring. Among the most anticipated Indian films ever.",
    era: "upcoming",
    icon: "rocket",
    highlight: true,
    tag: "In Production",
  },
  {
    year: "TBA",
    title: "AA23 × Lokesh Kanagaraj",
    description:
      "First collaboration with Lokesh Kanagaraj (Kaithi, Vikram, Leo). Mythri Movie Makers. Gritty action thriller expected.",
    era: "upcoming",
    icon: "rocket",
    tag: "Announced",
  },
  {
    year: "TBA",
    title: "AA24 × Basil Joseph",
    description:
      "First collaboration with Basil Joseph (Minnal Murali). A fresh creative pairing promising a new tone for the Icon Star.",
    era: "upcoming",
    icon: "rocket",
    tag: "Announced",
  },
  {
    year: "TBA",
    title: "AA25 × Sandeep Reddy Vanga",
    description:
      "The blockbuster combo of Allu Arjun and Sandeep Reddy Vanga (Animal). One of the most talked-about potential pairings in Indian cinema.",
    era: "upcoming",
    icon: "rocket",
    tag: "Announced",
  },
  {
    year: "TBA",
    title: "Pushpa 3: The Rampage",
    description:
      "The Pushpa trilogy concludes. Sukumar returns to direct the final chapter. After ₹1,800+ Cr, expectations are stratospheric.",
    era: "upcoming",
    icon: "rocket",
    highlight: true,
    tag: "Awaited",
  },
];

/** Turning points only — keeps the homepage chapter a teaser, not an archive. */
export const TIMELINE_HIGHLIGHTS = TIMELINE.filter((m) => m.highlight);

export const MILESTONE_COUNT = TIMELINE.length;
