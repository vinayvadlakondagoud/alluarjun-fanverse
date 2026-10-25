import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Anton } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import CursorGlow from "@/components/CursorGlow";
import GoldScanline from "@/components/GoldScanline";
import Preloader from "@/components/Preloader";
import MobileSidebar from "@/components/MobileSidebar";
import SectionNav from "@/components/SectionNav";
import MotionProvider from "@/components/MotionProvider";
import PageTransition from "@/components/PageTransition";
import WebVitals from "@/components/WebVitals";
import {
  SITE_URL,
  SITE_NAME,
  SITE_TITLE,
  SITE_DESCRIPTION,
  SITE_DESCRIPTION_SHORT,
} from "@/lib/site";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const anton = Anton({
  variable: "--font-mass",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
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
  sameAs: ["https://www.instagram.com/alluarjunofficial/"],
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
      className={`${inter.variable} ${anton.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-obsidian text-ivory film-grain">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[99999] focus:px-4 focus:py-2 focus:bg-obsidian focus:text-gold focus:border focus:border-gold/60 focus:font-mono focus:text-xs focus:tracking-widest focus:uppercase"
        >
          Skip to content
        </a>
        <Preloader />
        <CustomCursor />
        <CursorGlow />
        <GoldScanline />
        <MobileSidebar />
        <SectionNav />
        <Navbar />
        <MotionProvider><PageTransition>{children}</PageTransition></MotionProvider>
        <Footer />
        <WebVitals />
      </body>
    </html>
  );
}
