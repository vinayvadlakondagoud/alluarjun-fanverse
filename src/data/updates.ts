/**
 * Single source of truth for the update archive behind /fan-pulse.
 *
 * This is a *log*, not a live feed: every entry records what a named outlet
 * publicly reported, on a known date, with a link back to that outlet. Nothing
 * here is inferred. If a report did not state a detail, the entry does not
 * claim it — which is why `precision` exists: some reports give a month and no
 * day, and the UI prints "Nov 2025" instead of inventing the 20th.
 *
 * Dates are ISO (`YYYY-MM-DD`) so sorting and `<time dateTime>` both work
 * without a second, hand-maintained `dateSort` field that can drift.
 *
 * The `context` paragraphs are background that is already published elsewhere
 * on this site (film pages, filmography, awards). They are never new reporting
 * and never speculation.
 */

export type UpdateCategory = "production" | "announcements" | "awards";

export interface UpdateSource {
  /** Outlet or studio name, as it should be credited. */
  name: string;
  url: string;
  /**
   * True when `url` is the specific article/video. False when it is the
   * outlet's front page — the UI says so rather than implying a precise cite.
   */
  exact: boolean;
}

export interface Update {
  /** URL segment: /fan-pulse/<slug>. */
  slug: string;
  /** ISO date. For `precision: "month"` this is the first of that month. */
  date: string;
  precision: "day" | "month";
  category: UpdateCategory;
  title: string;
  /** One or two sentences. Used by the card, the page lede and the meta description. */
  summary: string;
  /** Background already published on this site. Optional. */
  context?: string[];
  source: UpdateSource;
  /** Short label for the filter chips (film, series or event). */
  tag: string;
  /** Slug in `src/app/movies/data.ts`, when the update is about a tracked film. */
  film?: string;
  /** Slug in `src/data/films.ts`, when the update is about a released film. */
  filmography?: string;
}

/**
 * The whole archive was last read against its sources on this date. Shown on
 * the hub so a visitor knows how stale the page can be.
 */
export const UPDATES_LAST_VERIFIED = "2026-07-09";

export const CATEGORY_LABELS: Record<UpdateCategory, string> = {
  production: "Production",
  announcements: "Announcements",
  awards: "Awards & Events",
};

