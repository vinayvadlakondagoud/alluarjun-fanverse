"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";
import { X, ChevronLeft, ChevronRight, Camera, Maximize2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

type Category = "All" | "Portraits" | "Cinema" | "Style" | "Events";

interface GalleryImage {
  id: number;
  src: string;
  title: string;
  caption: string;
  year: string;
  category: Category;
}

const images: GalleryImage[] = [
  { id: 1, src: "/images/gallery-1.jpg", title: "Allu Arjun Portrait", caption: "The Icon Star", year: "2024", category: "Portraits" },
  { id: 2, src: "/images/gallery-2.jpg", title: "Allu Arjun Pushpa", caption: "Pushpa Raj", year: "2024", category: "Cinema" },
  { id: 3, src: "/images/gallery-6.jpg", title: "Allu Arjun Action", caption: "Mass Avatar", year: "2023", category: "Cinema" },
  { id: 4, src: "/images/gallery-7.jpg", title: "Allu Arjun Style", caption: "Style Icon", year: "2022", category: "Style" },
  { id: 5, src: "/images/gallery-3.jpg", title: "Allu Arjun Dance", caption: "Dance Master", year: "2021", category: "Cinema" },
  { id: 6, src: "/images/gallery-5.jpg", title: "Allu Arjun Awards", caption: "National Award", year: "2023", category: "Events" },
  { id: 7, src: "/images/gallery-8.jpg", title: "Allu Arjun Event", caption: "Red Carpet", year: "2024", category: "Events" },
  { id: 8, src: "/images/gallery-4.jpg", title: "Allu Arjun Behind Scenes", caption: "Behind The Scenes", year: "2024", category: "Style" },
];

const categories: Category[] = ["All", "Portraits", "Cinema", "Style", "Events"];

function GalleryCard({
  image,
  index,
  onClick,
}: {
  image: GalleryImage;
  index: number;
  onClick: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group relative cursor-pointer overflow-hidden rounded-lg"
      onClick={onClick}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-smoke/20">
        <Image
          src={image.src}
          alt={image.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          loading="lazy"
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="mb-1 inline-block rounded-full bg-gold/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-gold border border-gold/30">
            {image.category}
          </span>
          <h2 className="font-mass text-lg text-ivory">{image.title}</h2>
          <p className="font-mono text-xs text-ivory/75">{image.caption} — {image.year}</p>
        </div>

        <div className="absolute top-3 right-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <Maximize2 className="h-5 w-5 text-ivory/80" />
        </div>
      </div>
    </motion.div>
  );
}

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const filteredImages = activeCategory === "All" ? images : images.filter((img) => img.category === activeCategory);

  const openLightbox = useCallback((image: GalleryImage) => {
    const idx = filteredImages.findIndex((img) => img.id === image.id);
    setSelectedImage(image);
    setLightboxIndex(idx);
  }, [filteredImages]);

  const closeLightbox = useCallback(() => {
    setSelectedImage(null);
    setLightboxIndex(0);
  }, []);

  const goNext = useCallback(() => {
    const nextIndex = (lightboxIndex + 1) % filteredImages.length;
    setLightboxIndex(nextIndex);
    setSelectedImage(filteredImages[nextIndex]);
  }, [lightboxIndex, filteredImages]);

  const goPrev = useCallback(() => {
    const prevIndex = (lightboxIndex - 1 + filteredImages.length) % filteredImages.length;
    setLightboxIndex(prevIndex);
    setSelectedImage(filteredImages[prevIndex]);
  }, [lightboxIndex, filteredImages]);

  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedImage, closeLightbox, goNext, goPrev]);

  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 font-mono text-sm text-ivory/70 transition-colors hover:text-gold"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-16 text-center"
        >
          <Camera className="mx-auto mb-4 h-10 w-10 text-gold" />
          <h1 className="font-mass text-6xl tracking-tight text-ivory sm:text-8xl">
            GALLERY
          </h1>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.3em] text-ivory/70">
            The Icon Star — A Visual Journey
          </p>
        </motion.div>

        <ScrollReveal direction="up" delay={0}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-12 flex flex-wrap items-center justify-center gap-3"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-5 py-2 font-mono text-xs uppercase tracking-widest transition-all duration-300 border ${
                activeCategory === cat
                  ? "bg-gold text-obsidian border-gold"
                  : "border-ivory/20 text-ivory/70 hover:border-gold/50 hover:text-gold"
              }`}
            >
              {cat}
            </button>
          ))}
        </motion.div>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={0.1}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredImages.map((image, index) => (
              <motion.div
                key={image.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
              >
                <GalleryCard
                  image={image}
                  index={index}
                  onClick={() => openLightbox(image)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <p className="aa-source mt-10 max-w-[62ch] mx-auto text-center">
          Stills remain the property of the respective studios and photographers
          and are shown here for commentary. Captions are editorial, not official.
        </p>
        </ScrollReveal>
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/95 backdrop-blur-sm"
            onClick={closeLightbox}
          >
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 z-50 rounded-full bg-ivory/10 p-2 text-ivory transition-colors hover:bg-ivory/20"
            >
              <X className="h-6 w-6" />
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); goPrev(); }}
              className="absolute left-4 top-1/2 z-50 -translate-y-1/2 rounded-full bg-ivory/10 p-3 text-ivory transition-colors hover:bg-ivory/20 md:left-8"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); goNext(); }}
              className="absolute right-4 top-1/2 z-50 -translate-y-1/2 rounded-full bg-ivory/10 p-3 text-ivory transition-colors hover:bg-ivory/20 md:right-8"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            <motion.div
              key={selectedImage.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="relative mx-16 max-h-[85vh] max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={selectedImage.src}
                alt={selectedImage.title}
                width={1200}
                height={800}
                sizes="(min-width: 1024px) 60vw, 92vw"
                className="max-h-[75vh] w-full rounded-lg object-contain"
              />

              <div className="mt-4 text-center">
                <span className="mb-2 inline-block rounded-full bg-gold/20 px-3 py-1 font-mono text-xs uppercase tracking-widest text-gold border border-gold/30">
                  {selectedImage.category}
                </span>
                <h2 className="font-mass text-2xl text-ivory">{selectedImage.title}</h2>
                <p className="mt-1 font-mono text-sm text-ivory/70">
                  {selectedImage.caption} — {selectedImage.year}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
