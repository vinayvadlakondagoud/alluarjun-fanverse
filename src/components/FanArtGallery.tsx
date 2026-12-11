"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Eye,
  Send,
  Palette,
  MapPin,
  User,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";

type Medium =
  | "All"
  | "Digital Art"
  | "Digital Painting"
  | "Digital Mural"
  | "Pencil Sketch"
  | "Oil Painting"
  | "Watercolor"
  | "Charcoal"
  | "Mixed Media"
  | "Ink Drawing"
  | "Photo Manipulation"
  | "Other";

interface FanArtEntry {
  id: number;
  title: string;
  artist: string;
  city: string;
  medium: Medium;
  aspectRatio: string;
  gradient: string;
  /** True for a piece typed into this browser — never published to anyone else. */
  local?: boolean;
}

const aspectRatios = [
  "aspect-[3/4]",
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[5/4]",
  "aspect-[3/4]",
  "aspect-[4/3]",
  "aspect-[3/4]",
  "aspect-square",
  "aspect-[5/6]",
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[3/4]",
];

const gradients = [
  "from-gold/30 via-ember/10 to-charcoal",
  "from-[#2a1a3e]/60 via-gold/15 to-charcoal",
  "from-charcoal via-gold/20 to-[#1a2a3e]/40",
  "from-ember/20 via-gold/10 to-charcoal",
  "from-[#1a3a2e]/50 via-gold/15 to-charcoal",
  "from-gold/20 via-[#2a1a1a]/30 to-charcoal",
  "from-charcoal via-ember/15 to-gold/10",
  "from-[#1e1e2e] via-gold/25 to-charcoal",
  "from-gold/15 via-[#2a2a3e]/40 to-charcoal",
  "from-charcoal via-gold/10 to-ember/15",
  "from-[#2e1a2a]/40 via-gold/20 to-charcoal",
  "from-gold/25 via-charcoal to-[#1a2a2e]/30",
];

// The gallery ships empty on purpose. It used to list twelve invented
// artworks with invented artists, cities and like counts, and every image
// URL 404'd — the cards were pure gradients pretending to be fan art.
// Nothing is seeded now: the wall only shows what a visitor adds locally.
const initialFanArt: FanArtEntry[] = [];

const mediumFilters: Medium[] = [
  "All",
  "Digital Art",
  "Pencil Sketch",
  "Oil Painting",
  "Watercolor",
  "Charcoal",
  "Mixed Media",
];

const mediumOptions = [
  "Digital Art",
  "Pencil Sketch",
  "Oil Painting",
  "Watercolor",
  "Charcoal",
  "Mixed Media",
  "Other",
];

