"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useCallback, useEffect } from "react";
import { Play, ExternalLink, ChevronRight, Film, Flame, Rocket } from "lucide-react";
import ChapterKicker from "./ChapterKicker";

const YoutubeIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

type Category = "all" | "trailers" | "songs" | "announcements";

interface Video {
  title: string;
  description: string;
  badge: string;
  embedId: string;
  category: Category[];
  tag?: string;
  highlight?: boolean;
  year: number;
  duration: string;
}

const videos: Video[] = [
  {
    title: "Pushpa 2: The Rule — Official Trailer",
    description: "The record-shattering trailer that broke the internet. Allu Arjun returns as Pushpa Raj in Sukumar's epic sequel that grossed ₹1,800+ Cr worldwide. Fahadh Faasil returns as SP Bhanwar Singh Shekhawat.",
    badge: "250M+ Views",
    embedId: "MSNL6OIr9kU",
    category: ["trailers", "announcements"],
    tag: "Official Trailer",
    highlight: true,
    year: 2024,
    duration: "2:18",
  },
  {
    title: "Raaka — Official Teaser",
    description: "The first glimpse of Allu Arjun's most ambitious film yet. Directed by Atlee. Starring Deepika Padukone, Rashmika Mandanna, Mrunal Thakur. Produced by Sun Pictures. A fantasy-action spectacle on an epic scale.",
    badge: "Official Teaser",
    embedId: "4sBjQOloKso",
    category: ["trailers", "announcements"],
    tag: "First Look",
    highlight: true,
    year: 2026,
    duration: "1:32",
  },
  {
    title: "AA23 — Official Announcement | Allu Arjun × Lokesh Kanagaraj",
    description: "A collaboration that will be eternal in Indian cinema. Lokesh Kanagaraj directs Allu Arjun for the first time. Music by Anirudh Ravichander. Produced by Mythri Movie Makers. Shoot begins 2026.",
    badge: "Official Reveal",
    embedId: "6hqduA_fUqE",
    category: ["announcements"],
    tag: "Announcement",
    highlight: true,
    year: 2026,
    duration: "0:45",
  },
  {
    title: "Pushpa — Saami Saami (Full Video)",
    description: "The chartbuster mass number that took the nation by storm. Sung by Mounika Yadav. Composed by DSP. Featuring Allu Arjun & Rashmika Mandanna.",
    badge: "750M+ Views",
    embedId: "JJFVjxFmYlY",
    category: ["songs"],
    tag: "Blockbuster Song",
    year: 2021,
    duration: "4:38",
  },
  {
    title: "Ala Vaikunthapurramuloo — Butta Bomma",
    description: "The most viewed Telugu song on YouTube. A global sensation featuring Allu Arjun & Pooja Hegde. Choreographed by Jani Master. Music by Thaman S.",
    badge: "900M+ Views",
    embedId: "Eb1wc2QcnD0",
    category: ["songs"],
    tag: "#1 Telugu Song",
    year: 2020,
    duration: "4:12",
  },
  {
    title: "Pushpa — Srivalli (Full Video)",
    description: "The soulful love ballad from Pushpa: The Rise. Sung by Sid Sriram. Composed by DSP. A melody that defined a generation and topped charts across India.",
    badge: "450M+ Views",
    embedId: "txHO7PLGE3o",
    category: ["songs"],
    tag: "Love Ballad",
    year: 2021,
    duration: "4:52",
  },
  {
    title: "Ala Vaikunthapurramuloo — Ramuloo Ramulaa",
    description: "High-energy party anthem featuring Allu Arjun & Pooja Hegde. Composed by Thaman S. The dance floor destroyer that became a viral sensation.",
    badge: "750M+ Views",
    embedId: "Bg8Yb9zGYyA",
    category: ["songs"],
    tag: "Party Anthem",
    year: 2020,
    duration: "4:05",
  },
  {
    title: "Pushpa 2 — Pushpa Pushpa (Full Video)",
    description: "The anthem of the Icon Star. The mass entry song that shook theatres nationwide. DSP at his finest. Allu Arjun's swag at its peak.",
    badge: "280M+ Views",
    embedId: "GalAlkdwlsU",
    category: ["songs"],
    tag: "Mass Anthem",
    year: 2024,
    duration: "4:20",
  },
  {
    title: "Pushpa 2 — Sooseki (The Couple Song)",
    description: "The viral couple song featuring Allu Arjun & Rashmika Mandanna. Sung by Shreya Ghoshal. Composed by DSP. The romantic highlight of Pushpa 2.",
    badge: "300M+ Views",
    embedId: "LH6c2bTM8p0",
    category: ["songs"],
    tag: "Couple Song",
    year: 2024,
    duration: "4:30",
  },
  {
    title: "Pushpa 2 — Kissik (Full Video)",
    description: "The viral sensation featuring Allu Arjun with Sreeleela. Choreographed by Ganesh Acharya. The most talked-about dance number of 2024. Composed by DSP.",
    badge: "170M+ Views",
    embedId: "LZXJUE9OH_0",
    category: ["songs"],
    tag: "Viral Hit",
    year: 2024,
    duration: "4:08",
  },
];

