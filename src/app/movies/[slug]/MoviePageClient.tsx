"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Play,
  Calendar,
  Music,
  Clapperboard,
  ChevronDown,
  Film,
  Zap,
  Star,
  Target,
  Eye,
  MessageCircle,
  Flame,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Quote,
  Sparkles,
  Leaf,
  Droplet,
  ScanLine,
} from "lucide-react";
import type { MovieData } from "../data";
import dynamic from "next/dynamic";
const ThreeMovieTitle = dynamic(() => import("@/components/ThreeMovieTitle"), { ssr: false });
import ErrorBoundary from "@/components/ErrorBoundary";
import InlineYouTube from "@/components/InlineYouTube";
import BookMyShowCard from "@/components/BookMyShowCard";
import MovieTweetFeed from "@/components/MovieTweetFeed";
import MilestoneJourney from "@/components/MilestoneJourney";

/* ── helpers ──────────────────────────────────────────────────────────── */
const a = (hex: string, alpha: string) => `${hex}${alpha}`; // 6-digit hex + 2-digit alpha

const statusConfig: Record<string, { icon: typeof Clock; tone: string }> = {
  "Confirmed": { icon: CheckCircle2, tone: "text-emerald-400" },
  "In Production": { icon: Clock, tone: "text-gold" },
  "Announced": { icon: AlertCircle, tone: "text-sky-400" },
  "Rumored": { icon: HelpCircle, tone: "text-smoke/85" },
};

/* ── Motif atmosphere — themed ambient background per movie ────────────── */
function MotifAtmosphere({ motif, cs }: { motif: MovieData["motif"]; cs: MovieData["colorScheme"] }) {
  const embers = motif === "fire" || motif === "blood";
  const leaves = motif === "nature";
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* base tonal wash */}
      <div className="absolute inset-0" style={{ background: cs.bg }} />

      {motif === "sci-fi" && (
        <>
          <div
            className="absolute inset-0 opacity-[0.09]"
            style={{
              backgroundImage: `linear-gradient(${a(cs.secondary, "55")} 1px, transparent 1px), linear-gradient(90deg, ${a(cs.secondary, "55")} 1px, transparent 1px)`,
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, #000 30%, transparent 80%)",
            }}
          />
          <motion.div
            animate={{ y: ["-100%", "100%"] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-24 opacity-30"
            style={{ background: `linear-gradient(to bottom, transparent, ${a(cs.secondary, "22")}, transparent)` }}
          />
        </>
      )}

      {motif === "beast" && (
        <>
          {/* claw slashes */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: [0, 0.5, 0.28], scaleY: 1 }}
              transition={{ delay: 0.4 + i * 0.18, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-[8%] h-[80%] w-[3px] rotate-[14deg] origin-top"
              style={{
                left: `${20 + i * 8}%`,
                background: `linear-gradient(to bottom, transparent, ${a(cs.primary, "88")}, transparent)`,
                filter: "blur(1px)",
                boxShadow: `0 0 24px ${a(cs.primary, "55")}`,
              }}
            />
          ))}
          {/* glowing eyes */}
          <div className="absolute top-[26%] left-1/2 -translate-x-1/2 flex gap-10">
            {[0, 1].map((i) => (
              <motion.span
                key={i}
                animate={{ opacity: [0.25, 0.7, 0.25] }}
                transition={{ duration: 3.2, repeat: Infinity, delay: i * 0.3 }}
                className="w-3 h-3 rounded-full"
                style={{ background: cs.secondary, boxShadow: `0 0 22px ${cs.secondary}` }}
              />
            ))}
          </div>
        </>
      )}

      {embers &&
        Array.from({ length: 24 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{
              left: `${(i * 37) % 100}%`,
              bottom: -8,
              background: i % 2 ? cs.primary : cs.secondary,
              boxShadow: `0 0 8px ${a(cs.primary, "cc")}`,
            }}
            animate={{ y: [-10, -420 - (i % 5) * 40], opacity: [0, 0.9, 0], x: [0, (i % 3 - 1) * 30] }}
            transition={{ duration: 5 + (i % 4), repeat: Infinity, delay: (i % 7) * 0.6, ease: "easeOut" }}
          />
        ))}

      {leaves &&
        Array.from({ length: 16 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{ left: `${(i * 61) % 100}%`, top: -8, background: a(cs.primary, "aa") }}
            animate={{ y: [0, 520], x: [0, (i % 2 ? 40 : -40)], opacity: [0, 0.7, 0], rotate: [0, 180] }}
            transition={{ duration: 8 + (i % 5), repeat: Infinity, delay: (i % 6) * 0.9, ease: "linear" }}
          />
        ))}

      {/* theme key + counter grade */}
      <div className="absolute top-[10%] right-[6%] w-[460px] h-[460px] rounded-full blur-[120px]" style={{ background: a(cs.primary, "1f") }} />
      <div className="absolute bottom-[8%] left-[4%] w-[400px] h-[400px] rounded-full blur-[120px]" style={{ background: a(cs.secondary, "1a") }} />
      {/* film vignette */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse 115% 85% at 50% 42%, transparent 52%, rgba(3,3,5,0.72) 100%)" }}
      />
    </div>
  );
}

