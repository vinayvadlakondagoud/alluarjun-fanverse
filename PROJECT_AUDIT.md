# PROJECT AUDIT — Allu Arjun Tribute Website

> Generated: July 2026
> Project: `alluarjun-website`
> Framework: Next.js 16 + React 19 + Tailwind v4 + Three.js + Framer Motion

---

## 1. SECTIONS TO ADD (For a More Professional Website)

| # | New Section | Why It's Needed | Where It Fits |
|---|-------------|-----------------|---------------|
| 1 | **AwardsWall Showcase** — Trophy Wall with real images | Current `Awards.tsx` uses generic CubeBlock cards. A dedicated awards showcase with actual Filmfare/Nandi award images would add massive credibility | After Timeline |
| 2 | **BoxOffice Tracker** — Animated counter of total worldwide collections | Shows scale of stardom. `CounterBlock.tsx` exists but isn't used standalone. Build a full section with per-film collections + animated totals | After FilmographyVault |
| 3 | **FanTestimonials** — Fan quotes/testimonials from around the world | Current `FanPulse` only shows news. Fan voices (with verified social media attributions) add community feel | After SocialFeed |
| 4 | **Collaborators Network** — Directors/Actors he's worked with | A visual network/graph showing Sukumar, Trivikram, Rashmika, Fahadh Faasil etc. with shared films | After FilmographyVault |
| 5 | **Behind The Scenes** — Gallery/carousel of on-set photos | Current PhotoGallery only has polished stills. BTS content adds authenticity | Before/After PhotoGallery |

---

## 2. FEATURES TO ADD (For Professional Level)

| # | Feature | Impact |
|---|---------|--------|
| 1 | **`next/image` migration** — All images currently use raw `<img>`. No WebP, no responsive srcset, no blur placeholders | Performance + visual quality |
| 2 | **Error Boundaries** — Three.js (ThreeName, SignatureAA3D, ThreeHeading) can crash on low-end devices with no fallback | Reliability |
| 3 | **Skip-to-content link** — Missing. Keyboard users must tab through entire navbar | Accessibility |
| 4 | **Twitter Card meta tags** — Missing `twitter:card`, `twitter:image` in layout.tsx | Social sharing |
| 5 | **Canonical URL** — Missing `rel="canonical"` | SEO |
| 6 | **Dynamic import for Three.js** — ThreeName + SignatureAA3D load eagerly in Hero. Should be `{ ssr: false }` | Performance |
| 7 | **Inline theme script** — Theme toggle causes hydration flash (dark→light). Need `<script>` in `<head>` to set class before paint | UX |
| 8 | **OG Image generation** — No shareable social preview image exists | Social |
| 9 | **Keyboard navigation** — SectionNav dots are clickable but not keyboard-focusable | Accessibility |
| 10 | **Reduced motion support** — `prefers-reduced-motion` media query not handled. All animations run for vestibular-sensitive users | Accessibility |

---

## 3. SECTIONS NOT PROPER (Issues Found)

| Section | Issue | Severity |
|---------|-------|----------|
| **Footer.tsx** | **2 broken nav links** — `#home` and `#star` don't exist. Should be `#hero` and `#about` | High |
| **InterviewQuotes.tsx** | `exit` animation prop won't fire — no `<AnimatePresence>` wrapper around quote transitions | Medium |
| **Upcoming.tsx** | `borderColor` mutated directly via `e.currentTarget.style.borderColor` on hover — bypasses React state | Medium |
| **FilmographyVault.tsx** | No section ID fallback for mobile nav | Low |
| **PhotoGallery.tsx** | Lightbox controls missing `aria-label` attributes | Medium |
| **MobileSidebar.tsx** | No focus trap — Tab key escapes the sidebar panel | Medium |
| **All `<img>` tags** | No `next/image`, no `loading="lazy"`, no responsive sizing across ALL components | High |

---

## 4. PROBLEM STATE

| Problem | Description |
|---------|-------------|
| **15 orphaned component files** | ~1,500+ lines of dead code bloating the repo: `CoverflowName.tsx`, `GlowRing.tsx`, `GoldSweep.tsx`, `FloatingCard.tsx`, `DepthStack.tsx`, `Filmography.tsx`, `AlluArjun3D.tsx`, `LoadingScreen.tsx`, `Particles.tsx`, `ParallaxSection.tsx`, `NewsSection.tsx`, `ThemeToggle.tsx`, `StatsSection.tsx`, `MassBanner.tsx`, `MagneticButton.tsx` |
| **9 backup/junk files** | 4 `.fuse_hidden` editor artifacts + 3 files in `_backup/` directory + 4 unused Next.js SVGs in `public/` |
| **Duplicate manifest** | Both `public/manifest.json` AND `src/app/manifest.ts` exist. `manifest.ts` takes precedence, making the JSON dead weight |
| **Suspicious file** | `public/aa.md` — has `.md` extension but renders as an image. Should be investigated |
| **Duplicated SVG icons** | `InstagramIcon`, `XIcon`, `YoutubeIcon` defined identically in both `Hero.tsx` and `Navbar.tsx` — should be shared |
| **No Error Boundaries** | If Three.js fails (WebGL unsupported), the ENTIRE page crashes with no recovery |
| **5 Google Fonts loaded** | ~500KB total. Could reduce to 3 with better font strategy |
| **BookMyShow API fragility** | `src/app/api/bookmyshow/[slug]/route.ts` scrapes BMS HTML with regex — will break when BMS changes markup |

