import type { Metadata } from "next";
import UpdatesHub from "@/components/UpdatesHub";
import { pageMetadata } from "@/lib/metadata";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { updatesByDate } from "@/data/updates";

export const metadata: Metadata = pageMetadata({
  title: "Allu Arjun News & Updates — A Dated, Sourced Archive",
  description:
    "Every reported Allu Arjun update — Raaka, AA23, Pushpa 3 and the awards run — dated and credited to the outlet that ran it. No rumours and no invented release dates.",
  path: "/fan-pulse",
});

/**
 * `CollectionPage` + `ItemList` tells a crawler that this is an index of
 * articles rather than one long article, and gives it the canonical URL for
 * every entry without having to follow the rendered links.
 */
function buildJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Allu Arjun News & Updates",
    url: `${SITE_URL}/fan-pulse`,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: updatesByDate.length,
      itemListElement: updatesByDate.map((update, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}/fan-pulse/${update.slug}`,
        name: update.title,
      })),
    },
  };
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildJsonLd()).replace(/</g, "\\u003c"),
        }}
      />
      <main id="main-content" className="min-h-screen bg-obsidian text-ivory">
        <UpdatesHub />
      </main>
    </>
  );
}
