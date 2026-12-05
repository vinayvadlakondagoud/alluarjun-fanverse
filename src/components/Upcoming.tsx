"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, CheckCircle2, Clock, AlertCircle, HelpCircle, ArrowRight, Heart, Sparkles } from "lucide-react";
import { getMovieBySlug } from "@/app/movies/data";
import type { MovieData } from "@/app/movies/data";
import { getBookMyShow, type BmsSnapshot } from "@/lib/bms";
import ChapterKicker from "./ChapterKicker";

interface Project {
  title: string;
  slug: string;
  director: string;
  status: "Confirmed" | "In Production" | "Announced" | "Rumored";
  cast: string;
  budget: string;
  note: string;
  color: "gold" | "ember";
  genre: string;
  music?: string;
  lastVerified: string;
  keyDetails?: string[];
  posterImage?: string;
}

const projects: Project[] = [
  {
    title: "RAAKA (AA22 x A6)",
    slug: "raaka",
    director: "Atlee",
    status: "In Production",
    cast: "Allu Arjun, Deepika Padukone",
    budget: "₹500–800 Cr",
    note: "A massive-scale supernatural sci-fi epic produced by Sun Pictures. Allu Arjun appears in a ferocious, beast-like avatar as the title character Raaka.",
    color: "gold",
    genre: "Dark Supernatural Sci-Fi",
    music: "Sai Abhyankkar",
    lastVerified: "July 2026",
    keyDetails: ["Beast-like avatar for Allu Arjun", "First Allu Arjun × Deepika pairing", "VFX-heavy sci-fi spectacle", "Sun Pictures production", "Title theme 'Make Way For The King'", "Expected 2027 (TBA)"],
    posterImage: "/thumbnail/raaka.jpg",
  },
  {
    title: "AA23 x LOKESH KANAGARAJ",
    slug: "aa23",
    director: "Lokesh Kanagaraj",
    status: "Confirmed",
    cast: "Allu Arjun, Full cast TBA",
    budget: "TBA",
    note: "First collaboration with Lokesh Kanagaraj (Kaithi, Vikram, Leo). A gritty pan-Indian action thriller by Mythri Movie Makers. Expected to release in 2028.",
    color: "ember",
    genre: "Action Thriller",
    music: "Anirudh Ravichander",
    lastVerified: "July 2026",
    keyDetails: ["Lokesh Cinematic Universe style", "Mythri Movie Makers", "Pan-Indian release", "Anirudh composing", "Mostly releasing 2028 (TBA)"],
    posterImage: "/thumbnail/aa23.webp",
  },
  {
    title: "AA24 x BASIL JOSEPH",
    slug: "aa24",
    director: "Basil Joseph",
    status: "Confirmed",
    cast: "Allu Arjun, Full cast TBA",
    budget: "TBA",
    note: "A much-buzzed pairing with Basil Joseph (Minnal Murali fame), reportedly planned under Geetha Arts. Fans linked the director's 'ICON' tease to the project — official confirmation is still awaited.",
    color: "gold",
    genre: "TBA",
    music: "TBA",
    lastVerified: "July 2026",
    keyDetails: ["Basil Joseph reportedly directing", "Geetha Arts banner (reported)", "Fan-dubbed 'AA24'", "Awaiting official confirmation"],
    posterImage: "/thumbnail/aa24.jpg",
  },
  {
    title: "AA25 x SANDEEP REDDY VANGA",
    slug: "aa25",
    director: "Sandeep Reddy Vanga",
    status: "Announced",
    cast: "Allu Arjun, Full cast TBA",
    budget: "TBA",
    note: "The much-talked-about combination of Allu Arjun and Sandeep Reddy Vanga (Arjun Reddy, Kabir Singh, Animal). Mostly to be announced officially. A highly anticipated blockbuster combo.",
    color: "ember",
    genre: "TBA",
    music: "TBA",
    lastVerified: "July 2026",
    keyDetails: ["Sandeep Reddy Vanga directing", "Mostly to be announced", "Blockbuster combo", "Fan-favorite pairing"],
    posterImage: "/thumbnail/aa25.jpg",
  },
  {
    title: "PUSHPA 3: THE RAMPAGE",
    slug: "pushpa-3",
    director: "Sukumar",
    status: "Announced",
    cast: "Allu Arjun, Rashmika Mandanna, Fahadh Faasil",
    budget: "TBA",
    note: "The Pushpa trilogy concludes. Allu Arjun confirmed the franchise's grand finale. Sukumar returns to deliver the ultimate conclusion to the red sandalwood saga. Release date TBA.",
    color: "gold",
    genre: "Action / Drama",
    music: "DSP",
    lastVerified: "July 2026",
    keyDetails: ["Trilogy conclusion", "Sukumar returns to direct", "Fahadh Faasil confirmed", "Release date TBA"],
    posterImage: "/thumbnail/pushpa3.jpg",
  },
];