---

## 5. FUTURE SCOPE

| Phase | Feature | Effort |
|-------|---------|--------|
| **Phase 1** | Delete all 26 dead files, fix Footer broken links, add Error Boundaries | Easy |
| **Phase 2** | Migrate all `<img>` → `next/image`, add Twitter Card + canonical URL, fix theme hydration | Medium |
| **Phase 3** | Add BoxOffice Tracker section, FanTestimonials, Collaborators Network | Medium |
| **Phase 4** | OG Image generation (`/api/og`), PWA offline page, sitemap for movie pages | Medium |
| **Phase 5** | Command palette (`Ctrl+K`), keyboard nav for SectionNav, `prefers-reduced-motion` | Medium |
| **Phase 6** | Real-time social media feed API integration (YouTube Data API, Twitter API) | Hard |
| **Phase 7** | Full i18n (English + Telugu + Hindi), analytics dashboard, admin panel for content | Hard |

---

## 6. DEAD FILES TO DELETE

### 6a. Orphaned Components (15 files)

| File | Lines | Notes |
|------|-------|-------|
| `src/components/CoverflowName.tsx` | — | Replaced by Hero.tsx |
| `src/components/GlowRing.tsx` | — | Never imported |
| `src/components/GoldSweep.tsx` | — | Never imported |
| `src/components/FloatingCard.tsx` | — | Never imported |
| `src/components/DepthStack.tsx` | — | Never imported |
| `src/components/Filmography.tsx` | 136 | Replaced by FilmographyVault.tsx |
| `src/components/AlluArjun3D.tsx` | — | Never imported |
| `src/components/LoadingScreen.tsx` | 104 | Replaced by Preloader.tsx |
| `src/components/Particles.tsx` | — | Never imported |
| `src/components/ParallaxSection.tsx` | — | Never imported |
| `src/components/NewsSection.tsx` | — | Replaced by FanPulse.tsx |
| `src/components/ThemeToggle.tsx` | — | Inline toggle in Navbar.tsx |
| `src/components/StatsSection.tsx` | — | Never imported |
| `src/components/MassBanner.tsx` | 84 | Never imported |
| `src/components/MagneticButton.tsx` | — | Never imported |

### 6b. Backup / Junk Files (11 files)

| File | Notes |
|------|-------|
| `src/components/.fuse_hidden0000000b00000004` | VS Code Fuse editor artifact |
| `src/components/.fuse_hidden0000000a00000003` | VS Code Fuse editor artifact |
| `src/components/.fuse_hidden0000000900000002` | VS Code Fuse editor artifact |
| `src/components/.fuse_hidden0000000900000001` | VS Code Fuse editor artifact |
| `src/components/_backup/Hero.tsx` | Old backup |
| `src/components/_backup/ThreeName.tsx` | Old backup |
| `src/components/_backup/FilmographyVault.tsx` | Old backup |
| `public/window.svg` | Next.js boilerplate leftover |
| `public/vercel.svg` | Next.js boilerplate leftover |
| `public/file.svg` | Next.js boilerplate leftover |
| `public/globe.svg` | Next.js boilerplate leftover |

### 6c. Other Cleanup

| File | Notes |
|------|-------|
| `public/manifest.json` | Superseded by `src/app/manifest.ts` |
| `public/aa.md` | Suspicious — `.md` extension but renders as image |

---

## 7. COMPONENT DEPENDENCY MAP

```
layout.tsx
├── CustomCursor
├── Preloader
├── MobileSidebar
└── SectionNav

page.tsx
├── ScrollProgress
├── Navbar
├── Hero
│   ├── ThreeName
│   ├── KineticText
│   ├── TitleCycler
│   └── SignatureAA3D → SignatureAA
├── NameWall → ThreeHeading
├── About → ThreeHeading, SignatureAA
├── Upcoming
├── FilmographyVault (dynamic) → ThreeHeading
├── QuoteDivider
├── InterviewQuotes
├── PhotoGallery (dynamic) → ThreeHeading
├── Awards (dynamic) → CubeBlock, CounterBlock
├── Timeline (dynamic)
├── PushpaUniverse (dynamic)
├── SocialFeed (dynamic)
├── FanPulse (dynamic)
├── MassEntryCountdown (dynamic)
├── Footer
└── BackToTop

movies/[slug]/MoviePageClient.tsx
├── ThreeMovieTitle
├── InlineYouTube
├── BookMyShowCard
├── MovieTweetFeed
└── MilestoneJourney
```

