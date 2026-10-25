"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clapperboard,
  Music,
  User,
  Star,
  TrendingUp,
  Award,
  Users,
} from "lucide-react";
import type { Film } from "@/data/films";

const verdictStyles: Record<string, string> = {
  Blockbuster: "bg-gradient-to-r from-yellow-500 to-amber-600 text-obsidian",
  "Industry Hit": "bg-gradient-to-r from-rose-500 to-pink-600 text-ivory",
  "Super Hit": "bg-gradient-to-r from-emerald-500 to-green-600 text-ivory",
  Hit: "bg-gradient-to-r from-sky-500 to-cyan-600 text-ivory",
};

export default function FilmDetailClient({ film }: { film: Film }) {
  const heroRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const synopsisRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  const heroInView = useInView(heroRef, { once: true });
  const metaInView = useInView(metaRef, { once: true });
  const synopsisInView = useInView(synopsisRef, { once: true });
  const statsInView = useInView(statsRef, { once: true });

  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
      {/* Decorative corners */}
      <div className="pointer-events-none fixed inset-0 z-50">
        <div className="absolute top-0 left-0 h-24 w-24 border-t border-l border-gold/10" />
        <div className="absolute top-0 right-0 h-24 w-24 border-t border-r border-gold/10" />
        <div className="absolute bottom-0 left-0 h-24 w-24 border-b border-l border-gold/10" />
        <div className="absolute bottom-0 right-0 h-24 w-24 border-b border-r border-gold/10" />
      </div>

      {/* Navigation */}
      <div className="fixed top-6 left-6 z-40 flex items-center gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-smoke transition-colors hover:text-gold font-mono"
        >
          <ArrowRight className="h-4 w-4 rotate-180" />
          Home
        </Link>
        <Link
          href="/filmography"
          className="flex items-center gap-2 text-sm text-smoke transition-colors hover:text-gold font-mono"
        >
          <ArrowRight className="h-4 w-4 rotate-180" />
          Filmography
        </Link>
      </div>

      {/* Hero with Poster Background */}
      <section ref={heroRef} className="relative min-h-[70vh] flex items-end">
        {/* Background poster */}
        <div className="absolute inset-0">
          <Image
            src={film.poster}
            alt={film.title}
            fill
            preload
            sizes="100vw"
            className="object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/60 to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 mx-auto max-w-7xl px-6 pb-16 pt-32 w-full">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={heroInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Year */}
            <p className="font-mono text-sm tracking-[0.3em] text-gold/70 uppercase mb-4">
              {film.year}
            </p>

            {/* Title */}
            <h1 className="font-mass text-5xl md:text-7xl lg:text-8xl text-ivory leading-none tracking-tight max-w-4xl">
              {film.title}
            </h1>

            {/* Gradient divider */}
            <div className="mt-8 h-px w-64 bg-gradient-to-r from-gold/40 via-gold/20 to-transparent" />
          </motion.div>
        </div>
      </section>

      {/* Metadata Row */}
      <section ref={metaRef} className="relative z-10 -mt-8 px-6">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={metaInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 rounded-xl border border-smoke/10 bg-obsidian/80 backdrop-blur-sm p-6"
          >
            <MetaItem icon={<Calendar className="h-4 w-4" />} label="Year" value={String(film.year)} />
            <MetaItem icon={<Clapperboard className="h-4 w-4" />} label="Director" value={film.director} />
            {film.music && (
              <MetaItem icon={<Music className="h-4 w-4" />} label="Music" value={film.music} />
            )}
            <MetaItem
              icon={<Award className="h-4 w-4" />}
              label="Genre"
              value={film.genre.join(", ")}
            />
            <MetaItem icon={<User className="h-4 w-4" />} label="Role" value={film.role} />
          </motion.div>
        </div>
      </section>

      {/* Synopsis */}
      {film.synopsis && (
        <section ref={synopsisRef} className="px-6 py-16">
          <div className="mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={synopsisInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <p className="font-mono text-xs tracking-widest text-gold/50 uppercase mb-4">
                Synopsis
              </p>
              <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent mb-8" />
              <p className="text-lg text-smoke leading-relaxed max-w-3xl">
                {film.synopsis}
              </p>
            </motion.div>
          </div>
        </section>
      )}

      {/* Stats Bar */}
      <section ref={statsRef} className="px-6 pb-16">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={statsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="rounded-xl border border-smoke/10 bg-obsidian/80 backdrop-blur-sm p-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Box Office */}
              {film.boxOffice && (
                <div className="text-center space-y-2">
                  <TrendingUp className="h-6 w-6 text-gold/60 mx-auto" />
                  <p className="font-mono text-xs text-smoke uppercase tracking-wider">
                    Box Office
                  </p>
                  <p className="font-mass text-2xl text-gold">{film.boxOffice}</p>
                </div>
              )}

              {/* Rating */}
              {film.rating && (
                <div className="text-center space-y-2">
                  <Star className="h-6 w-6 text-gold/60 mx-auto fill-gold/60" />
                  <p className="font-mono text-xs text-smoke uppercase tracking-wider">
                    Rating
                  </p>
                  <p className="font-mass text-2xl text-gold">{film.rating} / 10</p>
                </div>
              )}

              {/* Verdict */}
              {film.verdict && (
                <div className="text-center space-y-2">
                  <Award className="h-6 w-6 text-gold/60 mx-auto" />
                  <p className="font-mono text-xs text-smoke uppercase tracking-wider">
                    Verdict
                  </p>
                  <span
                    className={`inline-block rounded-full px-4 py-1.5 text-sm font-mono font-semibold ${
                      verdictStyles[film.verdict] || "bg-smoke/20 text-ivory"
                    }`}
                  >
                    {film.verdict}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Highlight */}
      {film.highlight && typeof film.highlight === "string" && (
        <section className="px-6 pb-16">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-xl border border-gold/20 bg-gold/5 p-6 text-center">
              <Users className="h-5 w-5 text-gold/50 mx-auto mb-2" />
              <p className="font-mono text-xs text-gold/50 uppercase tracking-wider mb-1">
                Notable Achievement
              </p>
              <p className="text-ivory text-sm">{film.highlight}</p>
            </div>
          </div>
        </section>
      )}

      {/* Footer Navigation */}
      <div className="px-6 pb-16">
        <div className="mx-auto max-w-7xl">
          <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent mb-8" />
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              href="/filmography"
              className="inline-flex items-center gap-2 font-mono text-sm text-smoke transition-colors hover:text-gold"
            >
              <ArrowRight className="h-4 w-4 rotate-180" />
              Back to Filmography
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-sm text-smoke transition-colors hover:text-gold"
            >
              <ArrowRight className="h-4 w-4 rotate-180" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 text-gold/50">
        {icon}
        <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-sm text-ivory font-medium">{value}</p>
    </div>
  );
}
