"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Megaphone, Type, Image as ImageIcon, Clapperboard, Film, Check, Play, Lock, X } from "lucide-react";
import type { MovieData, MovieMilestone } from "@/app/movies/data";
import InlineYouTube from "./InlineYouTube";

/**
 * The Reveal Journey — Announcement → Title → First Look → Teaser → Trailer.
 * A cinematic progress rail: released steps glow and can expand an inline
 * player, the "next" step pulses like a countdown, locked steps stay dim.
 */

const stepIcon: Record<MovieMilestone["key"], typeof Megaphone> = {
  announcement: Megaphone,
  title: Type,
  "first-look": ImageIcon,
  teaser: Clapperboard,
  trailer: Film,
};

export default function MilestoneJourney({ movie }: { movie: MovieData }) {
  const cs = movie.colorScheme;
  const steps = movie.milestones;
  const [openVideo, setOpenVideo] = useState<string | null>(null);

  const releasedCount = steps.filter((s) => s.status === "released").length;
  const progressPct = steps.length > 1 ? (Math.max(0, releasedCount - 0.5) / (steps.length - 1)) * 100 : 0;

  return (
    <div className="relative">
      {/* progress rail */}
      <div className="relative">
        {/* base line (desktop horizontal / mobile vertical) */}
        <div className="hidden md:block absolute top-[26px] left-[10%] right-[10%] h-[2px] bg-white/5" />
        <motion.div
          className="hidden md:block absolute top-[26px] left-[10%] h-[2px]"
          style={{
            background: `linear-gradient(90deg, ${cs.primary}, ${cs.secondary})`,
            boxShadow: `0 0 12px ${cs.primary}66`,
          }}
          initial={{ width: 0 }}
          whileInView={{ width: `${progressPct * 0.8}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        />
        <div className="md:hidden absolute left-[25px] top-6 bottom-6 w-[2px] bg-white/5" />
        <motion.div
          className="md:hidden absolute left-[25px] top-6 w-[2px]"
          style={{ background: `linear-gradient(180deg, ${cs.primary}, ${cs.secondary})`, boxShadow: `0 0 12px ${cs.primary}66` }}
          initial={{ height: 0 }}
          whileInView={{ height: `${progressPct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        />

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-3">
          {steps.map((s, i) => {
            const Icon = stepIcon[s.key];
            const released = s.status === "released";
            const next = s.status === "next";

            return (
              <motion.div
                key={s.key}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                className="relative flex md:flex-col items-start md:items-center gap-4 md:gap-0 md:text-center"
              >
                {/* node */}
                <div className="relative z-10 shrink-0">
                  {next && (
                    <motion.span
                      className="absolute inset-0 rounded-full"
                      style={{ border: `2px solid ${cs.primary}` }}
                      animate={{ scale: [1, 1.55], opacity: [0.7, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                  <span
                    className="w-[52px] h-[52px] rounded-full flex items-center justify-center border-2 transition-all duration-500"
                    style={
                      released
                        ? { background: `${cs.primary}1f`, borderColor: cs.primary, boxShadow: `0 0 24px ${cs.primary}44` }
                        : next
                        ? { background: `${cs.primary}0d`, borderColor: `${cs.primary}88` }
                        : { background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }
                    }
                  >
                    {released ? (
                      <Check size={20} style={{ color: cs.primary }} strokeWidth={3} />
                    ) : next ? (
                      <Icon size={18} style={{ color: cs.primary }} />
                    ) : (
                      <Lock size={15} className="text-smoke/85" />
                    )}
                  </span>
                </div>

                {/* label block */}
                <div className="md:mt-4 min-w-0">
                  <p
                    className="font-heading text-[11px] md:text-xs tracking-[0.15em] uppercase"
                    style={{ color: released ? "#f5f0e8" : next ? `${cs.primary}dd` : "rgba(138,138,152,0.4)" }}
                  >
                    {s.label}
                  </p>
                  <p className="font-mono text-[8px] tracking-[0.2em] uppercase mt-1" style={{ color: released ? `${cs.primary}aa` : "rgba(138,138,152,0.3)" }}>
                    {released ? s.date ?? "Released" : next ? "Up Next" : "Awaited"}
                  </p>
                  {s.note && (
                    <p className="text-[10px] text-smoke/85 leading-relaxed mt-2 max-w-[240px] md:mx-auto">
                      {s.note}
                    </p>
                  )}
                  {released && s.youtubeId && (
                    <button
                      type="button"
                      onClick={() => setOpenVideo(openVideo === s.youtubeId ? null : s.youtubeId!)}
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-[8px] font-mono tracking-[0.25em] uppercase border transition-all duration-300 hover:bg-white/5"
                      style={{ borderColor: `${cs.primary}44`, color: cs.primary }}
                    >
                      {openVideo === s.youtubeId ? <X size={10} /> : <Play size={10} fill={cs.primary} />}
                      {openVideo === s.youtubeId ? "Close" : "Watch"}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* inline player for a milestone video */}
      <AnimatePresence>
        {openVideo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-8 max-w-3xl mx-auto">
              <InlineYouTube
                youtubeId={openVideo}
                title={steps.find((s) => s.youtubeId === openVideo)?.label ?? movie.title}
                accent={cs.primary}
                badge="Official Drop"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
