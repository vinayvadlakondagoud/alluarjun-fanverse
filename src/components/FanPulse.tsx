"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import {
  Zap,
  Film,
  Camera,
  Megaphone,
  Trophy,
  Calendar,
  Clock,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import ChapterKicker from "./ChapterKicker";

type NewsCategory = "all" | "production" | "announcements" | "awards";

interface NewsItem {
  id: string;
  category: NewsCategory;
  date: string;
  dateSort: number;
  title: string;
  summary: string;
  source: string;
  sourceUrl: string;
  tag: string;
  breaking?: boolean;
  icon: typeof Zap;
}

const news: NewsItem[] = [
  {
    id: "aa23-look-test",
    category: "production",
    date: "Jul 9, 2026",
    dateSort: 20260709,
    title: "AA23 Look Test BTS Video Unveiled — Western Aesthetic Revealed",
    summary: "Lokesh Kanagaraj conducted a look test for Allu Arjun in AA23. Behind-the-scenes footage featuring a Western-inspired aesthetic is set to drop soon. Title announcement still awaited.",
    source: "Bollywood Hungama",
    sourceUrl: "https://www.bollywoodhungama.com",
    tag: "AA23",
    breaking: true,
    icon: Camera,
  },
  {
    id: "femina-raaka",
    category: "production",
    date: "Jul 8, 2026",
    dateSort: 20260708,
    title: "Atlee Confirms Femina George in Raaka — Key Role Finalized",
    summary: "Director Atlee confirmed Femina George has been cast in a key role for Raaka after Preity Mukhundhan's exit due to schedule conflicts. Production progressing steadily.",
    source: "Filmibeat",
    sourceUrl: "https://www.filmibeat.com",
    tag: "Raaka",
    icon: Film,
  },
  {
    id: "rashmika-raft",
    category: "production",
    date: "Jun 27, 2026",
    dateSort: 20260627,
    title: "Rashmika Mandanna to Join Allu Arjun for Raaka Mumbai Schedule",
    summary: "Rashmika Mandanna is set to join Pushpa co-star Allu Arjun for the upcoming Mumbai schedule of Raaka. The duo reunites after the phenomenal Pushpa franchise.",
    source: "Bollywood Hungama",
    sourceUrl: "https://www.bollywoodhungama.com",
    tag: "Raaka",
    icon: Calendar,
  },
  {
    id: "raaka-wrap",
    category: "production",
    date: "Jun 24, 2026",
    dateSort: 20260624,
    title: "Allu Arjun to Wrap Raaka by September, Begin AA23 from December",
    summary: "Allu Arjun is reportedly looking to wrap up Raaka's shoot by September 2026 and then turn attention to AA23 with Lokesh Kanagaraj, likely going on floors from December.",
    source: "Times of India",
    sourceUrl: "https://timesofindia.indiatimes.com",
    tag: "Schedule",
    icon: Clock,
  },
  {
    id: "raaka-title-reveal",
    category: "announcements",
    date: "Apr 8, 2026",
    dateSort: 20260408,
    title: "AA22×A6 is Now RAAKA — Title & First Look Unveiled on 44th Birthday",
    summary: "On Allu Arjun's 44th birthday, Sun Pictures unveiled the official title 'Raaka' and a striking first look — bald avatar with animalistic claws. Deepika Padukone co-stars. Directed by Atlee. Budget: ₹800 Cr.",
    source: "India TV / ANI",
    sourceUrl: "https://www.indiatvnews.com",
    tag: "Raaka",
    breaking: true,
    icon: Megaphone,
  },
  {
    id: "aa23-announcement",
    category: "announcements",
    date: "Jan 14, 2026",
    dateSort: 20260114,
    title: "AA23 Officially Announced — Lokesh Kanagaraj × Allu Arjun × Anirudh",
    summary: "A collaboration that will be eternal. Mythri Movie Makers announced Allu Arjun's 23rd film with Lokesh Kanagaraj. Music by Anirudh. Animated announcement video released on Bhogi. Shoot begins 2026.",
    source: "Mythri Movie Makers",
    sourceUrl: "https://www.youtube.com/watch?v=vpN-xTkg4m0",
    tag: "AA23",
    breaking: true,
    icon: Megaphone,
  },
  {
    id: "pushpa3-preproduction",
    category: "announcements",
    date: "Jan 15, 2026",
    dateSort: 20260115,
    title: "Pushpa 3: The Rampage — Pre-Production Begins in Hyderabad",
    summary: "Pre-production for Pushpa 3 has commenced. An exclusive office has been leased in Hyderabad for script development. Sukumar confirmed. Reports suggest Vijay Deverakonda as possible new antagonist. Target: 2028 release.",
    source: "Republic World / Times of India",
    sourceUrl: "https://www.republicworld.com",
    tag: "Pushpa 3",
    icon: Film,
  },
  {
    id: "aa25-vanga",
    category: "announcements",
    date: "Jan 25, 2026",
    dateSort: 20260125,
    title: "Bhushan Kumar Confirms Allu Arjun–Sandeep Reddy Vanga Film Not Shelved",
    summary: "Bhushan Kumar confirmed that the Allu Arjun and Sandeep Reddy Vanga collaboration under T-Series is very much happening. The film was first announced in 2023.",
    source: "NewsBytes",
    sourceUrl: "https://www.newsbytesapp.com",
    tag: "AA25",
    icon: Megaphone,
  },
  {
    id: "pushpa2-japan",
    category: "awards",
    date: "Jan 16, 2026",
    dateSort: 20260116,
    title: "Pushpa 2 Releases in Japan — Allu Arjun Delivers Iconic Dialogue in Japanese",
    summary: "Pushpa 2: The Rule hit Japanese theatres. At the Tokyo premiere, Allu Arjun delivered the iconic 'Thaggedhe Le' dialogue in Japanese, sending fans into a frenzy.",
    source: "Bollywood Hungama",
    sourceUrl: "https://www.bollywoodhungama.com",
    tag: "Pushpa 2",
    icon: Trophy,
  },
  {
    id: "filmfare-70",
    category: "awards",
    date: "Feb 22, 2026",
    dateSort: 20260222,
    title: "70th Filmfare Awards South — Allu Arjun & Mammootty Win Big",
    summary: "The 70th Filmfare Awards South held in Kochi saw Allu Arjun and Mammootty taking home major honors, further cementing their legacy in Indian cinema.",
    source: "NewsBytes",
    sourceUrl: "https://www.newsbytesapp.com",
    tag: "Awards",
    icon: Trophy,
  },
  {
    id: "bihar-raft",
    category: "production",
    date: "Apr 29, 2026",
    dateSort: 20260429,
    title: "Bihar Distributors Queue Up for Raaka Distribution Rights",
    summary: "Massive interest from Bihar distributors for Raaka's state rights. Reflects Allu Arjun's strong fan base in the Hindi belt after the Pushpa franchise's phenomenal success.",
    source: "India Today",
    sourceUrl: "https://www.indiatoday.in",
    tag: "Raaka",
    icon: TrendingUp,
  },
  {
    id: "iffi-honor",
    category: "awards",
    date: "Nov 2025",
    dateSort: 20251120,
    title: "IFFI Special Recognition — Honoured for Contribution to Bharatiya Cinema",
    summary: "Allu Arjun was honoured at the 55th International Film Festival of India (IFFI) for his Outstanding Contribution to Bharatiya Cinema — a national acknowledgment of his pan-Indian impact.",
    source: "IFFI",
    sourceUrl: "https://www.iffi.in",
    tag: "IFFI",
    icon: Trophy,
  },
];