const categoryLabels: Record<Category, string> = {
  all: "All Videos",
  trailers: "Trailers & Teasers",
  songs: "Songs & Music",
  announcements: "Announcements",
};

const categoryIcons: Record<Category, typeof Play> = {
  all: Play,
  trailers: Rocket,
  songs: Flame,
  announcements: Play,
};

/* ── Featured video (hero) ──────────────────────────────────────────── */

function FeaturedVideo({ video, isInView }: { video: Video; isInView: boolean }) {
  const [playing, setPlaying] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);
  const [imgVisible, setImgVisible] = useState(false);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setImgVisible(true); obs.disconnect(); } },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="relative group"
    >
      <div className="relative border border-gold/20 bg-charcoal/30 overflow-hidden">
        {/* Top filmstrip perforations */}
        <div className="absolute top-0 left-0 right-0 h-5 bg-obsidian/90 border-b border-gold/10 flex items-center px-3 gap-4 z-20">
          <div className="flex gap-1.5">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="w-2 h-2 border border-gold/15" />
            ))}
          </div>
          <span className="font-mono text-[8px] tracking-[0.3em] text-gold/40 uppercase ml-auto">
            Featured
          </span>
        </div>

        {/* Video area */}
        <div className="relative aspect-video mt-5" ref={imgRef}>
          {playing ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.embedId}?rel=0&enablejsapi=1&autoplay=1`}
              title={video.title}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <>
              {imgVisible ? (
                <img
                  src={`https://img.youtube.com/vi/${video.embedId}/maxresdefault.jpg`}
                  alt={video.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-700"
                  loading="lazy"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    if (img.src.includes("maxresdefault")) {
                      img.src = `https://img.youtube.com/vi/${video.embedId}/hqdefault.jpg`;
                    }
                  }}
                />
              ) : (
                <div className="absolute inset-0 w-full h-full bg-charcoal/40 animate-pulse" />
              )}
              {/* Cinematic letterbox bars */}
              <div className="absolute inset-x-0 top-0 h-[15%] bg-gradient-to-b from-black/60 to-transparent z-10" />
              <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
              {/* Gold diagonal sheen */}
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-gold/[0.03] to-transparent z-10 pointer-events-none" />

              {/* Play button */}
              <button
                onClick={() => setPlaying(true)}
                aria-label={`Play video: ${video.title}`}
                className="absolute inset-0 z-20 flex items-center justify-center group/play touch-manipulation"
              >
                <div className="relative">
                  <div className="absolute inset-[-12px] rounded-full border border-gold/20 group-hover/play:border-gold/50 transition-all duration-500 animate-pulse opacity-30" />
                  <div className="absolute inset-[-20px] rounded-full border border-gold/10 group-hover/play:border-gold/25 transition-all duration-700 animate-pulse opacity-15" style={{ animationDelay: "0.3s" }} />
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gold/10 backdrop-blur-md border border-gold/30 group-hover/play:bg-gold/20 group-hover/play:border-gold/60 flex items-center justify-center transition-all duration-500 group-hover/play:scale-110 shadow-[0_0_40px_rgba(212,168,67,0.2)] group-hover/play:shadow-[0_0_60px_rgba(212,168,67,0.35)]">
                    <Play size={32} className="text-gold ml-1.5" fill="currentColor" />
                  </div>
                </div>
              </button>

              {/* View count badge */}
              <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2 px-3 py-1.5 bg-black/70 backdrop-blur-sm border border-gold/15">
                <div className="w-1.5 h-1.5 bg-gold rounded-full animate-pulse" />
                <span className="font-mono text-[10px] tracking-wider text-gold/80">{video.badge}</span>
              </div>

              {/* Tag */}
              {video.tag && (
                <div className="absolute top-8 left-4 z-20">
                  <span className="px-3 py-1 bg-gold/15 backdrop-blur-sm border border-gold/25 font-mono text-[9px] tracking-[0.3em] text-gold uppercase">
                    {video.tag}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Info bar */}
        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3 mb-3">
            <YoutubeIcon size={14} />
            <span className="font-mono text-[9px] tracking-[0.2em] text-smoke/85 uppercase">YouTube</span>
            <span className="w-px h-3 bg-smoke/10" />
            <span className="font-mono text-[9px] tracking-[0.15em] text-gold/50">{video.year}</span>
            <span className="w-px h-3 bg-smoke/10" />
            <span className="font-mono text-[9px] tracking-[0.15em] text-gold/50">{video.badge}</span>
          </div>
          <h3 className="font-heading text-xl md:text-2xl tracking-wide uppercase text-ivory leading-tight">
            {video.title}
          </h3>
          <p className="text-sm text-smoke/85 mt-2 font-body leading-relaxed max-w-2xl">
            {video.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Video card ──────────────────────────────────────────────────────── */

function VideoCard({ video, index, isInView }: { video: Video; index: number; isInView: boolean }) {
  const [playing, setPlaying] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);
  const [imgVisible, setImgVisible] = useState(false);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setImgVisible(true); obs.disconnect(); } },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      className="group relative"
    >
      <div className="relative border border-charcoal bg-obsidian/50 hover:border-gold/20 transition-all duration-500 overflow-hidden">
        {/* Filmstrip top edge */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-obsidian/80 border-b border-gold/8 flex items-center px-2 gap-2 z-10">
          {[...Array(16)].map((_, i) => (
            <div key={i} className="w-1.5 h-1 border border-gold/10" />
          ))}
        </div>

        {/* Video area */}
        <div className="relative aspect-video mt-3" ref={imgRef}>
          {playing ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.embedId}?rel=0&enablejsapi=1&autoplay=1`}
              title={video.title}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <>
              {imgVisible ? (
                <img
                  src={`https://img.youtube.com/vi/${video.embedId}/hqdefault.jpg`}
                  alt={video.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                  loading="lazy"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    if (img.src.includes("hqdefault")) {
                      img.src = `https://img.youtube.com/vi/${video.embedId}/sddefault.jpg`;
                    }
                  }}
                />
              ) : (
                <div className="absolute inset-0 w-full h-full bg-charcoal/40 animate-pulse" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20 z-10" />

              {/* Play button */}
              <button
                onClick={() => setPlaying(true)}
                aria-label={`Play video: ${video.title}`}
                className="absolute inset-0 z-20 flex items-center justify-center group/play touch-manipulation"
              >
                <div className="relative">
                  <div className="absolute inset-0 w-14 h-14 rounded-full border border-gold/25 group-hover/play:border-gold/60 transition-all duration-300 animate-ping opacity-15" />
                  <div className="w-14 h-14 rounded-full bg-gold/12 backdrop-blur-sm border border-gold/25 group-hover/play:bg-gold/20 group-hover/play:border-gold/50 flex items-center justify-center transition-all duration-300 group-hover/play:scale-110">
                    <Play size={20} className="text-gold ml-0.5" fill="currentColor" />
                  </div>
                </div>
              </button>

              {/* Views badge */}
              <div className="absolute bottom-2 right-2 z-20 px-2 py-0.5 bg-black/70 backdrop-blur-sm border border-gold/10">
                <span className="font-mono text-[8px] tracking-wider text-gold/70">{video.badge}</span>
              </div>

              {/* Tag */}
              {video.tag && (
                <div className="absolute top-4 left-2 z-20">
                  <span className="px-2 py-0.5 bg-black/60 backdrop-blur-sm border border-gold/15 font-mono text-[7px] tracking-[0.2em] text-gold/70 uppercase">
                    {video.tag}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-mono text-[8px] tracking-[0.15em] text-smoke/75">{video.year}</span>
          </div>
          <h3 className="font-heading text-sm tracking-wide uppercase text-ivory group-hover:text-gold transition-colors duration-300 leading-tight line-clamp-2">
            {video.title}
          </h3>
          <p className="text-[10px] text-smoke/75 mt-1.5 font-body leading-relaxed line-clamp-2">
            {video.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Main component ──────────────────────────────────────────────────── */

export default function SocialFeed() {
  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });

  const featured = videos.find((v) => v.highlight && v.category.includes("trailers")) ?? videos[0];

  const filteredVideos = videos
    .filter((v) => v.embedId !== featured.embedId)
    .filter((v) => activeCategory === "all" || v.category.includes(activeCategory));

  const handleCategoryChange = useCallback((cat: Category) => {
    setActiveCategory(cat);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="social"
      className="relative py-24 md:py-32 bg-onyx bg-grain overflow-hidden"
    >
      <ChapterKicker title="The Connect" ghost="10" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* Background filmstrip */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]">
        <div className="absolute top-[20%] left-0 right-0 h-px bg-gold" />
        <div className="absolute top-[50%] left-0 right-0 h-px bg-gold" />
        <div className="absolute top-[80%] left-0 right-0 h-px bg-gold" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <span className="font-mono text-[10px] tracking-[0.5em] text-gold/50 uppercase block mb-4">
            Watch
          </span>
          <h1 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
            VIDEO <span className="text-gradient-gold glow-gold-text">HUB</span>
          </h1>
          <p className="text-smoke text-sm mt-4 max-w-xl mx-auto">
            Trailers, announcements, iconic songs — the complete Allu Arjun cinematic experience
          </p>
        </motion.div>

        {/* Category tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex gap-2 sm:gap-3 mb-12 overflow-x-auto no-scrollbar pb-1 -mx-2 px-2 sm:mx-0 sm:px-0 sm:justify-center sm:flex-wrap"
        >
          {(Object.keys(categoryLabels) as Category[]).map((cat) => {
            const CatIcon = categoryIcons[cat];
            return (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`flex items-center gap-2 px-5 py-2.5 text-[10px] font-mono tracking-[0.15em] uppercase border transition-all duration-300 ${
                  activeCategory === cat
                    ? "border-gold bg-gold/10 text-gold glow-gold"
                    : "border-charcoal text-smoke/85 hover:border-gold/20 hover:text-smoke"
                }`}
              >
                <CatIcon size={12} />
                {categoryLabels[cat]}
              </button>
            );
          })}
        </motion.div>

        {/* Featured video */}
        <div className="mb-10">
          <FeaturedVideo video={featured} isInView={isInView} />
        </div>

        {/* Video grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filteredVideos.map((video, i) => (
              <VideoCard key={video.embedId} video={video} index={i} isInView={isInView} />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Bottom links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="https://www.instagram.com/alluarjunonline"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-6 py-3 border border-gold/20 text-gold/70 font-mono text-[11px] tracking-[0.2em] uppercase hover:border-gold/40 hover:text-gold hover:glow-gold transition-all duration-500 group"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 transition-transform">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="5"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
            </svg>
            Follow @alluarjunonline — 28M+ Followers
          </a>
          <a
            href="https://www.youtube.com/@alluarjunonline"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-6 py-3 border border-smoke/10 text-smoke/85 font-mono text-[11px] tracking-[0.2em] uppercase hover:border-red-500/30 hover:text-red-400 transition-all duration-500 group"
          >
            <YoutubeIcon size={14} />
            YouTube Channel
            <ExternalLink size={10} className="opacity-40 group-hover:opacity-80 transition-opacity" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
