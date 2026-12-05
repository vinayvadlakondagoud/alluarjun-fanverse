import { films, getFilmBySlug } from "@/data/films";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import FilmDetailClient from "./FilmDetailClient";
import { SITE_NAME } from "@/lib/site";

/**
 * Only slugs built at build time exist. Without this, an unknown slug still
 * rendered (and streamed) a shell before `notFound()` ran, so the server
 * answered 200 with a "not found" body — a soft 404 that search engines index.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return films.map((film) => ({
    slug: film.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilmBySlug(slug);

  if (!film) {
    return { title: "Film Not Found" };
  }

  return {
    title: `${film.title} (${film.year}) — Allu Arjun Filmography`,
    description:
      film.synopsis ||
      `${film.title} is a ${film.year} Indian film starring Allu Arjun, directed by ${film.director}.`,
    alternates: { canonical: `/filmography/${slug}` },
    openGraph: {
      title: `${film.title} (${film.year}) — Allu Arjun`,
      description:
        film.synopsis ||
        `${film.title} is a ${film.year} Indian film starring Allu Arjun.`,
      url: `/filmography/${slug}`,
      siteName: SITE_NAME,
      type: "article",
    },
  };
}

export default async function FilmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const film = getFilmBySlug(slug);

  if (!film) {
    notFound();
  }

  return <FilmDetailClient film={film} />;
}
