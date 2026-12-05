/**
 * One navigation list for the whole site.
 *
 * The desktop bar, the mobile drawer, the footer and the sitemap each used to
 * carry their own hard-coded copy of the routes, so adding a page meant
 * remembering four places and they drifted. Everything now derives from here.
 */

export interface NavLink {
  label: string;
  href: string;
  /** Glyph used by the mobile drawer (kept text-only for a11y). */
  icon: string;
  /** One-line description, used by the /explore index. */
  blurb: string;
}

/** The nine destinations that also make up the homepage. */
export const PRIMARY_NAV: NavLink[] = [
  { label: "The Star", href: "/about", icon: "◆", blurb: "Biography, career and the road to the National Award." },
  { label: "Filmography", href: "/filmography", icon: "▲", blurb: "Every film from Gangotri to Pushpa 2, with posters and detail pages." },
  { label: "Awards", href: "/awards", icon: "★", blurb: "Filmfare, Nandi and the historic National Film Award." },
  { label: "Timeline", href: "/timeline", icon: "■", blurb: "The Icon Star's journey, year by year, since 2003." },
  { label: "Gallery", href: "/gallery", icon: "●", blurb: "Film stills, red carpets and off-duty portraits." },
  { label: "Videos", href: "/videos", icon: "▶", blurb: "Trailers, songs and interviews in one hub." },
  { label: "Fan Wall", href: "/fan-wall", icon: "♥", blurb: "Leave a tribute — stored on your device only." },
  { label: "Explore", href: "/explore", icon: "✦", blurb: "Every section of the fan verse in one index." },
];

/** Everything else, surfaced in the mobile drawer, the footer and /explore. */
export const SECONDARY_NAV: NavLink[] = [
  { label: "Quotes", href: "/quotes", icon: "❝", blurb: "Paraphrased interview lines on craft, dance and fame." },
  { label: "Collaborators", href: "/collaborators", icon: "✧", blurb: "The directors, composers and co-stars behind the films." },
  { label: "Pushpa Universe", href: "/pushpa", icon: "☰", blurb: "The world, the factions and the rise of Pushpa Raj." },
  { label: "Fan Pulse", href: "/fan-pulse", icon: "◉", blurb: "A dated, sourced archive of every reported update." },
  { label: "Quiz", href: "/quiz", icon: "?", blurb: "Which Allu Arjun character are you?" },
  { label: "Soundtracks", href: "/soundtrack", icon: "♫", blurb: "DSP, Thaman and Keeravani across two decades." },
  { label: "AR Poster", href: "/ar-experience", icon: "◎", blurb: "Put yourself inside an iconic poster frame." },
  { label: "Fan Art", href: "/fan-art", icon: "✦", blurb: "Paintings, sketches and murals by fans." },
  { label: "Countdown", href: "/countdown", icon: "◆", blurb: "Days to the next mass entry." },
];

export const ALL_NAV: NavLink[] = [
  { label: "Home", href: "/", icon: "●", blurb: "The Icon Star, in nine chapters." },
  ...PRIMARY_NAV,
  ...SECONDARY_NAV,
];

/** Static routes, used by sitemap.ts. */
export const STATIC_ROUTES = ALL_NAV.filter((l) => l.href !== "/").map((l) => l.href);
