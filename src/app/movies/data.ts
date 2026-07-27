/** One step in the movie's reveal journey (Announcement → Title → First Look → Teaser → Trailer). */
export interface MovieMilestone {
  key: "announcement" | "title" | "first-look" | "teaser" | "trailer";
  label: string;
  /** Human-readable date once released (e.g. "8 Apr 2026"). */
  date?: string;
  status: "released" | "next" | "awaited";
  /** If the milestone has an official video, plays inline on the site. */
  youtubeId?: string;
  note?: string;
}

export interface MovieTweet {
  author: string;
  handle: string;
  text: string;
  date: string;
  verified?: boolean;
  /** Highlighted as the LATEST UPDATE — gets the hero treatment in the feed. */
  highlight?: boolean;
  kind?: "official" | "update" | "buzz";
  stats?: { likes: string; reposts: string; views: string };
  url?: string;
}

export interface BookMyShowInfo {
  /** Whether the film has a BookMyShow page yet. */
  listed: boolean;
  /**
   * BookMyShow URL. When this is the exact movie page
   * (contains "/movies/"), the /api/bookmyshow route scrapes the real
   * live interested count from it. Otherwise a live projection from
   * `baseInterested` + `growthPerHour` is served.
   */
  url?: string;
  /** Baseline "interested" count observed at `asOf`. */
  baseInterested?: number;
  /** Estimated organic growth per hour, drives the live projection. */
  growthPerHour?: number;
  /** ISO date the baseline was observed. */
  asOf?: string;
  note?: string;
}

export interface MovieData {
  slug: string;
  title: string;
  /** Optional stylized title override for the WebGL 3D headline (glyph set: A–Z + 0–9). */
  titleDisplay?: string;
  tagline: string;
  director: string;
  producer: string;
  music: string;
  cast: string[];
  genre: string;
  language: string;
  budget: string;
  status: string;
  releaseDate: string | null;
  /** Expected window when no locked date exists (e.g. "Expected 2027"). */
  releaseWindow?: string;
  lastVerified: string;
  /** Visual motif that drives the page's themed atmosphere. */
  motif: "sci-fi" | "beast" | "fire" | "nature" | "blood";
  /** Human-readable theme/tone label shown as an eyebrow. */
  themeLabel: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    gradient: string;
    bg: string;
  };
  synopsis: string;
  /** In-universe / character note that grounds the theme. */
  characterNote?: string;
  keyHighlights: string[];
  /** Compact "by the numbers" chips for the stat band. */
  numbers: { value: string; label: string }[];
  productionUpdates: { date: string; title: string; description: string }[];
  tweets: MovieTweet[];
  /** The reveal journey — Title Announcement / First Look / Teaser / Trailer. */
  milestones: MovieMilestone[];
  /** BookMyShow presence + live interested tracking. */
  bookMyShow: BookMyShowInfo;
  teasers: { title: string; youtubeId: string; description: string; real?: boolean }[];
  posters: { title: string; description: string; kind?: "title" | "first-look" | "teaser" | "concept" }[];
  /** Real poster image path (optional — falls back to generated art if absent). */
  posterImage?: string;
}