export const CATEGORY_ORDER: UpdateCategory[] = ["production", "announcements", "awards"];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Authored newest-first. `updatesByDate` re-sorts, so this order is a hint only. */
export const updates: Update[] = [
  {
    slug: "aa23-look-test",
    date: "2026-07-09",
    precision: "day",
    category: "production",
    title: "AA23 Look Test Footage Surfaces — Western Aesthetic Revealed",
    summary:
      "Lokesh Kanagaraj ran a look test for Allu Arjun on AA23, and behind-the-scenes footage with a Western-inspired aesthetic is reported to be on the way. The title announcement is still awaited.",
    context: [
      "AA23 is Allu Arjun's 23rd film: Mythri Movie Makers produce, Lokesh Kanagaraj directs and Anirudh Ravichander composes. It is still untitled.",
      "Its announced shoot window follows Raaka, which is in production with Atlee and Sun Pictures.",
    ],
    source: { name: "Bollywood Hungama", url: "https://www.bollywoodhungama.com", exact: false },
    tag: "AA23",
    film: "aa23",
  },
  {
    slug: "femina-raaka",
    date: "2026-07-08",
    precision: "day",
    category: "production",
    title: "Atlee Confirms Femina George in a Key Raaka Role",
    summary:
      "Director Atlee confirmed Femina George has been cast in a key role for Raaka, after Preity Mukhundhan left the project over schedule conflicts.",
    context: [
      "Raaka pairs Allu Arjun with Deepika Padukone on screen for the first time, with Atlee directing and Sun Pictures producing.",
    ],
    source: { name: "Filmibeat", url: "https://www.filmibeat.com", exact: false },
    tag: "Raaka",
    film: "raaka",
  },
  {
    slug: "rashmika-raaka-schedule",
    date: "2026-06-27",
    precision: "day",
    category: "production",
    title: "Rashmika Mandanna Joins Raaka for the Mumbai Schedule",
    summary:
      "Rashmika Mandanna is set to join Pushpa co-star Allu Arjun for Raaka's Mumbai schedule, reuniting the pair after the Pushpa franchise.",
    source: { name: "Bollywood Hungama", url: "https://www.bollywoodhungama.com", exact: false },
    tag: "Raaka",
    film: "raaka",
  },
  {
    slug: "raaka-wrap-window",
    date: "2026-06-24",
    precision: "day",
    category: "production",
    title: "Raaka Shoot Targeted to Wrap by September, AA23 from December",
    summary:
      "Allu Arjun is reportedly aiming to finish Raaka by September 2026 before turning to AA23 with Lokesh Kanagaraj, which could go on floors in December.",
    context: [
      "Raaka is the film previously tracked as AA22×A6. It is listed on this site as In Production, with a 2027 release window and no locked date.",
    ],
    source: { name: "The Times of India", url: "https://timesofindia.indiatimes.com", exact: false },
    tag: "Schedule",
    film: "raaka",
  },
  {
    slug: "bihar-raaka-rights",
    date: "2026-04-29",
    precision: "day",
    category: "production",
    title: "Bihar Distributors Queue Up for Raaka Rights",
    summary:
      "Distributors in Bihar showed heavy interest in Raaka's state rights — a measure of Allu Arjun's following in the Hindi belt after the Pushpa franchise.",
    source: { name: "India Today", url: "https://www.indiatoday.in", exact: false },
    tag: "Raaka",
    film: "raaka",
  },
  {
    slug: "raaka-title-reveal",
    date: "2026-04-08",
    precision: "day",
    category: "announcements",
    title: "AA22×A6 Is Now Raaka — Title and First Look Unveiled",
    summary:
      "On Allu Arjun's 44th birthday, Sun Pictures unveiled the title Raaka and a first look showing a bald avatar with animalistic claws. Deepika Padukone co-stars; Atlee directs.",
    context: [
      "The film's page on this site records a reported budget in the ₹500–800 Cr range and a 2027 release window.",
    ],
    source: { name: "India TV / ANI", url: "https://www.indiatvnews.com", exact: false },
    tag: "Raaka",
    film: "raaka",
  },
  {
    slug: "filmfare-awards-south-70",
    date: "2026-02-22",
    precision: "day",
    category: "awards",
    title: "70th Filmfare Awards South — Allu Arjun and Mammootty Win Big",
    summary:
      "At the 70th Filmfare Awards South in Kochi, Allu Arjun and Mammootty took home major honours.",
    context: [
      "Allu Arjun's trophy cabinet, including the National Film Award for Best Actor, is catalogued on the awards page.",
    ],
    source: { name: "NewsBytes", url: "https://www.newsbytesapp.com", exact: false },
    tag: "Awards",
  },
  {
    slug: "aa25-vanga-confirmed",
    date: "2026-01-25",
    precision: "day",
    category: "announcements",
    title: "Bhushan Kumar Confirms the Allu Arjun–Vanga Film Is Not Shelved",
    summary:
      "Bhushan Kumar confirmed that the Allu Arjun and Sandeep Reddy Vanga collaboration under T-Series is still happening. The film was first announced in 2023.",
    context: [
      "The project is tracked on this site as AA25. No release date has been announced.",
    ],
    source: { name: "NewsBytes", url: "https://www.newsbytesapp.com", exact: false },
    tag: "AA25",
    film: "aa25",
  },
  {
    slug: "pushpa-2-japan-release",
    date: "2026-01-16",
    precision: "day",
    category: "awards",
    title: "Pushpa 2 Opens in Japan — The Iconic Line, Delivered in Japanese",
    summary:
      "Pushpa 2: The Rule released in Japanese theatres, and at the Tokyo premiere Allu Arjun delivered the 'Thaggedhe Le' line in Japanese.",
    context: [
      "Pushpa 2: The Rule is the second film in Sukumar's Pushpa series and the highest-grossing entry in it.",
    ],
    source: { name: "Bollywood Hungama", url: "https://www.bollywoodhungama.com", exact: false },
    tag: "Pushpa 2",
    filmography: "pushpa-2-the-rule",
  },
  {
    slug: "pushpa-3-preproduction",
    date: "2026-01-15",
    precision: "day",
    category: "announcements",
    title: "Pushpa 3 Pre-Production Begins in Hyderabad",
    summary:
      "Pre-production on Pushpa 3 has started, with an office leased in Hyderabad for script development and Sukumar confirmed. Reports point to a 2028 target and link Vijay Deverakonda to a possible antagonist role.",
    context: ["Pushpa 3 is tracked on this site with no announced release date."],
    source: { name: "Republic World / The Times of India", url: "https://www.republicworld.com", exact: false },
    tag: "Pushpa 3",
    film: "pushpa-3",
  },
  {
    slug: "aa23-announcement",
    date: "2026-01-14",
    precision: "day",
    category: "announcements",
    title: "AA23 Announced — Lokesh Kanagaraj, Allu Arjun and Anirudh",
    summary:
      "Mythri Movie Makers announced Allu Arjun's 23rd film with Lokesh Kanagaraj and music by Anirudh Ravichander, with an animated announcement video released on Bhogi.",
    context: [
      "The announcement carried the line 'a collaboration that will be eternal'.",
    ],
    source: {
      name: "Mythri Movie Makers",
      url: "https://www.youtube.com/watch?v=vpN-xTkg4m0",
      exact: true,
    },
    tag: "AA23",
    film: "aa23",
  },
  {
    slug: "iffi-special-recognition",
    date: "2025-11-01",
    precision: "month",
    category: "awards",
    title: "IFFI Special Recognition for Contribution to Bharatiya Cinema",
    summary:
      "Allu Arjun was honoured at the 55th International Film Festival of India for his outstanding contribution to Bharatiya Cinema — a national acknowledgment of his pan-Indian reach.",
    source: { name: "IFFI", url: "https://www.iffi.in", exact: false },
    tag: "IFFI",
  },
];

