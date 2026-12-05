"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Film,
  Megaphone,
  Search,
  Trophy,
  X,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  UPDATES_LAST_VERIFIED,
  formatIsoDate,
  formatUpdateDate,
  groupByYear,
  updates,
  updatesByDate,
  type Update,
  type UpdateCategory,
} from "@/data/updates";
import { SOCIAL_PROFILES } from "@/lib/social";

/**
 * The archive index.
 *
 * Deliberately static in its motion: content that fades in on scroll is content
 * a visitor can miss, and an archive is the last place to hide a record behind
 * an animation. Only the hover states animate.
 *
 * Data comes from `src/data/updates.ts` rather than props, so the module is
 * bundled once for the filter logic instead of being serialised into the RSC
 * payload as well.
 */

const CATEGORY_ICON: Record<UpdateCategory, typeof Film> = {
  production: Film,
  announcements: Megaphone,
  awards: Trophy,
};

type Filter = UpdateCategory | "all";

function matches(update: Update, query: string): boolean {
  const haystack = `${update.title} ${update.summary} ${update.tag} ${update.source.name}`.toLowerCase();
  return haystack.includes(query);
}

/* ── Lead card ───────────────────────────────────────────────────────── */

function LeadCard({ update }: { update: Update }) {
  const Icon = CATEGORY_ICON[update.category];
  return (
    <Link
      href={`/fan-pulse/${update.slug}`}
      className="group relative block border border-gold/20 bg-charcoal/30 transition-colors duration-300 hover:border-gold/45 hover:bg-charcoal/50"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      <div className="p-6 md:p-8">
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 border border-gold/30 bg-gold/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
            Latest
          </span>
          <span className="border border-charcoal bg-obsidian/60 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-smoke">
            {update.tag}
          </span>
          <time
            dateTime={update.date}
            className="font-mono text-[11px] tracking-wide text-smoke"
          >
            {formatUpdateDate(update)}
          </time>
        </div>

        <div className="flex items-start gap-4">
          <span className="mt-0.5 hidden h-11 w-11 shrink-0 items-center justify-center border border-gold/25 bg-gold/5 sm:flex">
            <Icon size={18} className="text-gold/80" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-xl uppercase leading-tight tracking-wide text-ivory transition-colors duration-300 group-hover:text-gold md:text-2xl">
              {update.title}
            </h2>
            <p className="mt-3 max-w-3xl font-body text-sm leading-relaxed text-smoke/90 md:text-[15px]">
              {update.summary}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-charcoal pt-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke/90">
            Reported by {update.source.name}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80 transition-colors group-hover:text-gold">
            Read the entry
            <ArrowRight size={11} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ── Archive card ────────────────────────────────────────────────────── */

function ArchiveCard({ update }: { update: Update }) {
  const Icon = CATEGORY_ICON[update.category];
  return (
    <Link
      href={`/fan-pulse/${update.slug}`}
      className="group flex h-full flex-col border border-charcoal bg-obsidian/40 p-5 transition-colors duration-300 hover:border-gold/25 hover:bg-charcoal/30"
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold/80">
          <Icon size={11} aria-hidden="true" />
          {CATEGORY_LABELS[update.category]}
        </span>
        <span className="h-2.5 w-px bg-charcoal" aria-hidden="true" />
        <time
          dateTime={update.date}
          className="font-mono text-[10px] tracking-wide text-smoke/90"
        >
          {formatUpdateDate(update)}
        </time>
      </div>

      <h3 className="font-heading text-sm uppercase leading-snug tracking-wide text-ivory transition-colors duration-300 group-hover:text-gold">
        {update.title}
      </h3>
      <p className="mt-2 line-clamp-3 flex-1 font-body text-[13px] leading-relaxed text-smoke/90">
        {update.summary}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-charcoal/70 pt-3">
        <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-smoke/90">
          {update.source.name}
        </span>
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-gold/70 transition-colors group-hover:text-gold">
          Read
        </span>
      </div>
    </Link>
  );
}

/* ── Hub ─────────────────────────────────────────────────────────────── */

export default function UpdatesHub() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const base: Record<Filter, number> = {
      all: updates.length,
      production: 0,
      announcements: 0,
      awards: 0,
    };
    for (const update of updates) base[update.category] += 1;
    return base;
  }, []);

  const normalisedQuery = query.trim().toLowerCase();
  const isFiltering = filter !== "all" || normalisedQuery !== "";

  const visible = useMemo(() => {
    return updatesByDate.filter(
      (update) =>
        (filter === "all" || update.category === filter) &&
        (normalisedQuery === "" || matches(update, normalisedQuery))
    );
  }, [filter, normalisedQuery]);

  // The lead card only appears on the unfiltered view: when someone is
  // searching, a pinned "latest" is just one more result in the way.
  const lead = isFiltering ? undefined : visible[0];
  const rest = lead ? visible.slice(1) : visible;
  const years = useMemo(() => groupByYear(rest), [rest]);

  const reset = () => {
    setFilter("all");
    setQuery("");
  };

  return (
    <section className="relative overflow-hidden bg-onyx bg-grain pb-20 pt-28 md:pb-28 md:pt-36">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/25 to-transparent" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-10">
        {/* Header */}
        <header className="animate-[slide-up_0.55s_cubic-bezier(0.16,1,0.3,1)_both] text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.5em] text-gold/85">
            Update Archive
          </p>
          <h1 className="mt-4 font-mass text-5xl uppercase tracking-wide text-ivory text-embossed md:text-7xl lg:text-8xl">
            NEWS &amp; <span className="text-gradient-gold glow-gold-text">UPDATES</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl font-body text-sm leading-relaxed text-smoke md:text-[15px]">
            Every reported milestone, dated and credited to the outlet that ran
            it. No rumours, no engagement counts, no release dates nobody
            announced.
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-smoke/90">
            {updates.length} entries · last checked {formatIsoDate(UPDATES_LAST_VERIFIED)}
          </p>
        </header>

        {/* Controls */}
        <div className="mt-12 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div
            role="group"
            aria-label="Filter updates by category"
            className="flex flex-wrap gap-2"
          >
            {(["all", ...CATEGORY_ORDER] as Filter[]).map((key) => {
              const active = filter === key;
              const Icon = key === "all" ? null : CATEGORY_ICON[key];
              return (
                <button
                  key={key}
                  type="button"
                  // A pressed chip toggles back to "all". `aria-pressed` is a
                  // toggle state, so a chip that can never unpress itself would
                  // misdescribe what the button does.
                  onClick={() => setFilter(key === "all" || active ? "all" : key)}
                  aria-pressed={active}
                  className={`inline-flex min-h-11 items-center gap-2 border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-300 ${
                    active
                      ? "border-gold bg-gold/10 text-gold"
                      : "border-charcoal text-smoke hover:border-gold/25 hover:text-ivory"
                  }`}
                >
                  {Icon ? <Icon size={11} aria-hidden="true" /> : null}
                  {key === "all" ? "All updates" : CATEGORY_LABELS[key]}
                  <span className={active ? "text-gold/70" : "text-smoke/70"}>
                    {counts[key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <label htmlFor="update-search" className="sr-only">
              Search updates
            </label>
            <Search
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-smoke/80"
            />
            <input
              id="update-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search titles and films"
              autoComplete="off"
              className="min-h-11 w-full border border-charcoal bg-obsidian/60 pl-9 pr-10 font-mono text-[12px] text-ivory placeholder:text-smoke/80 focus:border-gold/50 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query !== "" && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-smoke transition-colors hover:text-gold"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Result count — announced, not just painted */}
        <p
          aria-live="polite"
          className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-smoke/80"
        >
          {isFiltering
            ? `${visible.length} of ${updates.length} updates match`
            : `Showing all ${updates.length} updates`}
        </p>

        {/* Lead */}
        {lead && (
          <div className="mt-6">
            <LeadCard update={lead} />
          </div>
        )}

        {/* Year groups */}
        {years.length > 0 ? (
          <div className="mt-10 space-y-12">
            {years.map(({ year, items }) => (
              <section key={year} aria-labelledby={`year-${year}`}>
                <div className="mb-5 flex items-center gap-4">
                  <h2
                    id={`year-${year}`}
                    className="font-mass text-2xl tracking-wide text-ivory/85"
                  >
                    {year}
                  </h2>
                  <span className="h-px flex-1 bg-gradient-to-r from-charcoal via-charcoal/60 to-transparent" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-smoke/80">
                    {items.length} {items.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {items.map((update) => (
                    <ArchiveCard key={update.slug} update={update} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-dashed border-charcoal bg-obsidian/40 px-6 py-14 text-center">
            <p className="font-heading text-lg uppercase tracking-wide text-ivory">
              No updates match that
            </p>
            <p className="mx-auto mt-2 max-w-md font-body text-sm leading-relaxed text-smoke">
              The archive holds {updates.length} entries. Try a different film
              name, or clear the filters to see everything.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 inline-flex min-h-11 items-center gap-2 border border-gold/40 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-gold transition-colors hover:bg-gold/10"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Editorial policy */}
        <aside className="mt-16 border-t border-charcoal pt-8">
          <h2 className="font-heading text-sm uppercase tracking-[0.2em] text-ivory/80">
            How this archive works
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              "Every entry names the outlet that reported it and the date it ran.",
              "Nothing here comes from comment threads, fan edits or unattributed rumour.",
              "Where a report gave only a month, the entry says the month — not a made-up day.",
              "Release dates appear only when the makers have announced one.",
            ].map((rule) => (
              <li
                key={rule}
                className="flex gap-2.5 font-body text-[13px] leading-relaxed text-smoke"
              >
                <span
                  aria-hidden="true"
                  className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-gold/70"
                />
                {rule}
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-3xl font-body text-[12px] leading-relaxed text-smoke/80">
            Some links point at the publishing outlet&rsquo;s front page rather
            than the original article, where a stable article URL was not
            recorded. Those entries say so on the entry page.
          </p>
        </aside>

        {/* Official channels */}
        <section aria-labelledby="official-channels" className="mt-12">
          <div className="mb-5 flex items-center gap-4">
            <h2
              id="official-channels"
              className="font-mono text-[10px] uppercase tracking-[0.3em] text-smoke/90"
            >
              Official channels
            </h2>
            <span className="h-px flex-1 bg-gradient-to-r from-charcoal to-transparent" />
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SOCIAL_PROFILES.map((profile) => (
              <li key={profile.platform}>
                <a
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-11 items-center justify-between gap-3 border border-charcoal bg-charcoal/20 px-4 py-3 transition-colors duration-300 hover:border-gold/30"
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-smoke/80">
                      {profile.platform}
                    </span>
                    <span className="block truncate font-mono text-[12px] text-ivory">
                      {profile.handle}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                    className="shrink-0 text-smoke/70 transition-colors group-hover:text-gold"
                  />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