const categoryConfig: Record<NewsCategory, { label: string; icon: typeof Zap }> = {
  all: { label: "All News", icon: Zap },
  production: { label: "Production Updates", icon: Film },
  announcements: { label: "Announcements", icon: Megaphone },
  awards: { label: "Awards & Events", icon: Trophy },
};

const tagColors: Record<string, string> = {
  "Raaka": "border-cyan-400/20 bg-cyan-400/8 text-cyan-300",
  "AA23": "border-rose-400/20 bg-rose-400/8 text-rose-300",
  "AA25": "border-purple-400/20 bg-purple-400/8 text-purple-300",
  "Pushpa 3": "border-orange-400/20 bg-orange-400/8 text-orange-300",
  "Pushpa 2": "border-amber-400/20 bg-amber-400/8 text-amber-300",
  "Schedule": "border-emerald-400/20 bg-emerald-400/8 text-emerald-300",
  "Awards": "border-gold/20 bg-gold/8 text-gold",
  "IFFI": "border-gold/20 bg-gold/8 text-gold",
};

/* ── Featured (top) news card ────────────────────────────────────────── */

function FeaturedNewsCard({ item, isInView }: { item: NewsItem; isInView: boolean }) {
  const Icon = item.icon;

  return (
    <motion.a
      href={item.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="group relative block border border-gold/15 bg-charcoal/30 hover:border-gold/30 transition-all duration-500 overflow-hidden"
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-gold/40 to-transparent" />

      <div className="relative p-6 md:p-8">
        {/* Breaking badge + meta */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          {item.breaking && (
            <span className="flex items-center gap-1.5 px-3 py-1 bg-red-500/15 border border-red-500/25 text-red-400 font-mono text-[9px] tracking-[0.2em] uppercase">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
              Breaking
            </span>
          )}
          <span className={`px-2 py-0.5 text-[8px] font-mono tracking-wider border ${tagColors[item.tag] ?? "border-gold/15 bg-gold/5 text-gold/60"}`}>
            {item.tag}
          </span>
          <span className="font-mono text-[9px] tracking-wider text-smoke/30">{item.date}</span>
        </div>

        {/* Icon + title */}
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 border border-gold/20 bg-gold/5 flex items-center justify-center">
            <Icon size={18} className="text-gold/60" />
          </div>
          <div>
            <h3 className="font-heading text-lg md:text-xl tracking-wide uppercase text-ivory group-hover:text-gold transition-colors duration-300 leading-tight">
              {item.title}
            </h3>
            <p className="text-sm text-smoke/40 mt-2 font-body leading-relaxed">
              {item.summary}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-5 pt-4 border-t border-charcoal">
          <span className="font-mono text-[9px] tracking-wider text-smoke/25 uppercase">{item.source}</span>
          <span className="flex items-center gap-1 font-mono text-[9px] tracking-wider text-gold/40 group-hover:text-gold/70 transition-colors">
            Read More <ArrowUpRight size={10} />
          </span>
        </div>
      </div>
    </motion.a>
  );
}

/* ── Standard news card ──────────────────────────────────────────────── */

function NewsCard({ item, index, isInView }: { item: NewsItem; index: number; isInView: boolean }) {
  const Icon = item.icon;

  return (
    <motion.a
      href={item.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 25 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group relative block border border-charcoal bg-obsidian/40 hover:border-gold/15 hover:bg-charcoal/20 transition-all duration-400 overflow-hidden"
    >
      <div className="relative p-5">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className="flex-shrink-0 w-8 h-8 border border-gold/12 bg-gold/[0.03] flex items-center justify-center mt-0.5">
            <Icon size={14} className="text-gold/40" />
          </div>

          <div className="flex-1 min-w-0">
            {/* Tags + date row */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {item.breaking && (
                <span className="flex items-center gap-1 px-1.5 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 font-mono text-[7px] tracking-wider uppercase">
                  <span className="w-1 h-1 bg-red-500 rounded-full animate-pulse" />
                  Breaking
                </span>
              )}
              <span className={`px-1.5 py-0.5 text-[7px] font-mono tracking-wider border ${tagColors[item.tag] ?? "border-gold/10 bg-gold/5 text-gold/50"}`}>
                {item.tag}
              </span>
              <span className="font-mono text-[8px] tracking-wider text-smoke/25">{item.date}</span>
            </div>

            {/* Title */}
            <h3 className="font-heading text-sm tracking-wide uppercase text-ivory group-hover:text-gold transition-colors duration-300 leading-snug line-clamp-2">
              {item.title}
            </h3>

            {/* Summary */}
            <p className="text-[11px] text-smoke/35 mt-1.5 font-body leading-relaxed line-clamp-2">
              {item.summary}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-charcoal/50">
              <span className="font-mono text-[8px] tracking-wider text-smoke/20 uppercase">{item.source}</span>
              <span className="flex items-center gap-1 font-mono text-[8px] tracking-wider text-gold/30 group-hover:text-gold/60 transition-colors">
                Read <ArrowUpRight size={8} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.a>
  );
}

/* ── Official handles bar ────────────────────────────────────────────── */

function SocialHandles({ isInView }: { isInView: boolean }) {
  const handles = [
    { platform: "Instagram", handle: "@alluarjunonline", followers: "28M+", color: "hover:border-pink-500/30 hover:text-pink-400" },
    { platform: "Twitter/X", handle: "@AlluArjun", followers: "6M+", color: "hover:border-sky-500/30 hover:text-sky-400" },
    { platform: "YouTube", handle: "@alluarjun", followers: "3M+", color: "hover:border-red-500/30 hover:text-red-400" },
    { platform: "Facebook", handle: "Allu Arjun", followers: "15M+", color: "hover:border-blue-500/30 hover:text-blue-400" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.5, duration: 0.6 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/15" />
        <span className="font-mono text-[9px] tracking-[0.3em] text-smoke/30 uppercase">Official Handles</span>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/15" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {handles.map((h, i) => (
          <motion.div
            key={h.platform}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.4, delay: 0.6 + i * 0.06 }}
            className={`text-center p-4 border border-charcoal bg-charcoal/20 transition-all duration-300 group ${h.color}`}
          >
            <span className="font-mass text-xl text-gold/60 block">{h.followers}</span>
            <span className="font-mono text-[9px] tracking-[0.2em] text-smoke/35 uppercase block mt-1">{h.platform}</span>
            <span className="font-mono text-[8px] tracking-wider text-smoke/20 block mt-0.5">{h.handle}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

/* ── Main ────────────────────────────────────────────────────────────── */

export default function FanPulse() {
  const [activeCategory, setActiveCategory] = useState<NewsCategory>("all");
  const [visibleCount, setVisibleCount] = useState(5);
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const featured = news.filter((n) => n.breaking).sort((a, b) => b.dateSort - a.dateSort)[0];

  const filteredNews = news
    .filter((n) => n.id !== featured?.id)
    .filter((n) => activeCategory === "all" || n.category === activeCategory)
    .sort((a, b) => b.dateSort - a.dateSort);

  const handleCategoryChange = useCallback((cat: NewsCategory) => {
    setActiveCategory(cat);
    setVisibleCount(5);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="fanpulse"
      className="relative py-24 md:py-32 bg-onyx bg-grain overflow-hidden"
    >
      <ChapterKicker title="The Pulse" ghost="12" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      <div className="max-w-6xl mx-auto px-6 lg:px-10 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <span className="font-mono text-[10px] tracking-[0.5em] text-gold/50 uppercase block mb-4">
            Latest Intel
          </span>
          <h1 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
            NEWS & <span className="text-gradient-gold glow-gold-text">UPDATES</span>
          </h1>
          <p className="text-smoke text-sm mt-4 max-w-xl mx-auto">
            From the sets of Raaka to the world — every update, announcement, and milestone
          </p>
        </motion.div>

        {/* Category tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex justify-center gap-2 mb-10 flex-wrap"
        >
          {(Object.keys(categoryConfig) as NewsCategory[]).map((cat) => {
            const cfg = categoryConfig[cat];
            const CatIcon = cfg.icon;
            return (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`flex items-center gap-2 px-4 py-2 text-[9px] font-mono tracking-[0.15em] uppercase border transition-all duration-300 ${
                  activeCategory === cat
                    ? "border-gold bg-gold/10 text-gold glow-gold"
                    : "border-charcoal text-smoke/40 hover:border-gold/20 hover:text-smoke"
                }`}
              >
                <CatIcon size={11} />
                {cfg.label}
              </button>
            );
          })}
        </motion.div>

        {/* Featured card */}
        {featured && (
          <div className="mb-8">
            <FeaturedNewsCard item={featured} isInView={isInView} />
          </div>
        )}

        {/* News grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {filteredNews.map((item, i) => (
              <div
                key={item.id}
                className={i >= visibleCount ? "hidden md:block" : ""}
              >
                <NewsCard item={item} index={i} isInView={isInView} />
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {filteredNews.length > visibleCount && (
          <div className="md:hidden text-center mt-6">
            <button
              onClick={() => setVisibleCount((prev) => prev + 5)}
              className="px-6 py-3 border border-gold/20 text-gold/70 font-mono text-[10px] tracking-[0.2em] uppercase hover:border-gold/40 hover:text-gold transition-all duration-300"
            >
              Load More ({filteredNews.length - visibleCount} remaining)
            </button>
          </div>
        )}

        {/* Social handles */}
        <div className="mt-16">
          <SocialHandles isInView={isInView} />
        </div>
      </div>
    </section>
  );
}
