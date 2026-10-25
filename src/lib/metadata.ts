import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./site";

interface PageMetadataInput {
  title: string;
  description: string;
  /** Route path, e.g. "/about". Resolved against metadataBase. */
  path: `/${string}`;
}

/**
 * Builds a complete per-route Metadata object.
 *
 * Next.js replaces nested `openGraph` / `twitter` objects wholesale rather
 * than deep-merging them, so a page-level export has to repeat every field it
 * wants to keep. This helper keeps each route's metadata file to one call and
 * guarantees a self-referencing canonical — the root layout no longer sets a
 * global canonical, which previously made every route claim to be "/".
 */
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export { SITE_URL };
