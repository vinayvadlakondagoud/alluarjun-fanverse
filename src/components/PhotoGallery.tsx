"use client";

import { motion, useInView, AnimatePresence, useSpring } from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Camera,
  Aperture,
  Play,
  Pause,
  MousePointer2,
} from "lucide-react";
import dynamic from "next/dynamic";
const ThreeHeading = dynamic(() => import("./ThreeHeading"), { ssr: false });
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
  const stageRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [slideshow, setSlideshow] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  const dragStartX = useRef<number | null>(null);
  const draggedRef = useRef(false);
  const touchStartX = useRef<number | null>(null);

  /* measured deck geometry — card width + step between cards */
  const [cardW, setCardW] = useState(420);
  const [step, setStep] = useState(240);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const cw = Math.min(w * 0.86, 640);
      setCardW(cw);
      setStep(cw * 0.58);
    };
    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const visibleImages =
    activeCategory === "All"
      ? galleryImages
      : galleryImages.filter((img) => img.category === activeCategory);

  const count = visibleImages.length;
  const safeActive = Math.min(activeIdx, count - 1);
  const selectedImage = selectedIdx !== null ? visibleImages[selectedIdx] : null;

  const closeLightbox = useCallback(() => {
    setSelectedIdx(null);
    setSlideshow(false);
  }, []);

  const navigate = useCallback(
    (dir: number) => {
      setSelectedIdx((prev) =>
        prev === null ? prev : (prev + dir + count) % count
      );
    },
    [count]
  );

  const goTo = useCallback(
    (dir: number) => {
      setActiveIdx((prev) => (prev + dir + count) % count);
    },
    [count]
  );

  /* coverflow auto-play — pauses while hovered or lightbox open */
  useEffect(() => {
    if (!isInView || hovered || selectedIdx !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => goTo(1), 4200);
    return () => clearInterval(id);
  }, [isInView, hovered, selectedIdx, goTo]);

  /* Keyboard navigation — Esc closes, arrows navigate (standard for official lightboxes) */
  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") navigate(-1);
      if (e.key === "ArrowRight") navigate(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, navigate, closeLightbox]);

  /* Lock body scroll while lightbox is open */
  useEffect(() => {
    document.body.style.overflow = selectedIdx !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedIdx]);

  /* Lightbox slideshow auto-advance */
  useEffect(() => {
    if (!slideshow || selectedIdx === null) return;
    const id = setInterval(() => navigate(1), 3500);
    return () => clearInterval(id);
  }, [slideshow, selectedIdx, navigate]);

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

  /* ── coverflow drag (pointer events unify mouse + touch) ── */
  const handleDragStart = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    setDragging(true);
    draggedRef.current = false;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handleDragMove = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const d = e.clientX - dragStartX.current;
    if (Math.abs(d) > 4) draggedRef.current = true;
    setDragOffset(d);
  };

  const handleDragEnd = () => {
    if (dragStartX.current !== null && Math.abs(dragOffset) > 46) {
      goTo(dragOffset < 0 ? 1 : -1);
    }
    dragStartX.current = null;
    setDragOffset(0);
    setDragging(false);
  };

  /* ── mouse-tracked stage tilt — the whole deck leans toward the cursor ── */
  const tiltX = useSpring(0, { stiffness: 110, damping: 18, mass: 0.6 });
  const tiltY = useSpring(0, { stiffness: 110, damping: 18, mass: 0.6 });

  const handleStageMouse = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    tiltX.set(((e.clientY - r.top) / r.height - 0.5) * -7);
  };

  const resetStageMouse = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const activeImage = visibleImages[safeActive];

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
        {/* twin wall-washer spots angled onto the stage */}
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
        <div className="absolute top-[30%] left-0 w-[420px] h-[420px] rounded-full bg-gold/[0.04] blur-[120px]" />
        <div className="absolute bottom-[10%] right-0 w-[440px] h-[440px] rounded-full bg-[#12495c]/[0.09] blur-[120px]" />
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
            <span className="font-mono text-[10px] tracking-[0.5em] text-gold/80 uppercase inline-flex items-center gap-2">
              <Camera size={11} className="text-gold/75" />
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
          <p className="font-mono text-[10px] tracking-[0.45em] text-gold/75 uppercase mt-1">
            The Icon Star — Collected Frames · 2021 — 2024
          </p>
          <p className="text-[15px] text-ivory/70 mt-4 max-w-[54ch] mx-auto leading-relaxed">
            A curated collection presented as a 3D exhibition — drag, swipe or auto-play to tour the frames, and select any card to view it in full.
          </p>
          <p className="aa-source mt-4 max-w-[62ch] mx-auto">
            Stills remain the property of the respective studios and photographers; they are shown here for commentary. Captions are editorial, not official.
          </p>
          <div className="mt-5 mx-auto w-40 md:w-56 divider-3d" />
        </motion.div>

        {/* ═══ Category filter — exhibition wing tabs ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex justify-center gap-2 md:gap-3 mb-10 flex-wrap"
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
                  setActiveIdx(0);
                  setSelectedIdx(null);
                }}
                aria-pressed={active}
                className={`relative px-4 md:px-5 py-2 font-mono text-[10px] tracking-[0.25em] uppercase border transition-all duration-400 ${
                  active
                    ? "border-gold/60 bg-gold/10 text-gold glow-gold"
                    : "border-gold/10 bg-charcoal/40 text-smoke/75 hover:border-gold/30 hover:text-smoke/80"
                }`}
              >
                {cat}
                <span className={`ml-2 text-[8px] ${active ? "text-gold/80" : "text-smoke/85"}`}>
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

        {/* ═══ 3D COVERFLOW STAGE — the exhibition deck ═══ */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative"
          style={{ perspective: "1700px" }}
        >
          {/* ambient pedestal glow behind the active card */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[min(64vw,720px)] h-[min(40vw,460px)] rounded-full bg-gold/[0.07] blur-[110px] pointer-events-none"
          />

          <div
            ref={stageRef}
            role="region"
            aria-label="Gallery exhibition — drag to browse"
            aria-roledescription="carousel"
            className="relative h-[min(66vw,440px)] md:h-[min(42vw,560px)] select-none touch-pan-y"
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            onMouseMove={handleStageMouse}
            onMouseLeave={() => {
              resetStageMouse();
              setHovered(false);
            }}
            onPointerEnter={() => setHovered(true)}
          >
            {/* tilting deck layer */}
            <motion.div
              style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }}
              className="absolute inset-0"
            >
              {visibleImages.map((img, i) => {
                const offset = i - safeActive;
                const dist = Math.abs(offset);
                const isActive = offset === 0;

                return (
                  <div
                    key={img.src}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{
                      width: cardW,
                      height: cardW * 0.75,
                      zIndex: 50 - dist,
                      perspective: 900,
                    }}
                  >
                    <motion.figure
                      initial={false}
                      animate={{
                        x: offset * step + dragOffset,
                        y: dist * 16,
                        rotateY: offset * -32,
                        scale: 1 - Math.min(dist, 4) * 0.13,
                        opacity: 1 - Math.min(dist, 4) * 0.24,
                        filter: `blur(${Math.min(dist, 3) * 1.3}px)`,
                      }}
                      transition={
                        dragging
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 220, damping: 28, mass: 0.9 }
                      }
                      className="group relative cursor-pointer will-change-transform"
                      style={{ transformStyle: "preserve-3d" }}
                      onClick={() => {
                        if (draggedRef.current) {
                          draggedRef.current = false;
                          return;
                        }
                        if (isActive) setSelectedIdx(safeActive);
                        else setActiveIdx(i);
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${img.caption} — ${isActive ? "view in full" : "bring to front"}`}
                      onKeyDown={(e: React.KeyboardEvent) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (isActive) setSelectedIdx(safeActive);
                          else setActiveIdx(i);
                        }
                      }}
                    >
                      {/* floor reflection */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[34%] h-[46%] overflow-hidden pointer-events-none opacity-[0.14] group-hover:opacity-[0.2] transition-opacity duration-500"
                        style={{
                          transform: "scaleY(-1)",
                          maskImage:
                            "linear-gradient(to top, transparent 8%, black 62%)",
                          WebkitMaskImage:
                            "linear-gradient(to top, transparent 8%, black 62%)",
                        }}
                      >
                        <Image src={img.src} alt="" fill sizes="100vw" className="w-full h-full object-cover object-center" />
                      </div>

                      {/* gilded frame that ignites on the active card */}
                      <div
                        className={`absolute -inset-px transition-opacity duration-500 pointer-events-none ${
                          isActive
                            ? "opacity-100 bg-gradient-to-br from-gold/40 via-gold/8 to-ember/25"
                            : "opacity-0 bg-gradient-to-br from-gold/20 via-gold/4 to-ember/15 group-hover:opacity-60"
                        }`}
                      />

                      <div
                        className={`relative overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)] ${
                          isActive
                            ? "border border-gold/35 shadow-[0_28px_70px_rgba(0,0,0,0.65)]"
                            : "border border-gold/10 shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
                        } transition-all duration-500 bg-charcoal/60`}
                      >
                        <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-charcoal to-slate-dark">
                          <Image
                            src={img.src}
                            alt={img.alt}
                            fill
                            sizes="(max-width: 768px) 86vw, 640px"
                            className={`w-full h-full object-cover block transition-all duration-700 ease-out ${
                              isActive
                                ? "opacity-100 saturate-100 group-hover:scale-[1.05]"
                                : "opacity-75 saturate-[0.75] group-hover:opacity-90 group-hover:saturate-100 group-hover:scale-[1.05]"
                            }`}
                          />
                          {/* permanent bottom grade so plates stay legible */}
                          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
                          {/* museum-glass glare sweeping across on hover */}
                          <div className="absolute -inset-y-6 -left-1/2 w-1/3 rotate-[16deg] bg-gradient-to-r from-transparent via-ivory/[0.09] to-transparent opacity-0 group-hover:opacity-100 group-hover:translate-x-[420%] transition-all duration-[1100ms] ease-out pointer-events-none" />

                          {/* frame index — exhibit numbering */}
                          <span className={`absolute top-3 left-3 font-mono text-[9px] tracking-[0.25em] transition-colors duration-500 ${isActive ? "text-gold/80" : "text-ivory/35 group-hover:text-gold/80"}`}>
                            Nº {String(i + 1).padStart(2, "0")}
                          </span>

                          {/* expand affordance — only on the active card */}
                          {isActive && (
                            <span className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center border border-gold/40 bg-obsidian/60 backdrop-blur-sm text-gold opacity-100">
                              <Maximize2 size={12} />
                            </span>
                          )}

                          {/* corner brackets on the active card */}
                          {isActive && (
                            <>
                              <span className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-gold/60" />
                              <span className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-gold/60" />
                            </>
                          )}
                        </div>
                      </div>
                    </motion.figure>
                  </div>
                );
              })}
            </motion.div>

            {/* drag / tilt hints */}
            <div className="pointer-events-none absolute -top-2 right-0 hidden md:flex items-center gap-1.5 font-mono text-[8px] tracking-[0.25em] text-gold/75 uppercase">
              <MousePointer2 size={10} />
              Tilt &amp; drag
            </div>
          </div>

          {/* ═══ Controls — prev / next / readout ═══ */}
          <div className="flex items-center justify-center gap-4 md:gap-6 mt-6">
            <button
              onClick={() => goTo(-1)}
              aria-label="Previous frame"
              className="w-11 h-11 flex items-center justify-center border border-gold/20 bg-charcoal/40 text-smoke/85 hover:text-gold hover:border-gold/50 hover:bg-gold/5 transition-all duration-300 touch-manipulation"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="font-mono text-[11px] tracking-[0.25em] text-ivory/70 tabular-nums">
              {String(safeActive + 1).padStart(2, "0")}
              <span className="text-smoke/75"> / {String(count).padStart(2, "0")}</span>
            </span>

            <button
              onClick={() => goTo(1)}
              aria-label="Next frame"
              className="w-11 h-11 flex items-center justify-center border border-gold/20 bg-charcoal/40 text-smoke/85 hover:text-gold hover:border-gold/50 hover:bg-gold/5 transition-all duration-300 touch-manipulation"
            >
              <ChevronRight size={17} />
            </button>
          </div>

          {/* ═══ Museum plaque — metadata of the frame on display ═══ */}
          <div className="relative mt-7 mx-auto max-w-xl text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="w-10 h-px bg-gradient-to-r from-transparent to-gold/30" />
              <span className="font-mono text-[8px] tracking-[0.3em] text-gold/75 uppercase">
                Exhibit on display
              </span>
              <span className="w-10 h-px bg-gradient-to-l from-transparent to-gold/30" />
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeImage.src}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <p className="mt-2 font-heading text-xl md:text-2xl tracking-[0.2em] text-ivory uppercase text-embossed">
                  {activeImage.caption}
                </p>
                <p className="font-mono text-[9px] tracking-[0.3em] text-gold/75 uppercase mt-1.5">
                  {activeImage.category} · {activeImage.year} · {activeImage.plate}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ═══ Filmstrip — thumbnail selector ═══ */}
          <div className="flex justify-center gap-2.5 mt-6 overflow-x-auto no-scrollbar px-2 pb-1">
            {visibleImages.map((img, i) => {
              const isActive = i === safeActive;
              return (
                <button
                  key={img.src}
                  onClick={() => setActiveIdx(i)}
                  aria-label={`Show ${img.caption}`}
                  aria-current={isActive}
                  className={`relative shrink-0 w-16 h-11 md:w-[72px] md:h-12 overflow-hidden border transition-all duration-300 ${
                    isActive
                      ? "border-gold/80 shadow-[0_0_18px_rgba(212,168,67,0.25)] scale-105"
                      : "border-ivory/10 opacity-35 hover:opacity-75 hover:border-gold/30"
                  }`}
                >
                  <Image
                    src={img.src}
                    alt=""
                    fill
                    sizes="72px"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute inset-0 pointer-events-none ${
                      isActive
                        ? "bg-gradient-to-t from-gold/15 to-transparent"
                        : "bg-obsidian/30"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* collection footer note */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="text-center mt-8 font-mono text-[9px] tracking-[0.35em] text-smoke/75 uppercase inline-flex w-full justify-center items-center gap-2"
          >
            <Aperture size={11} className="text-gold/30" />
            {count} frames on display — curated collection
          </motion.p>
        </motion.div>
      </div>

      {/* ═══ Lightbox — full cinematic viewer ═══ */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99990] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4"
            onClick={closeLightbox}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedImage.caption} — image viewer`}
          >
            {/* top chrome bar */}
            <div className="absolute top-0 inset-x-0 z-[99991] flex items-center justify-between px-5 md:px-8 py-4 bg-gradient-to-b from-black/70 to-transparent">
              <span className="font-mono text-[9px] tracking-[0.3em] text-gold/75 uppercase inline-flex items-center gap-2">
                <Camera size={11} />
                {selectedImage.category} — {selectedImage.year}
              </span>
              <div className="flex items-center gap-3 md:gap-4">
                <span className="font-mono text-[10px] tracking-[0.25em] text-smoke/75">
                  {selectedIdx !== null ? String(selectedIdx + 1).padStart(2, "0") : ""}
                  <span className="text-smoke/85"> / {String(count).padStart(2, "0")}</span>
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
                      : "text-smoke/85 border-ivory/10 hover:text-gold hover:border-gold/40"
                  }`}
                >
                  {slideshow ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                  onClick={closeLightbox}
                  aria-label="Close"
                  className="w-10 h-10 flex items-center justify-center text-smoke/85 hover:text-gold transition-colors border border-ivory/10 hover:border-gold/40 bg-charcoal/50 touch-manipulation"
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
              className="absolute left-2 sm:left-3 md:left-8 top-1/2 -translate-y-1/2 z-[99991] w-11 h-11 md:w-12 md:h-12 flex items-center justify-center text-smoke/85 hover:text-gold transition-all border border-ivory/10 hover:border-gold/40 bg-charcoal/50 hover:bg-charcoal/80 touch-manipulation"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(1);
              }}
              aria-label="Next image"
              className="absolute right-2 sm:right-3 md:right-8 top-1/2 -translate-y-1/2 z-[99991] w-11 h-11 md:w-12 md:h-12 flex items-center justify-center text-smoke/85 hover:text-gold transition-all border border-ivory/10 hover:border-gold/40 bg-charcoal/50 hover:bg-charcoal/80 touch-manipulation"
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
                <div className="relative max-h-[66vh] w-full">
                  <Image
                    src={selectedImage.src}
                    alt={selectedImage.alt}
                    fill
                    sizes="(max-width: 896px) 100vw, 896px"
                    className="object-contain border border-gold/15 shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
                  />
                </div>
              </div>

              {/* caption plate */}
              <div className="mt-5 text-center">
                <p className="font-heading text-lg md:text-xl tracking-[0.2em] text-ivory uppercase text-embossed">
                  {selectedImage.caption}
                </p>
                <p className="font-mono text-[9px] tracking-[0.3em] text-gold/75 uppercase mt-1.5">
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
                  <Image src={img.src} alt="" fill sizes="64px" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