/** Newest first. ISO dates sort lexicographically, so no parsing is needed. */
export const updatesByDate: Update[] = [...updates].sort((a, b) => (a.date < b.date ? 1 : -1));

export function getUpdate(slug: string): Update | undefined {
  return updates.find((u) => u.slug === slug);
}

/** The newest entry, used for the hub's lead card. */
export const latestUpdate: Update | undefined = updatesByDate[0];

/**
 * Deterministic date formatting. `toLocaleDateString` differs between the
 * build machine and the browser, which is how hydration mismatches happen.
 */
export function formatUpdateDate(update: Pick<Update, "date" | "precision">): string {
  const [year, month, day] = update.date.split("-").map(Number);
  const label = `${MONTHS[month - 1]} ${year}`;
  return update.precision === "month" ? label : `${day} ${label}`;
}

/** Same formatting for a bare ISO string (used for the "last verified" line). */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function updateYear(update: Pick<Update, "date">): string {
  return update.date.slice(0, 4);
}

/** Groups the archive by calendar year, newest year first. */
export function groupByYear(list: Update[] = updatesByDate): { year: string; items: Update[] }[] {
  const groups: { year: string; items: Update[] }[] = [];
  for (const update of list) {
    const year = updateYear(update);
    const current = groups[groups.length - 1];
    if (current?.year === year) current.items.push(update);
    else groups.push({ year, items: [update] });
  }
  return groups;
}

/** Other entries about the same film or series, then the next newest overall. */
export function getRelatedUpdates(slug: string, count = 3): Update[] {
  const current = getUpdate(slug);
  if (!current) return [];
  const sameSubject = updatesByDate.filter(
    (u) => u.slug !== slug && (u.tag === current.tag || (current.film && u.film === current.film))
  );
  const rest = updatesByDate.filter(
    (u) => u.slug !== slug && !sameSubject.some((s) => s.slug === u.slug)
  );
  return [...sameSubject, ...rest].slice(0, count);
}

/** Previous / next entry in chronological order, for the article footer. */
export function getNeighbours(slug: string): { newer?: Update; older?: Update } {
  const index = updatesByDate.findIndex((u) => u.slug === slug);
  if (index === -1) return {};
  return { newer: updatesByDate[index - 1], older: updatesByDate[index + 1] };
}

export function countByCategory(category: UpdateCategory): number {
  return updates.filter((u) => u.category === category).length;
}
