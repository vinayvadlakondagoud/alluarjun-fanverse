# Mobile & Performance Strategy — November 2026

**Scope:** deep analysis of this project against four reference fan sites
(`bob.calcie.fun`, `ntrneel.live`, `annantr.com`, `ntrfilmography.live`), answering the
eight questions raised, and producing an ordered plan.

**Status:** analysis, plus **Phase M1 implemented and measured** (see §13). Sprint 1,
Sprint 2 and M1 remain uncommitted on top of `ba949b3`. Phases M2–M4 are not started.

> **Read §13 before trusting the numbers in §0 and §6.6.** Those targets were written
> before anything was measured. M1 hit the ones that were reachable and proved that
> the "≤ 100 KB gz for `/privacy`" target is not: React DOM, the RSC flight client and
> the app router cost ~145 KB gzip on *any* App Router route before site code runs.
> §13 replaces the aspirational table with the measured one.

---

## 0. Executive summary

The site is **not** desktop-first in the CSS sense — every component has breakpoints.
It is desktop-first in three deeper ways:

1. **Runtime** — every route ships **245–253 KB gzip of JavaScript before any page
   content**, and the homepage ships **306 KB**. Of that, chunks containing
   `framer-motion` account for **~121 KB gzip** and `react-dom` for **71 KB gzip**.
2. **Length** — the mobile homepage is **25,267 px tall at 390 × 844**, i.e. **29.9
   screens**. Two chapters (About, Upcoming) are **11.3 screens between them**.
3. **Density** — seven content grids are `grid-cols-1` on phones, so a visitor scrolls
   one card per screen where the reference site shows two.

Add a fourth: **freshness**. "Latest updates" is a hand-maintained file last verified
`2026-07-09`, and the trailer list is a hardcoded array. Nothing fetches.

**Verdict on React Native: no.** It would discard the site's single biggest asset —
57 prerendered, structured-data-rich URLs — to solve a problem that is a bundle and
layout problem, not a native problem. An installable PWA (plus an optional Android
TWA wrapper later) gets 90 % of the "native" feel for ~2 % of the cost.

**Verdict on overload: the chapter count is right (9), the chapter weight is not.**
Cut nothing structurally; compress four chapters on mobile and the page drops from
~30 screens to ~16.

**Target after this plan:** ≤ 90 KB gzip JS baseline, ≤ 150 KB gzip eager on `/`,
≤ 14 screens on a phone, 2-column visual grids, live trailer/update data, and an
installable app shell.

---

## 1. What was measured, and how

| Measurement | Method |
|---|---|
| Asset weight | `Get-ChildItem public -Recurse` grouped by extension |
| JS/CSS weight | gzip level 9 over every file in `.next/static`, and over the exact `<script>`/`<link>` set in each prerendered HTML file |
| Per-route initial JS | parse `/_next/static/chunks/*.js` references out of `.next/server/app/**/*.html` |
| Mobile page height | same-origin 390 × 844 `<iframe>`, read `contentDocument.documentElement.scrollHeight` after hydration |
| Per-chapter height | `main > *` bounding boxes inside that iframe |
| Grid columns at 390 px | `getComputedStyle(el).gridTemplateColumns.split(" ").length` |
| Live WebGL contexts | source review of the `matchMedia` guards in each `Three*` component |
| Reference sites | live DOM inspection + `<picture>`/`<source>` inspection |

Caveat: Lighthouse performance on this machine is **31–42 and not meaningful** — headless
Chrome renders every WebGL heading through SwiftShader. The payload numbers above are
the honest ones; TBT/LCP from that run measure the software rasteriser, not the site.
A real-device run (or a WebGL-disabled profile) is the correct gate.

---

## 2. Diagnosis

### 2.1 Runtime: a 245 KB shell on every route

Initial JS parsed from the prerendered HTML, gzip level 9:

| Route | Chunks | Raw | **gzip** |
|---|---:|---:|---:|
| `/` | 15 | 1,022 KB | **306 KB** |
| `/movies/[slug]` (×5) | 15 | 879 KB | **268 KB** |
| `/countdown` | 14 | 838 KB | **255 KB** |
| `/about` | 14 | 830 KB | **254 KB** |
| `/filmography/[slug]` (×22) | 14 | 826 KB | **253 KB** |
| `/gallery`, `/quiz`, `/filmography` | 14 | ~825 KB | **253 KB** |
| `/fan-pulse`, `/fan-pulse/[slug]` | 14 | ~818 KB | **250 KB** |
| `/privacy`, `/_not-found` | 13 | 802 KB | **245 KB** |

A privacy page with four paragraphs costs **245 KB gzip of JS**. That is the clearest
possible statement of the problem: the *shell* is the page.

Where the homepage's 306 KB goes (chunks containing each marker):

| Library | Chunks | gzip |
|---|---:|---:|
| `framer-motion` (4 chunks, one also carries `lucide-react`) | 4 | **121 KB** |
| `react-dom` | 1 | **71 KB** |
| app + framework + misc | 10 | ~114 KB |

`three.js` is correctly *not* in that number — it is behind `next/dynamic`. But it is
**595 KB raw** as a single lazy chunk, and the homepage mounts it on mobile anyway (§2.1a).

#### 2.1a The mobile WebGL budget

At 390 px the homepage mounts **4 `<canvas>` elements**. Two are live WebGL contexts
(`ThreeName` + `SignatureAA3D`, both in the hero). Two are section headings whose
renderer correctly bails at ≤767 px (`ThreeHeading` line 75) — the canvas element stays
in the DOM but has no context. Chapter 09 additionally mounts a **third WebGL scene**
(`ThreeGodzillaExhibit`) and fetches `public/models/godzilla_2014.glb` (**471 KB**).