/* ─── Card ─── */
function ArtCard({
  art,
  index,
  onView,
}: {
  art: FanArtEntry;
  index: number;
  onView: (id: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.6, delay: Math.min(index * 0.08, 0.6) }}
      className="break-inside-avoid mb-4 group"
    >
      <div className="relative overflow-hidden rounded-sm border border-gold/10 bg-charcoal/40 hover:border-gold/30 transition-all duration-500 hover:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
        <button
          type="button"
          onClick={() => onView(art.id)}
          aria-label={`View ${art.title} by ${art.artist}`}
          className={`relative block w-full text-left ${art.aspectRatio} bg-gradient-to-br ${art.gradient} overflow-hidden cursor-pointer`}
        >
          {/* Decorative art pattern */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 rounded-full bg-gold/20 blur-2xl" />
            <div className="absolute bottom-1/4 right-1/4 w-1/3 h-1/3 rounded-full bg-ember/15 blur-xl" />
          </div>

          {/* Corner frame marks */}
          <span className="absolute top-3 left-3 w-4 h-4 border-t border-l border-gold/30 group-hover:border-gold/60 transition-colors duration-500" />
          <span className="absolute top-3 right-3 w-4 h-4 border-t border-r border-gold/30 group-hover:border-gold/60 transition-colors duration-500" />
          <span className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-gold/30 group-hover:border-gold/60 transition-colors duration-500" />
          <span className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-gold/30 group-hover:border-gold/60 transition-colors duration-500" />

          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Palette className="w-8 h-8 text-gold/75" />
          </div>

          {/* Caption — always visible on touch, revealed on hover for pointer devices */}
          <div className="absolute inset-0 bg-obsidian/85 backdrop-blur-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center p-4">
            <span className="font-mono text-[10px] tracking-[0.3em] text-gold/80 uppercase mb-2">
              {art.medium}
            </span>
            <h3 className="font-mass text-lg text-ivory text-center leading-tight">
              {art.title}
            </h3>
            <div className="flex items-center gap-1.5 mt-2">
              <User className="w-3 h-3 text-gold/80" />
              <span className="font-mono text-[11px] text-smoke/85">{art.artist}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin className="w-3 h-3 text-gold/80" />
              <span className="font-mono text-[11px] text-smoke/75">{art.city}</span>
            </div>
            <span className="mt-3 px-4 py-2 border border-gold/40 text-gold font-mono text-[10px] tracking-[0.2em] uppercase">
              <Eye className="w-3 h-3 inline mr-1.5 -mt-0.5" />
              View
            </span>
          </div>

          {/* Medium badge */}
          <span className="absolute top-2 right-2 px-2 py-0.5 bg-obsidian/80 backdrop-blur-sm border border-gold/25 font-mono text-[9px] tracking-[0.15em] text-gold/85 uppercase">
            {art.medium}
          </span>
        </button>

        {/* Card footer */}
        <div className="p-3 flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] text-smoke/75 truncate min-w-0">
            {art.artist}
          </p>
          {art.local ? (
            <span className="shrink-0 font-mono text-[9px] tracking-[0.15em] uppercase text-gold/75 border border-gold/25 px-1.5 py-0.5">
              Local preview
            </span>
          ) : (
            <span className="shrink-0 font-mono text-[9px] tracking-[0.15em] uppercase text-smoke/85">
              {art.city}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Lightbox ─── */
function Lightbox({
  art,
  allArt,
  onClose,
  onPrev,
  onNext,
}: {
  art: FanArtEntry;
  allArt: FanArtEntry[];
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 50) {
      if (delta < 0) onNext();
      else onPrev();
    }
    touchStartX.current = null;
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "ArrowLeft") onPrev();
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onNext, onPrev]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[99990] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top bar */}
      <div className="absolute top-0 inset-x-0 z-[99991] flex items-center justify-between px-5 md:px-8 py-4 bg-gradient-to-b from-black/70 to-transparent">
        <span className="font-mono text-[10px] tracking-[0.3em] text-gold/80 uppercase inline-flex items-center gap-2">
          <Sparkles size={11} />
          {art.medium}
        </span>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] tracking-[0.25em] text-smoke/75">
            {allArt.findIndex((a) => a.id === art.id) + 1}
            <span className="text-smoke/75"> / {allArt.length}</span>
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close preview"
            className="w-11 h-11 flex items-center justify-center text-smoke/80 hover:text-gold transition-colors border border-ivory/10 hover:border-gold/40 bg-charcoal/50"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Nav arrows */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label="Previous artwork"
        className="absolute left-2 sm:left-4 md:left-8 top-1/2 -translate-y-1/2 z-[99991] w-11 h-11 md:w-12 md:h-12 flex items-center justify-center text-smoke/80 hover:text-gold transition-all border border-ivory/10 hover:border-gold/40 bg-charcoal/50 hover:bg-charcoal/80"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label="Next artwork"
        className="absolute right-2 sm:right-4 md:right-8 top-1/2 -translate-y-1/2 z-[99991] w-11 h-11 md:w-12 md:h-12 flex items-center justify-center text-smoke/80 hover:text-gold transition-all border border-ivory/10 hover:border-gold/40 bg-charcoal/50 hover:bg-charcoal/80"
      >
        <ChevronRight size={18} />
      </button>

      {/* Main content */}
      <motion.div
        key={art.id}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-w-4xl w-full mx-4 flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Art placeholder */}
        <div className="relative w-full max-w-2xl">
          <span className="absolute -top-2 -left-2 w-6 h-6 border-t border-l border-gold/40 z-10" />
          <span className="absolute -top-2 -right-2 w-6 h-6 border-t border-r border-gold/40 z-10" />
          <span className="absolute -bottom-2 -left-2 w-6 h-6 border-b border-l border-gold/40 z-10" />
          <span className="absolute -bottom-2 -right-2 w-6 h-6 border-b border-r border-gold/40 z-10" />
          <div
            className={`relative ${art.aspectRatio} bg-gradient-to-br ${art.gradient} overflow-hidden border border-gold/15 shadow-[0_24px_80px_rgba(0,0,0,0.7)]`}
          >
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 rounded-full bg-gold/20 blur-3xl" />
              <div className="absolute bottom-1/4 right-1/4 w-1/3 h-1/3 rounded-full bg-ember/15 blur-2xl" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Palette className="w-16 h-16 text-gold/20" />
            </div>
          </div>
        </div>

        {/* Info plate */}
        <div className="mt-6 text-center w-full max-w-xl">
          <p className="font-mass text-2xl md:text-3xl tracking-wide text-ivory uppercase">
            {art.title}
          </p>
          <div className="flex items-center justify-center gap-3 mt-3">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-gold/75" />
              <span className="font-mono text-[11px] text-smoke/70">{art.artist}</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-gold/30" />
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-gold/75" />
              <span className="font-mono text-[11px] text-smoke/75">{art.city}</span>
            </div>
          </div>
          <div className="mt-3 mx-auto w-16 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
          <p className="mt-4 text-[12px] text-smoke/75 leading-relaxed max-w-sm mx-auto">
            {art.local
              ? "Local preview only — this card lives in your browser and is not published."
              : "Community artwork."}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Submit Form ─── */
