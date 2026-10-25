import type { MetadataRoute } from "next";
import { SITE_NAME, FILM_COUNT } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "AA Tribute",
    description: `A fan tribute to Allu Arjun — India's Icon Star. ${FILM_COUNT} films, 50+ awards, 1 National Award.`,
    start_url: "/",
    display: "standalone",
    background_color: "#050508",
    theme_color: "#d4a843",
    orientation: "any",
    categories: ["entertainment", "movies"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
