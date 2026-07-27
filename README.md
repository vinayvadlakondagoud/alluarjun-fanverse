<div align="center">

# ALLU ARJUN — FANVERSE

### A cinematic fan tribute to India's Icon Star

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-black?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion)
[![License](https://img.shields.io/badge/License-CC%20BY--NC%204.0-red?style=for-the-badge)](https://creativecommons.org/licenses/by-nc/4.0/)

---

A fully interactive, premium-grade tribute website celebrating the career and legacy of Allu Arjun — Telugu cinema's Icon Star. Built with Next.js 16, WebGL 3D graphics, and cinematic UI/UX design.

**[Live Demo →](https://alluarjun-fanverse.vercel.app)**

</div>

---

## Features

### Core Experience
- **WebGL 3D Hero** — Extruded "ALLU ARJUN" typography rendered in real-time Three.js with ember particles, perspective floor grid, and mouse-tracked parallax
- **Cinematic Preloader** — Gold sweep intro with letter-by-letter reveal animation
- **Dynamic Title Cycler** — Rotating screen names (Pushpa Raj, Bantu, Lucky, Arya) with per-character colour grading
- **Dark / Light Theme** — Persistent theme toggle with inline hydration script to prevent flash

### Content Sections
| Section | What's Inside |
|---|---|
| **Name Wall** | 5 identity cards — Actor, Dancer, Pan-Indian Star, NFA Winner, Style Icon |
| **About** | Dramatic narrative biography with key facts grid |
| **Upcoming** | 5 projects (Raaka, AA23, AA24, AA25, Pushpa 3) with real thumbnail images |
| **Filmography Vault** | All 22 films with real poster images, 3D tilt cards, genre filters, and detail modals |
| **Box Office Tracker** | Inflation-adjusted lifetime gross for 11 tracked films with animated counters, bar fills, and verdict badges |
| **Interview Quotes** | 9 paraphrased quotes carousel with auto-advance and swipe gestures |
| **Photo Gallery** | 8-image masonry exhibition with lightbox, slideshow, touch navigation |
| **Awards** | 3D rotating cube cards + animated stats grid (NFA, Filmfare, 50+ awards) |
| **Timeline** | 28 entries spanning 22 years across 4 career eras |
| **Collaborators Network** | Directors, co-stars, music directors, and producers as categorized grids |
| **Pushpa Universe** | Franchise micro-hub with dialogues, timeline, and fire particle effects |
| **Video Hub** | 10 verified YouTube embeds — trailers, songs, announcements with filmstrip UI |
| **News & Updates** | 12 real verified news items with category filters and breaking badges |
| **Fan Pulse** | Fan testimonials from across India with star ratings |
| **Countdown Zone** | Interactive kaiju artwork stage with dual-halo rings, scanning eye beams, 120+ ember particles, and live countdown tiles |

### Movie Detail Pages
5 fully-built movie pages with their own color schemes, motifs, and content:
- **Raaka** — Atlee's fantasy-action epic
- **AA23** — Lokesh Kanagaraj × Anirudh collaboration
- **Pushpa 3** — Sukumar's franchise conclusion
- **AA24** — Basil Joseph confirmed project
- **AA25** — Sandeep Reddy Vanga collaboration

Each page features: WebGL 3D title, synopsis, fact sheet, poster gallery, teaser player, production timeline, live social buzz feed, and BookMyShow integration.

### Technical Excellence
- **17-section single-page architecture** with lazy-loaded dynamic imports
- **Full mobile responsiveness** — touch swipe gestures, 44px+ touch targets, mobile card layouts, particle reduction on small screens
- **SEO** — JSON-LD Person schema, Twitter Cards, Open Graph, canonical URL, auto-generated sitemap
- **PWA** — Web manifest, icons, standalone display
- **Performance** — `prefers-reduced-motion` support, IntersectionObserver animations, error boundaries for WebGL fallbacks

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| 3D Graphics | Three.js + WebGL |
| Animation | Framer Motion 12 |
| Icons | Lucide React |
| Fonts | Anton, Oswald, Playfair Display, Inter, JetBrains Mono |
| Styling | Tailwind CSS |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm, yarn, or pnpm

### Installation

```bash
git clone https://github.com/vinayvadlakondagoud/alluarjun-fanverse.git
cd alluarjun-fanverse
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

---

## Project Structure

```
alluarjun-fanverse/
├── public/
│   ├── images/          # Hero, about, gallery images
│   ├── posters/         # 21 real movie poster images
│   ├── thumbnail/       # 5 upcoming film thumbnails
│   └── upcoming/        # Poster images for detail pages
├── src/
│   ├── app/
│   │   ├── movies/      # 5 dynamic movie detail pages
│   │   ├── api/         # BookMyShow API route
│   │   ├── layout.tsx   # Root layout with fonts, SEO, theme
│   │   └── page.tsx     # 17-section homepage
│   ├── components/      # 50+ React components
│   └── lib/             # Utility functions
└── PROJECT_AUDIT.md     # Full project audit document
```

---

## Deployment

The recommended deployment platform is **Vercel** (creators of Next.js).

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/vinayvadlakondagoud/alluarjun-fanverse)

### Manual Deploy

```bash
npm i -g vercel
vercel
```

---

## Image Credits

All images used in this project are sourced from publicly available materials for educational and fan tribute purposes. This is a non-commercial fan project and all rights belong to their respective owners.

---

## Fan Disclaimer

This is an **unofficial fan-made tribute** and is not affiliated with, endorsed by, or connected to Allu Arjun, his management, or any associated production companies. Created purely out of admiration for the artist and Telugu cinema.

---

<div align="center">

**Built with admiration for the Icon Star**

*"Style is something each of us already has. All we need to do is find it."* — Allu Arjun

</div>
