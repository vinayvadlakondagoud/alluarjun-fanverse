"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

/**
 * Inline YouTube player — shows a cinematic thumbnail facade, and on click
 * swaps to an embedded youtube-nocookie iframe that plays right on the site
 * (no redirect). Facade-first keeps the page fast: no YT JS until clicked.
 */
export default function InlineYouTube({
  youtubeId,
  title,
  accent = "#d4a843",
  badge,
  className = "",
}: {
  youtubeId: string;
  title: string;
  accent?: string;
  badge?: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [imgOk, setImgOk] = useState(true);

  return (
    <div
      className={`relative aspect-video overflow-hidden bg-black ${className}`}
      style={{ border: `1px solid ${accent}26` }}
    >
      <AnimatePresence mode="wait">
        {playing ? (
          <motion.div
            key="player"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0"
          >
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </motion.div>
        ) : (
          <motion.button
            key="facade"
            type="button"
            onClick={() => setPlaying(true)}
            exit={{ opacity: 0 }}
            className="group absolute inset-0 w-full h-full cursor-pointer text-left"
            aria-label={`Play ${title}`}
          >
            {imgOk ? (
              /* Routed through next/image: YouTube's maxresdefault is a
                 1280×720 JPEG that weighs ~250 KB. As a raw <img> a phone
                 downloaded all of it for a 330px-wide facade. The optimizer
                 serves a right-sized AVIF/WebP instead (~25 KB at 390px). */
              <Image
                src={`https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`}
                alt={title}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                onError={() => setImgOk(false)}
                className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-[1.04] transition-all duration-700"
              />
            ) : (
              <div
                className="w-full h-full"
                style={{ background: `radial-gradient(120% 90% at 50% 30%, ${accent}33, #08080c 70%)` }}
              />
            )}

            {/* scrim + play chip */}
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors duration-500 flex items-center justify-center">
              <motion.span
                whileHover={{ scale: 1.1 }}
                className="relative w-16 h-16 md:w-18 md:h-18 rounded-full border-2 flex items-center justify-center backdrop-blur-sm bg-black/45"
                style={{ borderColor: accent, boxShadow: `0 0 34px ${accent}55` }}
              >
                {/* sonar pulse */}
                <span
                  className="absolute inset-0 rounded-full animate-ping opacity-25"
                  style={{ border: `2px solid ${accent}` }}
                />
                <Play size={22} className="ml-1" style={{ color: accent }} fill={accent} />
              </motion.span>
            </div>

            {badge && (
              <span
                className="absolute top-3 left-3 px-2 py-1 text-[8px] font-mono tracking-[0.25em] uppercase bg-black/60 backdrop-blur-sm"
                style={{ color: accent }}
              >
                {badge}
              </span>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/85 to-transparent pointer-events-none">
              <h3 className="font-heading text-sm tracking-wider uppercase text-ivory">{title}</h3>
              <p className="font-mono text-[9px] tracking-[0.2em] uppercase mt-1" style={{ color: `${accent}99` }}>
                ▶ Plays right here — no redirect
              </p>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