---

## 8. PERFORMANCE AUDIT

| Concern | Severity | Details |
|---------|----------|---------|
| 5 Google Fonts loaded | Medium | Inter, Playfair Display, Oswald, JetBrains Mono, Anton — ~500KB total font weight |
| Three.js loaded eagerly in Hero | High | ThreeName + SignatureAA3D load in the initial bundle |
| No `next/image` usage | Medium | All images are raw `<img>` — no optimization, no WebP, no srcset |
| 9 components dynamically imported | Good | FilmographyVault, PhotoGallery, Awards, Timeline, PushpaUniverse, SocialFeed, FanPulse, MassEntryCountdown, movie page components |
| Framer Motion used extensively | Medium | Every section uses framer-motion; ~40KB minified |
| Preloader blocks initial render | Low | Shows fake progress bar for ~2 seconds before actual content |

---

## 9. SEO AUDIT

| Check | Status | Notes |
|-------|--------|-------|
| `<title>` tag | PASS | "ALLU ARJUN — The Icon Star" |
| Meta description | PASS | Present, 160 chars |
| OpenGraph tags | PASS | title, description, type, siteName |
| Twitter card | MISSING | No `twitter:card`, `twitter:image` |
| `robots.ts` | PASS | Present |
| `sitemap.ts` | PASS | Present |
| Schema.org JSON-LD | PASS | Person schema in layout.tsx, Movie schema in [slug]/page.tsx |
| Canonical URL | MISSING | No `rel="canonical"` |
| `favicon` | PASS | icon-192.png, icon-512.png |
| Language tag | PASS | `lang="en"` |
| Viewport meta | PASS | Via `viewport` export |
| `theme-color` | PASS | `#d4a843` (gold) |

---

## 10. ACCESSIBILITY AUDIT

| Issue | Component | Severity |
|-------|-----------|----------|
| No skip-to-content link | layout.tsx | High |
| No focus trap in sidebar | MobileSidebar.tsx | Medium |
| Missing `aria-expanded` on expand/collapse | Upcoming.tsx | Medium |
| Missing `aria-label` on lightbox controls | PhotoGallery.tsx | Medium |
| SectionNav dots not keyboard-focusable | SectionNav.tsx | Medium |
| `aria-hidden` without `="true"` | CoverflowName.tsx, MovieTweetFeed.tsx | Low |
| Custom cursor overlaps accessibility overlays | CustomCursor.tsx | Low |
| `prefers-reduced-motion` not handled | globals.css | Medium |
| Micro text (`text-[8px]`) illegible on mobile | Multiple | Low |

---

## 11. IMAGE ASSET VERIFICATION

| Path | Referenced In | Exists? |
|------|---------------|---------|
| `/images/hero-bg.jpg` | Hero.tsx | YES |
| `/images/about-portrait.jpg` | About.tsx | YES |
| `/images/gallery-1.jpg` through `gallery-8.jpg` | PhotoGallery.tsx | YES (all 8) |
| `/thumbnail/raaka.jpg` | Upcoming.tsx | YES |
| `/thumbnail/aa23.jpg` | Upcoming.tsx | YES |
| `/thumbnail/aa24.jpg` | Upcoming.tsx | YES |
| `/thumbnail/aa25.jpg` | Upcoming.tsx | YES |
| `/thumbnail/pushpa3.jpg` | Upcoming.tsx | YES |
| `/posters/1.jpg` through `21.jpg` | FilmographyVault.tsx | YES (all 21) |
| `/upcoming/raaka.jpg` | movies/data.ts | YES |
| `/upcoming/aa23.jpg` | movies/data.ts | YES |

**All image references resolve correctly. No broken image links.**

---

## 12. RECOMMENDED NEXT STEPS (Priority Order)

1. **Remove fabricated quotes** — Replace with verified quotes or remove attributions
2. **Change "official" to "fan-made"** in metadata, OpenGraph, and title
3. **Remove all 26 dead files** (15 orphaned components, 4 fuse files, 3 backups, 4 SVGs)
4. **Delete `public/manifest.json`** — `src/app/manifest.ts` supersedes it
5. **Investigate `public/aa.md`** — determine purpose and rename/remove
6. **Add an Error Boundary** around Three.js components with a graceful fallback
7. **Dynamically import Three.js components** in Hero with `{ ssr: false }`
8. **Migrate `<img>` to `next/image`** across all components
9. **Add skip-to-content link** and ARIA attributes for accessibility
10. **Fix theme hydration** with an inline `<script>` in `<head>` to set theme class before paint