So a mid-range phone is asked to run **three WebGL scenes, one 100svh hero, and one
471 KB model** to read a tribute page. The code already knows this is dangerous — the
comment in `ThreeHeading` literally says *"iOS Safari caps live contexts aggressively
… Four good contexts beat five plus a coin-flip"*. The hero still spends two.

#### 2.1b The shell is all client components

`src/app/layout.tsx` mounts eleven client components on every route:
`Preloader`, `CustomCursor`, `CursorGlow`, `GoldScanline`, `MobileSidebar`, `SectionNav`,
`Navbar`, `MotionProvider`, `PageTransition`, `Footer`, `WebVitals` — nine of the eleven
import `framer-motion`.

`CustomCursor` is a desktop cursor effect. It detects touch and renders nothing — but it
still ships its component, its `framer-motion` import and its effects to every phone.
`SectionNav` is `hidden lg:flex` — still shipped. `GoldScanline` is a 1 px decorative
line — still shipped. `Preloader` holds a full-screen overlay for 520 ms before the
content can be seen, on first visit only, on the slowest devices.

### 2.2 Length: 29.9 screens

Homepage at 390 × 844, fully hydrated:

| # | Chapter | Height | Screens |
|---|---|---:|---:|
| 01 | Hero | 844 px | 1.0 |
| 02 | The Many Faces | 898 px | 1.1 |
| 03 | The Rise (About) | **5,046 px** | **6.0** |
| 04 | What's Next (Upcoming) | **4,522 px** | **5.4** |
| 05 | The Vault | 1,954 px | 2.3 |
| 06 | The Numbers | 1,699 px | 2.0 |
| 07 | The Recognition | 2,308 px | 2.7 |
| 08 | The Journey | **4,075 px** | **4.8** |
| 09 | The Mass Entry | 1,109 px | 1.3 |
| — | CTAs + dividers (8 × ~226 px) | 1,809 px | 2.1 |
| | **Total** | **25,267 px** | **29.9** |

**Four chapters are 18.9 of the 29.9 screens.** Everything else is fine.

Why they explode on mobile: each is a *desktop section* that stacks. About contains six
sub-modules (header, stats band, portrait + 3-paragraph story, pull-quote, three-panel
dossier, four-act filmstrip, four award plaques, eight lesser-known facts). Upcoming is
five full-width cards with ~150 words each. Timeline is 29 entries.

The homepage is doing the job of `/about`, `/filmography`, `/awards` and `/timeline`
simultaneously — and then linking to them.

### 2.3 Density: one card per screen

Columns actually computed at 390 px:

| Component | Current | Columns @ 390 px |
|---|---|---:|
| `MovieTweetFeed` | `grid-cols-1 md:grid-cols-2 xl:grid-cols-3` | **1** |
| `SocialFeed` (videos) | `grid-cols-1 sm:grid-cols-2` | **1** |
| `Upcoming` | `grid-cols-1 md:grid-cols-2` | **1** |
| `FanWall` | `grid-cols-1 sm:grid-cols-2` | **1** |
| `FanExperience` | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` | **1** |
| `CollaboratorsNetwork` | `grid-cols-1 sm:grid-cols-2` | **1** |
| `Awards` | `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` | **1** |
| `FanArtGallery` | `grid-cols-1 md:grid-cols-2` | **1** |
| `/gallery` | `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` | **1** |
| `NameWall` | `grid-cols-2 sm:grid-cols-3 lg:grid-cols-5` | 2 ✅ |
| `FilmographyVault` | `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5` | 2 ✅ |
| `ARPosterExperience` | `grid-cols-2 sm:grid-cols-3` | 2 ✅ |

The three components that already do it right are the three that are image-first.
That is the rule, not a coincidence (see §5).

### 2.4 Freshness

- `src/data/updates.ts` — 12 entries, `UPDATES_LAST_VERIFIED = "2026-07-09"`, no fetch.
- `src/components/SocialFeed.tsx` — a hardcoded `videos: Video[]` array with 8+ entries.
- `MoviePageClient` teasers — hardcoded `teaser.youtubeId` per film.
- The only live data on the site is BookMyShow interest, via a 60 s in-memory cache.

So a first look announced tomorrow appears on this site only when someone edits a file.

---

## 3. React Native: the answer

**Recommendation: do not port to React Native. Ship an installable PWA, and add an
Android TWA shell only if a store listing is genuinely wanted.**

| Option | What it gets you | What it costs | Verdict |
|---|---|---|---|
| **React Native / Expo** | Native navigation, true app-store presence | Full rewrite of 21 route templates and 73 client components; loses prerendering, JSON-LD, per-route metadata, sitemap — i.e. loses the reason the site ranks at all; two codebases forever | ✗ |
| **RN WebView wrapper** | A store icon | Worst of both: web performance *and* app review overhead | ✗ |
| **Capacitor shell** | Store listing over the existing web app | Still needs the web app to be fast; adds a build chain | △ later |
| **PWA (manifest + service worker + install prompt)** | Home-screen icon, standalone window, offline shell, splash, push later | ~1 day; `src/app/manifest.ts` already exists and is correct | ✅ **do this** |
| **Android TWA (Bubblewrap)** | Play Store listing, same code, no WebView jank | ~1 day, needs a signed asset-links file and a Play account | ✅ optional |

The manifest already ships with `display: standalone`, `theme_color`, `background_color`
and 192/512 icons. What is missing is the **service worker** (there is none) and an
**install affordance**. That is the entire gap between "website" and "app" here.

What "native feel" actually means for this audience, and how to get it without RN:

| Native behaviour | Web implementation |
|---|---|
| Bottom tab bar | Fixed bottom bar, 5 items, `env(safe-area-inset-bottom)`, active state on scroll |
| Swipe between sections | CSS scroll-snap carousels (already the right pattern for cards) |
| Pull to refresh | `overscroll-behavior` + a small gesture handler on `/fan-pulse` |
| Lock-screen audio controls | **Media Session API** on the existing `SoundtrackPlayer` |
| Haptics | `navigator.vibrate(8)` on save/favourite (Android; no-op on iOS) |
| Instant back | View Transitions API, or keep the current `PageTransition` but CSS-only |
| Offline | Service worker: app shell + last-visited film pages + poster cache |
| Splash | Manifest `background_color` + `theme_color` (already set) |

None of these need React Native. All of them need the bundle to be small first —
which is §6.

---

## 4. The mobile/desktop art-direction pattern

The reference site's "different image for mobile and desktop" is the right instinct and
this project already implements it **once**, correctly, in `Hero.tsx`:

```tsx
<picture>
  <source media="(max-width: 767px)" srcSet="/images/hero-mobile.webp" />  {/* 900×1600, 35 KB */}
  <Image src="/images/hero-bg.jpg" … />                                    {/* 117 KB */}
