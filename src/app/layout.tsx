import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Oswald, JetBrains_Mono, Anton } from "next/font/google";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor";
import Preloader from "@/components/Preloader";
import MobileSidebar from "@/components/MobileSidebar";
import SectionNav from "@/components/SectionNav";
import MotionProvider from "@/components/MotionProvider";
import SmoothScroll from "@/components/SmoothScroll";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
  // Only the weights actually used in the UI (regular, semibold, bold)
  weight: ["400", "600", "700"],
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
  metadataBase: new URL("https://alluarjun.com"),
  title: "ALLU ARJUN — The Icon Star | Fan Tribute",
  description:
    "A fan tribute to Allu Arjun — India's Icon Star. Explore his cinematic journey, 22 films, National Film Award, and legacy in Indian cinema.",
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
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ALLU ARJUN — The Icon Star | Fan Tribute",
    description:
      "Explore the cinematic legacy of Allu Arjun, the Icon Star of Indian cinema. 22+ films. 50+ awards. 1 National Award. A fan-made tribute.",
    type: "website",
    siteName: "Allu Arjun — The Icon Star (Fan Tribute)",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "ALLU ARJUN — The Icon Star | Fan Tribute",
    description:
      "Explore the cinematic legacy of Allu Arjun, the Icon Star of Indian cinema. 22+ films. 50+ awards. 1 National Award.",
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
  url: "https://alluarjun.com",
  sameAs: [
    "https://www.instagram.com/alluarjunofficial/",
  ],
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
      className={`${inter.variable} ${playfair.variable} ${oswald.variable} ${anton.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <head>
        {/* Set theme class before first paint to avoid a dark→light flash */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.add('light-theme')}catch(e){}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-obsidian text-ivory">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[99999] focus:px-4 focus:py-2 focus:bg-obsidian focus:text-gold focus:border focus:border-gold/60 focus:font-mono focus:text-xs focus:tracking-widest focus:uppercase"
        >
          Skip to content
        </a>
        <Preloader />
        <SmoothScroll />
        <CustomCursor />
        <MobileSidebar />
        <SectionNav />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
