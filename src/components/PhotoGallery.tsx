"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Camera,
  Aperture,
  Play,
  Pause,
} from "lucide-react";
import ThreeHeading from "./ThreeHeading";
import ChapterKicker from "./ChapterKicker";

type Category = "All" | "Portraits" | "Cinema" | "Style" | "Events";

interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  year: string;
  category: Exclude<Category, "All">;
  /** faux plate metadata — reads like an official exhibition label */
  plate: string;
}

const galleryImages: GalleryImage[] = [
  { src: "/images/gallery-1.jpg", alt: "Allu Arjun Portrait", caption: "The Icon Star", year: "2024", category: "Portraits", plate: "Studio portrait — archival print" },
  { src: "/images/gallery-2.jpg", alt: "Allu Arjun Pushpa", caption: "Pushpa Raj", year: "2024", category: "Cinema", plate: "In character — Pushpa franchise" },
  { src: "/images/gallery-6.jpg", alt: "Allu Arjun Action", caption: "Mass Avatar", year: "2023", category: "Cinema", plate: "Production still — action unit" },
  { src: "/images/gallery-7.jpg", alt: "Allu Arjun Style", caption: "Style Icon", year: "2022", category: "Style", plate: "Editorial — style archive" },
  { src: "/images/gallery-3.jpg", alt: "Allu Arjun Dance", caption: "Dance Master", year: "2021", category: "Cinema", plate: "Choreography frame — song unit" },
  { src: "/images/gallery-5.jpg", alt: "Allu Arjun Awards", caption: "National Award", year: "2023", category: "Events", plate: "69th National Film Awards" },
  { src: "/images/gallery-8.jpg", alt: "Allu Arjun Event", caption: "Red Carpet", year: "2024", category: "Events", plate: "Premiere night — red carpet" },
  { src: "/images/gallery-4.jpg", alt: "Allu Arjun Behind Scenes", caption: "Behind The Scenes", year: "2024", category: "Style", plate: "Off-camera — unit stills" },
];

const categories: Category[] = ["All", "Portraits", "Cinema", "Style", "Events"];

