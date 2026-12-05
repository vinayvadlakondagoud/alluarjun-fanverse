"use client";

import { motion, AnimatePresence, useInView } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Heart,
  MapPin,
  Search,
  Send,
  ChevronDown,
  CheckCircle2,
  X,
  Globe,
} from "lucide-react";

interface FanTribute {
  id: string;
  name: string;
  city: string;
  country: string;
  message: string;
  language: string;
  timestamp: number;
  avatar: string;
}

const LANGUAGES = [
  "Telugu",
  "Hindi",
  "Tamil",
  "Kannada",
  "Malayalam",
  "Bengali",
  "English",
  "Marathi",
  "Gujarati",
  "Punjabi",
  "Urdu",
  "Japanese",
];

const GRADIENTS = [
  "linear-gradient(135deg, #d4a843, #8a6f2a)",
  "linear-gradient(135deg, #e84c3d, #c0392b)",
  "linear-gradient(135deg, #2ecc71, #27ae60)",
  "linear-gradient(135deg, #3498db, #2980b9)",
  "linear-gradient(135deg, #9b59b6, #8e44ad)",
  "linear-gradient(135deg, #e67e22, #d35400)",
  "linear-gradient(135deg, #1abc9c, #16a085)",
  "linear-gradient(135deg, #f0d68a, #d4a843)",
  "linear-gradient(135deg, #dc143c, #8b0000)",
  "linear-gradient(135deg, #ff9933, #cc7a00)",
];

// The wall starts empty on purpose. It used to ship with 16 invented
// tributes attributed to named people in real cities, which read as genuine
// testimonials. Nothing here is seeded any more: every card on this page was
// actually typed by the person looking at it.