/* ── Fire ember particles — deterministic, bottom-right of each card ────── */
const EMBER_PARTICLES = Array.from({ length: 10 }).map((_, i) => ({
  size: 2 + (i % 3) * 0.8,
  left: 60 + (i * 4 + 5) % 36,
  bottom: 2 + (i * 5 + 3) % 16,
  drift: -35 - (i % 4) * 10,
  driftX: (i % 3 - 1) * 6,
  duration: 1.4 + (i % 4) * 0.4,
  delay: (i % 5) * 0.2,
  hue: i % 3,
}));

function FireEmbers() {
  const colors = ["#ff5a3c", "#d4a843", "#ff9a44"];
  return (
    <div className="absolute bottom-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-20">
      {/* Subtle fire glow — bottom-right */}
      <div
        className="absolute bottom-0 right-0 w-28 h-16"
        style={{
          background: "radial-gradient(ellipse at 80% 90%, rgba(255,90,60,0.2) 0%, rgba(212,168,67,0.1) 40%, transparent 70%)",
        }}
      />
      {/* Ember particles */}
      <div className="absolute bottom-0 right-0 w-32 h-24 overflow-hidden">
        {EMBER_PARTICLES.map((p, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              bottom: `${p.bottom}%`,
              background: colors[p.hue],
              boxShadow: `0 0 ${p.size}px ${colors[p.hue]}88`,
            }}
            animate={{
              y: [0, p.drift],
              x: [0, p.driftX],
              opacity: [0.15, 0.8, 0],
              scale: [0.5, 1, 0.2],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeOut",
            }}
          />
        ))}
      </div>
    </div>
  );
}

