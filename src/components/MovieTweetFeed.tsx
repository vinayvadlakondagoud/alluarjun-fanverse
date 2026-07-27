"use client";

import { motion } from "framer-motion";
import { Heart, Repeat2, BarChart3, BadgeCheck, Sparkles, ExternalLink } from "lucide-react";
import type { MovieData, MovieTweet } from "@/app/movies/data";

/**
 * X (Twitter) update feed — themed per movie. The `highlight` tweet is the
 * LATEST UPDATE and gets a hero treatment: bigger card, animated gold-sweep
 * border, "NEW UPDATE" ribbon. The rest render as a clean X-style grid.
 */

function Avatar({ name, accent }: { name: string; accent: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className="w-10 h-10 rounded-full flex items-center justify-center font-mass text-sm shrink-0"
      style={{ background: `${accent}1f`, color: accent, border: `1px solid ${accent}44` }}
    >
      {initials}
    </span>
  );
}

function XLogo({ size = 14, color = "#8a8a98" }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={color} aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const kindLabel: Record<NonNullable<MovieTweet["kind"]>, string> = {
  official: "Official",
  update: "Update",
  buzz: "Fan Buzz",
};

function StatRow({ tweet, accent }: { tweet: MovieTweet; accent: string }) {
  if (!tweet.stats) return null;
  const items = [
    { icon: Heart, v: tweet.stats.likes, tint: "#e84c3d" },
    { icon: Repeat2, v: tweet.stats.reposts, tint: "#2ecc71" },
    { icon: BarChart3, v: tweet.stats.views, tint: accent },
  ];
  return (
    <div className="flex items-center gap-5 mt-4 pt-3 border-t border-white/5">
      {items.map(({ icon: Icon, v, tint }, i) => (
        <span key={i} className="flex items-center gap-1.5 font-mono text-[10px] text-smoke/50">
          <Icon size={12} style={{ color: `${tint}aa` }} />
          {v}
        </span>
      ))}
    </div>
  );
}

function HighlightTweet({ tweet, cs }: { tweet: MovieTweet; cs: MovieData["colorScheme"] }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 34, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden"
    >
      {/* animated conic border */}
      <div className="absolute -inset-[1px] rounded-[3px] overflow-hidden">
        <motion.div
          className="absolute inset-[-60%]"
          style={{
            background: `conic-gradient(from 0deg, transparent 0%, ${cs.primary} 12%, transparent 26%, transparent 60%, ${cs.secondary} 74%, transparent 88%)`,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div
        className="relative m-[1px] p-6 md:p-7 rounded-[2px]"
        style={{ background: `linear-gradient(150deg, ${cs.primary}12, #08080d 45%, #060609)` }}
      >
        {/* NEW UPDATE ribbon */}
        <div className="flex items-center justify-between mb-5">
          <span
            className="flex items-center gap-2 px-3 py-1.5 text-[8px] font-mono tracking-[0.3em] uppercase font-bold"
            style={{ background: `${cs.primary}1f`, color: cs.primary, border: `1px solid ${cs.primary}55` }}
          >
            <motion.span animate={{ rotate: [0, 18, -12, 0] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 1.5 }}>
              <Sparkles size={11} />
            </motion.span>
            Latest Update
          </span>
          <XLogo size={16} color={`${cs.primary}77`} />
        </div>

        <div className="flex items-start gap-3.5">
          <Avatar name={tweet.author} accent={cs.primary} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-heading text-sm tracking-wide text-ivory">{tweet.author}</span>
              {tweet.verified && <BadgeCheck size={14} fill="#1d9bf0" className="text-obsidian shrink-0" />}
              <span className="font-mono text-[10px] text-smoke/40">{tweet.handle}</span>
              <span className="text-smoke/25 text-[10px]">·</span>
              <span className="font-mono text-[10px] text-smoke/40">{tweet.date}</span>
            </div>
            <p className="text-[15px] md:text-base text-ivory/85 leading-relaxed mt-3 font-body">
              {tweet.text}
            </p>
            <StatRow tweet={tweet} accent={cs.primary} />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function TweetCard({ tweet, cs, i }: { tweet: MovieTweet; cs: MovieData["colorScheme"]; i: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, delay: i * 0.08 }}
      whileHover={{ y: -4 }}
      className="relative border bg-onyx/60 p-5 transition-colors duration-400 group"
      style={{ borderColor: "rgba(22,22,34,1)" }}
    >
      <div
        className="absolute top-0 left-0 w-full h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `linear-gradient(90deg, transparent, ${cs.primary}66, transparent)` }}
      />
      <div className="flex items-center justify-between mb-3">
        {tweet.kind && (
          <span
            className="px-2 py-0.5 text-[7px] font-mono tracking-[0.25em] uppercase"
            style={
              tweet.kind === "buzz"
                ? { color: "rgba(138,138,152,0.7)", border: "1px solid rgba(138,138,152,0.2)" }
                : { color: cs.primary, border: `1px solid ${cs.primary}33`, background: `${cs.primary}0d` }
            }
          >
            {kindLabel[tweet.kind]}
          </span>
        )}
        <XLogo size={13} />
      </div>
      <div className="flex items-start gap-3">
        <Avatar name={tweet.author} accent={cs.primary} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-heading text-[13px] tracking-wide text-ivory/90">{tweet.author}</span>
            {tweet.verified && <BadgeCheck size={13} fill="#1d9bf0" className="text-obsidian shrink-0" />}
            <span className="font-mono text-[9px] text-smoke/35">{tweet.handle}</span>
          </div>
          <p className="text-[13px] text-smoke/75 leading-relaxed mt-2">{tweet.text}</p>
          <div className="flex items-center justify-between">
            <StatRow tweet={tweet} accent={cs.primary} />
          </div>
          <p className="font-mono text-[8px] text-smoke/30 mt-2 tracking-wider">{tweet.date}</p>
        </div>
      </div>
    </motion.article>
  );
}

export default function MovieTweetFeed({ movie }: { movie: MovieData }) {
  const cs = movie.colorScheme;
  const highlight = movie.tweets.find((t) => t.highlight);
  const rest = movie.tweets.filter((t) => !t.highlight);

  if (!movie.tweets.length) {
    return (
      <div
        className="border p-8 text-center"
        style={{ borderColor: `${cs.primary}1a`, background: `radial-gradient(120% 100% at 50% 0%, ${cs.primary}0d, transparent 70%)` }}
      >
        <XLogo size={20} color={`${cs.primary}66`} />
        <p className="font-heading text-sm tracking-wider uppercase text-ivory/60 mt-4">No official posts yet</p>
        <p className="text-[11px] text-smoke/40 mt-2">The moment the makers post, it lands here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {highlight && <HighlightTweet tweet={highlight} cs={cs} />}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {rest.map((t, i) => (
            <TweetCard key={`${t.handle}-${t.date}-${i}`} tweet={t} cs={cs} i={i} />
          ))}
        </div>
      )}
      <a
        href={`https://x.com/search?q=${encodeURIComponent(movie.title + " Allu Arjun")}&f=live`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-[9px] font-mono tracking-[0.25em] uppercase text-smoke/40 hover:text-ivory/70 transition-colors"
      >
        <XLogo size={11} />
        Follow the live conversation on X
        <ExternalLink size={10} />
      </a>
    </div>
  );
}