export default function PhotoGallery() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [slideshow, setSlideshow] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const visibleImages =
    activeCategory === "All"
      ? galleryImages
      : galleryImages.filter((img) => img.category === activeCategory);

  const selectedImage = selectedIdx !== null ? visibleImages[selectedIdx] : null;

  const navigate = useCallback(
    (dir: number) => {
      setSelectedIdx((prev) =>
        prev === null ? prev : (prev + dir + visibleImages.length) % visibleImages.length
      );
    },
    [visibleImages.length]
  );

  // Keyboard navigation — Esc closes, arrows navigate (standard for official lightboxes)
  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIdx(null);
      if (e.key === "ArrowLeft") navigate(-1);
      if (e.key === "ArrowRight") navigate(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, navigate]);

  // Lock body scroll while lightbox is open
  useEffect(() => {
    document.body.style.overflow = selectedIdx !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedIdx]);

  // Slideshow auto-advance inside the lightbox
  useEffect(() => {
    if (!slideshow || selectedIdx === null) return;
    const id = setInterval(() => navigate(1), 3500);
    return () => clearInterval(id);
  }, [slideshow, selectedIdx, navigate]);

  useEffect(() => {
    if (selectedIdx === null) setSlideshow(false);
  }, [selectedIdx]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 50) {
      if (delta < 0) navigate(1);
      else navigate(-1);
    }
    touchStartX.current = null;
  };

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="relative py-24 md:py-32 bg-onyx bg-grain overflow-hidden"
    >
      <ChapterKicker chapter="08" title="The Frames" ghost="8" />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* ═══ Cinematic color grade — exhibition-hall lighting ═══ */}
      <div className="absolute inset-0 pointer-events-none">
        {/* overhead exhibition spotlight cone */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px]"
          style={{
            background:
              "radial-gradient(ellipse 52% 100% at 50% 0%, rgba(212,168,67,0.06), transparent 70%)",
          }}
        />
        {/* twin wall-washer spots angled onto the grid */}
        <div
          className="absolute top-[22%] left-[8%] w-[420px] h-[560px] rotate-[18deg]"
          style={{
            background:
              "linear-gradient(195deg, rgba(212,168,67,0.045), transparent 60%)",
          }}
        />
        <div
          className="absolute top-[22%] right-[8%] w-[420px] h-[560px] -rotate-[18deg]"
          style={{
            background:
              "linear-gradient(165deg, rgba(212,168,67,0.045), transparent 60%)",
          }}
        />
        <div className="absolute top-[30%] left-0 w-[420px] h-[420px] rounded-full bg-gold/[0.04] blur-[190px]" />
        <div className="absolute bottom-[10%] right-0 w-[440px] h-[440px] rounded-full bg-[#12495c]/[0.09] blur-[190px]" />
        <div className="absolute bottom-[25%] left-[20%] w-[300px] h-[300px] rounded-full bg-ember/[0.04] blur-[160px]" />
        {/* vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 120% 90% at 50% 40%, transparent 55%, rgba(3,3,4,0.65) 100%)",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        {/* ═══ Header — WebGL 3D extruded typography ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-3 mb-4">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold/40" />
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/60 uppercase inline-flex items-center gap-2">
              <Camera size={11} className="text-gold/50" />
              Visual Journey — The Exhibition
            </span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold/40" />
          </span>
          <ThreeHeading
            segments={[
              { text: "GALLERY", tone: "ivory" },
            ]}
            heightClass="h-[80px] md:h-[128px] lg:h-[156px]"
            fallback={
              <h2 className="font-mass text-5xl md:text-7xl lg:text-8xl tracking-wide uppercase text-ivory text-embossed">
                GALLERY
              </h2>
            }
          />
          <p className="font-mono text-[10px] tracking-[0.45em] text-gold/50 uppercase mt-1">
            The Icon Star — Collected Frames · 2021 — 2024
          </p>
          <p className="text-smoke text-sm mt-4 max-w-xl mx-auto">
            A curated collection of iconic moments, presented gallery-style — select any frame to view it in full.
          </p>
          <div className="mt-5 mx-auto w-40 md:w-56 divider-3d" />
        </motion.div>

        {/* ═══ Category filter — exhibition wing tabs ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex justify-center gap-2 md:gap-3 mb-12 flex-wrap"
        >
          {categories.map((cat) => {
            const active = cat === activeCategory;
            const count =
              cat === "All"
                ? galleryImages.length
                : galleryImages.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setSelectedIdx(null);
                }}
                aria-pressed={active}
                className={`relative px-4 md:px-5 py-2 font-mono text-[10px] tracking-[0.25em] uppercase border transition-all duration-400 ${
                  active
                    ? "border-gold/60 bg-gold/10 text-gold glow-gold"
                    : "border-gold/10 bg-charcoal/40 text-smoke/50 hover:border-gold/30 hover:text-smoke/80"
                }`}
              >
                {cat}
                <span className={`ml-2 text-[8px] ${active ? "text-gold/60" : "text-smoke/25"}`}>
                  {String(count).padStart(2, "0")}
                </span>
                {active && (
                  <motion.span
                    layoutId="gallery-tab-underline"
                    className="absolute inset-x-3 -bottom-px h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent"
                  />
                )}
              </button>
            );
          })}
        </motion.div>

        {/* ═══ Exhibit grid — framed prints under spotlights ═══ */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 sm:gap-4 space-y-4"
          style={{ perspective: "1400px" }}
        >
          <AnimatePresence mode="popLayout">
            {visibleImages.map((img, i) => (
              <motion.figure
                key={img.src}
                layout
                initial={{ opacity: 0, y: 34, rotateX: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                whileHover={{ y: -6, rotateX: 1.5, transition: { duration: 0.35 } }}
                transition={{ duration: 0.55, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="group relative cursor-pointer break-inside-avoid"
                style={{ transformStyle: "preserve-3d" }}
                onClick={() => setSelectedIdx(i)}
                role="button"
                tabIndex={0}
                aria-label={`Open ${img.caption} in lightbox`}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedIdx(i);
                  }
                }}
              >
                {/* gilded frame that ignites on hover */}
                <div className="absolute -inset-px bg-gradient-to-br from-gold/30 via-gold/5 to-ember/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                {/* spotlight pool under the lifted frame */}
                <div className="absolute -inset-x-2 -bottom-3 h-6 bg-gold/[0.06] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                <div className="relative border border-gold/10 bg-charcoal/60 group-hover:border-gold/0 transition-colors duration-500 overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.45)] group-hover:shadow-[0_22px_50px_rgba(0,0,0,0.6)]">
                  {/* Image — cinematic grade: desaturated at rest, full color under the spotlight */}
                  <div className="relative overflow-hidden bg-gradient-to-br from-charcoal to-slate-dark">
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-auto block opacity-85 saturate-[0.8] contrast-[1.02] group-hover:opacity-100 group-hover:saturate-110 group-hover:scale-[1.06] transition-all duration-700 ease-out"
                      loading="lazy"
                    />
                    {/* permanent bottom grade so plates stay legible */}
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
                    {/* orange-teal grade wash on hover */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-gold/12 via-transparent to-[#12495c]/12 mix-blend-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    {/* museum-glass glare sweeping across on hover */}
                    <div className="absolute -inset-y-6 -left-1/2 w-1/3 rotate-[16deg] bg-gradient-to-r from-transparent via-ivory/[0.09] to-transparent opacity-0 group-hover:opacity-100 group-hover:translate-x-[420%] transition-all duration-[1100ms] ease-out pointer-events-none" />

                    {/* frame index — exhibit numbering */}
                    <span className="absolute top-3 left-3 font-mono text-[9px] tracking-[0.25em] text-ivory/40 group-hover:text-gold/80 transition-colors duration-500">
                      Nº {String(i + 1).padStart(2, "0")}
                    </span>

                    {/* expand affordance */}
                    <span className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center border border-ivory/15 bg-obsidian/50 backdrop-blur-sm text-ivory/50 opacity-0 group-hover:opacity-100 group-hover:border-gold/40 group-hover:text-gold transition-all duration-500">
                      <Maximize2 size={12} />
                    </span>

                    {/* corner brackets on hover */}
                    <span className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-gold/0 group-hover:border-gold/50 transition-colors duration-500" />
                    <span className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-gold/0 group-hover:border-gold/50 transition-colors duration-500" />
                  </div>

                  {/* exhibit plate — official-gallery style label */}
                  <figcaption className="relative px-3.5 py-3 border-t border-gold/10 bg-obsidian/70 backdrop-blur-sm">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/25 to-transparent" />
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-heading text-[11px] md:text-xs tracking-[0.18em] text-ivory/90 uppercase group-hover:text-gold transition-colors duration-400 truncate">
                        {img.caption}
                      </p>
                      <span className="font-mono text-[8px] tracking-[0.2em] text-gold/45 shrink-0">
                        {img.year}
                      </span>
                    </div>
                    <p className="font-mono text-[8px] tracking-[0.2em] text-smoke/30 uppercase mt-1 truncate">
                      {img.category} · {img.plate}
                    </p>
                  </figcaption>
                </div>
              </motion.figure>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* collection footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="text-center mt-10 font-mono text-[9px] tracking-[0.35em] text-smoke/30 uppercase inline-flex w-full justify-center items-center gap-2"
        >
          <Aperture size={11} className="text-gold/30" />
          {visibleImages.length} frames on display — curated collection
        </motion.p>
      </div>

      {/* ═══ Lightbox — full cinematic viewer ═══ */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99990] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4"
            onClick={() => setSelectedIdx(null)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedImage.caption} — image viewer`}
          >
            {/* top chrome bar */}
            <div className="absolute top-0 inset-x-0 z-[99991] flex items-center justify-between px-5 md:px-8 py-4 bg-gradient-to-b from-black/70 to-transparent">
              <span className="font-mono text-[9px] tracking-[0.3em] text-gold/50 uppercase inline-flex items-center gap-2">
                <Camera size={11} />
                {selectedImage.category} — {selectedImage.year}
              </span>
              <div className="flex items-center gap-3 md:gap-4">
                <span className="font-mono text-[10px] tracking-[0.25em] text-smoke/50">
                  {selectedIdx !== null ? String(selectedIdx + 1).padStart(2, "0") : ""}
                  <span className="text-smoke/25"> / {String(visibleImages.length).padStart(2, "0")}</span>
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideshow((s) => !s);
                  }}
                  aria-label={slideshow ? "Pause slideshow" : "Play slideshow"}
                  className={`w-10 h-10 flex items-center justify-center transition-colors border bg-charcoal/50 touch-manipulation ${
                    slideshow
                      ? "text-gold border-gold/40"
                      : "text-smoke/60 border-ivory/10 hover:text-gold hover:border-gold/40"
                  }`}
                >
                  {slideshow ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                  onClick={() => setSelectedIdx(null)}
                  aria-label="Close"
                  className="w-10 h-10 flex items-center justify-center text-smoke/60 hover:text-gold transition-colors border border-ivory/10 hover:border-gold/40 bg-charcoal/50 touch-manipulation"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Nav arrows */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(-1);
              }}
              aria-label="Previous image"
              className="absolute left-2 sm:left-3 md:left-8 top-1/2 -translate-y-1/2 z-[99991] w-11 h-11 md:w-12 md:h-12 flex items-center justify-center text-smoke/60 hover:text-gold transition-all border border-ivory/10 hover:border-gold/40 bg-charcoal/50 hover:bg-charcoal/80 touch-manipulation"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(1);
              }}
              aria-label="Next image"
              className="absolute right-2 sm:right-3 md:right-8 top-1/2 -translate-y-1/2 z-[99991] w-11 h-11 md:w-12 md:h-12 flex items-center justify-center text-smoke/60 hover:text-gold transition-all border border-ivory/10 hover:border-gold/40 bg-charcoal/50 hover:bg-charcoal/80 touch-manipulation"
            >
              <ChevronRight size={18} />
            </button>

            {/* main frame */}
            <motion.div
              key={selectedImage.src}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-w-4xl w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative">
                {/* gold frame corners */}
                <span className="absolute -top-2 -left-2 w-6 h-6 border-t border-l border-gold/40 z-10" />
                <span className="absolute -top-2 -right-2 w-6 h-6 border-t border-r border-gold/40 z-10" />
                <span className="absolute -bottom-2 -left-2 w-6 h-6 border-b border-l border-gold/40 z-10" />
                <span className="absolute -bottom-2 -right-2 w-6 h-6 border-b border-r border-gold/40 z-10" />
                <img
                  src={selectedImage.src}
                  alt={selectedImage.alt}
                  className="max-h-[66vh] w-auto object-contain border border-gold/15 shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
                />
              </div>

              {/* caption plate */}
              <div className="mt-5 text-center">
                <p className="font-heading text-lg md:text-xl tracking-[0.2em] text-ivory uppercase text-embossed">
                  {selectedImage.caption}
                </p>
                <p className="font-mono text-[9px] tracking-[0.3em] text-gold/45 uppercase mt-1.5">
                  {selectedImage.plate}
                </p>
                <div className="mt-2.5 mx-auto w-16 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
              </div>
            </motion.div>

            {/* ═══ thumbnail filmstrip ═══ */}
            <div
              className="absolute bottom-0 inset-x-0 z-[99991] flex justify-center gap-2 px-4 py-4 bg-gradient-to-t from-black/80 to-transparent overflow-x-auto no-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              {visibleImages.map((img, i) => (
                <button
                  key={img.src}
                  onClick={() => setSelectedIdx(i)}
                  aria-label={`View ${img.caption}`}
                  className={`relative shrink-0 w-14 h-10 md:w-16 md:h-11 overflow-hidden border transition-all duration-300 ${
                    i === selectedIdx
                      ? "border-gold/70 opacity-100 glow-gold"
                      : "border-ivory/10 opacity-40 hover:opacity-80 hover:border-gold/30"
                  }`}
                >
                  <img src={img.src} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
