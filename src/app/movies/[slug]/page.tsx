import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMovieBySlug, movies, type MovieData } from "../data";
import MoviePageClient from "./MoviePageClient";
import { SITE_URL, SITE_NAME } from "@/lib/site";

/**
 * Only slugs built at build time exist. Without this, an unknown slug still
 * rendered (and streamed) a shell before `notFound()` ran, so the server
 * answered 200 with a "not found" body — a soft 404 that search engines index.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return movies.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const movie = getMovieBySlug(slug);
  if (!movie) return { title: "Movie Not Found" };
  return {
    title: `${movie.title} — Allu Arjun | Upcoming Film`,
    description: movie.synopsis.slice(0, 160),
    alternates: {
      canonical: `/movies/${slug}`,
    },
    openGraph: {
      title: `${movie.title} — Allu Arjun | Upcoming Film`,
      description: movie.synopsis.slice(0, 160),
      type: "video.movie",
      url: `/movies/${slug}`,
      siteName: SITE_NAME,
      ...(movie.posterImage ? { images: [{ url: movie.posterImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${movie.title} — Allu Arjun`,
      description: movie.synopsis.slice(0, 160),
      ...(movie.posterImage ? { images: [movie.posterImage] } : {}),
    },
  };
}

/** Schema.org Movie structured data for rich results in search. */
function buildMovieJsonLd(movie: MovieData, slug: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    url: `${SITE_URL}/movies/${slug}`,
    description: movie.synopsis,
    genre: movie.genre,
    inLanguage: movie.language,
    ...(movie.releaseDate ? { datePublished: movie.releaseDate } : {}),
    ...(movie.posterImage ? { image: `${SITE_URL}${movie.posterImage}` } : {}),
    director: { "@type": "Person", name: movie.director },
    musicBy: { "@type": "Person", name: movie.music },
    actor: movie.cast.map((name) => ({ "@type": "Person", name })),
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/movies/${slug}` },
  };
}

export default async function MoviePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const movie = getMovieBySlug(slug);
  if (!movie) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildMovieJsonLd(movie, slug)).replace(/</g, "\\u003c") }}
      />
      <main id="main-content">
        <h1 className="sr-only">
          {movie.title} — Allu Arjun upcoming film
        </h1>
        <MoviePageClient movie={movie} />
      </main>
    </>
  );
}