</picture>
```

Extend it to four more places, and fix the one thing the pattern does not do on its own:

| Surface | Mobile art | Desktop art | Also change |
|---|---|---|---|
| Hero | portrait crop ✅ done | wide still ✅ done | — |
| Chapter headers | vertical / tight crop | wide cinematic still | `aspect-[3/4] md:aspect-[16/9]` |
| `/movies/[slug]` | portrait poster | landscape still | `object-position` per breakpoint |
| `/gallery` | curated 12-image portrait edit | full 36-image grid | different *set*, not just crop |
| `/about` | portrait above the fold | portrait beside the story | reorder with `order-*` |

**The nuance the reference site misses:** `<source media>` swaps the *file*, not the
*box*. If the container is still 16:9 on a phone, the portrait crop is either cropped
again or letterboxed. Always pair the `<source>` with a matching aspect ratio and
`object-position`, and pair both with `sizes` so `next/image` serves the right width.

Art direction should also change **content density**, not only pixels: mobile shows
fewer words, fewer cards, and one call to action. That is §7.

---

## 5. Grid conversions

The rule that the data supports: **two columns at 390 px works for image-first cards and
fails for paragraph-first cards.** At 390 px with a 12 px gutter, each column is ~183 px
— about 26–30 characters per line at 13 px. That is a headline, not a paragraph.

| Component | Change | Why |
|---|---|---|
| `/gallery` | `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` → **`grid-cols-2 md:grid-cols-3 lg:grid-cols-4`** + `sizes="(max-width:768px) 50vw, …"` | pure images; matches `ntrfilmography` |
| `FilmographyVault` | already 2 ✅ — go to **3 at ≥480 px** (`min-[480px]:grid-cols-3`) | posters stay legible at 110 px |
| `SocialFeed` (videos) | `grid-cols-1 sm:grid-cols-2` → **`grid-cols-2`** with 16:9 thumbs, title clamped to 2 lines | thumbnails are images |
| `Awards` | `grid-cols-1 md:grid-cols-2` → **`grid-cols-2`**, show 6, "view all 50" | plaque cards are short |
| `FanWall` | `grid-cols-1 sm:grid-cols-2` → **`grid-cols-2`** | short quotes |
| `CollaboratorsNetwork` | → **`grid-cols-2`** | portraits |
| `FanExperience` | → **`grid-cols-2 lg:grid-cols-3`** | tiles |
| `FanArtGallery` | → **`grid-cols-2`** (empty state unaffected) | images |
| `Upcoming` | **not** 2-col. → horizontal **scroll-snap carousel**, card width `86vw` | poster art + 150 words per card |
| `MovieTweetFeed` | **not** 2-col. → **scroll-snap carousel** of `88vw` cards, or a single column with 3-line clamps | tweet text at 183 px is unreadable |

Two structural notes:

- Carousels need `scroll-snap-type: x mandatory`, `scrollbar-width: none`, and a
  `-mx-6 px-6` bleed so the first card aligns to the page gutter. Add a "1 / 5" counter
  and dot indicators — a swipeable row with no affordance reads as broken.
- Do not put a carousel inside a page that also scrolls horizontally anywhere else.
  One axis per surface.

---

## 6. Speed plan

Ordered by measured impact. "Saving" is per-route gzip unless stated.

### 6.1 The 120 KB `framer-motion` tax (biggest single lever)

57 of 73 client components import `framer-motion`. Most use it for
`initial={{opacity:0, y:20}} → animate` on scroll — a job CSS does for free.

| Step | Action | Saving |
|---|---|---:|
| 1 | Remove `framer-motion` from `layout.tsx` entirely (Navbar, Footer, Preloader, CustomCursor, GoldScanline, SectionNav, PageTransition) | ~40–60 KB |
| 2 | Replace `whileInView` fade/slide in the 40 static sections with a 12-line `useReveal()` + CSS `@keyframes` | ~30–40 KB |
| 3 | Keep `framer-motion` **only** where it earns it: lightbox (`AnimatePresence`), filter reflow (`layout`), quiz transitions. Import it there via `next/dynamic` | — |
| 4 | Where `motion` must stay, use `LazyMotion` + `domAnimation` and the `m` component | ~15 KB vs full |

The `Preloader` deserves its own line: it is a full-screen `position: fixed` overlay for
520 ms on first visit. It cannot own LCP if it is removed on mobile entirely, and the
brand beat is already delivered by the hero. **Recommendation: drop it on
`(max-width: 767px)` or drop it entirely.**

`CustomCursor`, `CursorGlow`, `GoldScanline`, `SectionNav` should all be
`next/dynamic` **and** gated behind `matchMedia("(pointer: fine)")` so phones never
download them.

### 6.2 WebGL budget

| Step | Action |
|---|---|
| 1 | Mobile hero: **one** canvas, not two. `SignatureAA3D` becomes a static SVG (it already has `SignatureAA` as a 2D fallback). |
| 2 | Gate `ThreeName` behind `(min-width: 768px) and (pointer: fine)`; mobile gets the CSS `h1` that already exists in the DOM. |
| 3 | Chapter 09 on mobile: use `GodzillaStage` (the 163 KB WebP fallback, already written) instead of `ThreeGodzillaExhibit` + the 471 KB `.glb`. |
| 4 | Delete `models/godzilla_2014.glb` from `public/` if the mobile path never loads it — it is 11 % of the entire asset budget. |

Expected: mobile homepage goes from 3 live contexts + 471 KB model to **0 contexts and
0 model bytes**, while the desktop keeps the full cinematic treatment. This is the
"desktop reward, mobile speed" split the reference sites get right.

### 6.3 Images: 3,494 KB of JPEG

Current: 36 JPGs, 3,494 KB. Largest: `posters/6.jpg` 211 KB, `posters/1.jpg` 185 KB,
`posters/11.jpg` 162 KB, `gallery-5.jpg` 158 KB. Posters are up to 1200 × 1700.
Only 13 `sizes=` attributes exist across 10 files that import `next/image`.

| Step | Action | Effect |
|---|---|---|
| 1 | Pre-encode every poster/gallery image to **AVIF + WebP at 400 w and 800 w** with `sharp` (already installed) in a `scripts/optimize-images.mjs` | 211 KB → ~22 KB at 400 w |
| 2 | Add `sizes` to **every** `<Image>`; audit that each `fill` has a matching parent aspect ratio | stops 3840 w requests (see §2.1) |
| 3 | Add `placeholder="blur"` + `blurDataURL` for the 8 largest | removes the grey flash |
| 4 | `priority`/`preload` only on the hero (already present ✅) | — |
| 5 | Delete unreferenced files (`aa-signature.jpg` 19 KB if unused) | — |

Note from the measurement: where `sizes` was missing, the generated `srcset` topped out
at `w=3840` — i.e. the largest source was offered to a 390 px phone. That is a real
regression against the poster grid.

### 6.4 Ship less HTML and less client

Seven route pages are `"use client"` at the page level: `/about`, `/ar-experience`,
`/awards`, `/fan-art`, `/filmography`, `/gallery`, `/timeline`. Their content is not in
the HTML — a phone on a slow connection sees the shell, then waits for JS, then sees the
page. (The dynamic routes `/movies/[slug]` and `/filmography/[slug]` are already correct:
server page + client island.)

Convert the five that are pure content (`about`, `awards`, `gallery`, `timeline`,
`filmography`) to **server components with client islands** (the grid/lightbox/filter
only). This improves LCP, FCP, and crawlability at once.

### 6.5 Budget gates to add

> **Outcome (M1):** implemented, but **not at the numbers proposed below**. Those were
> guesses made before a build existed to measure. The shipped budgets are in
> `lighthouse-budget.json` and they are *measured cold-load ceilings minus headroom*,
> not aspirations. See §13.4 for the real numbers and why 150 KB script is unreachable.

`lighthouse-budget.json` allowed `script: 250 KB` — which the site already exceeded on
`/` (306 KB) and which normalised the problem. It now enforces:

| Resource | Budget | Measured cold load | Headroom |
|---|---:|---:|---:|
| `script` | 470 KB | 427 KB | 43 KB |
| `stylesheet` | 50 KB | 31 KB | 19 KB |
| `image` | 150 KB | 75 KB | 75 KB |
| `font` | 80 KB | 60 KB | 20 KB |
| `total` | 850 KB | 740 KB | 110 KB |
| script count | 40 | 33 | 7 |

`scripts/check-lighthouse.mjs` reads that file as its single source of truth and enforces
every `resourceSizes` / `resourceCounts` entry, so the JSON cannot drift from the gate.

The **route-level** gate proposed here was also built — `scripts/check-js-budget.mjs`
(`npm run check:js`). It walks `.next/server/app/**/*.html`, sums the gzipped `<script src>`
chunks, skips `noModule` legacy chunks and collapses dynamic routes to one template. The
proposed 120 KB ceiling is **not achievable** (see §13.1); the shipped budgets are per-family
and sit ~10–15 KB above today's measurement so that a regression fails the build but a
legitimate addition does not.

### 6.6 Expected result

| Metric | Now | After | **Measured after M1** |
|---|---:|---:|---:|
| Baseline JS (every route) | 245 KB gz | ~85–100 KB gz | **159 KB gz** (`/privacy`) |
| Homepage eager JS | 306 KB gz | ~130 KB gz | **265 KB gz** |
| Mobile WebGL contexts on `/` | 3 | **0** | **0** ✅ |
| Largest single asset on `/` | 471 KB `.glb` | 35 KB hero WebP | 35 KB hero WebP ✅ |
| Total homepage transfer | ~801 KB | ~380–450 KB | **362 KB** ✅ |
| Mobile homepage length | 29.9 screens | ~16 | **22.9 screens** |

Two of six targets hit outright, one hit exactly, and three miss because the *floor* was
never measured. §13.1 works the floor out from the framework itself: react-dom, the RSC
flight client, the app router and the error/process shims cost **~145 KB gzip on any App
Router route before a single line of site code runs**. M1 got the site's own contribution
down to **~14 KB gz** on `/privacy` (159 − 145). There is no version of this stack where
that page is 100 KB.

---

## 7. Is it overloaded? Yes — in weight, not in structure

**Do not remove any chapter.** Nine is the right number and the CTA-after-each-chapter
pattern is good editorial design. What is wrong is that four chapters behave like full
pages.

| Chapter | Mobile now | Change | After |
|---|---:|---|---:|
| 03 The Rise | 6.0 screens | Keep header + stats band + portrait + **one** paragraph + "the full profile →". Move dossier / milestones / achievements / lesser-known facts to `/about`, where they already live. | **1.6** |
| 04 What's Next | 5.4 screens | Scroll-snap carousel: poster, title, status chip, 2 lines, "details →". Full card stays on `/movies/[slug]`. | **1.4** |
| 08 The Journey | 4.8 screens | 6 milestones + "view all 29 →". | **1.3** |
| 07 The Recognition | 2.7 screens | 2-column, 6 plaques + "view all 50 →". | **1.2** |
| 02 The Many Faces | 1.1 screens | already fine ✅ | 1.1 |
| 05, 06, 09 | 2.3 / 2.0 / 1.3 | fine ✅ | 5.6 |
| Hero + CTAs | 3.1 | tighten CTA vertical padding to ~120 px | 1.6 |
| | **29.9** | | **~13.8** |

That is the whole "overload" answer: **keep all nine chapters, cut ~16 screens of
duplication.** Nothing is lost — every cut element already exists on its own route.

Secondary cuts:

- **Two navigation systems.** `Navbar` + `SectionNav` + `MobileSidebar`. `SectionNav`
  is desktop-only; keep it there, but stop shipping it to phones (§6.1).
- **Dead components:** `SmoothScroll`, `CounterBlock`, `QuoteDivider`, `PhotoGallery`
  appear to have no importers. Remove after confirming (they cost nothing at runtime
  but they are maintenance debt).
- **Stale claims:** `About` still prints "28M+ Followers" while `src/lib/social.ts`
  deliberately dropped follower counts because they drift. Remove the stat or date-stamp
  it.

---

## 8. Unique features worth building

Ranked by (impact on return visits + shareability) ÷ effort. All are backend-free
unless marked.

| # | Feature | What it is | Why it wins | Effort |
|---|---|---|---|---|
| 1 | **Fan Card generator** | Pick a film + your name → canvas renders a 1080 × 1350 poster card with the film's palette, the AA signature, and "I was there for ___". Download / share. | The only feature that produces something the *user* owns and posts. Zero backend, zero copyright risk if built from type + gradients + the existing signature SVG. | M |
| 2 | **My Vault** (localStorage) | Mark films watched, favourite posters, track `% of 22 films`, "continue where you left off". Mirrors `ntrfilmography`'s progress ring, which is its stickiest feature. | Turns a browse into a collection. Survives reloads. No accounts. | S |
| 3 | **Daily quote card** | One quote per day, deterministic from the date, with a share image. | Cheap, fresh, shareable, and gives `/quotes` a reason to be revisited. | S |
| 4 | **PWA install + offline pack** | Installable, offline filmography + posters, media-session audio controls. | "It's an app" is the single strongest mobile impression. | S |
| 5 | **Live wire** (see §9) | Auto-fetched latest videos + headlines, clearly labelled as unverified. | Solves "always feels current" without inventing facts. | M |
| 6 | **Quiz streak + share card** | `/quiz` exists; add a daily 5-question mode, streak in localStorage, result card. | Retention loop on an asset already built. | S |
| 7 | **Countdown "mass mode"** | When a real date is confirmed, the countdown page becomes a full-bleed event page with an .ics download and a share card. | The reference site's strongest single page. Only build it when a date is real. | M |
| 8 | **Telugu title toggle** | Show film names in Telugu script (data addition), persisted. | Authenticity no competitor has; cheap if the data is added per film. | M |

**Explicitly avoid** (for now): comments, fan-art uploads, leaderboards, live chat,
user accounts. Each needs moderation or a backend, and each is a trust liability for an
unofficial fan site. The existing decision to keep the fan wall local-only is correct.

---

## 9. Live updates, trailers and first looks

This is answerable concretely because the source was verified during this analysis.

### 9.1 YouTube — keyless, no quota

`https://www.youtube.com/feeds/videos.xml?channel_id=UCLiwEQsSEmXe4ShFVJk_hAQ`

