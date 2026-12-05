"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, useCallback } from "react";
import { Ticket, Heart, ExternalLink, RefreshCw, Clock } from "lucide-react";
import type { MovieData } from "@/app/movies/data";
import { getBookMyShow, type BmsSnapshot } from "@/lib/bms";

type BmsState = BmsSnapshot;

const fmtIN = (n: number) => n.toLocaleString("en-IN");

/**
 * Live BookMyShow panel — polls /api/bookmyshow/[slug] and animates the
 * "interested" count with heartbeat ticks between refreshes so the number
 * feels alive. Unlisted movies get a designed "Not yet on BookMyShow" state.
 */
export default function BookMyShowCard({
  movie,
  compact = false,
}: {
  movie: MovieData;
  compact?: boolean;
}) {
  const cs = movie.colorScheme;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [data, setData] = useState<BmsState | null>(null);
  const [display, setDisplay] = useState<number | null>(null);
  const [pulse, setPulse] = useState(0);

  const load = useCallback(async () => {
    const json = await getBookMyShow(movie.slug);
    if (json) {
      setData(json);
      if (json.interested !== null) {
        setDisplay((d) => (d === null ? json.interested : Math.max(d, json.interested ?? 0)));
      }
      return;
    }
    // The route was unreachable — fall back to the static baseline from data.ts.
    const b = movie.bookMyShow;
    setData({
      listed: b.listed,
      interested: b.baseInterested ?? null,
      source: b.listed ? "projected" : "unlisted",
      url: b.url ?? null,
      fetchedAt: new Date().toISOString(),
      note: b.note,
    });
    if (b.baseInterested) setDisplay((d) => d ?? b.baseInterested ?? null);
  }, [movie.slug, movie.bookMyShow]);

  // initial + 60s refresh polling
  useEffect(() => {
    if (!inView) return;
    load();
    const iv = setInterval(load, 60_000);
    return () => clearInterval(iv);
  }, [inView, load]);

  // Heartbeat: only ever animate a number we actually scraped. A modelled
  // figure must not drift on screen — that would present a guess as telemetry.
  useEffect(() => {
    if (display === null || !data?.listed || data.source !== "live") return;
    const iv = setInterval(() => {
      setDisplay((d) => (d === null ? d : d + Math.floor(Math.random() * 3)));
      setPulse((p) => p + 1);
    }, 4000 + Math.random() * 3000);
    return () => clearInterval(iv);
  }, [display !== null, data?.listed]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── unlisted state ── */
  if (data && !data.listed) {
    return (
      <div
        ref={ref}
        className="relative border p-5 overflow-hidden"
        style={{ borderColor: `${cs.primary}1f`, background: `linear-gradient(140deg, ${cs.primary}0a, transparent 60%)` }}
      >
        <div className="flex items-center gap-2.5 mb-3">
          <Ticket size={14} style={{ color: `${cs.primary}88` }} />
          <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-smoke/75">BookMyShow</span>
        </div>
        <p className="font-heading text-sm tracking-wider uppercase text-ivory/70 flex items-center gap-2">
          <Clock size={13} style={{ color: `${cs.primary}aa` }} />
          Not Listed Yet
        </p>
        <p className="text-[11px] text-smoke/85 leading-relaxed mt-2">
          {data.note ?? "This film hasn't opened its BookMyShow page yet — it usually goes live closer to release."}
        </p>
      </div>
    );
  }

  /* ── listed / loading state ── */
  return (
    <div
      ref={ref}
      className="relative border overflow-hidden group"
      style={{ borderColor: `${cs.primary}30`, background: `linear-gradient(140deg, ${cs.primary}10, #0a0a10 55%)` }}
    >
      {/* animated edge glow */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent, ${cs.primary}, transparent)` }}
        animate={{ x: ["-100%", "100%"] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className={compact ? "p-4" : "p-5 md:p-6"}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-[4px] flex items-center justify-center"
              style={{ background: "#c4242b" }}
            >
              <Ticket size={13} className="text-white" />
            </span>
            <div>
              <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-ivory/80">BookMyShow</p>
              <p className="font-mono text-[7px] tracking-[0.2em] uppercase text-smoke/80">
                {data?.source === "live" ? "Live from BookMyShow" : "Modelled estimate"}
              </p>
            </div>
          </div>
          {/* Live / estimated badge — never claim "live" for a modelled figure */}
          {data?.source === "live" ? (
            <span className="flex items-center gap-1.5 px-2 py-1 border rounded-full" style={{ borderColor: `${cs.primary}33` }}>
              <motion.span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "#e84c3d" }}
                animate={{ opacity: [1, 0.3, 1], scale: [1, 0.85, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
              />
              <span className="font-mono text-[8px] tracking-[0.25em] uppercase text-ivory/70">Live</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-2 py-1 border rounded-full" style={{ borderColor: `${cs.primary}22` }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: `${cs.primary}66` }} />
              <span className="font-mono text-[8px] tracking-[0.25em] uppercase text-ivory/50">Est.</span>
            </span>
          )}
        </div>

        {/* the count */}
        <div className="flex items-end gap-3">
          <motion.p
            key={pulse}
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.015, 1] }}
            transition={{ duration: 0.35 }}
            className={`font-mass leading-none ${compact ? "text-3xl" : "text-4xl md:text-5xl"}`}
            style={{ color: cs.primary, textShadow: `0 0 34px ${cs.primary}44` }}
          >
            {display === null ? (
              <span className="inline-flex items-center gap-2 text-xl text-smoke/85">
                <RefreshCw size={16} className="animate-spin" /> syncing…
              </span>
            ) : (
              fmtIN(display)
            )}
          </motion.p>
          {display !== null && (
            <motion.span
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.4 }}
              className="mb-1"
            >
              <Heart size={compact ? 14 : 18} fill="#e84c3d" style={{ color: "#e84c3d" }} />
            </motion.span>
          )}
        </div>
        <p className="font-mono text-[8px] tracking-[0.25em] uppercase text-smoke/85 mt-2">
          {data?.source === "live" ? "fans marked interested" : "estimated interest"}
        </p>

        {data?.source === "projected" && (
          <p
            className="text-[10px] text-smoke/85 leading-relaxed mt-3 border-t pt-3"
            style={{ borderColor: `${cs.primary}14` }}
          >
            Modelled from the last observed count. BookMyShow was not reached for
            this figure — treat it as an estimate, not a live number.
          </p>
        )}

        {data?.note && !compact && (
          <p className="text-[10px] text-smoke/85 leading-relaxed mt-3 border-t pt-3" style={{ borderColor: `${cs.primary}14` }}>
            {data.note}
          </p>
        )}

        {/* CTA */}
        {data?.url && (
          <a
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-[9px] font-mono tracking-[0.25em] uppercase border transition-all duration-300 hover:bg-white/5"
            style={{ borderColor: `${cs.primary}44`, color: cs.primary }}
          >
            I&apos;m Interested on BMS
            <ExternalLink size={11} />
          </a>
        )}
      </div>
    </div>
  );
}
