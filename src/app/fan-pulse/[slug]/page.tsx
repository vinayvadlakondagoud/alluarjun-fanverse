import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Film as FilmIcon,
  Megaphone,
  Trophy,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  UPDATES_LAST_VERIFIED,
  formatIsoDate,
  formatUpdateDate,
  getNeighbours,
  getRelatedUpdates,
  getUpdate,
  updates,
  type Update,
} from "@/data/updates";
import { getMovieBySlug } from "@/app/movies/data";
import { films } from "@/data/films";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * One archived update.
 *
 * Server-rendered with no client JavaScript: it is an article, and articles
 * should read instantly. The only interactive things on the page are links.
 */

const CATEGORY_ICON = {
  production: FilmIcon,
  announcements: Megaphone,
  awards: Trophy,
} as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return updates.map((update) => ({ slug: update.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const update = getUpdate(slug);
  if (!update) return { title: "Update not found" };

  const description = update.summary.slice(0, 158);

  return {
    title: `${update.title} | Allu Arjun Updates`,
    description,
    alternates: { canonical: `/fan-pulse/${slug}` },
    openGraph: {
      title: update.title,
      description,
      type: "article",
      url: `/fan-pulse/${slug}`,
      siteName: SITE_NAME,
      publishedTime: update.date,
    },
    twitter: {
      card: "summary_large_image",
      title: update.title,
      description,
    },
  };
}

/** The film this entry is about, normalised across the two film data sources. */
function resolveFilm(update: Update) {
  if (update.film) {
    const movie = getMovieBySlug(update.film);
    if (movie) {
      return {
        href: `/movies/${movie.slug}`,
        label: "Upcoming film",
        title: movie.title,
        poster: movie.posterImage,
        lines: [
          ["Director", movie.director],
          ["Status", movie.status],
          ["Release", movie.releaseWindow ?? "TBA"],
        ] as const,
      };
    }
  }
  if (update.filmography) {
    const film = films.find((entry) => entry.slug === update.filmography);
    if (film) {
      return {
        href: `/filmography/${film.slug}`,
        label: "From the filmography",
        title: film.title,
        poster: film.poster,
        lines: [
          ["Year", String(film.year)],
          ["Director", film.director],
          ["Role", film.role],
        ] as const,
      };
    }
  }
  return null;
}

function buildJsonLd(update: Update) {
  const url = `${SITE_URL}/fan-pulse/${update.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: update.title,
    description: update.summary,
    datePublished: update.date,
    dateModified: update.date,
    articleSection: CATEGORY_LABELS[update.category],
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isAccessibleForFree: true,
    // The prose is this site's summary; the outlet is the source being cited.
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    citation: {
      "@type": "CreativeWork",
      name: update.source.name,
      url: update.source.url,
    },
  };
}

export default async function UpdatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const update = getUpdate(slug);
  if (!update) notFound();

  const Icon = CATEGORY_ICON[update.category];
  const film = resolveFilm(update);
  const related = getRelatedUpdates(slug, 3);
  const { newer, older } = getNeighbours(slug);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildJsonLd(update)).replace(/</g, "\\u003c"),
        }}
      />

      <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
        <div className="mx-auto max-w-3xl px-5 pb-20 pt-28 sm:px-6 md:pt-36">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-smoke/90">
              <li>
                <Link href="/" className="transition-colors hover:text-gold">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-smoke/70">
                /
              </li>
              <li>
                <Link href="/fan-pulse" className="transition-colors hover:text-gold">
                  Updates
                </Link>
              </li>
              <li aria-hidden="true" className="text-smoke/70">
                /
              </li>
              <li aria-current="page" className="text-ivory/70">
                {formatUpdateDate(update)}
              </li>
            </ol>
          </nav>

          <article className="mt-8">
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 border border-gold/30 bg-gold/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-gold">
                <Icon size={11} aria-hidden="true" />
                {CATEGORY_LABELS[update.category]}
              </span>
              <span className="border border-charcoal bg-charcoal/30 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-smoke">
                {update.tag}
              </span>
              <time
                dateTime={update.date}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wide text-smoke"
              >
                <CalendarDays size={11} aria-hidden="true" />
                {formatUpdateDate(update)}
              </time>
            </div>

            <h1 className="mt-5 font-heading text-3xl uppercase leading-[1.1] tracking-wide text-ivory md:text-4xl lg:text-[2.75rem]">
              {update.title}
            </h1>

            <p className="mt-5 border-l-2 border-gold/40 pl-4 font-body text-base leading-relaxed text-ivory/85 md:text-lg">
              {update.summary}
            </p>

            {update.context && update.context.length > 0 && (
              <div className="mt-8 space-y-4">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold/80">
                  Context
                </h2>
                {update.context.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="font-body text-[15px] leading-relaxed text-smoke"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            )}

            {/* Film card */}
            {film && (
              <Link
                href={film.href}
                className="group mt-10 flex gap-4 border border-charcoal bg-charcoal/20 p-4 transition-colors duration-300 hover:border-gold/30"
              >
                {film.poster && (
                  <Image
                    src={film.poster}
                    alt=""
                    width={72}
                    height={104}
                    sizes="72px"
                    className="h-[104px] w-[72px] shrink-0 object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-smoke/85">
                    {film.label}
                  </p>
                  <p className="mt-1 font-heading text-base uppercase tracking-wide text-ivory transition-colors group-hover:text-gold">
                    {film.title}
                  </p>
                  <dl className="mt-2 space-y-0.5">
                    {film.lines.map(([label, value]) => (
                      <div key={label} className="flex gap-2 font-mono text-[10px]">
                        <dt className="text-smoke/90">{label}</dt>
                        <dd className="text-ivory/75">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="ml-auto shrink-0 self-start text-smoke/90 transition-colors group-hover:text-gold"
                />
              </Link>
            )}

            {/* Source */}
            <section
              aria-labelledby="source-heading"
              className="mt-10 border border-gold/20 bg-charcoal/25 p-5"
            >
              <h2
                id="source-heading"
                className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold/85"
              >
                Source
              </h2>
              <p className="mt-3 font-body text-[14px] leading-relaxed text-smoke">
                Reported by{" "}
                <span className="text-ivory">{update.source.name}</span> on{" "}
                <time dateTime={update.date} className="text-ivory/80">
                  {formatUpdateDate(update)}
                </time>
                .
              </p>
              <a
                href={update.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center gap-2 border border-gold/35 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-gold transition-colors hover:bg-gold/10"
              >
                Visit {update.source.name}
                <ArrowUpRight size={12} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              {!update.source.exact && (
                <p className="mt-3 font-body text-[11px] leading-relaxed text-smoke/90">
                  This link points at the outlet&rsquo;s front page. The original
                  article URL was not recorded when this entry was written.
                </p>
              )}
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-smoke/90">
                Archive last checked {formatIsoDate(UPDATES_LAST_VERIFIED)}
              </p>
            </section>

            {/* Prev / next */}
            <nav
              aria-label="More updates"
              className="mt-10 grid grid-cols-1 gap-3 border-t border-charcoal pt-6 sm:grid-cols-2"
            >
              {newer ? (
                <Link
                  href={`/fan-pulse/${newer.slug}`}
                  className={`group flex flex-col gap-1 border border-charcoal p-4 transition-colors hover:border-gold/25 ${
                    // The oldest entry has no "older" neighbour: span the row.
                    older ? "" : "sm:col-span-2"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-smoke/85">
                    <ArrowLeft size={10} aria-hidden="true" />
                    Newer
                  </span>
                  <span className="line-clamp-2 font-heading text-[13px] uppercase leading-snug tracking-wide text-ivory/85 transition-colors group-hover:text-gold">
                    {newer.title}
                  </span>
                </Link>
              ) : null}
              {older && (
                <Link
                  href={`/fan-pulse/${older.slug}`}
                  className={`group flex flex-col gap-1 border border-charcoal p-4 transition-colors hover:border-gold/25 ${
                    // The newest entry has no "newer" neighbour: span the row
                    // instead of leaving half the grid empty and the single
                    // card stranded on the right.
                    newer ? "text-right" : "sm:col-span-2"
                  }`}
                >
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-smoke/85 ${
                      newer ? "justify-end" : ""
                    }`}
                  >
                    Older
                    <ArrowRight size={10} aria-hidden="true" />
                  </span>
                  <span className="line-clamp-2 font-heading text-[13px] uppercase leading-snug tracking-wide text-ivory/85 transition-colors group-hover:text-gold">
                    {older.title}
                  </span>
                </Link>
              )}
            </nav>
          </article>

          <Link
            href="/fan-pulse"
            className="mt-10 inline-flex min-h-11 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-smoke transition-colors hover:text-gold"
          >
            <ArrowLeft size={12} aria-hidden="true" />
            Back to the archive
          </Link>

          {/* Related */}
          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="mt-14">
              <div className="mb-5 flex items-center gap-4">
                <h2
                  id="related-heading"
                  className="font-mono text-[10px] uppercase tracking-[0.3em] text-smoke/90"
                >
                  More from the archive
                </h2>
                <span className="h-px flex-1 bg-gradient-to-r from-charcoal to-transparent" />
              </div>
              <ul className="grid grid-cols-1 gap-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/fan-pulse/${item.slug}`}
                      className="group flex flex-col gap-1 border border-charcoal bg-obsidian/40 p-4 transition-colors hover:border-gold/25 hover:bg-charcoal/25"
                    >
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-smoke/85">
                        {formatUpdateDate(item)} · {item.tag}
                      </span>
                      <span className="font-heading text-sm uppercase leading-snug tracking-wide text-ivory transition-colors group-hover:text-gold">
                        {item.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