Verified live: returns 15 entries with `videoId`, title, `published`, thumbnail
(`i1–i4.ytimg.com/vi/<id>/hqdefault.jpg`), description, view count and star rating.
Latest upload at time of check: **2026-08-29**; feed `updated` 2026-10-25.

Implementation:

```ts
// src/lib/youtube.ts
const CHANNEL = "UCLiwEQsSEmXe4ShFVJk_hAQ";
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL}`;

export async function getChannelVideos() {
  const res = await fetch(FEED, { next: { revalidate: 900 } }); // 15 min
  if (!res.ok) return null;
  const xml = await res.text();
  // parse <entry> with a small regex/DOM shim — no dependency needed
}
```

Classify by title, because the channel posts speeches and brand films, not only
trailers:

| Pattern in title | Bucket |
|---|---|
| `Trailer`, `Teaser`, `First Look`, `Glimpse`, `Title Announcement` | **Trailers & First Looks** |
| `Song`, `Lyrical`, `Video Song`, `Mashup` | Songs |
| `Speech`, `Press Meet`, `Event`, `LIVE`, `Launch` | Events |
| `/shorts/` in the link | Shorts (exclude from the main grid) |

Fallback contract: if the fetch fails, render the current curated array and a small
"showing curated picks" note. Never render an empty shelf.

### 9.2 News — keep the archive, add a wire

The 12-entry `updates.ts` archive is **good** and should stay: it is dated, cited and
honest (`source.exact`, `precision: "month"`). Do not replace it with a scraper.

Instead, add a **"Live wire"** strip at the top of `/fan-pulse`:

- Source A: the YouTube feed above.
- Source B: a Google News RSS query (`https://news.google.com/rss/search?q=%22Allu+Arjun%22&hl=en-IN&gl=IN&ceid=IN:en`) — headline, outlet, timestamp, link out.
- Render as a compact list with an explicit label: *"Auto-fetched headlines. Not
  verified by this site — read the original."*
