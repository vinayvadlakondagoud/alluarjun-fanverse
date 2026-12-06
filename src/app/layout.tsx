import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { HeaderProvider } from "@/components/HeaderProvider";
import MobileSidebar from "@/components/MobileSidebar";
import DesktopChrome from "@/components/DesktopChrome";
import PageTransition from "@/components/PageTransition";
import WebVitals from "@/components/WebVitals";
import {
  SITE_URL,
  SITE_NAME,
  SITE_TITLE,
  SITE_DESCRIPTION,
  SITE_DESCRIPTION_SHORT,
} from "@/lib/site";
import { SOCIAL_URLS } from "@/lib/social";

/**
 * Self-hosted latin subsets, not `next/font/google`.
 *
 * `next/font/google` emits a `@font-face` for every unicode-range subset the
 * family ships — seven for Inter, three for Anton. Only the latin ones are
 * preloaded, but the rest are still available to the font matcher, and the
 * rupee sign (`₹`, U+20B9) sits in latin-ext's `U+20AD–20C0` block. Six `₹`
 * glyphs rendered in Inter or Anton therefore pulled 106 KB gzip of
 * Cyrillic/Greek/Vietnamese/Latin-Extended glyphs the site never uses.
 *
 * These two files are the latin subsets themselves (~60 KB total). With no
 * `unicode-range` declared, `₹` resolves inside the family, finds no glyph,
 * and falls through to `system-ui` in the stack below — which is exactly what
 * the other 58 rupee signs on the site already do, so nothing changes visually.
 */
const inter = localFont({
  src: "../fonts/inter-latin-var.woff2",
  variable: "--font-body",
  display: "swap",
  weight: "100 900",
});

const anton = localFont({
  src: "../fonts/anton-latin-400.woff2",
  variable: "--font-mass",
  display: "swap",
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Allu Arjun",
    "Icon Star",
    "Stylish Star",
    "Pan India Star",
    "Bunny",
    "Tollywood",
    "Telugu Cinema",
    "Pushpa",
    "Indian Cinema",
    "Allu Arjun Movies",
    "National Film Award",
  ],
  // NOTE: no `alternates.canonical` here on purpose. A global canonical makes
  // every route that doesn't override it claim to be the homepage, which
  // de-indexes the rest of the site. Each route sets its own via
  // `pageMetadata()` in `src/lib/metadata.ts`.
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION_SHORT,
    type: "website",
    siteName: SITE_NAME,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION_SHORT,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Allu Arjun",
  },
};

export const viewport: Viewport = {
  themeColor: "#d4a843",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Allu Arjun",
  alternateName: ["Icon Star", "Stylish Star", "Bunny"],
  description:
    "Allu Arjun is an Indian actor and producer who works predominantly in Telugu cinema. He is referred to as the Icon Star.",
  birthDate: "1982-04-08",
  birthPlace: "Chennai, Tamil Nadu, India",
  nationality: "Indian",
  occupation: ["Actor", "Producer"],
  knownFor: [
    { "@type": "Movie", name: "Pushpa: The Rise" },
    { "@type": "Movie", name: "Pushpa 2: The Rule" },
    { "@type": "Movie", name: "Arya" },
    { "@type": "Movie", name: "Ala Vaikunthapurramuloo" },
  ],
  award: [
    "National Film Award for Best Actor",
    "Filmfare Award for Best Actor – Telugu",
  ],
  url: SITE_URL,
  sameAs: SOCIAL_URLS,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${anton.variable} antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-screen bg-obsidian text-ivory film-grain">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[99999] focus:px-4 focus:py-2 focus:bg-obsidian focus:text-gold focus:border focus:border-gold/60 focus:font-mono focus:text-xs focus:tracking-widest focus:uppercase"
        >
          Skip to content
        </a>
        <DesktopChrome />
        <HeaderProvider>
          <MobileSidebar />
          <Navbar />
        </HeaderProvider>
        <PageTransition>{children}</PageTransition>
        <Footer />
        <WebVitals />
      </body>
    </html>
  );
}