const statusConfig: Record<string, { icon: typeof Clock; color: string; bg: string; label: string }> = {
  "Confirmed": { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/30", label: "Confirmed" },
  "In Production": { icon: Clock, color: "text-gold", bg: "bg-gold/10 border-gold/30", label: "In Production" },
  "Announced": { icon: AlertCircle, color: "text-sky-400", bg: "bg-sky-400/10 border-sky-400/30", label: "Announced" },
  "Rumored": { icon: HelpCircle, color: "text-smoke/75", bg: "bg-smoke/5 border-smoke/20", label: "Rumored" },
};

/* ── Live update ticker — newest drops across all projects ─────────────── */
const tickerItems = [
  { tag: "RAAKA", text: "Title theme 'Make Way For The King' out now — beast avatar unveiled", accent: "#d4a843" },
  { tag: "PUSHPA 3", text: "Sukumar confirms The Rampage — the final war is loading", accent: "#ff6b35" },
  { tag: "AA23", text: "'23 Theme' by Anirudh crosses 1M+ reels — shoot begins 2026", accent: "#e84c3d" },
  { tag: "AA25", text: "T-Series reaffirms the Vanga combo — rolls after Spirit", accent: "#c0392b" },
  { tag: "AA24", text: "Basil Joseph's cryptic 'ICON' post sparks fresh buzz", accent: "#2ecc71" },
];

function LiveTicker() {
  const loop = [...tickerItems, ...tickerItems];
  return (
    <div className="relative border-y border-gold/10 bg-obsidian/80 overflow-hidden mb-14">
      <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center gap-2 px-4 bg-obsidian border-r border-gold/15">
        <motion.span
          className="w-2 h-2 rounded-full bg-ember"
          animate={{ opacity: [1, 0.25, 1], scale: [1, 0.8, 1] }}
          transition={{ duration: 1.3, repeat: Infinity }}
        />
        <span className="font-mono text-[9px] tracking-[0.35em] uppercase text-ivory/80">Live</span>
      </div>
      <div className="absolute right-0 top-0 bottom-0 w-16 z-[5] bg-gradient-to-l from-obsidian to-transparent" />
      <motion.div
        className="flex items-center gap-10 whitespace-nowrap py-3 pl-28"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
      >
        {loop.map((it, i) => (
          <span key={i} className="inline-flex items-center gap-2.5">
            <span className="font-mass text-[10px] tracking-[0.15em] px-2 py-0.5" style={{ color: it.accent, border: `1px solid ${it.accent}44`, background: `${it.accent}0d` }}>
              {it.tag}
            </span>
            <span className="font-mono text-[10px] text-smoke/85 tracking-wide">{it.text}</span>
            <span className="text-gold/20">◆</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ── Live BMS interested chip (per card) ───────────────────────────────── */
function BmsChip({ slug, active }: { slug: string; active: boolean }) {
  const [state, setState] = useState<{
    listed: boolean;
    interested: number | null;
    source: BmsSnapshot["source"];
  } | null>(null);
  const [tick, setTick] = useState(0);

  /* Fetches are deferred until the section is actually on screen, and go
     through the shared cache so five cards cost one request, not five. */
  useEffect(() => {
    if (!active) return;
    let alive = true;
    getBookMyShow(slug).then((j) => {
      if (j) {
        if (alive) setState({ listed: j.listed, interested: j.interested, source: j.source });
        return;
      }
      const m = getMovieBySlug(slug);
      if (alive && m) {
        setState({
          listed: m.bookMyShow.listed,
          interested: m.bookMyShow.baseInterested ?? null,
          source: m.bookMyShow.listed ? "projected" : "unlisted",
        });
      }
    });
    return () => {
      alive = false;
    };
  }, [slug, active]);

  // Gentle live tick — scraped counts only. A modelled figure must not drift.
  useEffect(() => {
    if (state?.source !== "live" || state.interested === null) return;
    const iv = setInterval(() => {
      setState((s) => (s && s.interested !== null ? { ...s, interested: s.interested + Math.floor(Math.random() * 3) } : s));
      setTick((t) => t + 1);
    }, 5000 + Math.random() * 4000);
    return () => clearInterval(iv);
  }, [state?.source, state?.interested === null]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!state) return null;

  if (!state.listed || state.interested === null) {
    return (
      <span className="flex items-center gap-1.5 font-mono text-[8px] tracking-[0.2em] uppercase text-smoke/80">
        <Clock size={9} />
        BMS listing awaited
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1.5">
      <motion.span
        animate={{ scale: [1, 1.3, 1] }}
        transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 2.2 }}
      >
        <Heart size={10} fill="#e84c3d" className="text-ember" />
      </motion.span>
      <motion.span
        key={tick}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        className="font-mono text-[10px] text-ivory/80 tracking-wide"
      >
        {state.interested.toLocaleString("en-IN")}
      </motion.span>
      <span className="font-mono text-[7px] tracking-[0.2em] uppercase text-smoke/80">
        {state.source === "live" ? "interested · BMS" : "est. interest · BMS"}
      </span>
    </span>
  );
}

/* ── Mini reveal-journey dots (per card) ───────────────────────────────── */
function JourneyDots({ movie }: { movie: MovieData | undefined }) {
  if (!movie) return null;
  return (
    <div className="flex items-center gap-1.5">
      {movie.milestones.map((m) => (
        <span key={m.key} className="group/dot relative">
          <span
            className="block w-1.5 h-1.5 rounded-full transition-transform group-hover/dot:scale-150"
            style={{
              background:
                m.status === "released"
                  ? movie.colorScheme.primary
                  : m.status === "next"
                  ? `${movie.colorScheme.primary}66`
                  : "rgba(255,255,255,0.12)",
              boxShadow: m.status === "released" ? `0 0 8px ${movie.colorScheme.primary}88` : "none",
            }}
          />
        </span>
      ))}
      <span className="font-mono text-[7px] tracking-[0.2em] uppercase text-smoke/75 ml-1.5">
        {movie.milestones.filter((m) => m.status === "released").length}/{movie.milestones.length} revealed
      </span>
    </div>
  );
}

export default function Upcoming() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <section
      ref={sectionRef}
      id="upcoming"
      className="relative py-24 md:py-32 bg-onyx bg-grain overflow-hidden"
      style={{ perspective: "1500px" }}
    >
      <ChapterKicker chapter="04" title="What's Next" ghost="5" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      <div className="absolute inset-0 pointer-events-none preserve-3d">
        <motion.div
          animate={{ rotateY: [0, 360] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          className="absolute top-[12%] left-[4%] w-8 h-8 border border-gold/6"
        />
        <motion.div
          animate={{ rotateX: [0, 360] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[15%] right-[6%] w-6 h-6 border border-ember/8 rotate-45"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="font-mono text-[10px] tracking-[0.5em] text-gold/50 uppercase block mb-4">
            What&apos;s Next
          </span>
          <h2 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
            UPCOMING <span className="text-gradient-fire glow-ember-text">BLOCKBUSTERS</span>
          </h2>
          <p className="text-smoke text-sm mt-4 max-w-xl mx-auto">
            Five massive projects — the Icon Star&apos;s pipeline is stacked.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <LiveTicker />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p, i) => {
            const cfg = statusConfig[p.status];
            const StatusIcon = cfg.icon;
            const isExpanded = expanded === i;
            const movieData = getMovieBySlug(p.slug);
            const latestUpdate = movieData?.tweets.find((t) => t.highlight);
            const accent = movieData?.colorScheme.primary ?? (p.color === "gold" ? "#d4a843" : "#e84c3d");

            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 40, rotateX: 8 }}
                animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
                transition={{ duration: 0.7, delay: i * 0.12 }}
                className="group relative"
              >
                <div className="absolute inset-0 translate-z-[-2px] bg-charcoal/30 border border-gold/3" />

                <div
                  className="relative border border-charcoal bg-obsidian transition-all duration-500 overflow-hidden flex flex-col group-hover:border-[var(--card-accent-border)] group-hover:shadow-[0_0_50px_-18px_var(--card-accent)]"
                  style={{ "--card-accent": `${accent}66`, "--card-accent-border": `${accent}44` } as CSSProperties}
                >
                  {/* per-movie color grade wash */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-40 group-hover:opacity-70 transition-opacity duration-700"
                    style={{ background: `radial-gradient(120% 60% at 50% 0%, ${accent}14, transparent 60%)` }}
                  />
                  {/* Fire glow — bottom-right, hover only */}
                  <div
                    className="absolute bottom-0 right-0 w-36 h-24 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-[1]"
                    style={{ background: "radial-gradient(ellipse at 90% 95%, rgba(255,90,60,0.12) 0%, rgba(212,168,67,0.06) 40%, transparent 70%)" }}
                  />
                  {/* Poster thumbnail — cinematic card header */}
                  {p.posterImage && (
                    <div className="relative h-52 overflow-hidden">
                      <Image
                        src={p.posterImage}
                        alt={`${p.title} title poster`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
                        className="object-cover object-center"
                      />
                      {/* Cinematic fade overlays */}
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/40 via-transparent to-transparent" />
                      <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 60px rgba(0,0,0,0.5)" }} />

                      {/* Title overlay on poster */}
                      <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
                        <h3 className="font-mass text-2xl md:text-3xl tracking-wide uppercase text-ivory drop-shadow-lg leading-[0.92]">
                          {p.title}
                        </h3>
                        <p className="font-display italic text-xs mt-1 drop-shadow-md" style={{ color: `${p.color === "gold" ? "#d4a843" : "#e84c3d"}cc` }}>
                          {p.genre}
                        </p>
                      </div>

                      {/* Status badge on poster */}
                      <div className="absolute top-3 left-3 z-10">
                        <span className={`flex items-center gap-1.5 text-[7px] font-mono tracking-[0.25em] uppercase px-2.5 py-1 backdrop-blur-sm border rounded-[2px] ${cfg.bg}`}>
                          <StatusIcon size={9} className={cfg.color} />
                          <span className={cfg.color}>{cfg.label}</span>
                        </span>
                      </div>
                    </div>
                  )}

                  <div className={`absolute top-0 left-0 w-full h-[2px] ${
                    p.color === "gold"
                      ? "bg-gradient-to-r from-transparent via-gold/40 to-transparent"
                      : "bg-gradient-to-r from-transparent via-ember/40 to-transparent"
                  } opacity-0 group-hover:opacity-100 transition-opacity`} />

                  {/* Bottom fire accent — hover only */}
                  <div className="absolute bottom-0 right-0 w-0 group-hover:w-[50%] h-[1px] bg-gradient-to-l from-[#ff5a3c]/50 via-[#d4a843]/30 to-transparent z-20 transition-all duration-500" />

                  <div className="p-8 flex-1 flex flex-col relative z-10">
                    {/* live strip — BMS interested + reveal progress */}
                    <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-white/5">
                      <BmsChip slug={p.slug} active={isInView} />
                      <JourneyDots movie={movieData} />
                    </div>

                    {/* latest update flash */}
                    {latestUpdate && (
                      <div
                        className="relative mb-5 px-3.5 py-3 overflow-hidden"
                        style={{ background: `${accent}0d`, borderLeft: `2px solid ${accent}` }}
                      >
                        <motion.div
                          className="absolute inset-0 pointer-events-none"
                          style={{ background: `linear-gradient(100deg, transparent 30%, ${accent}14 50%, transparent 70%)` }}
                          animate={{ x: ["-100%", "100%"] }}
                          transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
                        />
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Sparkles size={9} style={{ color: accent }} />
                          <span className="font-mono text-[7px] tracking-[0.3em] uppercase font-bold" style={{ color: accent }}>
                            Latest Update · {latestUpdate.date}
                          </span>
                        </div>
                        <p className="text-[10px] text-ivory/70 leading-relaxed line-clamp-2">
                          {latestUpdate.text}
                        </p>
                      </div>
                    )}

                    {/* Status badge + lastVerified — only for non-poster cards */}
                    {!p.posterImage && (
                      <div className="flex items-center justify-between mb-5">
                        <span className={`flex items-center gap-1.5 text-[9px] font-mono tracking-[0.3em] uppercase px-3 py-1 border ${cfg.bg}`}>
                          <StatusIcon size={10} className={cfg.color} />
                          <span className={cfg.color}>{cfg.label}</span>
                        </span>
                        <span className="font-mono text-[8px] text-smoke/85 tracking-wider">
                          Verified: {p.lastVerified}
                        </span>
                      </div>
                    )}

                    {/* Title — only if no poster image (poster cards show title on image) */}
                    {!p.posterImage && (
                      <>
                        <h3 className="font-mass text-2xl md:text-3xl tracking-wide uppercase text-ivory group-hover:text-gold transition-colors mb-2">
                          {p.title}
                        </h3>
                        <p className="font-mono text-[9px] text-gold/30 tracking-[0.2em] uppercase mb-3">
                          {p.genre}
                        </p>
                      </>
                    )}

                    {p.posterImage && (
                      <p className="font-mono text-[9px] text-gold/30 tracking-[0.2em] uppercase mb-3">
                        {p.genre}
                      </p>
                    )}

                    {/* Director + budget */}
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-smoke/85 font-mono mb-3">
                      <span>Dir: <span className="text-ivory/60">{p.director}</span></span>
                      {/* <span className="text-gold/40">{p.budget}</span> */}
                    </div>

                    {p.music && (
                      <p className="text-[10px] text-gold/30 font-mono mb-3">
                        Music: {p.music}
                      </p>
                    )}

                    <p className="text-[10px] text-gold/40 font-mono mb-3">
                      Cast: {p.cast}
                    </p>

                    {/* Expandable details */}
                    <button
                      onClick={() => setExpanded(isExpanded ? null : i)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-11 items-center gap-1.5 text-[11px] font-mono tracking-wider text-smoke/75 hover:text-gold transition-colors uppercase mb-1"
                    >
                      <span>{isExpanded ? "Hide Details" : "Key Details"}</span>
                      <motion.span animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                        <ChevronDown size={12} />
                      </motion.span>
                    </button>

                    <AnimatePresence>
                      {isExpanded && p.keyDetails && (
                        <motion.ul
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden mb-3"
                        >
                          {p.keyDetails.map((d) => (
                            <li key={d} className="text-[10px] text-smoke/85 font-mono pl-3 relative before:content-['—'] before:absolute before:left-0 before:text-gold/20 py-0.5">
                              {d}
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>

                    {/* Full note */}
                    <p className="text-sm text-smoke/75 leading-relaxed font-body border-t border-charcoal pt-5 mt-4 mb-5">
                      {p.note}
                    </p>

                    {/* Explore button */}
                    <div className="mt-auto">
                      <Link
                        href={`/movies/${p.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 border border-gold/20 text-[10px] font-mono tracking-[0.2em] uppercase text-gold/60 hover:border-gold/40 hover:text-gold hover:bg-gold/5 transition-all duration-300 group/btn"
                      >
                        Explore Full Details
                        <ArrowRight size={12} className="group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 w-0 h-px bg-gradient-to-r from-gold to-gold/30 group-hover:w-full transition-all duration-700" />

                  {/* Fire embers — bottom right corner */}
                  <FireEmbers />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