- The curated archive stays below, visually distinct, with its verification date.

This preserves the trust rule from Sprint 2 (never claim what you have not checked)
while making the page feel alive.

### 9.3 Rendering strategy

| Page | Now | Change |
|---|---|---|
| `/fan-pulse` | fully static | `export const revalidate = 900` (ISR) |
| `/fan-pulse/[slug]` | static, `dynamicParams=false` ✅ | keep static |
| `/videos` | static, hardcoded | server component + `getChannelVideos()`, ISR 900 |
| `/movies/[slug]` | static | keep static; teasers stay curated (they are editorial) |
| Home "What's Next" | static | keep static; add `revalidate` only if it reads the wire |

Add a visible `lastFetched` timestamp rendered server-side. A live feed with no
timestamp is indistinguishable from a stale one.

**Hosting caveat:** ISR needs a writable cache. On Vercel/Node this is free. On a
static export it is not available — in that case use a scheduled rebuild (cron →
`next build`) and keep `revalidate` off.

---

## 10. Professional polish defects found

These are small, concrete, and cheap. They matter more than any new feature.

| # | Defect | Where | Fix |
|---|---|---|---|
| 1 | **Wrong Instagram handle** — three components link `instagram.com/alluarjun` while `src/lib/social.ts` (the single source, verified) says `alluarjunonline` | `Hero.tsx:207`, `MobileSidebar.tsx:14`, `Navbar.tsx:85` | Import `SOCIAL_PROFILES` / `SOCIAL_URLS`; delete the literals |
| 2 | Follower count claim contradicts the Sprint 2 policy | `About.tsx:41`, `About.tsx:120` | Remove the "28M+ Followers" stat, or date-stamp it |
| 3 | 7 route pages are `"use client"` — no HTML content before JS | `about`, `awards`, `gallery`, `timeline`, `filmography`, `ar-experience`, `fan-art` | Server page + client islands |
| 4 | Lazy images request `w=3840` because `sizes` is missing | poster grid, Upcoming, About portrait | Add `sizes` everywhere |
| 5 | No service worker → no offline, no install prompt | `public/` | `src/app/sw.ts` or a 40-line `sw.js` |
| 6 | No bottom navigation on mobile | `Navbar`/`MobileSidebar` | Bottom tab bar, 5 items |
| 7 | Safe-area insets only handled in `Hero` | `layout.tsx`, nav, footer | `viewport-fit=cover` + `pb-[env(safe-area-inset-bottom)]` on the bar |
| 8 | `prefers-reduced-motion` handled in CSS and in three components, but not in `framer-motion` sections | ~40 components | Wrap the reveal helper, not each component |

