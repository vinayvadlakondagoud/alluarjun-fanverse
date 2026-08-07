"use client";

import {
  motion,
  useInView,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Star, TrendingUp, Award } from "lucide-react";
import ThreeHeading from "./ThreeHeading";
import ChapterKicker from "./ChapterKicker";

type Genre = "All" | "Action" | "Drama" | "Romance" | "Comedy" | "Thriller";

interface Film {
  title: string;
  year: number;
  genre: Genre[];
  role: string;
  director: string;
  verdict?: string;
  highlight?: boolean;
  boxOffice?: string;
  music?: string;
  rating?: number;
  poster: string;
}

const films: Film[] = [
  { title: "Pushpa 2: The Rule", year: 2024, genre: ["Action", "Drama"], role: "Pushpa Raj", director: "Sukumar", verdict: "Industry Hit", highlight: true, boxOffice: "₹1,800+ Cr", music: "DSP", rating: 9.2, poster: "/posters/1.jpg" },
  { title: "Pushpa: The Rise", year: 2021, genre: ["Action", "Drama"], role: "Pushpa Raj", director: "Sukumar", verdict: "Blockbuster", highlight: true, boxOffice: "₹370+ Cr", music: "DSP", rating: 8.5, poster: "/posters/2.jpg" },
  { title: "Ala Vaikunthapurramuloo", year: 2020, genre: ["Action", "Comedy"], role: "Bantu", director: "Trivikram Srinivas", verdict: "Blockbuster", highlight: true, boxOffice: "₹280+ Cr", music: "Thaman S", rating: 8.3, poster: "/posters/3.jpg" },
  { title: "Naa Peru Surya", year: 2018, genre: ["Action", "Drama"], role: "Surya", director: "Vakkantham Vamsi", boxOffice: "₹80+ Cr", music: "DSP", rating: 7.5, poster: "/posters/4.jpg" },
  { title: "DJ: Duvvada Jagannadham", year: 2017, genre: ["Action", "Comedy"], role: "DJ", director: "Harish Shankar", verdict: "Super Hit", boxOffice: "₹95+ Cr", music: "DSP", rating: 7.2, poster: "/posters/5.jpg" },
  { title: "Sarrainodu", year: 2016, genre: ["Action"], role: "Gana", director: "Boyapati Srinu", verdict: "Blockbuster", boxOffice: "₹125+ Cr", music: "DSP", rating: 7.0, poster: "/posters/6.jpg" },
  { title: "Rudhramadevi", year: 2015, genre: ["Action", "Drama"], role: "Gona Ganna Reddy", director: "Gunasekhar", boxOffice: "₹75+ Cr", music: "Ilaiyaraaja", rating: 7.1, poster: "/posters/7.jpg" },
  { title: "S/O Satyamurthy", year: 2015, genre: ["Action", "Comedy"], role: "Viraj Anand", director: "Trivikram Srinivas", verdict: "Super Hit", boxOffice: "₹90+ Cr", music: "DSP", rating: 7.4, poster: "/posters/8.jpg" },
  { title: "Race Gurram", year: 2014, genre: ["Action", "Comedy"], role: "Lucky", director: "Surender Reddy", verdict: "Blockbuster", highlight: true, boxOffice: "₹100+ Cr", music: "Thaman S", rating: 7.8, poster: "/posters/9.jpg" },
  { title: "Iddarammayilatho", year: 2013, genre: ["Action", "Romance"], role: "Sanjay", director: "Puri Jagannadh", boxOffice: "₹55+ Cr", music: "DSP", rating: 6.8, poster: "/posters/10.jpg" },
  { title: "Julayi", year: 2012, genre: ["Action", "Comedy", "Thriller"], role: "Ravi", director: "Trivikram Srinivas", verdict: "Super Hit", highlight: true, boxOffice: "₹70+ Cr", music: "DSP", rating: 7.6, poster: "/posters/11.jpg" },
  { title: "Badrinath", year: 2011, genre: ["Action"], role: "Badrinath", director: "V.V. Vinayak", boxOffice: "₹45+ Cr", music: "MM Keeravani", rating: 6.5, poster: "/posters/12.jpg" },
  { title: "Vedam", year: 2010, genre: ["Drama"], role: "Cable Raju", director: "Krish", highlight: true, boxOffice: "₹25+ Cr", music: "MM Keeravani", rating: 8.4, poster: "/posters/13.jpg" },
  { title: "Varudu", year: 2010, genre: ["Action", "Drama"], role: "Sandeep", director: "Balasekaran", boxOffice: "₹30+ Cr", music: "Mani Sharma", rating: 6.2, poster: "/posters/14.jpg" },
  { title: "Arya 2", year: 2009, genre: ["Action", "Romance"], role: "Arya", director: "Sukumar", boxOffice: "₹35+ Cr", music: "DSP", rating: 7.3, poster: "/posters/15.jpg" },
  { title: "Parugu", year: 2008, genre: ["Drama", "Romance"], role: "Krishna", director: "Bhaskar", verdict: "Super Hit", boxOffice: "₹40+ Cr", music: "Mani Sharma", rating: 7.0, poster: "/posters/16.jpg" },
  { title: "Desamuduru", year: 2007, genre: ["Action", "Romance"], role: "Bala Govind", director: "Puri Jagannadh", verdict: "Blockbuster", boxOffice: "₹42+ Cr", music: "Chakri", rating: 7.1, poster: "/posters/17.jpg" },
  { title: "Happy", year: 2006, genre: ["Romance", "Drama"], role: "Bunny", director: "A. Karunakaran", boxOffice: "₹20+ Cr", music: "Yuvan Shankar Raja", rating: 6.5, poster: "/posters/18.jpg" },
  { title: "Bunny", year: 2005, genre: ["Action", "Romance"], role: "Raja / Bunny", director: "V.V. Vinayak", verdict: "Super Hit", boxOffice: "₹28+ Cr", music: "DSP", rating: 6.7, poster: "/posters/19.jpg" },
  { title: "Arya", year: 2004, genre: ["Action", "Romance"], role: "Arya", director: "Sukumar", verdict: "Blockbuster", highlight: true, boxOffice: "₹30+ Cr", music: "DSP", rating: 8.1, poster: "/posters/20.jpg" },
  { title: "Gangotri", year: 2003, genre: ["Romance", "Drama"], role: "Simhadri", director: "K. Raghavendra Rao", verdict: "Hit", boxOffice: "₹18+ Cr", music: "MM Keeravani", rating: 6.8, poster: "/posters/21.jpg" },
];