function MotifIcon({ motif, size, color }: { motif: MovieData["motif"]; size: number; color: string }) {
  const common = { size, style: { color } };
  if (motif === "fire" || motif === "blood") return <Flame {...common} />;
  if (motif === "nature") return <Leaf {...common} />;
  if (motif === "beast") return <Droplet {...common} />;
  return <ScanLine {...common} />;
}

/* ── Generated cinematic poster art (no photography needed) ────────────── */
function PosterArt({
  movie,
  poster,
}: {
  movie: MovieData;
  poster: MovieData["posters"][number];
}) {
  const cs = movie.colorScheme;
  const kindLabel: Record<string, string> = {
    title: "Title Poster",
    "first-look": "First Look",
    teaser: "Teaser",
    concept: "Concept",
  };

  // Real poster image — professional card with overlays
  if (movie.posterImage) {
    return (
      <div className="relative w-full h-full overflow-hidden select-none bg-charcoal">
        {/* Real poster image */}
        <Image
          src={movie.posterImage}
          alt={`${movie.title} — ${poster.title}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-center"
        />

        {/* Cinematic bottom gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/30 to-transparent" />

        {/* Top gradient for badge readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/50 via-transparent to-transparent" />

        {/* Genre-tinted color grade */}
        <div className="absolute inset-0 mix-blend-overlay pointer-events-none" style={{ background: `${cs.primary}14` }} />

        {/* Vignette */}
        <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 80px rgba(0,0,0,0.6)" }} />

        {/* Kind badge — top left */}
        <div className="absolute top-4 left-4 z-10">
          <span
            className="px-2.5 py-1 text-[8px] font-mono tracking-[0.25em] uppercase font-bold backdrop-blur-sm"
            style={{ background: `${cs.primary}33`, color: cs.primary, border: `1px solid ${cs.primary}55` }}
          >
            {poster.kind ? kindLabel[poster.kind] : "Artwork"}
          </span>
        </div>

        {/* Motif icon — top right */}
        <div className="absolute top-4 right-4 z-10">
          <MotifIcon motif={movie.motif} size={16} color={`${cs.primary}cc`} />
        </div>

        {/* Title block — bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
          <div className="w-10 h-px mb-3" style={{ background: `${cs.primary}88` }} />
          <h3 className="font-mass uppercase text-ivory leading-[0.92] tracking-tight text-2xl md:text-3xl drop-shadow-lg">
            {movie.title}
          </h3>
          <p className="font-display italic text-sm mt-1.5 drop-shadow-md" style={{ color: `${cs.primary}cc` }}>
            {poster.title}
          </p>
          <p className="font-mono text-[9px] text-smoke/80 mt-3 leading-relaxed tracking-wide">
            {poster.description}
          </p>
        </div>

        {/* Corner accents */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t border-l pointer-events-none z-10" style={{ borderColor: `${cs.primary}33` }} />
        <div className="absolute top-2 right-2 w-4 h-4 border-t border-r pointer-events-none z-10" style={{ borderColor: `${cs.primary}33` }} />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l pointer-events-none z-10" style={{ borderColor: `${cs.primary}33` }} />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r pointer-events-none z-10" style={{ borderColor: `${cs.primary}33` }} />
      </div>
    );
  }

  // Fallback — generated art
  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
      style={{ background: `radial-gradient(125% 85% at 50% 0%, ${a(cs.primary, "22")}, #08080c 58%, #050508 100%)` }}
    >
      {/* motif texture */}
      {movie.motif === "sci-fi" && (
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{ backgroundImage: `linear-gradient(${a(cs.secondary, "66")} 1px, transparent 1px), linear-gradient(90deg, ${a(cs.secondary, "66")} 1px, transparent 1px)`, backgroundSize: "34px 34px" }}
        />
      )}
      {movie.motif === "beast" &&
        [0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute top-[6%] h-[70%] w-[3px] rotate-[13deg]"
            style={{ left: `${28 + i * 9}%`, background: `linear-gradient(to bottom, transparent, ${a(cs.primary, "aa")}, transparent)`, filter: "blur(0.5px)" }}
          />
        ))}

      {/* theme color grade */}
      <div className="absolute inset-0" style={{ background: a(cs.primary, "14"), mixBlendMode: "overlay" }} />
      {/* inner frame */}
      <div className="absolute inset-3 border pointer-events-none" style={{ borderColor: a(cs.primary, "22") }} />

      {/* ghost title */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="font-mass leading-none text-center" style={{ fontSize: "clamp(3rem,20vw,9rem)", color: a("#f5f0e8", "0a") }}>
          {(movie.titleDisplay ?? movie.title).split(" ")[0]}
        </span>
      </div>

      {/* diagonal sheen */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(120deg, transparent 40%, ${a(cs.primary, "0d")} 50%, transparent 60%)` }} />

      {/* kind badge */}
      <div className="absolute top-4 left-4 z-10">
        <span className="px-2.5 py-1 text-[8px] font-mono tracking-[0.25em] uppercase font-bold" style={{ background: a(cs.primary, "1f"), color: cs.primary, border: `1px solid ${a(cs.primary, "40")}` }}>
          {poster.kind ? kindLabel[poster.kind] : "Artwork"}
        </span>
      </div>
      <div className="absolute top-4 right-4 z-10">
        <MotifIcon motif={movie.motif} size={16} color={a(cs.primary, "aa")} />
      </div>

      {/* vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/10 to-transparent pointer-events-none" />

      {/* title block */}
      <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
        <div className="w-10 h-px mb-3" style={{ background: a(cs.primary, "88") }} />
        <h3 className="font-mass uppercase text-ivory leading-[0.92] tracking-tight text-2xl md:text-3xl">
          {movie.title}
        </h3>
        <p className="font-display italic text-sm mt-1.5" style={{ color: a(cs.primary, "cc") }}>
          {poster.title}
        </p>
        <p className="font-mono text-[9px] text-smoke/85 mt-3 leading-relaxed tracking-wide">
          {poster.description}
        </p>
      </div>
    </div>
  );
}

/* ── Teaser tile: inline on-site YouTube player (no redirect) ─────────── */
function TeaserTile({ teaser, cs }: { teaser: MovieData["teasers"][number]; cs: MovieData["colorScheme"] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="relative"
    >
      <InlineYouTube
        youtubeId={teaser.youtubeId}
        title={teaser.title}
        accent={cs.primary}
        badge="▶ Official"
      />
      <p className="text-[10px] text-smoke/75 mt-2.5 leading-relaxed">{teaser.description}</p>
    </motion.div>
  );
}

function TeaserComingSoon({ movie }: { movie: MovieData }) {
  const cs = movie.colorScheme;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="relative aspect-video overflow-hidden border flex flex-col items-center justify-center text-center px-8"
      style={{ borderColor: a(cs.primary, "22"), background: `radial-gradient(120% 100% at 50% 20%, ${a(cs.primary, "18")}, #08080c 72%)` }}
    >
      {movie.motif === "sci-fi" && (
        <div className="absolute inset-0 opacity-[0.1]" style={{ backgroundImage: `linear-gradient(${a(cs.secondary, "66")} 1px, transparent 1px), linear-gradient(90deg, ${a(cs.secondary, "66")} 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
      )}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2.6, repeat: Infinity }}
        className="w-16 h-16 rounded-full border-2 flex items-center justify-center mb-5"
        style={{ borderColor: a(cs.primary, "55") }}
      >
        <Play size={20} className="ml-1" style={{ color: a(cs.primary, "cc") }} />
      </motion.div>
      <p className="font-mass text-xl md:text-2xl uppercase tracking-wide text-ivory/80">First Glimpse Loading</p>
      <p className="font-mono text-[10px] tracking-[0.3em] uppercase mt-3" style={{ color: a(cs.primary, "88") }}>
        Teaser Not Yet Released
      </p>
      {/* shimmer bar */}
      <div className="mt-6 w-48 h-[3px] bg-white/5 overflow-hidden rounded-full">
        <motion.div
          className="h-full w-1/3"
          style={{ background: `linear-gradient(90deg, transparent, ${cs.primary}, transparent)` }}
          animate={{ x: ["-160%", "460%"] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
}

/* ── Section eyebrow ──────────────────────────────────────────────────── */
function Eyebrow({ children, cs }: { children: React.ReactNode; cs: MovieData["colorScheme"] }) {
  return (
    <span className="font-mono text-[10px] tracking-[0.5em] uppercase inline-flex items-center gap-3 mb-4" style={{ color: a(cs.primary, "99") }}>
      <span className="w-8 h-px" style={{ background: a(cs.primary, "55") }} />
      {children}
    </span>
  );
}

/* ── Main page ────────────────────────────────────────────────────────── */
export default function MoviePageClient({ movie }: { movie: MovieData }) {
  const cs = movie.colorScheme;
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "26%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const [activeSection, setActiveSection] = useState("overview");
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });

  const StatusIcon = (statusConfig[movie.status] ?? statusConfig.Announced).icon;
  const statusTone = (statusConfig[movie.status] ?? statusConfig.Announced).tone;

  const sections = [
    { id: "overview", label: "Overview", icon: Eye },
    { id: "journey", label: "Reveal Journey", icon: Target },
    { id: "teaser", label: "Watch", icon: Play },
    { id: "posters", label: "First Look", icon: Film },
    { id: "buzz", label: "Live Buzz", icon: MessageCircle },
    { id: "production", label: "Production", icon: Clapperboard },
  ];

  // scroll spy
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveSection(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-obsidian">
      {/* ═══════════════ HERO ═══════════════ */}
      <div
        ref={heroRef}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setMouse({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
        }}
        className="relative h-[92dvh] min-h-[480px] overflow-hidden movie-hero-grain"
      >
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="absolute inset-0">
          <MotifAtmosphere motif={movie.motif} cs={cs} />
          {/* mouse-tracked wash */}
          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{ background: `radial-gradient(600px circle at ${mouse.x * 100}% ${mouse.y * 100}%, ${a(cs.primary, "14")}, transparent 60%)` }}
          />
        </motion.div>

        {/* back nav + status */}
        <div className="absolute top-0 left-0 w-full z-30">
          <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
            <Link href="/#upcoming" className="flex items-center gap-2 text-smoke/75 hover:text-ivory transition-colors group">
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase">Back to Upcoming</span>
            </Link>
            <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.3em] uppercase px-3 py-1.5 border" style={{ borderColor: a(cs.primary, "30"), color: a(cs.primary, "cc") }}>
              <StatusIcon size={11} className={statusTone} />
              {movie.status}
            </span>
          </div>
        </div>

        {/* hero content */}
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}>
            <span className="font-mono text-[10px] md:text-[11px] tracking-[0.5em] uppercase inline-flex items-center gap-3 mb-5" style={{ color: a(cs.primary, "cc") }}>
              <MotifIcon motif={movie.motif} size={13} color={a(cs.primary, "cc")} />
              {movie.themeLabel}
            </span>
          </motion.div>

          {/* WebGL 3D extruded title */}
          <div className="w-full max-w-5xl">
            <ErrorBoundary
              label="ThreeMovieTitle"
              fallback={
                <div
                  aria-hidden
                  className="font-mass text-6xl md:text-8xl lg:text-[9rem] tracking-wider uppercase leading-none"
                  style={{ color: cs.primary, textShadow: `0 0 60px ${a(cs.primary, "40")}` }}
                >
                  {movie.title}
                </div>
              }
            >
            <ThreeMovieTitle
              text={movie.titleDisplay ?? movie.title}
              primary={cs.primary}
              secondary={cs.secondary}
              heightClass="h-[130px] sm:h-[180px] md:h-[240px] lg:h-[300px]"
              fallback={
                <div
                  aria-hidden
                  className="font-mass text-6xl md:text-8xl lg:text-[9rem] tracking-wider uppercase leading-none"
                  style={{ color: cs.primary, textShadow: `0 0 60px ${a(cs.primary, "40")}` }}
                >
                  {movie.title}
                </div>
              }
            />
            </ErrorBoundary>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9 }}
            className="font-display italic text-lg md:text-2xl tracking-wide mt-2"
            style={{ color: a(cs.primary, "cc") }}
          >
            {movie.tagline}
          </motion.p>

          {/* quick facts */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 1.15 }} className="flex flex-wrap items-center justify-center gap-2.5 mt-8">
            {[
              { icon: Clapperboard, text: movie.director },
              { icon: Music, text: movie.music },
              { icon: Calendar, text: movie.releaseDate ? new Date(movie.releaseDate).toLocaleDateString("en-IN", { year: "numeric", month: "short" }) : (movie.releaseWindow ?? "TBA") },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="flex items-center gap-1.5 px-3.5 py-2 glass-panel" style={{ borderColor: a(cs.primary, "1f") }}>
                  <Icon size={12} style={{ color: cs.primary }} />
                  <span className="font-mono text-[10px] text-ivory/70">{f.text}</span>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* scroll cue */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20">
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
            <ChevronDown size={22} style={{ color: a(cs.primary, "80") }} />
          </motion.div>
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-obsidian to-transparent z-10" />
      </div>

      {/* ═══════════════ STAT BAND ═══════════════ */}
      <div className="border-y border-charcoal bg-onyx/60 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-3 divide-x divide-charcoal">
          {movie.numbers.map((n, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="py-6 sm:py-8 md:py-10 text-center px-1 sm:px-2"
            >
              <p className="font-mass text-xl sm:text-3xl md:text-5xl leading-none" style={{ color: cs.primary, textShadow: `0 0 30px ${a(cs.primary, "33")}` }}>
                {n.value}
              </p>
              <p className="font-mono text-[10px] sm:text-[10px] md:text-[11px] tracking-[0.15em] sm:tracking-[0.2em] uppercase text-smoke/90 mt-2">{n.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ═══════════════ STICKY NAV ═══════════════ */}
      <div className="sticky top-0 z-40 border-b border-charcoal bg-obsidian/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto py-3 no-scrollbar">
            {sections.map((s) => {
              const Icon = s.icon;
              const active = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-mono tracking-[0.2em] uppercase whitespace-nowrap border transition-all duration-300"
                  style={
                    active
                      ? { borderColor: a(cs.primary, "40"), background: a(cs.primary, "12"), color: cs.primary }
                      : { borderColor: "transparent", color: "rgba(138,138,152,0.92)" }
                  }
                >
                  <Icon size={12} />
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══════════════ MAIN ═══════════════ */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 md:py-24 space-y-24 md:space-y-32">
        {/* OVERVIEW */}
        <section id="overview" className="scroll-mt-24">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-14">
            <div className="lg:col-span-2">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <Eyebrow cs={cs}>Synopsis</Eyebrow>
                <p className="text-lg md:text-xl text-ivory/75 leading-relaxed font-body">{movie.synopsis}</p>
              </motion.div>

              {movie.characterNote && (
                <motion.blockquote
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 }}
                  className="relative mt-10 pl-6 border-l-2"
                  style={{ borderColor: a(cs.primary, "55") }}
                >
                  <Quote size={22} className="absolute -left-[13px] -top-3 bg-obsidian" style={{ color: a(cs.primary, "88") }} />
                  <p className="font-display italic text-base md:text-lg text-ivory/70 leading-relaxed">{movie.characterNote}</p>
                </motion.blockquote>
              )}

              {/* highlights */}
              <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="mt-12">
                <Eyebrow cs={cs}>Why It Matters</Eyebrow>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                  {movie.keyHighlights.map((h, i) => (
                    <motion.div
                      key={h}
                      initial={{ opacity: 0, x: -16 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="group flex items-start gap-3 p-3.5 border border-charcoal bg-charcoal/20 hover:bg-charcoal/40 transition-all duration-300"
                      style={{ borderColor: "rgba(22,22,34,1)" }}
                    >
                      <Zap size={13} className="shrink-0 mt-0.5 transition-transform group-hover:scale-125" style={{ color: cs.primary }} />
                      <span className="text-[13px] text-smoke/70 leading-relaxed">{h}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* fact rail */}
            <motion.aside
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="lg:sticky lg:top-24 h-fit glass-panel-elevated p-6"
            >
              <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-smoke/85 mb-5">Fact Sheet</p>
              <dl className="space-y-4">
                {[
                  { l: "Director", v: movie.director, icon: Clapperboard },
                  { l: "Producer", v: movie.producer, icon: Star },
                  { l: "Music", v: movie.music, icon: Music },
                  { l: "Genre", v: movie.genre, icon: Film },
                  { l: "Language", v: movie.language, icon: Target },
                  { l: "Budget", v: movie.budget, icon: Target },
                  { l: "Release", v: movie.releaseWindow ?? "TBA", icon: Calendar },
                ].map((row) => {
                  const Icon = row.icon;
                  // dt/dd must be direct children of the div that is itself a
                  // direct child of <dl>, otherwise axe reports "dlitem".
                  return (
                    <div key={row.l} className="grid grid-cols-[13px_minmax(0,1fr)] gap-x-3">
                      <Icon size={13} aria-hidden className="mt-0.5 shrink-0" style={{ color: a(cs.primary, "88") }} />
                      <dt className="font-mono text-[10px] tracking-[0.25em] uppercase text-smoke/85">{row.l}</dt>
                      <dd className="col-start-2 text-[13px] text-ivory/80 mt-0.5">{row.v}</dd>
                    </div>
                  );
                })}
              </dl>

              {/* cast */}
              <div className="mt-6 pt-5 border-t border-charcoal">
                <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-smoke/85 mb-3">Cast</p>
                <div className="flex flex-wrap gap-2">
                  {movie.cast.map((actor, i) => (
                    <span key={actor} className="flex items-center gap-1.5 px-2.5 py-1.5 border text-[11px] text-ivory/70" style={{ borderColor: i === 0 ? a(cs.primary, "33") : "rgba(22,22,34,1)" }}>
                      <span className="w-5 h-5 rounded-full flex items-center justify-center font-mass text-[9px]" style={{ background: a(cs.primary, "18"), color: cs.primary }}>{actor[0]}</span>
                      {actor}
                      {i === 0 && <span className="text-[7px] font-mono uppercase px-1 py-0.5" style={{ background: a(cs.primary, "18"), color: cs.primary }}>Lead</span>}
                    </span>
                  ))}
                </div>
              </div>

              {/* live BookMyShow tracker */}
              <div className="mt-6">
                <BookMyShowCard movie={movie} compact />
              </div>
            </motion.aside>
          </div>
        </section>

        {/* REVEAL JOURNEY */}
        <section id="journey" className="scroll-mt-24">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Eyebrow cs={cs}>The Road To Release</Eyebrow>
            <h2 className="font-mass text-4xl md:text-5xl lg:text-6xl tracking-wide uppercase text-ivory text-embossed mb-3">
              REVEAL <span style={{ color: cs.primary }}>JOURNEY</span>
            </h2>
            <p className="text-smoke/80 text-sm max-w-2xl mb-12">
              Title Announcement → First Look → Teaser → Trailer. Track exactly where {movie.title} stands — released drops play right here on the site.
            </p>
          </motion.div>
          <MilestoneJourney movie={movie} />
        </section>

        {/* TEASER */}
        <section id="teaser" className="scroll-mt-24">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Eyebrow cs={cs}>Watch</Eyebrow>
            <h2 className="font-mass text-4xl md:text-5xl lg:text-6xl tracking-wide uppercase text-ivory text-embossed mb-3">
              TEASER &amp; <span style={{ color: cs.primary }}>REVEAL</span>
            </h2>
            <p className="text-smoke/80 text-sm max-w-2xl mb-10">
              {movie.teasers.length
                ? "The official announcement drop — straight from the makers."
                : "No teaser has dropped yet. Track this space for the first official glimpse."}
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {movie.teasers.length ? (
              movie.teasers.map((t) => <TeaserTile key={t.youtubeId} teaser={t} cs={cs} />)
            ) : (
              <TeaserComingSoon movie={movie} />
            )}
          </div>
        </section>

        {/* POSTERS / FIRST LOOK */}
        <section id="posters" className="scroll-mt-24">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Eyebrow cs={cs}>Official Artwork</Eyebrow>
            <h2 className="font-mass text-4xl md:text-5xl lg:text-6xl tracking-wide uppercase text-ivory text-embossed mb-10">
              TITLE <span style={{ color: cs.primary }}>POSTER</span>
            </h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" style={{ perspective: "1400px" }}>
            {movie.posters.map((poster, i) => (
              <motion.div
                key={poster.title}
                initial={{ opacity: 0, y: 40, rotateX: 10 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                whileHover={{ rotateY: 4, rotateX: -3, translateZ: 20 }}
                className="aspect-[3/4] relative"
                style={{ transformStyle: "preserve-3d" }}
              >
                <PosterArt movie={movie} poster={poster} />
              </motion.div>
            ))}
          </div>
        </section>

        {/* LIVE BUZZ — X updates + BookMyShow pulse */}
        <section id="buzz" className="scroll-mt-24">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Eyebrow cs={cs}>Straight From The Feed</Eyebrow>
            <h2 className="font-mass text-4xl md:text-5xl lg:text-6xl tracking-wide uppercase text-ivory text-embossed mb-3">
              LIVE <span style={{ color: cs.primary }}>BUZZ</span>
            </h2>
            <p className="text-smoke/80 text-sm max-w-2xl mb-10">
              Official posts, breaking updates and fan frenzy around {movie.title} — the newest drop is spotlighted the moment it lands.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <MovieTweetFeed movie={movie} />
            </div>
            <div className="lg:sticky lg:top-24 h-fit">
              <BookMyShowCard movie={movie} />
            </div>
          </div>
        </section>

        {/* PRODUCTION */}
        <section id="production" className="scroll-mt-24">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Eyebrow cs={cs}>Production Journey</Eyebrow>
            <h2 className="font-mass text-4xl md:text-5xl lg:text-6xl tracking-wide uppercase text-ivory text-embossed mb-12">
              BEHIND <span style={{ color: cs.primary }}>THE SCENES</span>
            </h2>
          </motion.div>

          <div className="relative pl-8 md:pl-0">
            <div className="absolute left-[7px] md:left-1/2 top-2 bottom-2 w-px md:-translate-x-1/2" style={{ background: `linear-gradient(to bottom, ${a(cs.primary, "55")}, ${a(cs.primary, "10")})` }} />
            {movie.productionUpdates.map((u, i) => (
              <motion.div
                key={u.date}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`relative mb-10 last:mb-0 md:w-[calc(50%-2.5rem)] ${i % 2 === 0 ? "md:mr-auto md:pr-2 md:text-right" : "md:ml-auto md:pl-2"}`}
              >
                <div
                  className="absolute top-2 w-3.5 h-3.5 rounded-full z-10 -left-[30px] md:left-auto"
                  style={{
                    background: cs.primary,
                    boxShadow: `0 0 14px ${a(cs.primary, "88")}`,
                    ...(i % 2 === 0 ? { right: "-2.9rem" } : { left: "-2.9rem" }),
                  }}
                />
                <div className="group border border-charcoal bg-onyx/50 p-5 md:p-6 hover:border-transparent transition-all duration-500" style={{ boxShadow: "none" }}>
                  <span className="font-mono text-[9px] tracking-[0.3em] uppercase block mb-2" style={{ color: a(cs.primary, "cc") }}>{u.date}</span>
                  <h3 className="font-heading text-base tracking-wider uppercase text-ivory mb-2">{u.title}</h3>
                  <p className="text-[13px] text-smoke/80 leading-relaxed">{u.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* BOTTOM CTA */}
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center py-12 border-t border-charcoal">
          <Sparkles size={20} className="mx-auto mb-4" style={{ color: a(cs.primary, "88") }} />
          <p className="font-display italic text-lg text-ivory/60 mb-2">The Icon Star&apos;s pipeline keeps building.</p>
          <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-smoke/75 mb-8">Details subject to change · Last verified: {movie.lastVerified}</p>
          <Link
            href="/#upcoming"
            className="inline-flex items-center gap-2 px-6 py-3 border text-[11px] font-mono tracking-[0.2em] uppercase transition-all duration-300 hover:bg-white/5"
            style={{ borderColor: a(cs.primary, "40"), color: cs.primary }}
          >
            <ArrowLeft size={14} />
            Explore More Blockbusters
          </Link>
        </motion.section>
      </div>
    </div>
  );
}