function getAvatarGradient(name: string): string {
  const charCode = name.charCodeAt(0) || 65;
  return GRADIENTS[charCode % GRADIENTS.length];
}

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function FanCard({
  tribute,
  index,
  isNew,
}: {
  tribute: FanTribute;
  index: number;
  isNew?: boolean;
}) {
  return (
    <motion.div
      layout
      initial={isNew ? { opacity: 0, y: -60, scale: 0.95 } : { opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        isNew
          ? { type: "spring", stiffness: 300, damping: 25 }
          : { duration: 0.5, delay: Math.min(index * 0.05, 0.5) }
      }
      className="break-inside-avoid mb-4"
    >
      <div className="group relative border border-charcoal/60 bg-charcoal/20 p-5 hover:border-gold/25 transition-all duration-500 hover:shadow-[0_0_30px_rgba(212,168,67,0.08)]">
        {/* Corner accents */}
        <div className="absolute -top-px -left-px w-4 h-4 border-t border-l border-gold/15 group-hover:border-gold/40 transition-colors duration-500" />
        <div className="absolute -bottom-px -right-px w-4 h-4 border-b border-r border-gold/15 group-hover:border-gold/40 transition-colors duration-500" />

        <div className="flex items-start gap-3.5">
          {/* Avatar */}
          <div
            className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-mono font-bold text-obsidian/90 shadow-lg"
            style={{ background: getAvatarGradient(tribute.name) }}
          >
            {tribute.avatar}
          </div>

          <div className="flex-1 min-w-0">
            {/* Name + Timestamp */}
            <div className="flex items-center justify-between gap-2 mb-1">
              <h3 className="font-heading text-sm tracking-wider text-ivory truncate">
                {tribute.name}
              </h3>
              <span className="shrink-0 font-mono text-[8px] tracking-wider text-smoke/75 uppercase">
                {timeAgo(tribute.timestamp)}
              </span>
            </div>

            {/* City — country is not collected, so it is not displayed */}
            <div className="flex items-center gap-1.5 mb-2.5">
              <MapPin size={9} className="text-gold/40 shrink-0" />
              <span className="font-mono text-[9px] text-smoke/85">
                {tribute.city}
              </span>
            </div>

            {/* Message */}
            <p className="font-body text-[13px] text-ivory/65 leading-relaxed italic mb-3 group-hover:text-ivory/80 transition-colors duration-300">
              &ldquo;{tribute.message}&rdquo;
            </p>

            {/* Language Badge */}
            <div className="flex items-center justify-between">
              <span className="font-mono text-[8px] tracking-wider text-gold/40 uppercase border border-gold/15 px-2 py-0.5 group-hover:border-gold/25 transition-colors duration-300">
                {tribute.language}
              </span>
              <span className="text-gold/0 group-hover:text-gold/20 transition-all duration-500 text-[10px]">
                ❤
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function FanWall() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const [tributes, setTributes] = useState<FanTribute[]>([]);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState("Telugu");
  const [showToast, setShowToast] = useState(false);
  const [filterLanguage, setFilterLanguage] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  // Tribute text lives in localStorage — this wall has no backend, so the only
  // honest thing to do is show the visitor exactly what is stored on their
  // device and nothing else.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("fanwall-tributes");
      if (saved) setTributes(JSON.parse(saved));
    } catch {
      setTributes([]);
    }
  }, []);

  const saveTributes = useCallback((next: FanTribute[]) => {
    setTributes(next);
    try {
      localStorage.setItem("fanwall-tributes", JSON.stringify(next));
    } catch {
      /* quota exceeded – silently fail */
    }
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim() || !city.trim() || !message.trim()) return;

      const newTribute: FanTribute = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        city: city.trim(),
        country: "India",
        message: message.trim().slice(0, 280),
        language,
        timestamp: Date.now(),
        avatar: name
          .trim()
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
      };

      setNewIds((prev) => new Set(prev).add(newTribute.id));
      saveTributes([newTribute, ...tributes]);

      setName("");
      setCity("");
      setMessage("");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    },
    [name, city, message, language, tributes, saveTributes]
  );

  const filteredTributes = useMemo(() => {
    return tributes.filter((t) => {
      const matchesLanguage =
        filterLanguage === "All" || t.language === filterLanguage;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.country.toLowerCase().includes(q);
      return matchesLanguage && matchesSearch;
    });
  }, [tributes, filterLanguage, searchQuery]);

  const stats = useMemo(() => {
    return { total: tributes.length };
  }, [tributes]);

  const usedLanguages = useMemo(() => {
    const langs = new Set(tributes.map((t) => t.language));
    return ["All", ...LANGUAGES.filter((l) => langs.has(l))];
  }, [tributes]);

  return (
    <section
      ref={sectionRef}
      className="relative py-24 md:py-32 bg-obsidian bg-grain overflow-hidden"
    >
      {/* Background ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
        <div className="absolute top-[20%] left-[10%] w-[600px] h-[600px] rounded-full bg-gold/[0.02] blur-[120px]" />
        <div className="absolute bottom-[15%] right-[5%] w-[400px] h-[400px] rounded-full bg-ember/[0.015] blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase inline-flex items-center gap-2">
              <Heart size={11} className="text-gold/50" />
              Fan Wall
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          <h1 className="font-mass text-4xl md:text-6xl lg:text-7xl tracking-wide uppercase text-ivory text-embossed">
            THE <span className="text-gradient-gold glow-gold-text">FAN</span> WALL
          </h1>
          <p className="font-mono text-[9px] tracking-[0.25em] text-smoke/85 uppercase mt-4">
            Tributes saved on this device
          </p>
        </motion.div>

        {/* Stats Bar — only shown once something is actually stored */}
        {stats.total > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center justify-center gap-6 mb-12"
          >
            <div className="flex items-center gap-2 px-4 py-2 border border-gold/15 bg-charcoal/20">
              <Globe size={12} className="text-gold/50" />
              <span className="font-mono text-[10px] tracking-wider text-smoke/75">
                <span className="text-gold font-bold">{stats.total}</span>{" "}
                {stats.total === 1 ? "tribute" : "tributes"} saved in this browser
              </span>
            </div>
          </motion.div>
        )}

        {/* Drop Your Tribute — Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="max-w-2xl mx-auto mb-16"
        >
          <div className="relative border border-gold/15 bg-charcoal/20 p-6 md:p-8">
            {/* Corner accents */}
            <div className="absolute -top-px -left-px w-5 h-5 border-t border-l border-gold/25" />
            <div className="absolute -top-px -right-px w-5 h-5 border-t border-r border-gold/25" />
            <div className="absolute -bottom-px -left-px w-5 h-5 border-b border-l border-gold/25" />
            <div className="absolute -bottom-px -right-px w-5 h-5 border-b border-r border-gold/25" />

            <h2 className="font-heading text-lg tracking-[0.2em] text-ivory uppercase mb-1">
              Drop Your Tribute
            </h2>
            <p className="font-mono text-[8px] tracking-[0.2em] text-smoke/75 uppercase mb-6">
              Saved on this device only — nothing is uploaded
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="font-mono text-[9px] tracking-[0.15em] text-smoke/85 uppercase mb-1.5 block">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Your name"
                    className="w-full bg-obsidian/60 border border-charcoal/80 px-3 py-2.5 text-sm text-ivory/80 font-body placeholder:text-smoke/85 focus:outline-none focus:border-gold/40 transition-colors duration-300"
                    maxLength={50}
                    required
                  />
                </div>
                {/* City */}
                <div>
                  <label className="font-mono text-[9px] tracking-[0.15em] text-smoke/85 uppercase mb-1.5 block">
                    Your City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Hyderabad"
                    className="w-full bg-obsidian/60 border border-charcoal/80 px-3 py-2.5 text-sm text-ivory/80 font-body placeholder:text-smoke/85 focus:outline-none focus:border-gold/40 transition-colors duration-300"
                    maxLength={40}
                    required
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="font-mono text-[9px] tracking-[0.15em] text-smoke/85 uppercase mb-1.5 block">
                  Your Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 280))}
                  placeholder="Write your tribute to the Icon Star..."
                  rows={3}
                  className="w-full bg-obsidian/60 border border-charcoal/80 px-3 py-2.5 text-sm text-ivory/80 font-body placeholder:text-smoke/85 focus:outline-none focus:border-gold/40 transition-colors duration-300 resize-none"
                  required
                />
                <div className="flex justify-end mt-1">
                  <span
                    className={`font-mono text-[9px] ${
                      message.length > 250
                        ? "text-ember"
                        : message.length > 200
                        ? "text-gold/60"
                        : "text-smoke/85"
                    }`}
                  >
                    {message.length}/280
                  </span>
                </div>
              </div>

              {/* Language + Submit */}
              <div className="flex items-end gap-4">
                <div className="relative flex-1 sm:flex-initial">
                  <label className="font-mono text-[9px] tracking-[0.15em] text-smoke/85 uppercase mb-1.5 block">
                    Language
                  </label>
                  <button
                    type="button"
                    onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                    className="w-full sm:w-44 bg-obsidian/60 border border-charcoal/80 px-3 py-2.5 text-sm text-ivory/80 font-body flex items-center justify-between gap-2 hover:border-gold/40 transition-colors duration-300"
                  >
                    <span>{language}</span>
                    <ChevronDown
                      size={12}
                      className={`text-smoke/85 transition-transform duration-200 ${
                        langDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {langDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 right-0 z-20 mt-1 bg-onyx border border-charcoal/80 max-h-48 overflow-y-auto"
                      >
                        {LANGUAGES.map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => {
                              setLanguage(lang);
                              setLangDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-sm font-body transition-colors duration-150 ${
                              lang === language
                                ? "text-gold bg-gold/10"
                                : "text-smoke/75 hover:text-ivory hover:bg-charcoal/30"
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="submit"
                  className="shrink-0 px-6 py-2.5 font-mono text-[11px] tracking-[0.15em] uppercase text-obsidian font-bold bg-gradient-to-r from-gold-light via-gold to-gold-deep hover:shadow-[0_0_24px_rgba(212,168,67,0.3)] transition-all duration-300 flex items-center gap-2"
                >
                  <Send size={12} />
                  Add Tribute
                </button>
              </div>
            </form>
          </div>
        </motion.div>

        {/* Search + Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-10"
        >
          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-smoke/75"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or city..."
              className="w-full bg-charcoal/20 border border-charcoal/60 pl-9 pr-3 py-2.5 text-sm text-ivory/70 font-body placeholder:text-smoke/85 focus:outline-none focus:border-gold/30 transition-colors duration-300"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-smoke/75 hover:text-gold transition-colors"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Language Filter */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {usedLanguages.map((lang) => (
              <button
                key={lang}
                onClick={() => setFilterLanguage(lang)}
                className={`shrink-0 px-3 py-1.5 font-mono text-[9px] tracking-wider uppercase border transition-all duration-300 ${
                  filterLanguage === lang
                    ? "bg-gold/15 border-gold/40 text-gold"
                    : "bg-transparent border-charcoal/50 text-smoke/80 hover:border-gold/20 hover:text-smoke/85"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Masonry Grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredTributes.map((tribute, i) => (
              <FanCard
                key={tribute.id}
                tribute={tribute}
                index={i}
                isNew={newIds.has(tribute.id)}
              />
            ))}
          </AnimatePresence>
        </div>

        {filteredTributes.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative border border-gold/10 bg-charcoal/10 px-6 py-16 text-center"
          >
            <div className="w-10 h-10 mx-auto mb-5 border border-gold/25 flex items-center justify-center">
              <Heart size={15} className="text-gold/50" />
            </div>
            <p className="font-heading text-base tracking-[0.15em] text-ivory/80 uppercase">
              {tributes.length === 0 ? "The wall is empty" : "No matching tributes"}
            </p>
            <p className="font-body text-[13px] text-smoke/75 leading-relaxed max-w-sm mx-auto mt-3">
              {tributes.length === 0
                ? "Be the first to leave one. Your tribute is stored in this browser only — nothing is uploaded or shared."
                : "Try a different name, city or language filter."}
            </p>
          </motion.div>
        )}
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[999] bg-onyx border border-gold/30 px-5 py-3 flex items-center gap-3 shadow-[0_0_40px_rgba(212,168,67,0.15)]"
          >
            <CheckCircle2 size={16} className="text-gold shrink-0" />
            <span className="font-mono text-[11px] tracking-wider text-ivory/80">
              Tribute saved to this browser
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