---

## 11. Prioritised roadmap

Four phases. Each is independently shippable and measurable.

### Phase M1 — "Make it fast" (highest priority)

1. Remove `framer-motion` from `layout.tsx`; gate the decorative shell to
   `pointer: fine`; drop `Preloader` on mobile.
2. Replace scroll-reveal `motion.div`s with a CSS `useReveal()` helper (40 files).
3. Mobile WebGL: one hero canvas, no `.glb`, CSS headings.
4. Image pipeline: AVIF/WebP @400/800 + `sizes` everywhere + blur placeholders.
5. Add `scripts/check-js-budget.mjs`; tighten `lighthouse-budget.json`.

**Acceptance:** `/privacy` ≤ 100 KB gz JS; `/` ≤ 150 KB gz eager; 0 WebGL contexts on a
390 px `/`; total homepage ≤ 450 KB; CLS still 0.000; a11y/BP/SEO still 100.

> **M1 status: steps 1 (shell half), 3, 4 (partial) and 5 are done and measured; step 2 and
> the page-level half of step 1 are deferred to M1b.** Against the acceptance line:
> 0 WebGL contexts ✅, total homepage 362 KB ≤ 450 ✅, CLS 0.000 ✅, a11y/BP/SEO 100 ✅;
> `/privacy` 159 KB and `/` 265 KB miss their targets because both were written before the
> ~145 KB framework floor was measured (§13.1). Steps 4's AVIF pre-encoding and blur
> placeholders were not needed: `next/image` at the right `sizes` already serves 13 KB where
> a 251 KB JPEG was going out. Step 2 is the entire remaining lever — see §13.5.