const genres: Genre[] = ["All", "Action", "Drama", "Romance", "Comedy", "Thriller"];

const verdictStyles: Record<string, { bg: string; text: string; glow: string }> = {
  "All-Time Blockbuster": { bg: "bg-gradient-to-r from-gold via-amber-400 to-yellow-300", text: "text-obsidian", glow: "shadow-[0_0_20px_rgba(212,168,67,0.4)]" },
  "Blockbuster": { bg: "bg-gradient-to-r from-gold/90 to-gold", text: "text-obsidian", glow: "shadow-[0_0_15px_rgba(212,168,67,0.3)]" },
  "Industry Hit": { bg: "bg-gradient-to-r from-rose-400 to-rose-600", text: "text-white", glow: "shadow-[0_0_15px_rgba(244,63,94,0.3)]" },
  "Super Hit": { bg: "bg-gradient-to-r from-emerald-400 to-emerald-600", text: "text-obsidian", glow: "" },
  "Hit": { bg: "bg-gradient-to-r from-sky-400 to-sky-600", text: "text-obsidian", glow: "" },
};

/* ── Film Poster Card ────────────────────────────────────── */

function FilmPosterCard({ film, compact = false }: { film: Film; compact?: boolean }) {
  const vStyle = film.verdict ? verdictStyles[film.verdict] : null;

  return (
    <div className="relative w-full h-full overflow-hidden rounded-[4px] bg-charcoal select-none group/poster">
      {/* Real poster image */}
      <div className="absolute inset-0">
        <img
          src={film.poster}
          alt={`${film.title} (${film.year}) — Allu Arjun`}
          className="w-full h-full object-cover object-center"
          loading="lazy"
        />
      </div>

      {/* Bottom gradient — cinematic fade to dark for text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent pointer-events-none" />

      {/* Top gradient — subtle darkening for year/rating bar */}
      <div className="absolute inset-0 bg-gradient-to-b from-obsidian/60 via-transparent to-transparent pointer-events-none" />

      {/* Genre-tinted color grade overlay */}
      <div className="absolute inset-0 bg-gold/[0.03] mix-blend-overlay pointer-events-none" />

      {/* Subtle vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 60px rgba(0,0,0,0.5)" }} />

      {/* Top bar: year + rating */}
      <div className="absolute top-0 left-0 right-0 p-2.5 flex items-center justify-between z-10">
        <span className="font-mono text-[9px] tracking-[0.3em] text-white/70 bg-obsidian/50 backdrop-blur-sm px-2 py-0.5 rounded-[2px]">
          {film.year}
        </span>
        {film.rating && (
          <span className="flex items-center gap-1 bg-obsidian/50 backdrop-blur-sm px-1.5 py-0.5 rounded-[2px]">
            <Star size={9} className="text-gold fill-gold" />
            <span className="font-mono text-[9px] text-gold font-medium">{film.rating}</span>
          </span>
        )}
      </div>

      {/* Verdict badge — top-left below year */}
      {vStyle && (
        <div className="absolute top-9 left-2.5 z-10">
          <span className={`px-2 py-0.5 text-[7px] font-mono tracking-wider uppercase font-bold ${vStyle.bg} ${vStyle.text} ${vStyle.glow} rounded-[2px]`}>
            {film.verdict}
          </span>
        </div>
      )}

      {/* Highlight dot */}
      {film.highlight && (
        <div className="absolute top-2.5 right-2.5 z-20">
          <span className="w-2 h-2 block bg-gold rounded-full animate-pulse-slow shadow-[0_0_8px_rgba(212,168,67,0.6)]" />
        </div>
      )}

      {/* Bottom info block */}
      <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
        {/* Gold accent line */}
        <div className="w-8 h-[2px] bg-gradient-to-r from-gold to-gold/30 mb-2 rounded-full" />

        {/* Title */}
        <h3 className={`font-mass uppercase text-white leading-[0.92] tracking-tight drop-shadow-lg ${compact ? "text-base" : "text-lg md:text-xl"}`}>
          {film.title}
        </h3>

        {/* Role + Director */}
        <p className="font-mono text-[8px] text-gold/80 mt-1 tracking-wide">
          as {film.role}
        </p>
        <p className="font-mono text-[7px] text-white/40 mt-0.5 tracking-wide">
          Dir: {film.director}
          {film.music ? ` · ${film.music}` : ""}
        </p>

        {/* Box office + genre tags */}
        <div className="flex items-center justify-between mt-2">
          {film.boxOffice && (
            <span className="font-mono text-[9px] text-gold font-semibold tracking-wide">{film.boxOffice}</span>
          )}
          <div className="flex gap-1">
            {film.genre.slice(0, 2).map((g) => (
              <span key={g} className="text-[6px] font-mono tracking-wider text-white/40 uppercase border border-white/10 px-1 py-0.5 rounded-[2px]">
                {g}
              </span>
            ))}
          </div>
        </div>

        {/* Rating bar */}
        {film.rating && (
          <div className="mt-2 h-[3px] bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold/70 to-gold rounded-full"
              style={{ width: `${(film.rating / 10) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Corner accents */}
      <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t border-l border-white/10 pointer-events-none" />
      <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t border-r border-white/10 pointer-events-none" />
      <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b border-l border-white/10 pointer-events-none" />
      <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b border-r border-white/10 pointer-events-none" />
    </div>
  );
}

/* ── Tilt Poster Wrapper ─────────────────────────────────── */

function TiltPoster({ film, index, onSelect }: { film: Film; index: number; onSelect: (f: Film) => void }) {
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(y, [0, 1], [10, -10]), { stiffness: 200, damping: 25 });
  const rotateY = useSpring(useTransform(x, [0, 1], [-10, 10]), { stiffness: 200, damping: 25 });
  const glare = useTransform(
    [x, y],
    ([gx, gy]: number[]) =>
      `radial-gradient(circle at ${gx * 100}% ${gy * 100}%, rgba(245,217,128,0.18), rgba(245,217,128,0.04) 40%, transparent 65%)`
  );

  const handleMouse = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width);
    y.set((e.clientY - rect.top) / rect.height);
  };
  const handleLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.88, rotateY: -12 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      exit={{ opacity: 0, scale: 0.88 }}
      transition={{ duration: 0.45, delay: index * 0.03, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      onClick={() => onSelect(film)}
      className="group relative cursor-pointer"
      style={{ perspective: "1200px" }}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative aspect-[2/3] transition-shadow duration-500 group-hover:shadow-[0_25px_60px_-12px_rgba(0,0,0,0.8),0_0_30px_rgba(212,168,67,0.15)]"
      >
        {/* Shadow layer */}
        <div className="absolute inset-0 translate-z-[-8px] bg-charcoal/50 rounded-[4px] group-hover:translate-z-[-12px] transition-transform duration-500" />

        {/* Poster */}
        <FilmPosterCard film={film} compact />

        {/* Glare overlay */}
        <motion.div
          aria-hidden
          className="absolute inset-0 z-10 rounded-[4px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: glare }}
        />

        {/* Hover border glow */}
        <div className="absolute inset-0 rounded-[4px] border border-transparent group-hover:border-gold/25 transition-colors duration-500 pointer-events-none z-10" />
      </motion.div>
    </motion.div>
  );
}

/* ── Detail Modal ────────────────────────────────────────── */

function FilmDetailModal({ film, onClose }: { film: Film; onClose: () => void }) {
  const vStyle = film.verdict ? verdictStyles[film.verdict] : null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.85, y: 40, rotateX: 8 }}
        animate={{ scale: 1, y: 0, rotateX: 0 }}
        exit={{ scale: 0.85, y: 40, rotateX: -8 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl grid md:grid-cols-[240px_1fr] gap-0 border border-gold/15 bg-obsidian shadow-2xl overflow-hidden rounded-[4px] max-h-[90vh] overflow-y-auto"
      >
        {/* Poster side */}
        <div className="hidden md:block relative aspect-[2/3] h-full min-h-[360px]">
          <img
            src={film.poster}
            alt={`${film.title} poster`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-obsidian pointer-events-none" />
          <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 80px rgba(0,0,0,0.6)" }} />
        </div>

        <div className="relative p-8">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center border border-charcoal text-smoke/40 hover:text-ivory hover:border-gold/30 transition-all rounded-[2px]">
            ✕
          </button>

          <span className="font-mass text-6xl text-gold/10 block mb-2">{film.year}</span>

          {vStyle && (
            <span className={`inline-block px-3 py-1 text-[9px] font-mono tracking-wider uppercase font-bold mb-3 ${vStyle.bg} ${vStyle.text} rounded-[2px]`}>
              {film.verdict}
            </span>
          )}

          <h2 className="font-mass text-3xl tracking-wide uppercase text-ivory mb-4">{film.title}</h2>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <span className="text-[8px] font-mono tracking-[0.3em] uppercase text-smoke/30 block mb-1">Character</span>
              <p className="text-sm text-ivory/70">{film.role}</p>
            </div>
            <div>
              <span className="text-[8px] font-mono tracking-[0.3em] uppercase text-smoke/30 block mb-1">Director</span>
              <p className="text-sm text-ivory/70">{film.director}</p>
            </div>
            {film.music && (
              <div>
                <span className="text-[8px] font-mono tracking-[0.3em] uppercase text-smoke/30 block mb-1">Music</span>
                <p className="text-sm text-ivory/70">{film.music}</p>
              </div>
            )}
            {film.boxOffice && (
              <div>
                <span className="text-[8px] font-mono tracking-[0.3em] uppercase text-smoke/30 block mb-1">Box Office</span>
                <p className="text-sm text-gold font-bold">{film.boxOffice}</p>
              </div>
            )}
          </div>

          {film.rating && (
            <div className="mb-6">
              <span className="text-[8px] font-mono tracking-[0.3em] uppercase text-smoke/30 block mb-2">Fan Rating</span>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-charcoal rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-gold/80 to-gold rounded-full" style={{ width: `${(film.rating / 10) * 100}%` }} />
                </div>
                <span className="font-mass text-lg text-gold">{film.rating}</span>
                <span className="text-[10px] text-smoke/30">/10</span>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {film.genre.map((g) => (
              <span key={g} className="text-[9px] font-mono tracking-wider text-smoke/40 uppercase border border-charcoal px-2 py-1 rounded-[2px]">
                {g}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Main Section ────────────────────────────────────────── */

export default function FilmographyVault() {
  const [activeGenre, setActiveGenre] = useState<Genre>("All");
  const [selectedFilm, setSelectedFilm] = useState<Film | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  const filteredFilms = activeGenre === "All" ? films : films.filter((f) => f.genre.includes(activeGenre));

  return (
    <section ref={sectionRef} id="filmography" className="relative py-24 md:py-32 bg-obsidian bg-grain overflow-hidden" style={{ perspective: "1500px" }}>
      <ChapterKicker chapter="05" title="The Vault" ghost="22" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none overflow-hidden">
        <span className="font-mass text-[20vw] text-ivory/[0.02] whitespace-nowrap select-none">FILMOGRAPHY</span>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }} className="text-center mb-12">
          <span className="font-mono text-[10px] tracking-[0.5em] text-gold/50 uppercase block mb-4">Career</span>
          <ThreeHeading
            segments={[
              { text: "FILM", tone: "ivory" },
              { text: "OGRAPHY", tone: "gold" },
            ]}
            heightClass="h-[74px] md:h-[120px] lg:h-[150px]"
            fallback={
              <h2 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
                FILM<span className="text-gradient-gold glow-gold-text">OGRAPHY</span>
              </h2>
            }
          />
          <p className="text-smoke text-sm mt-4 max-w-xl mx-auto">
            22 years — from Gangotri to the Pushpa franchise. 22 films. Over ₹3,200 Cr total box office.
          </p>
        </motion.div>

        {/* GENRE FILTERS */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.3 }} className="flex justify-center gap-2 flex-wrap mb-10">
          {genres.map((genre) => (
            <button
              key={genre}
              onClick={() => setActiveGenre(genre)}
              className={`px-4 py-2 text-[10px] font-mono tracking-[0.2em] uppercase border transition-all duration-300 rounded-[2px] ${
                activeGenre === genre ? "border-gold bg-gold/10 text-gold glow-gold" : "border-charcoal text-smoke/40 hover:border-gold/20 hover:text-smoke"
              }`}
            >
              {genre}
            </button>
          ))}
        </motion.div>

        {/* 3D POSTER GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
          <AnimatePresence mode="popLayout">
            {filteredFilms.map((film, i) => (
              <TiltPoster key={film.title} film={film} index={i} onSelect={setSelectedFilm} />
            ))}
          </AnimatePresence>
        </div>

        {/* View All CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-10 text-center"
        >
          <span className="font-mono text-[10px] tracking-[0.3em] text-smoke/30 uppercase">
            Showing {filteredFilms.length} of {films.length} films
          </span>
          <div className="mt-3">
            <button
              onClick={() => {
                const el = document.getElementById("filmography");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 px-6 py-3 border border-gold/20 text-gold/70 font-mono text-[11px] tracking-[0.2em] uppercase hover:border-gold/40 hover:text-gold hover:glow-gold transition-all duration-500 group rounded-[2px]"
            >
              View All 22 Films
              <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>
          </div>
        </motion.div>

        {/* Stats row */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.5 }} className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Films", value: "22", icon: Award },
            { label: "Blockbusters", value: films.filter((f) => f.verdict?.includes("Blockbuster")).length.toString(), icon: TrendingUp },
            { label: "Total Box Office", value: "₹3,853+ Cr", icon: Star },
            { label: "Career Span", value: "22 Years", icon: Award },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="relative group text-center p-5 border border-charcoal bg-onyx/30 hover:border-gold/15 transition-all duration-300 rounded-[4px]">
                <Icon size={16} className="mx-auto mb-2 text-gold/30" />
                <p className="font-mass text-2xl text-ivory">{stat.value}</p>
                <p className="font-mono text-[9px] tracking-[0.2em] uppercase text-smoke/30 mt-1">{stat.label}</p>
              </div>
            );
          })}
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedFilm && <FilmDetailModal film={selectedFilm} onClose={() => setSelectedFilm(null)} />}
      </AnimatePresence>
    </section>
  );
}