function SubmitArtForm({
  onSubmit,
}: {
  onSubmit: (entry: Omit<FanArtEntry, "id" | "aspectRatio" | "gradient">) => void;
}) {
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("");
  const [medium, setMedium] = useState<Medium>("Digital Art");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !title.trim() || !city.trim()) return;
    onSubmit({ artist: name.trim(), title: title.trim(), city: city.trim(), medium, local: true });
    setName("");
    setTitle("");
    setCity("");
    setMedium("Digital Art");
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div className="relative border border-gold/12 bg-gradient-to-br from-charcoal/60 via-obsidian/80 to-charcoal/60 overflow-hidden">
      {/* Top accent */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      {/* Spotlight */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[70%] h-32 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 100% at 50% 0%, rgba(212,168,67,0.08), transparent 70%)",
        }}
      />

      <div className="relative p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-9 h-9 flex items-center justify-center border border-gold/25 bg-gold/5 text-gold/70">
            <ImageIcon size={15} />
          </span>
          <div>
            <h3 className="font-mass text-lg tracking-wide uppercase text-ivory">
              Preview Your Card
            </h3>
            <p className="font-mono text-[10px] tracking-[0.2em] text-smoke/70 uppercase mt-1">
              Nothing is uploaded — this stays in your browser
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fan-art-name" className="block font-mono text-[10px] tracking-[0.2em] text-gold/80 uppercase mb-1.5">
                Artist Name
              </label>
              <input
                id="fan-art-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3 py-2.5 bg-obsidian/60 border border-gold/20 text-ivory text-sm font-mono placeholder:text-smoke/85 focus:border-gold/50 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label htmlFor="fan-art-title" className="block font-mono text-[10px] tracking-[0.2em] text-gold/80 uppercase mb-1.5">
                Artwork Title
              </label>
              <input
                id="fan-art-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title of your artwork"
                className="w-full px-3 py-2.5 bg-obsidian/60 border border-gold/20 text-ivory text-sm font-mono placeholder:text-smoke/85 focus:border-gold/50 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label htmlFor="fan-art-city" className="block font-mono text-[10px] tracking-[0.2em] text-gold/80 uppercase mb-1.5">
                City
              </label>
              <input
                id="fan-art-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Your city"
                className="w-full px-3 py-2.5 bg-obsidian/60 border border-gold/20 text-ivory text-sm font-mono placeholder:text-smoke/85 focus:border-gold/50 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label htmlFor="fan-art-medium" className="block font-mono text-[10px] tracking-[0.2em] text-gold/80 uppercase mb-1.5">
                Medium
              </label>
              <select
                id="fan-art-medium"
                value={medium}
                onChange={(e) => setMedium(e.target.value as Medium)}
                className="w-full px-3 py-2.5 bg-obsidian/60 border border-gold/20 text-ivory text-sm font-mono focus:border-gold/50 focus:outline-none transition-colors appearance-none cursor-pointer"
              >
                {mediumOptions.map((m) => (
                  <option key={m} value={m} className="bg-obsidian text-ivory">
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-[12px] text-smoke/70 leading-relaxed border-l border-gold/25 pl-3">
            This adds a card to your own view of the page. No image is uploaded,
            nothing is published, and nothing is shared with other visitors.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={!name.trim() || !title.trim() || !city.trim()}
              className="inline-flex min-h-11 items-center gap-2 px-6 py-2.5 bg-gold/10 border border-gold/40 text-gold font-mono text-[11px] tracking-[0.2em] uppercase hover:bg-gold/20 hover:border-gold/60 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              Add Local Preview
            </button>
            {submitted && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="font-mono text-[11px] text-emerald-accent tracking-wide"
              >
                Added below — saved in this browser only.
              </motion.span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
export default function FanArtGallery() {
  const [arts, setArts] = useState<FanArtEntry[]>(initialFanArt);
  const [activeMedium, setActiveMedium] = useState<Medium>("All");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const filteredArts =
    activeMedium === "All"
      ? arts
      : arts.filter((a) => a.medium === activeMedium);

  const uniqueArtists = new Set(arts.map((a) => a.artist)).size;
  const uniqueCities = new Set(arts.map((a) => a.city)).size;

  const selectedArt = selectedId !== null ? arts.find((a) => a.id === selectedId) ?? null : null;

  const handleView = useCallback((id: number) => {
    setSelectedId(id);
  }, []);

  const goNext = useCallback(() => {
    if (selectedId === null) return;
    const idx = filteredArts.findIndex((a) => a.id === selectedId);
    const next = (idx + 1) % filteredArts.length;
    setSelectedId(filteredArts[next].id);
  }, [selectedId, filteredArts]);

  const goPrev = useCallback(() => {
    if (selectedId === null) return;
    const idx = filteredArts.findIndex((a) => a.id === selectedId);
    const prev = (idx - 1 + filteredArts.length) % filteredArts.length;
    setSelectedId(filteredArts[prev].id);
  }, [selectedId, filteredArts]);

  const handleSubmit = useCallback(
    (entry: Omit<FanArtEntry, "id" | "aspectRatio" | "gradient" | "local">) => {
      const newId = Math.max(0, ...arts.map((a) => a.id)) + 1;
      const idx = newId % aspectRatios.length;
      setArts((prev) => [
        {
          ...entry,
          id: newId,
          aspectRatio: aspectRatios[idx],
          gradient: gradients[idx],
        },
        ...prev,
      ]);
    },
    [arts]
  );

  const closeLightbox = useCallback(() => setSelectedId(null), []);

  return (
    <section className="relative py-16 md:py-24">
      {/* Background ambiance */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-gold/[0.03] blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-ember/[0.02] blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {arts.length > 0 && (
          <>
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-3 border border-gold/15 bg-charcoal/30 px-6 py-3">
            <span className="font-mass text-2xl text-gradient-gold leading-none">
              {arts.length}
            </span>
            <span className="w-px h-6 bg-gold/20" />
            <div className="text-left">
              <p className="font-mono text-[10px] tracking-[0.2em] text-smoke/70 uppercase">
                artworks from
              </p>
              <p className="font-mono text-[10px] text-ivory/70">
                <span className="text-gold">{uniqueArtists}</span> artists across{" "}
                <span className="text-gold">{uniqueCities}</span> cities
              </p>
            </div>
          </div>
        </motion.div>

        {/* Medium filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-wrap justify-center gap-2 mb-10"
        >
          {mediumFilters.map((medium) => {
            const active = medium === activeMedium;
            const count =
              medium === "All"
                ? arts.length
                : arts.filter((a) => a.medium === medium).length;
            return (
              <button
                key={medium}
                onClick={() => setActiveMedium(medium)}
                className={`relative px-4 py-2 font-mono text-[10px] tracking-[0.15em] uppercase border transition-all duration-300 ${
                  active
                    ? "border-gold/60 bg-gold/10 text-gold glow-gold"
                    : "border-gold/15 bg-charcoal/30 text-smoke/70 hover:border-gold/30 hover:text-smoke"
                }`}
              >
                {medium}
                <span
                  className={`ml-1.5 text-[9px] ${
                    active ? "text-gold/70" : "text-smoke/85"
                  }`}
                >
                  {count}
                </span>
                {active && (
                  <motion.span
                    layoutId="fanart-tab"
                    className="absolute inset-x-2 -bottom-px h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent"
                  />
                )}
              </button>
            );
          })}
        </motion.div>
          </>
        )}

        {/* Honest empty state — nothing is seeded, so say so */}
        {arts.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative border border-gold/15 bg-charcoal/25 px-6 py-14 md:py-16 text-center overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
            <Palette className="w-12 h-12 text-gold/75 mx-auto mb-5" />
            <h2 className="font-mass text-2xl md:text-3xl tracking-wide uppercase text-ivory">
              The wall is open
            </h2>
            <p className="mt-3 text-[13px] md:text-sm text-smoke/90 leading-relaxed max-w-xl mx-auto">
              No fan artwork has been published yet. The gallery is not seeded
              with stock images or invented artists — every piece here will be a
              real submission, credited to its creator.
            </p>
            <p className="mt-4 font-mono text-[11px] tracking-[0.2em] text-gold/80 uppercase">
              Submissions open
            </p>
            <a
              href="#submit-art"
              className="mt-6 inline-flex min-h-11 items-center gap-2 px-5 py-2.5 border border-gold/40 text-gold font-mono text-[11px] tracking-[0.2em] uppercase hover:bg-gold/10 transition-colors"
            >
              Preview your card
              <ChevronDown size={13} />
            </a>
          </motion.div>
        )}

        {/* Masonry grid */}
        {filteredArts.length > 0 && (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredArts.map((art, index) => (
                <motion.div
                  key={art.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                >
                  <ArtCard
                    art={art}
                    index={index}
                    onView={handleView}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {arts.length > 0 && filteredArts.length === 0 && (
          <div className="text-center py-20">
            <Palette className="w-12 h-12 text-gold/75 mx-auto mb-4" />
            <p className="font-mono text-sm text-smoke/70">
              No artworks in this category yet.
            </p>
          </div>
        )}

        {/* Submit Art section */}
        <motion.div
          id="submit-art"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="mt-16 scroll-mt-24"
        >
          <SubmitArtForm onSubmit={handleSubmit} />
        </motion.div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedArt && (
          <Lightbox
            art={selectedArt}
            allArt={filteredArts}
            onClose={closeLightbox}
            onPrev={goPrev}
            onNext={goNext}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