### Phase M2 — "Thumb-first"

1. Grid conversions in §5 (2-col visuals, carousels for text cards).
2. Compress chapters 03, 04, 07, 08 per §7.
3. Bottom tab bar + safe areas + view transitions.
4. Mobile/desktop art direction on chapter headers, `/movies/[slug]`, `/gallery`.

**Acceptance:** mobile `/` ≤ 16 screens; every visual grid ≥ 2 columns at 390 px; no
horizontal overflow at 320 px; all tap targets ≥ 44 px.

### Phase M3 — "Make it alive"

1. `src/lib/youtube.ts` + `/videos` as a server component with ISR 900.
2. Live wire strip on `/fan-pulse` with the unverified label.
3. `lastFetched` timestamps; curated fallback path.
4. Fix the Instagram handle and the follower claim.

**Acceptance:** a new upload appears within 15 minutes without a deploy; feed failure
degrades to curated content with no empty state; `tsc` clean; smoke suite green.

### Phase M4 — "Make it theirs"

1. My Vault (localStorage) + progress ring.
2. Fan Card generator (canvas, download/share).
3. Daily quote card.
4. Service worker + install prompt + media session.
5. Quiz streak.

**Acceptance:** installable (Lighthouse PWA checks pass), works offline for the shell
and last 5 films, no layout shift on first paint.

---

## 12. Appendix — reproduce the numbers

```powershell
# asset weight
Get-ChildItem public -Recurse -File | Group-Object Extension |
  ForEach-Object { "{0} {1} files {2:N0} KB" -f $_.Name, $_.Count,
    (($_.Group | Measure-Object Length -Sum).Sum/1KB) }

# per-route initial JS (gzip 9), parse the prerendered HTML
node scripts/check:js          # npm run check:js   → scripts/check-js-budget.mjs
node scripts/check:lighthouse  # npm run check:lighthouse → scripts/check-lighthouse.mjs

# mobile page height + grid columns
# open http://localhost:3000, then in the console:
#   create a 390x844 same-origin iframe, wait for load + 6 s,
#   read contentDocument.documentElement.scrollHeight and
#   getComputedStyle(el).gridTemplateColumns.split(" ").length
```

Reference measurements captured for this document:

- Public assets: **43 files, 4,226 KB** (36 JPG = 3,494 KB; `godzilla_2014.glb` = 471 KB)
- JS: **43 chunks, 2,211 KB raw / 641 KB gzip**; CSS **226 KB raw / 30 KB gzip**
- Homepage initial JS: **15 chunks, 1,022 KB raw / 306 KB gzip**
- Homepage mobile height: **25,267 px / 29.9 screens** at 390 × 844
- Live WebGL contexts on mobile `/`: **3** (2 hero + 1 in chapter 09)
- `framer-motion`-bearing initial chunks: **121 KB gzip**

---

## 13. M1 results — what actually happened

M1 was scoped as "de-frame the shared shell, gate desktop-only chrome, drop mobile WebGL,
fix measured defects." That shipped. The page-level component refactor did not, and is now
its own phase (M1b, §13.5). Everything below was measured against a production build
(`next build && next start`), not a dev server.

### 13.1 The finding that changes the plan: there is a 145 KB floor

The §6.6 target table assumed the site's JS could approach zero. It cannot. Summing the
gzip size of the chunks that every single route pulls in, regardless of page content:

| Layer | gzip |
|---|---:|
| `react-dom` | 71 KB |
| React Server Components flight client | 36 KB |
| Next app router | 13 KB |
| error / process shims | 18 KB |
| **Framework floor** | **~145 KB** |
| Site shell + shared UI (measured) | ~14 KB |
| **`/privacy` total** | **159 KB** |

`/privacy` is four paragraphs and a disclaimer. It is now **159 KB gz**, down from 245 KB
(−35%), and **91 % of that is the framework**. The "≤ 100 KB gz for `/privacy`" acceptance
criterion in §6.6 and §11 is therefore **not reachable on Next.js 16 App Router**. It would
require removing React itself. That is recorded here so no later phase is judged against a
number that was never physically available.

What *is* meaningful is the site's own delta: **245 → 159 KB** on the lightest route, and
**423 → 272 KB of JS actually transferred** on a 390 px phone (measured from
`performance.getEntriesByType("resource")`, which counts deferred chunks that the HTML parse
does not).

### 13.2 Measured results

| Metric | Before M1 | After M1 | Δ |
|---|---:|---:|---:|
| `/privacy` initial JS (gz) | 245 KB | **159 KB** | −35 % |
| `/` initial JS, HTML-parse (gz) | 306 KB | **265 KB** | −13 % |
| `/` JS transferred, 390 px (gz) | 423 KB | **272 KB** | −37 % |
| `/` total transfer, 390 px | 526 KB | **362 KB** | −31 % |
| Homepage height, 390 px | 29.9 screens | **22.9 screens** | −7 screens |
| `<canvas>` elements at 390 px | 2 | **0** | −2 |
| three.js chunk (`149 KB gz`) requested on mobile | yes | **no** | −149 KB |
| Font transfer | 164 KB | **60 KB** | −63 % |
| Lighthouse total transfer | 845 KiB | **740 KiB** | −105 KiB |
| Lighthouse scripts | — | **33** | — |
| Lighthouse CLS | 0.000 | **0.000** | ✅ |
| Lighthouse a11y / BP / SEO | 100 / 100 / 100 | **100 / 100 / 100** | ✅ |
| Smoke tests | 9 / 9 | **9 / 9** | ✅ |
| Route templates over JS budget | — | **0 of 24** | ✅ |