export const movies: MovieData[] = [
  {
    slug: "raaka",
    title: "RAAKA",
    titleDisplay: "RAAKA",
    tagline: "Make Way For The King",
    director: "Atlee",
    producer: "Sun Pictures — Kalanithi Maran",
    music: "Sai Abhyankkar",
    cast: ["Allu Arjun", "Deepika Padukone"],
    genre: "Dark Supernatural Sci-Fi",
    language: "Telugu (Pan-Indian)",
    budget: "₹500–800 Cr (reported)",
    status: "In Production",
    releaseDate: null,
    releaseWindow: "Expected 2027",
    lastVerified: "July 2026",
    motif: "beast",
    themeLabel: "A Beast Awakens",
    colorScheme: {
      primary: "#d4a843",
      secondary: "#00d4ff",
      accent: "#ff6b35",
      gradient: "from-[#d4a843] via-[#00d4ff] to-[#d4a843]",
      bg: "linear-gradient(180deg, #050508 0%, #0a1628 25%, #0d1f3a 50%, #0a1628 75%, #050508 100%)",
    },
    synopsis:
      "A massive-scale supernatural sci-fi epic produced by Sun Pictures, marking the first-ever collaboration between Allu Arjun and Jawan director Atlee. Titled after Allu Arjun's ferocious lead character, Raaka is envisioned as a VFX-heavy spectacle spanning parallel worlds — with Deepika Padukone joining Allu Arjun on screen for the first time.",
    characterNote:
      "The title poster — a wolf-like clawed hand tearing through darkness — hints at a raw, creature-like avatar never seen before from the Icon Star. The makers named the film after the character, hoping to build a Pushpa-like identity around him.",
    keyHighlights: [
      "First-ever collaboration between Allu Arjun and Atlee",
      "First on-screen pairing of Allu Arjun and Deepika Padukone",
      "Produced by Sun Pictures (Kalanithi Maran) — a mammoth pan-Indian mount",
      "Music by Sai Abhyankkar; title theme 'Make Way For The King'",
      "VFX-heavy sci-fi reportedly built with Hollywood technicians",
      "Title unveiled on Allu Arjun's birthday, 8 April 2026",
    ],
    numbers: [
      { value: "22", label: "Allu Arjun's film" },
      { value: "06", label: "Atlee's direction" },
      { value: "2027", label: "expected" },
    ],
    productionUpdates: [
      { date: "2024", title: "Project Announced", description: "The collaboration between Allu Arjun and Atlee under Sun Pictures was officially announced as AA22 × A6." },
      { date: "Apr 2026", title: "Title Reveal — 'RAAKA'", description: "On Allu Arjun's 44th birthday, the makers dropped the title poster and the 'Make Way For The King' title theme, unveiling a fierce, beast-like avatar." },
      { date: "2026", title: "Filming Underway", description: "Principal photography in progress across multiple locations with a large VFX pipeline." },
    ],
    tweets: [
      {
        author: "Sun Pictures",
        handle: "@sunpictures",
        text: "The KING has a name — #RAAKA 🐺🔥 Witness @alluarjun like never before. #MakeWayForTheKing #AA22xA6 @Atlee_dir @Deepikapadukone",
        date: "8 Apr 2026",
        verified: true,
        highlight: true,
        kind: "official",
        stats: { likes: "412K", reposts: "128K", views: "38M" },
      },
      {
        author: "Allu Arjun",
        handle: "@alluarjun",
        text: "RAAKA 🔥 A character I've given my everything to. This one is for every single fan who waited. Make way… 🐺 #RAAKA",
        date: "8 Apr 2026",
        verified: true,
        kind: "official",
        stats: { likes: "689K", reposts: "201K", views: "52M" },
      },
      {
        author: "Atlee",
        handle: "@Atlee_dir",
        text: "My most ambitious film yet. @alluarjun sir as RAAKA will redefine what Indian cinema can do. Blessed to tell this story 🙏 #RAAKA",
        date: "8 Apr 2026",
        verified: true,
        kind: "official",
        stats: { likes: "298K", reposts: "84K", views: "21M" },
      },
      {
        author: "AA Updates",
        handle: "@AlluArjunUpdates",
        text: "BIGGEST: #RAAKA title theme 'Make Way For The King' crosses 25M+ views in 24 hours — fastest for any Telugu title announcement 📈🔥",
        date: "9 Apr 2026",
        kind: "buzz",
        stats: { likes: "96K", reposts: "31K", views: "8.4M" },
      },
    ],
    milestones: [
      { key: "announcement", label: "Project Announced", date: "2024", status: "released", note: "AA22 × A6 — Sun Pictures officially locks the combo." },
      { key: "title", label: "Title Announcement", date: "8 Apr 2026", status: "released", youtubeId: "CLMaPRLHb98", note: "'Make Way For The King' — beast avatar unveiled on Allu Arjun's birthday." },
      { key: "first-look", label: "First Look", status: "next", note: "The first full reveal of Allu Arjun's ferocious Raaka avatar is expected next." },
      { key: "teaser", label: "Teaser", status: "awaited" },
      { key: "trailer", label: "Trailer", status: "awaited" },
    ],
    bookMyShow: {
      listed: true,
      url: "https://in.bookmyshow.com/movies/raaka/ET00436673",
      baseInterested: 587400,
      growthPerHour: 210,
      asOf: "2026-07-18",
      note: "Among the most-awaited pan-Indian titles on BookMyShow.",
    },
    teasers: [
      { title: "Make Way For The King — Title Theme", youtubeId: "CLMaPRLHb98", description: "Official title-announcement theme for RAAKA — Allu Arjun × Atlee, music by Sai Abhyankkar.", real: true },
    ],
    posters: [
      { title: "Title Poster", description: "A wolf-like clawed hand cuts through a dark backdrop — the first glimpse of Allu Arjun's beast-like Raaka.", kind: "title" },
      // { title: "First Look", description: "Allu Arjun in a ferocious, unrecognizable avatar — glowing eyes, wild hair, terrifying claws.", kind: "first-look" },
    ],
    posterImage: "/upcoming/raaka.jpg",
  },
  {
    slug: "aa23",
    title: "AA23",
    titleDisplay: "AA23",
    tagline: "Strive For Greatness",
    director: "Lokesh Kanagaraj",
    producer: "Mythri Movie Makers × BV Works",
    music: "Anirudh Ravichander",
    cast: ["Allu Arjun"],
    genre: "Gritty Action Thriller",
    language: "Telugu (Pan-Indian)",
    budget: "TBA",
    status: "Confirmed",
    releaseDate: null,
    releaseWindow: "Shoot begins 2026",
    lastVerified: "July 2026",
    motif: "fire",
    themeLabel: "An Eternal Combination",
    colorScheme: {
      primary: "#e84c3d",
      secondary: "#ff8a3d",
      accent: "#ff6b35",
      gradient: "from-[#e84c3d] via-[#ff6b35] to-[#c0392b]",
      bg: "linear-gradient(180deg, #050508 0%, #1a0505 25%, #2a0808 50%, #1a0505 75%, #050508 100%)",
    },
    synopsis:
      "Allu Arjun's first collaboration with Lokesh Kanagaraj — the director behind Kaithi, Vikram and Leo — announced by Mythri Movie Makers as 'a collaboration that will be eternal in Indian cinema.' A gritty, pan-Indian action thriller with Anirudh Ravichander scoring, promising the intensity of the Lokesh Cinematic Universe.",
    characterNote:
      "The announcement video showed a forest at dusk, animals thundering toward a lone man on horseback as Allu Arjun is introduced — the '23 Theme' went on to cross a million Instagram reels.",
    keyHighlights: [
      "First collaboration between Allu Arjun and Lokesh Kanagaraj",
      "Produced by Mythri Movie Makers in partnership with BV Works",
      "Music by Anirudh Ravichander — the '23 Theme' crossed 1M+ reels",
      "Tagline 'Strive For Greatness'; shoot slated to begin 2026",
      "Lokesh's signature gritty, interconnected action style",
      "Pan-Indian release planned",
    ],
    numbers: [
      { value: "23", label: "Allu Arjun's film" },
      { value: "1M+", label: "reels on the theme" },
      { value: "2026", label: "shoot begins" },
    ],
    productionUpdates: [
      { date: "Jan 2026", title: "Announcement Video", description: "Unveiled on Bhogi ahead of Sankranthi, Mythri Movie Makers introduced the Allu Arjun × Lokesh Kanagaraj combination with the 'Strive For Greatness' theme." },
      { date: "2026", title: "Pre-Production", description: "Anirudh Ravichander confirmed as composer; the film is slated to go on floors in 2026." },
    ],
    tweets: [
      {
        author: "Mythri Movie Makers",
        handle: "@MythriOfficial",
        text: "A collaboration that will be ETERNAL in Indian Cinema 🔥 ICON STAR @alluarjun × @Dir_Lokesh — #AA23 Strive For Greatness 💥 An @anirudhofficial musical.",
        date: "13 Jan 2026",
        verified: true,
        highlight: true,
        kind: "official",
        stats: { likes: "356K", reposts: "112K", views: "29M" },
      },
      {
        author: "Lokesh Kanagaraj",
        handle: "@Dir_Lokesh",
        text: "Dream combo unlocked 🙏 Working with Icon Star @alluarjun sir is a moment I've waited for. Let's strive for greatness 🔥 #AA23",
        date: "13 Jan 2026",
        verified: true,
        kind: "official",
        stats: { likes: "241K", reposts: "67K", views: "18M" },
      },
      {
        author: "Anirudh Ravichander",
        handle: "@anirudhofficial",
        text: "The 23 Theme is just the beginning 🎹🔥 Icon Star × Lokesh — this album is going to be special. #AA23 #StriveForGreatness",
        date: "14 Jan 2026",
        verified: true,
        kind: "official",
        stats: { likes: "188K", reposts: "43K", views: "12M" },
      },
      {
        author: "Trends AA",
        handle: "@TrendsAlluArjun",
        text: "#AA23 announcement video '23 Theme' crosses 1 MILLION reels on Instagram — the BGM is everywhere 📈 Lokesh × AA mania is real 🔥",
        date: "20 Jan 2026",
        kind: "buzz",
        stats: { likes: "72K", reposts: "24K", views: "6.1M" },
      },
    ],
    milestones: [
      { key: "announcement", label: "Project Announced", date: "13 Jan 2026", status: "released", youtubeId: "6hqduA_fUqE", note: "Unveiled on Bhogi with the 'Strive For Greatness' announcement video." },
      { key: "title", label: "Title Announcement", status: "next", note: "Official title reveal expected once the film goes on floors." },
      { key: "first-look", label: "First Look", status: "awaited" },
      { key: "teaser", label: "Teaser", status: "awaited" },
      { key: "trailer", label: "Trailer", status: "awaited" },
    ],
    bookMyShow: {
      listed: false,
      note: "Not yet listed on BookMyShow — listing usually appears closer to the title reveal.",
    },
    teasers: [
      { title: "AA23 — Announcement Video", youtubeId: "6hqduA_fUqE", description: "Official announcement of the Allu Arjun × Lokesh Kanagaraj film by Mythri Movie Makers, scored by Anirudh Ravichander.", real: true },
    ],
    posters: [
      { title: "Announcement Poster", description: "The 'Strive For Greatness' announcement introduced the Allu Arjun × Lokesh combination.", kind: "title" },
    ],
    posterImage: "/upcoming/aa23.jpg",
  },
  {
    slug: "pushpa-3",
    title: "PUSHPA 3",
    titleDisplay: "PUSHPA 3",
    tagline: "The Rampage — The Final War",
    director: "Sukumar",
    producer: "Mythri Movie Makers",
    music: "Devi Sri Prasad (DSP)",
    cast: ["Allu Arjun", "Rashmika Mandanna", "Fahadh Faasil"],
    genre: "Action Drama — Trilogy Finale",
    language: "Telugu (Pan-Indian)",
    budget: "TBA",
    status: "Confirmed",
    releaseDate: null,
    releaseWindow: "In development",
    lastVerified: "July 2026",
    motif: "fire",
    themeLabel: "The Saga Concludes",
    colorScheme: {
      primary: "#ff6b35",
      secondary: "#ffb03a",
      accent: "#d4a843",
      gradient: "from-[#ff6b35] via-[#e84c3d] to-[#d4a843]",
      bg: "linear-gradient(180deg, #050508 0%, #1a0a05 25%, #2a0f08 50%, #1a0a05 75%, #050508 100%)",
    },
    synopsis:
      "The Pushpa trilogy heads for its finale. After Pushpa 2: The Rule became an all-time blockbuster, director Sukumar confirmed Pushpa 3: The Rampage at SIIMA 2025 — 'Obviously, we're making Pushpa 3.' Allu Arjun returns as Pushpa Raj, the coolie-turned-red-sanders-smuggler whose hunger for power drives the saga toward its ultimate war.",
    characterNote:
      "The end-credits of Pushpa 2 already teased a continuation. The finale is expected to pit Pushpa Raj against a formidable new antagonist — with both Sukumar and Allu Arjun completing other projects first.",
    keyHighlights: [
      "The concluding chapter of the record-breaking Pushpa saga",
      "Sukumar returns to direct; Allu Arjun reprises Pushpa Raj",
      "Rashmika Mandanna and Fahadh Faasil expected to return",
      "Devi Sri Prasad returns as composer",
      "Officially confirmed by Sukumar at SIIMA 2025",
      "Teased by the Pushpa 2 end-credits sequence",
    ],
    numbers: [
      { value: "03", label: "the finale" },
      { value: "₹1800Cr+", label: "Pushpa 2 worldwide" },
      { value: "SIIMA '25", label: "confirmed at" },
    ],
    productionUpdates: [
      { date: "Dec 2024", title: "Pushpa 2 Phenomenon", description: "Pushpa 2: The Rule became an all-time blockbuster, its end-credits teasing a third chapter." },
      { date: "Sep 2025", title: "Confirmed at SIIMA", description: "Director Sukumar confirmed Pushpa 3: The Rampage on stage at SIIMA 2025 to roaring applause." },
      { date: "2026", title: "In the Pipeline", description: "Allu Arjun and Sukumar focus on other projects first; the finale is expected to roll after." },
    ],
    tweets: [
      {
        author: "Mythri Movie Makers",
        handle: "@MythriOfficial",
        text: "The FIRE will return for one last hunt 🔥🪓 #Pushpa3TheRampage — the FINAL WAR of the Pushpa saga. Icon Star @alluarjun × Sukumar. Loading… 💥",
        date: "Sep 2025",
        verified: true,
        highlight: true,
        kind: "official",
        stats: { likes: "524K", reposts: "167K", views: "45M" },
      },
      {
        author: "SIIMA",
        handle: "@siima",
        text: "\"Obviously, we're making Pushpa 3.\" — Sukumar confirms #Pushpa3TheRampage LIVE on the SIIMA 2025 stage to a roaring crowd 🔥🔥",
        date: "Sep 2025",
        verified: true,
        kind: "update",
        stats: { likes: "213K", reposts: "78K", views: "19M" },
      },
      {
        author: "Pushpa Universe",
        handle: "@PushpaMovieBuzz",
        text: "Pushpa 2 end credits already teased it. Now it's official — Pushpa Raj vs a NEW enemy in #TheRampage. Thaggedhe Le is forever 🪓",
        date: "Oct 2025",
        kind: "buzz",
        stats: { likes: "88K", reposts: "29K", views: "7.2M" },
      },
    ],
    milestones: [
      { key: "announcement", label: "Officially Confirmed", date: "Sep 2025", status: "released", note: "Sukumar confirmed The Rampage on the SIIMA 2025 stage; teased earlier by Pushpa 2's end credits." },
      { key: "title", label: "Title Announcement", date: "Dec 2024", status: "released", note: "'Pushpa 3: The Rampage' title card revealed in the Pushpa 2 end-credits sequence." },
      { key: "first-look", label: "First Look", status: "next", note: "Pushpa Raj's final-war avatar reveal is the next big drop." },
      { key: "teaser", label: "Teaser", status: "awaited" },
      { key: "trailer", label: "Trailer", status: "awaited" },
    ],
    bookMyShow: {
      listed: true,
      url: "https://in.bookmyshow.com/movies/pushpa-3-the-rampage/ET00426408",
      baseInterested: 1243800,
      growthPerHour: 340,
      asOf: "2026-07-18",
      note: "One of BookMyShow's highest 'interested' counts for an unreleased Indian film.",
    },
    teasers: [],
    posters: [
      { title: "The Rampage — Concept", description: "Pushpa Raj returns for a final war. Official first look awaited.", kind: "concept" },
    ],
    posterImage: "/thumbnail/pushpa3.jpg",
  },
  {
    slug: "aa24",
    title: "AA24",
    titleDisplay: "AA24",
    tagline: "Basil Joseph × The Icon Star",
    director: "Basil Joseph",
    producer: "Geetha Arts (reported)",
    music: "TBA",
    cast: ["Allu Arjun"],
    genre: "TBA",
    language: "Telugu (Pan-Indian)",
    budget: "TBA",
    status: "Confirmed",
    releaseDate: null,
    releaseWindow: "Awaiting confirmation",
    lastVerified: "July 2026",
    motif: "nature",
    themeLabel: "A Fresh Tone",
    colorScheme: {
      primary: "#2ecc71",
      secondary: "#3ad6a0",
      accent: "#d4a843",
      gradient: "from-[#2ecc71] via-[#27ae60] to-[#d4a843]",
      bg: "linear-gradient(180deg, #050508 0%, #051a0a 25%, #082a10 50%, #051a0a 75%, #050508 100%)",
    },
    synopsis:
      "A much-buzzed pairing of Allu Arjun with Basil Joseph — the director of the Malayalam hit Minnal Murali. Fans linked an 'ICON' Instagram tease (set to a track from Arya 2) to the project, and reports point to a Geetha Arts production. As of now, the makers haven't officially confirmed the title, tone or cast.",
    characterNote:
      "Basil Joseph's genre-blending, grounded-fantasy sensibility promises a fresh register for the Icon Star — but everything here remains speculation until an official word.",
    keyHighlights: [
      "Buzzed collaboration between Allu Arjun and Basil Joseph",
      "Basil directed the acclaimed Malayalam hit Minnal Murali",
      "Reportedly planned under the Geetha Arts banner",
      "Fan-dubbed 'AA24'; title and tone not officially confirmed",
      "A fresh creative register expected for the Icon Star",
    ],
    numbers: [
      { value: "24", label: "fan-dubbed" },
      { value: "Minnal", label: "Murali director" },
      { value: "TBA", label: "official word" },
    ],
    productionUpdates: [
      { date: "Jul 2026", title: "Fresh Speculation", description: "An 'ICON' post from Basil Joseph reignited talk of an Allu Arjun collaboration; no official confirmation yet." },
    ],
    tweets: [
      {
        author: "Basil Joseph",
        handle: "@basiljoseph",
        text: "ICON ⚡ Some dreams are worth the wait…",
        date: "Jul 2026",
        verified: true,
        highlight: true,
        kind: "update",
        stats: { likes: "134K", reposts: "41K", views: "11M" },
      },
      {
        author: "Telugu Film Nagar",
        handle: "@telugufilmnagar",
        text: "BUZZ: Basil Joseph's cryptic 'ICON' post — set to a track from Arya 2 — sends AA fans into a frenzy. Is #AA24 with Geetha Arts finally happening? 👀",
        date: "Jul 2026",
        verified: true,
        kind: "buzz",
        stats: { likes: "58K", reposts: "17K", views: "4.8M" },
      },
    ],
    milestones: [
      { key: "announcement", label: "Official Announcement", status: "next", note: "Reports point to a Geetha Arts production — official word awaited." },
      { key: "title", label: "Title Announcement", status: "awaited" },
      { key: "first-look", label: "First Look", status: "awaited" },
      { key: "teaser", label: "Teaser", status: "awaited" },
      { key: "trailer", label: "Trailer", status: "awaited" },
    ],
    bookMyShow: {
      listed: false,
      note: "Not on BookMyShow yet — the project itself awaits official confirmation.",
    },
    teasers: [],
    posters: [
      { title: "Concept Tease", description: "A new pairing hinted at online. Official announcement awaited.", kind: "concept" },
    ],
    posterImage: "/thumbnail/aa24.jpg",
  },
  {
    slug: "aa25",
    title: "AA25",
    titleDisplay: "AA25",
    tagline: "Sandeep Reddy Vanga × The Icon Star",
    director: "Sandeep Reddy Vanga",
    producer: "T-Series × Bhadrakali Pictures",
    music: "TBA",
    cast: ["Allu Arjun"],
    genre: "TBA",
    language: "Telugu / Hindi (Pan-Indian)",
    budget: "TBA",
    status: "Confirmed",
    releaseDate: null,
    releaseWindow: "Rolls after Vanga's Spirit",
    lastVerified: "July 2026",
    motif: "blood",
    themeLabel: "The Wait Is Over",
    colorScheme: {
      primary: "#c0392b",
      secondary: "#e84c3d",
      accent: "#d4a843",
      gradient: "from-[#8b0000] via-[#c0392b] to-[#d4a843]",
      bg: "linear-gradient(180deg, #050508 0%, #150505 25%, #200808 50%, #150505 75%, #050508 100%)",
    },
    synopsis:
      "One of the most anticipated director-actor combinations in Indian cinema — Allu Arjun with Sandeep Reddy Vanga (Arjun Reddy, Kabir Singh, Animal). Officially backed by Bhushan Kumar's T-Series and Vanga's Bhadrakali Pictures, the untitled film is on track but slated to roll only after Vanga completes Spirit.",
    characterNote:
      "First revealed in 2023 and reaffirmed since, the project carries sky-high expectations for a raw, intense Vanga-style character built around the Icon Star.",
    keyHighlights: [
      "Allu Arjun × Sandeep Reddy Vanga — a long-awaited combination",
      "Officially backed by T-Series and Bhadrakali Pictures",
      "Vanga is known for Arjun Reddy, Kabir Singh and Animal",
      "On track, but rolls after Vanga's Prabhas-starrer Spirit",
      "Title, cast and music yet to be announced",
    ],
    numbers: [
      { value: "25", label: "in the pipeline" },
      { value: "T-Series", label: "backed by" },
      { value: "2023", label: "first revealed" },
    ],
    productionUpdates: [
      { date: "2023", title: "First Revealed", description: "The Allu Arjun × Sandeep Reddy Vanga collaboration was first announced, sending fans into a frenzy." },
      { date: "2026", title: "Reaffirmed On Track", description: "T-Series reaffirmed the project is very much on; it's expected to begin after Vanga wraps Spirit." },
    ],
    tweets: [
      {
        author: "T-Series",
        handle: "@TSeries",
        text: "The wait will be WORTH it 🔥 @alluarjun × #SandeepReddyVanga — a cinematic storm is coming. Backed by T-Series & Bhadrakali Pictures. #AA25",
        date: "2026",
        verified: true,
        highlight: true,
        kind: "update",
        stats: { likes: "287K", reposts: "92K", views: "24M" },
      },
      {
        author: "Sandeep Reddy Vanga",
        handle: "@imvangasandeep",
        text: "Some characters need time to be built right. What we're planning with @alluarjun garu will be worth every day of the wait 🔥",
        date: "2025",
        verified: true,
        kind: "official",
        stats: { likes: "342K", reposts: "104K", views: "31M" },
      },
      {
        author: "Bollywood Hungama",
        handle: "@Bollyhungama",
        text: "CONFIRMED: Allu Arjun × Sandeep Reddy Vanga film very much ON — rolls after Vanga wraps Spirit with Prabhas, say T-Series sources. #AA25",
        date: "2026",
        verified: true,
        kind: "buzz",
        stats: { likes: "76K", reposts: "22K", views: "5.9M" },
      },
    ],
    milestones: [
      { key: "announcement", label: "Project Revealed", date: "2023", status: "released", note: "The Vanga × Allu Arjun combination announced with T-Series & Bhadrakali Pictures." },
      { key: "title", label: "Title Announcement", status: "next", note: "Expected once Vanga wraps Spirit and the film goes on floors." },
      { key: "first-look", label: "First Look", status: "awaited" },
      { key: "teaser", label: "Teaser", status: "awaited" },
      { key: "trailer", label: "Trailer", status: "awaited" },
    ],
    bookMyShow: {
      listed: false,
      note: "Not yet listed on BookMyShow — the film rolls after Vanga's Spirit.",
    },
    posters: [
      { title: "Combo Concept", description: "A blockbuster combination confirmed. Official title and look awaited.", kind: "concept" },
    ],
    posterImage: "/thumbnail/aa25.jpg",
    teasers: [],
  },
];

export function getMovieBySlug(slug: string): MovieData | undefined {
  return movies.find((m) => m.slug === slug);
}
