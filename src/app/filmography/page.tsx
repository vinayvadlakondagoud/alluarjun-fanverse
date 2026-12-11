"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, TrendingUp, ArrowRight } from "lucide-react";
import { films } from "@/data/films";
import type { Film } from "@/data/films";

const GENRES = ["All", "Action", "Drama", "Romance", "Comedy", "Thriller"] as const;

const verdictStyles: Record<string, string> = {
  Blockbuster: "bg-gradient-to-r from-yellow-500 to-amber-600 text-obsidian",
  "Industry Hit": "bg-gradient-to-r from-rose-500 to-pink-600 text-ivory",
  "Super Hit": "bg-gradient-to-r from-emerald-500 to-green-600 text-ivory",
  Hit: "bg-gradient-to-r from-sky-500 to-cyan-600 text-ivory",
};

export default function FilmographyPage() {
  const [activeGenre, setActiveGenre] =
    useState<(typeof GENRES)[number]>("All");
  const heroRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const heroInView = useInView(heroRef, { once: true });
  const gridInView = useInView(gridRef, { once: true, margin: "-100px" });

  const filteredFilms =
    activeGenre === "All"
      ? films
      : films.filter((f) => f.genre.includes(activeGenre));

  return (
    <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
      {/* Decorative corners */}
      <div className="pointer-events-none fixed inset-0 z-50">
        <div className="absolute top-0 left-0 h-24 w-24 border-t border-l border-gold/10" />
        <div className="absolute top-0 right-0 h-24 w-24 border-t border-r border-gold/10" />
        <div className="absolute bottom-0 left-0 h-24 w-24 border-b border-l border-gold/10" />
        <div className="absolute bottom-0 right-0 h-24 w-24 border-b border-r border-gold/10" />
      </div>

      {/* Hero */}
      <section ref={heroRef} className="relative px-6 pt-32 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={heroInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <p className="font-mono text-sm tracking-[0.3em] text-gold/70 uppercase mb-4">
            Complete Works
          </p>
          <h1 className="font-mass text-6xl md:text-7xl lg:text-8xl text-gold tracking-tight">
            FILMOGRAPHY
          </h1>
          <div className="mx-auto mt-6 h-px w-48 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
          <p className="mt-6 text-[15px] text-ivory/70 max-w-[52ch] mx-auto leading-relaxed">
            {films.length} films across two decades. Every title, role, director and
            reported gross in one index.
          </p>
          <p className="aa-source mt-4 max-w-[60ch] mx-auto">
            Film titles and marks © their respective studios. Box-office figures follow
            the ledger on the homepage: rounded, inflation-adjusted, indicative.
          </p>
        </motion.div>
      </section>

      {/* Genre Filters */}
      <section className="px-6 pb-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap justify-center gap-3">
            {GENRES.map((genre) => (
              <button
                key={genre}
                onClick={() => setActiveGenre(genre)}
                className={`rounded-full px-5 py-2 text-sm font-mono transition-all duration-300 border ${
                  activeGenre === genre
                    ? "border-gold bg-gold/10 text-gold shadow-[0_0_20px_rgba(196,166,112,0.15)]"
                    : "border-smoke/20 text-smoke hover:border-gold/30 hover:text-ivory"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gradient Divider */}
      <div className="mx-auto max-w-7xl px-6">
        <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
      </div>

      {/* Films Grid */}
      <section ref={gridRef} className="px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredFilms.map((film, index) => (
              <FilmCard key={film.slug} film={film} index={index} inView={gridInView} />
            ))}
          </div>

          {filteredFilms.length === 0 && (
            <div className="py-20 text-center text-smoke">
              <p className="font-mono text-sm">No films found for this genre.</p>
            </div>
          )}
        </div>
      </section>

      {/* Back to Filmography Footer */}
      <div className="px-6 pb-16">
        <div className="mx-auto max-w-7xl">
          <div className="h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent mb-8" />
          <div className="text-center">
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

function FilmCard({ film, index, inView }: { film: Film; index: number; inView: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.07, ease: "easeOut" }}
    >
      <Link href={`/filmography/${film.slug}`} className="group block h-full">
        <div className="relative h-full overflow-hidden rounded-xl border border-smoke/10 bg-obsidian/80 backdrop-blur-sm transition-all duration-300 group-hover:scale-[1.02] group-hover:border-gold/30 group-hover:shadow-[0_0_30px_rgba(196,166,112,0.1)]">
          {/* Poster */}
          <div className="relative aspect-[2/3] overflow-hidden">
            <Image
              src={film.poster}
              alt={film.title}
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              loading="lazy"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />

            {/* Verdict Badge */}
            {film.verdict && (
              <div className="absolute top-3 right-3">
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-mono font-semibold ${
                    verdictStyles[film.verdict] || "bg-smoke/20 text-ivory"
                  }`}
                >
                  {film.verdict}
                </span>
              </div>
            )}

            {/* Rating */}
            {film.rating && (
              <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg bg-obsidian/80 backdrop-blur-sm px-2 py-1">
                <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                <span className="text-xs font-mono text-ivory">{film.rating}</span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-mass text-lg text-ivory leading-tight group-hover:text-gold transition-colors">
                {film.title}
              </h3>
              <span className="shrink-0 font-mono text-xs text-smoke">{film.year}</span>
            </div>

            {/* Genre Tags */}
            <div className="flex flex-wrap gap-1.5">
              {film.genre.map((g) => (
                <span
                  key={g}
                  className="rounded-full bg-smoke/10 px-2 py-0.5 font-mono text-[10px] text-smoke"
                >
                  {g}
                </span>
              ))}
            </div>

            {/* Director */}
            <p className="font-mono text-xs text-smoke">
              Dir: <span className="text-ivory/70">{film.director}</span>
            </p>

            {/* Box Office */}
            {film.boxOffice && (
              <div className="flex items-center gap-1.5 pt-1">
                <TrendingUp className="h-3 w-3 text-gold/80" />
                <span className="font-mono text-xs text-gold/70">{film.boxOffice}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