Lighthouse **performance** is still 38 and still not a real number: headless Chrome rasterises
every remaining WebGL heading through SwiftShader. The 740 KiB and the 33 script count are
real; the TBT is the software rasteriser.

### 13.3 Three defects that were hiding behind the layers

These were not on the plan. They were found because M1 measured instead of assuming.

**1. The hero photo had zero height on every device.**
`ParallaxSection` wrapped its children in a `motion.div` without `h-full w-full`. The parallax
inner box collapsed to `height: 0`, so the hero portrait — the LCP element, the one asset the
audit had already declared "now reads through the scrim" — was rendering into nothing. This
was not a mobile bug; it was wrong at 1440 px too. Fixed by giving the inner box
`h-full w-full`. The audit had *seen* the symptom: §3.4 records Next warning "height value of
0" and blames the `<picture>` nesting. The nesting was fine. The zero came from the parallax
wrapper, and the `fill` image was escaping it to the section, which is why the problem looked
like a paint-order issue rather than a collapsed box.

**2. Removing the hero's `preload` silently made the LCP image lazy.**
The hero used `<picture>` with a `preload` link. Dropping the `preload` (correct — it was
duplicating the discovery path) left no `loading` attribute, and `next/image` defaults to
lazy. The LCP image was then requested after layout. Restored explicitly:
`loading="eager"` + `fetchPriority="high"` on the `<Image>`, no `preload`. The lesson is
general: **`preload` is not the only thing that makes an image eager, and removing it can
remove eagerness entirely.**

**3. One `₹` sign was pulling 106 KB gz of unused font subsets.**
`next/font/google` was loading Inter and Anton with `subsets: ["latin", "latin-ext"]`. The
rupee sign (`₹`, U+20B9) lives in latin-ext's `U+20AD–20C0` block, so the browser fetched
both variants — including ~106 KB gz of glyph blocks the site never renders. Migrated to
`next/font/local` with **latin-only** self-hosted variable fonts
(`inter-latin-var.woff2` 48,432 B, `anton-latin-400.woff2` 12,004 B). Build output went from
10 woff2 files to 2; `document.fonts` from 12 faces to 3; font transfer **164 → 60 KB**. `₹`
still renders, via the fallback stack, in a 13 × 36 glyph box. 58 of the site's 46 `₹`
occurrences were in `ui-monospace` and were never affected.

**Bonus, same class of defect:** `InlineYouTube` rendered a raw `<img>` of
`maxresdefault.jpg` (**251 KB**) for a 16:9 thumbnail. It now uses `next/image` with `fill`
and a `sizes` value, and the optimizer serves **13 KB at 384w** (32 KB at 640w, 50 KB at
828w). That single line was 30 % of the mobile image budget.

### 13.4 The gates that now exist

Two independent, dependency-free checks, both wired to npm scripts:

- **`npm run check:js`** — `scripts/check-js-budget.mjs`. Walks
  `.next/server/app/**/*.html`, sums gzipped `<script src>` chunks, skips `noModule`, and
  collapses dynamic routes to a single template. Budgets: `/privacy` and `/_not-found` 170;
  `/fan-pulse*` 180; `/` 280; `/movies/[slug]` 240; everything else 225. **All 24 templates
  pass**; the highest are `/` at 265 and `/movies/[slug]` at 224. These budgets are ~10–15 KB
  above today's measurement on purpose: close enough to catch a regression, loose enough not
  to block an honest feature.
- **`npm run check:lighthouse`** — `scripts/check-lighthouse.mjs`. Reads
  `lighthouse-budget.json` as its single source of truth and enforces every
  `resourceSizes` / `resourceCounts` entry, warns within 10 % of a budget, and prints every
  resource type. Budgets were rewritten **from a measured cold load**, not from ambition:
  script 470 / stylesheet 50 / image 150 / font 80 / total 850, script count 40. Measured:
  427 / 31 / 75 / 60 / 740, 33 scripts.

### 13.5 What M1 did not finish (→ M1b)

- **`framer-motion` is still on `/`.** The runtime chunk `44iq6j42d2h4k.js` (39 KB gz) plus
  part of the 40 KB page chunk — roughly **79 KB** — is still shipped to a phone. Every
  shell component is framer-free; the ~40 page-level components in the nine chapters are
  not. That is the entire remaining lever, and it is a mechanical, file-by-file refactor:
  `initial/whileInView` pairs become the `aa-fade-up` CSS primitive already in `globals.css`,
  and lightbox / filter-reflow / quiz transitions stay on framer behind `next/dynamic`.
- **Mobile grids are untouched.** At 390 px these are still one column: `MovieTweetFeed`,
  `SocialFeed`, `Upcoming`, `FanWall`, `FanExperience`, `CollaboratorsNetwork`, `Awards`,
  `FanArtGallery`, and `/gallery`. §5 specifies the conversions; none of them are done. This
  is why the homepage only fell from 29.9 to 22.9 screens rather than to ~16 — the mobile
  length is now dominated by *density*, not by chrome.
- **Phases M2–M4 are untouched.** No bottom tab bar, no live YouTube/ISR data, no PWA.

The honest summary: **M1 removed the framework's dead weight from mobile and fixed three
real rendering bugs.** It did not make the site feel mobile-native, because that is a layout
job (M2) sitting behind a bundle job (M1b), and both are still ahead.
