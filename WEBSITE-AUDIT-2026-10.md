# Allu Arjun Fan Site — Deep Audit & “Smooth + Professional” Roadmap

**Audited:** 25 Oct 2026 · **Build:** Next.js 16.2.10, React 19.2.4, Tailwind v4, Framer Motion 12, Three.js 0.185
**Updated:** 2 Nov 2026 — Sprints 1–2 and Phase M1 are recorded in §10 with measured results.
**Method:** full source review, production build + `next start`, live desktop audit at 912×670, mobile audit at 390×844 (iframe viewport), Lighthouse, DOM/measurement probes, scroll-performance trace.

---

## 1. Verdict

The site is **ambitious and visually distinctive** — the chapter-based narrative, WebGL name, coverflow filmography and the gold/obsidian art direction are genuinely above average for a fan project. The foundations (Next 16 App Router, 45 static routes, per-film SSG, SEO plumbing, reduced-motion support, skip link, focus trap) are solid.

What holds it back is not a lack of ideas — it is **too much of everything at once**:

1. **74 screens of homepage** (49,835 px at 912×670) with 19 sections.
2. **8 live WebGL contexts** on load, most off-screen, one running a permanent animation loop.
3. **~4.7 MB of initial transfer**, including a 2.2 MB PNG and a 950 KB GLB for a section 48,000 px down the page.
4. **Duplicated pages/sections and duplicate data sources**, so numbers and stories disagree.
5. **Trust and polish gaps**: invented testimonials, "live" numbers that are partly projected, a broken light theme, mobile collisions, and 10 routes that all canonicalise to `/`.

Fix the runtime architecture and the information architecture, and the same design will feel premium instead of heavy.

---

## 2. What I measured

### Build & audit scores

| Check | Result |
|---|---|
| `next build` | ✅ Passes, 45 routes (all marketing pages static, 5 movie + 21 film pages SSG) |
| Lighthouse — Accessibility | **95** |
| Lighthouse — Best Practices | **100** |
| Lighthouse — SEO | **100** |
| Only a11y failure | **20+ video play buttons with no accessible name** (`SocialFeed`) |
| Build warning | `Failed to download dynamic font for ◆` (OG image uses a glyph fallback font can't render) |

### Page weight / structure (production build, 912×670 viewport)

| Metric | Value |
|---|---|
| Homepage length | **49,835 px ≈ 74 viewports** |
| Sections | 19 |
| Tallest sections | Box Office **8,380 px** (12.5×100vh pinned), Timeline **6,974 px**, About **4,611 px**, Filmography **3,848 px**, Collaborators **3,751 px**, Social **3,221 px** |
| DOM nodes | **6,188** |
| `<img>` elements | 52 |
| Requests | 42 |
| JS transferred | **461 KB** (2.2 MB raw, 36 chunks) |
| JS in `public/` assets | **11.75 MB total**, of which **6.3 MB is Godzilla** (`godzilla.png` 2.23 MB, `godzilla1.png` 2.18 MB, `.glb` 1.85 MB) |
| Initial transfer | **4.7 MB** — incl. **2,229 KB `godzilla1.png`**, **949 KB `.glb`**, **575 KB `aa23.jpg`** preload, 73 KB `raaka.jpg`, 52 KB `aa25.jpg` |
| Canvas elements at load | **8** (6 off-screen, all mounted) |
| Client components | **71 of 88 source files** (`"use client"`) |
| API calls on homepage load | **5** × `/api/bookmyshow/[slug]` (plus 1s+ latency each in dev) |

### Scroll smoothness (production server, headless VM)

| Scenario | Avg frame | p95 | Long tasks |
|---|---|---|---|
| Scroll 0 → 14k px | **64 ms (~16 fps)** | 130 ms | 18 (965 ms) |
| Scroll 0 → 20k px | **94 ms (~11 fps)** | 167 ms | **49 (3.1 s) in 6 s** |
| Same scroll with canvases hidden | 67 ms | 87 ms | 40 (2.3 s) |
| Canvas-free section (21k → 26k) | 101 ms | 202 ms | 25 (1.85 s) |

> Caveat: this is a headless/VM environment with software rendering, so absolute FPS is pessimistic. The **relative** signal is what matters: even without WebGL the page is doing far too much per frame, and the WebGL scenes make it materially worse. On a mid-range phone this page will not feel "smooth".

---

## 3. Critical issues (fix first)

### 3.1 Homepage is a 74-screen wall
19 full sections on one route, several pinned for 10–12 screens. Users cannot scan it, internal linking is meaningless, and every section competes for attention. The standalone routes (`/about`, `/awards`, `/timeline`, `/gallery`, `/filmography`) duplicate the same stories with **separate hard-coded data**, so they drift apart (e.g. **Footer says 21 films, the rest says 22**; Timeline says "four decades", About says "two decades").

**Fix:** Homepage = hero + 7–9 curated highlights, each ending in “Explore →” to a dedicated route. Keep one data module per domain (`films`, `awards`, `timeline`, `quotes`, `projects`) and import it everywhere.

### 3.2 Eight WebGL contexts, one never pauses
`ThreeName` runs `requestAnimationFrame` forever (no IntersectionObserver, no `visibilitychange`), with a **2048² shadow map**, PMREM environment and DPR up to 2. `SignatureAA3D`, 5× `ThreeHeading` and `GodzillaStage` add 7 more contexts. iOS Safari caps contexts aggressively; losing the oldest context gives blank headings with no fallback. Only the hero canvases are inside `ErrorBoundary`.

**Fix:** budget **≤2 contexts**; share a renderer or replace `ThreeHeading` with CSS/SVG; pause all scenes on IO + tab hide; shadow map 1024; DPR cap 1.5; disable AA on mobile; wrap every canvas in an error boundary with a text fallback.

### 3.3 Everything mounts at once
`next/dynamic` only splits code — it does not defer execution. All 18 sections hydrate and mount on first paint; that is why the 2.2 MB kaiju PNG and the 950 KB GLB are fetched while the user is looking at the hero. It is also why the BookMyShow API is hit 5× on load.

**Fix:** a `LazySection` wrapper that renders a skeleton until `useInView(rootMargin: "600px")` (or a click for heavy scenes). Initial load should mount **hero + first section only**.

### 3.4 Hero photo is invisible
The hero renders `hero-bg.jpg` (227 KB) and a dedicated mobile crop, then covers them with an **opaque** radial gradient (`#2b0d0a → #100504`), `from-obsidian/90 via-obsidian/45 to-obsidian/95` and `bg-obsidian/35`. Net effect: a flat gradient, no face — the emotional anchor of a tribute site is hidden.

Also: `<picture><source><Image fill /></picture>` makes Next warn “parent element has invalid position `static`” and “height value of 0”. It currently works because `fill` escapes to the nearest positioned ancestor, but it is fragile and produces hydration warnings.

**Fix:** let the portrait read through (opacity 0.25–0.4 + blend/duotone, or a shaped mask), and replace `<picture>` with a single `next/image` + `sizes`/`media` art direction.

### 3.5 Light theme is not shippable
The toggle is visible on desktop, but switching to light produces: black navbar on a cream page, white/gold 3D headings on white (invisible), and labels at `smoke/30–40` that vanish. The hero keeps its dark hard-coded gradients. Shipping a broken toggle is worse than not shipping one.

**Fix:** either delete the toggle (a cinematic dark tribute does not need a light mode) or implement it as a real design system pass (tokens only, no hard-coded hex in components, 4.5:1 contrast).

### 3.6 Mobile hero collisions
At 390×844:
- the fixed hamburger (16,16, 44×44) sits **on top of the navbar AA logo** and the ChapterKicker at (20,20) — the brand and chapter marker disappear;
- the gold “AA” signature overlaps the “THE ICON STAR / BUNNY” title;
- the hero is `100dvh` with fixed 260 px name + 110 px signature, so on short phones (667–740 px) content is clipped rather than reflowed.

**Fix:** mobile header = hamburger + wordmark with reserved space; move the chapter kicker below the header; use `clamp()` sizing and `min-h-[100svh]` with a scroll-safe layout; hide the signature under 480 px or reposition it.

### 3.7 Metadata & domain
- Root layout sets `alternates.canonical: "/"`. **Every route without its own metadata inherits it** — `/about`, `/awards`, `/timeline`, `/gallery`, `/filmography`, `/fan-wall`, `/fan-art`, `/ar-experience`, `/countdown` all canonicalise to the homepage and share the homepage title/description.
- `metadataBase`/sitemap/robots use **`https://alluarjun.com`**, while the README's live deployment is `alluarjun-fanverse.vercel.app`. Canonical + OG URLs therefore point at a domain the project does not control.
- Only `layout.tsx`, `quiz`, `soundtrack`, `movies/[slug]`, `filmography/[slug]` define metadata.

**Fix:** set the real domain (`NEXT_PUBLIC_SITE_URL`), remove the global canonical, add `generateMetadata` to every route, and generate per-route OG images.

### 3.8 Content integrity
- **Fan testimonials are invented** — named people ("Priya Sharma, Hyderabad", "David Wilson, London") presented as real fan quotes. This is the single biggest credibility risk.
- **"Live" BookMyShow interest counts are partly fabricated** — the API falls back to `projectInterested()` (a synthetic growth curve) and labels it `"projected"`, but the UI presents it as live data.
- **Interview quotes are "paraphrased"** per the README, yet rendered as quotes attributed to him.
- **Fan Wall is `localStorage` only** with `SEED_TRIBUTES`; it looks like a global community but is per-browser.
- Counts disagree (21 vs 22 films, 2 vs 4 decades).

**Fix:** remove or clearly label synthetic content; cite real quotes with source + date; either back the fan wall with a database/moderation or label it “saved in this browser”; make one data source of truth.

### 3.9 Missing resilience
No `app/error.tsx`, `app/global-error.tsx` or `app/loading.tsx`. A runtime failure in any section (e.g. WebGL loss outside the hero) takes down the whole route to the default error screen.

---

## 4. Performance deep dive (what to remove or defer)

| Cost | Where | Recommendation |
|---|---|---|
| 2.2 MB + 2.18 MB PNG + 1.85 MB GLB | `MassEntryCountdown` / `GodzillaStage` | Compress to AVIF/WebP + Draco GLB (`~<600 KB` total); or make it a static “poster” until the section is in view and/or the user taps “Start 3D”. |
| 575 + 73 + 52 KB eager images | Raw `<img>` in `Upcoming` (no `loading=lazy`) | `next/image` + `sizes` + lazy; only the hero gets `priority`. |
| 8 canvases | `ThreeName`, `SignatureAA3D`, 5× `ThreeHeading`, `GodzillaStage` | ≤2 live contexts; IO/visibility pause; render-on-demand; CSS/SVG headings. |
| Permanent RAF | `ThreeName`, `CursorGlow` | Stop on IO exit / `document.hidden`; render only on change. |
| Full-screen animated grain | `body.film-grain` (fixed 200% layer) | Remove animation, use a small tiled static texture, disable on mobile/reduced motion. |
| Fixed scanline, cursor trail, 3 fixed cursor layers | `GoldScanline`, `CursorGlow`, `CustomCursor` | Disable on touch and reduced motion; combine into one composited layer. |
| `blur-[150px]`–`blur-[400px]` circles | ~every section | Cap at 80–120 px, use `radial-gradient` instead of filter where possible. |
| 6.2k DOM nodes | 52 images + 19 sections | Lazy-mount + collapse duplicates; target <3k. |
| 461 KB JS gz / 2.2 MB raw | 71/88 client files | Keep sections server-rendered; isolate motion in small client islands. |
| 5 API calls on load | `BookMyShowCard` ×5 | Fetch once (shared cache), defer until in view, show a skeleton. |
| 2.6 s preloader | `Preloader` | 400–600 ms max, or drop it; never block LCP. |
| 3 font families | Inter, Anton, JetBrains Mono | Keep 2; use `display: swap` + preload only the hero face. |

**Dependency note:** Three r185 deprecates `PCFSoftShadowMap` (console warning), and the Godzilla GLB uses `KHR_materials_pbrSpecularGlossiness` (unsupported) — the model loads with degraded materials. Re-export the GLB as metallic-roughness + Draco.

---

## 5. Visual & UX polish checklist

- **Contrast:** microcopy at 8–10 px with `text-smoke/20–40` or `text-gold/30` is below AA and unreadable in bright rooms. Minimum 11 px for meta text, 12–14 px for body, and use `/60–70` on dark.
- **Hierarchy:** every section shouts with Anton + gold + glow + 3D. Reduce to 2 display sizes and one accent per section; let whitespace do the work.
- **Consistent section language:** `ChapterKicker` is used in some sections, not others; dividers vary; `SectionReveal` wraps everything, so the “gold sweep” fires 18 times.
- **Filmography/Box office numbers** should show source + as-of date, and separate “gross” from “inflation-adjusted”.
- **Nav:** the desktop nav has 9 links plus 3 socials plus a theme toggle; on 1024–1280 it is tight. Group “Fan Zone” (Wall, Quiz, Fan Art, AR) under one menu.
- **Loading/empty states:** skeletons exist for dynamic sections but not for the API cards; add them.
- **404/error pages:** custom 404 exists and looks good; add an error page with the same shell.
- **Sound:** `SoundtrackPlayer` is a separate page; if audio autoplays anywhere, require a user gesture.

---

## 6. Accessibility

Good: skip link, focus-visible outlines, focus trap + Escape + swipe in the mobile sidebar, `aria-current` on section nav, reduced-motion in CSS + `MotionConfig`, alt text on most images.

Still to fix:
- 20+ icon-only play buttons in `SocialFeed` → `aria-label="Play <title>"`.
- `CursorGlow` / `CustomCursor` are decorative but the native cursor is not hidden — verify they don’t cover focus rings.
- `aria-expanded` on the mobile menu is present; add `aria-controls`.
- Video iframes: ensure `title` on every embed.
- Contrast (see above); test with axe at 320 px and 200% zoom.
- `SectionNav` dots are only `hidden lg:flex`; fine, but the mobile equivalent (sidebar) should expose the same anchors.

---

## 7. Recommended plan

### Phase 0 — Correctness & trust (1 day)
1. Replace the domain with the real deployment; remove global canonical; add per-route metadata + OG.
2. Remove invented testimonials; label projected BMS data; fix 21/22 and 2/4 decades.
3. Remove the light theme toggle (or hide it until implemented).
4. Add `app/error.tsx`, `app/global-error.tsx`, `app/loading.tsx`.
5. `aria-label` every play button; fix the OG `◆` glyph.
6. Fix mobile hamburger/logo/chapter-kicker collision and signature overlap.

### Phase 1 — Smoothness (2–4 days)
1. `LazySection` + IO-gated mounting for everything below the first viewport.
2. WebGL budget: pause on IO/hidden, shadow 1024, DPR 1.5, no AA mobile, ≤2 contexts.
3. Remove the permanent RAF in `ThreeName`; render on demand.
4. Kill/simplify grain, scanline, cursor layers and 200–400 px blurs.
5. Image pipeline: remaining `<img>` → `next/image`; compress Godzilla assets; Draco the GLB; hero art direction fix.
6. Preloader → 500 ms or remove; defer/skip on repeat visits.
7. BookMyShow: one cached request, mounted only when visible.

**Expected:** initial transfer **4.7 MB → <1.2 MB**, canvases **8 → ≤2**, JS **461 → ~300 KB gz**, scroll **~10–16 fps → 50–60 fps** on the same VM, DOM **6.2k → <3k**.

### Phase 2 — Information architecture & visual system (2–3 days)
1. Homepage → 8–10 sections, each a teaser with a route CTA.
2. One data layer (`src/data/*.ts`) for films, awards, timeline, quotes, projects.
3. Hero redesign for short/tall viewports with `clamp()` and safe-area spacing; let the portrait show.
4. Type scale + spacing scale + one section-header component; reduce glow/gold noise.
5. Move theme handling to tokens if light mode is kept.

### Phase 3 — Quality gates & product (2 days)
1. Playwright smoke tests (home, filmography, one film, gallery, quiz, fan wall) + 320 px / 768 px / 1440 px screenshots.
2. Lighthouse CI with budgets (LCP < 2.0 s, CLS < 0.05, INP < 200 ms, JS < 250 KB gz).
3. Sentry (or equivalent) + Web Vitals analytics.
4. Fan wall backend (Supabase/Firebase) with moderation, or explicit “local only” copy.
5. Privacy/contact/takedown page + “unofficial fan project” in header/OG.
6. Real social/news feeds with caching (YouTube Data API) instead of hard-coded items.

---

## 8. Budgets to hold the bar

| Metric | Target |
|---|---|
| LCP (mobile 4G) | < 2.0 s |
| CLS | < 0.05 |
| INP | < 200 ms |
| Scroll | 60 fps, no long task > 50 ms in normal use |
| Initial JS | < 250 KB gzipped |
| Initial images/fonts | < 800 KB |
| WebGL contexts | ≤ 2 |
| Homepage length | < 15,000 px (~15–18 screens) |
| Lighthouse | ≥ 95 Performance / 100 A11y / 100 BP / 100 SEO |
| DOM nodes | < 3,000 |

---

## 9. Bottom line

You already have the hard part — a distinctive art direction and a lot of content. The next jump in quality comes from **subtraction and deferral**: fewer sections on the homepage, fewer live 3D scenes, fewer overlapping data sources, fewer invented facts. Do Phase 0 + Phase 1 and the site will feel dramatically faster and more credible without losing any of its personality.

---

## 10. Execution log — October 2026

Every phase below was implemented and measured against a production build (`next build && next start`).

### What shipped

**Phase 0 — correctness & trust**
- Per-route title/description/canonical/OG on all 46 prerendered URLs, generated by `pageMetadata()`; `metadataBase` comes from `NEXT_PUBLIC_SITE_URL` (falling back to the Vercel URL).
- `sitemap.xml` (derived from nav data + `films` + `movies`), `robots.txt`, `manifest.webmanifest`, a real `opengraph-image`, and JSON-LD for the person.
- Light theme deleted. Fabricated testimonials, seeded fan tributes and invented quotes replaced with labelled, verifiable content; modelled box-office numbers marked as estimates.
- `error.tsx`, `global-error.tsx`, `loading.tsx`, skip link, focus traps, labelled controls, and mobile collision fixes.

**Phase 1 — smoothness**
- WebGL scenes now pause when off-screen or when the tab is hidden; DPR capped; `CursorGlow` stops its RAF loop; preloader cut from 2600 ms to 520 ms; grain plate is static.
- Images re-encoded (`godzilla.webp` 193 KB, `godzilla1.webp` 204 KB, `aa23.webp`); the Godzilla GLB compressed with meshopt (1.9 MB → 471 KB). Hero portrait now reads through the scrim.
- Blur radii over 180 px capped at 120 px; pathological scroll-linked work removed from Box Office.

**Phase 2 — information architecture**
- Homepage reduced from 19 sections to **9 chapters**, each ending in an `ExploreCta` to its own route: Hero, Name Wall, About, Upcoming, Filmography, Box Office, Awards, Timeline, Countdown.
- Five missing routes built: `/quotes`, `/collaborators`, `/pushpa`, `/videos`, `/fan-pulse`, plus `/explore` as the index. Navigation (`src/lib/nav.ts`), footer, mobile drawer, sitemap and skip targets all read from one list.
- Duplicate headers/footers/back-links removed from 10 routes; every route now renders exactly one `<main id="main-content">` and one `<h1>`.
- **One data layer per domain**: `src/data/awards.ts` and `src/data/timeline.ts` now feed both the homepage teasers and the full `/awards` / `/timeline` routes (27 award listings across 5 categories; 29 milestones). The duplicate arrays had already drifted — the old `/awards` credited the National Award to *Vedam*/2010 while the homepage credited *Pushpa: The Rise*/2023. Icon keys map to glyphs through `AwardGlyph` / `TimelineGlyph`, so the data stays framework-free.
- Homepage length: **32,849 → 21,581 px** desktop, **39,014 → 28,547 px** mobile (−27%). Timeline shows its 14 turning points, Filmography 8 of 21 posters, Box Office costs 45vh per film instead of 100vh.

**Phase 3 — quality gates**
- `npm run test:smoke` — 6 dependency-free crawl tests (sitemap completeness, per-URL metadata, one main/h1 per page, nine anchors, nav reachability, robots/manifest, 404s). See `tests/smoke.test.mjs`.
- Web Vitals: `src/components/WebVitals.tsx` beacons LCP/CLS/INP/TTFB/FCP to `src/app/api/vitals/route.ts`, which writes one log line per metric. No SDK, cookie, IP or identifier.
- Lighthouse budgets: `lighthouse-budget.json` (resource sizes) + `npm run check:lighthouse` (`scripts/check-lighthouse.mjs`, no dependencies). Gates a11y/BP/SEO at 100, CLS ≤ 0.05, DOM ≤ 3,000, total ≤ 1,000 KB; reports the 250 KB JS target as a warning.
- `/privacy` — unofficial-project disclaimer, data handling (three local-storage keys, no accounts/cookies), image/trademark credits, takedown route. Linked from the footer and included in the sitemap.

**Sprint 1 — trust bugs, accessibility, budget**

*Trust (things that were simply wrong)*
- `/movies/raaka` and `/movies/aa23` pointed their hero poster at `/upcoming/…`, a directory that has never existed. Both now resolve to `/thumbnail/raaka.jpg` and `/thumbnail/aa23.webp`, and the smoke suite fails if any movie page renders a poster URL that 404s.
- Sixteen engagement blocks (`likes` / `reposts` / `views`) were attached to announcement posts as if they were measured. The numbers were invented, so the `stats` field is gone from `MovieTweet` and the component; the feed now says plainly that post text summarises public announcements and that counts are omitted because they cannot be verified. Ribbon renamed "Latest Announcement", and "Follow the live conversation on X" (which promised a feed that does not exist) became "Open the conversation on X".
- The countdown hard-coded `2027-12-31` for Raaka — a date no one announced — and rendered a live day/hour/minute ticker against it. Both releases now carry `releaseDate: null` plus an explicit `releaseWindow` ("Expected 2027", "Date TBA"). The ring shows the year and the word *Expected*, or *TBA*, and the panel states that no official date has been announced.
- The fan-art gallery seeded twelve artworks with invented artists, cities and like counts, and every image URL 404'd — the cards were gradients pretending to be art. All twelve are deleted along with the dead `url` and `likes` fields. The gallery now ships genuinely empty with a "The wall is open" state that says so, and the form builds a **local-only card preview** (no upload, no URL input, no like button) labelled "Nothing is uploaded — this stays in your browser".
- `/fan-pulse` was styled as a live news desk. It is now labelled "Update Archive", carries "Last checked 9 Jul 2026 · Live feed coming next", uses "Top story" instead of "Breaking", and "Visit source" instead of "Read More".

*Accessibility*
- Movie pages rendered **three `<h1>` elements** (the WebGL title plus both error-boundary fallbacks). Both fallbacks are now `aria-hidden` `<div>`s, and the smoke suite asserts exactly one `<h1>` on every sitemap URL.
- The movie fact sheet nested `dt`/`dd` two levels inside `<dl>`, which axe reports as `definition-list` + `dlitem`. Rebuilt as a two-column grid so `dt` and `dd` are direct children of a `div` that is itself a direct child of `<dl>`.
- Heading order fixed where a level was skipped: `/fan-pulse` (h3→h2), `/fan-wall` (h4→h3 names, h3→h2 form), `/gallery` (h3→h2 card and lightbox titles), footer (h4→h2). Fixed structurally rather than by adding sr-only headings, so the outline now matches what is visible.
- Contrast: 224 `text-smoke/*` opacity steps raised site-wide (20–25→60, 30→75, 35→80, 40–45→85, 50→75, 55→80, 60–65→85). `text-smoke/70` on `#09090f` measured 3.35:1; the smallest labels needed `/85`–`/90`.
- Tap targets: Upcoming's "Key Details" toggle, the countdown project tabs and every footer link are now ≥44 px tall.
- `scroll-padding-top: 5rem` so in-page anchors stop landing under the fixed navbar.
- JetBrains Mono dropped entirely. Sub-10 px mono was the worst contrast offender on the site, and it cost 56 KB; `--font-mono` now resolves to a system mono stack with zero download.

*Budget*
- Eight images re-encoded with sharp (mozjpeg/WebP, width capped): **2,348 KB → 969 KB** (−59%).
- Font transfer **220 → 164 KB**; total transfer **888 → 801 KB**; initial JS **453 → 436 KB**; DOM 2,727 → 2,850 nodes (the extra nodes are the honest empty state and provenance copy).
- Lighthouse accessibility is **100 on all seven routes tested** (home, `/movies/raaka`, `/fan-art`, `/fan-pulse`, `/fan-wall`, `/gallery`, `/quiz`); home is 100 / 100 / 100 for a11y, best practices and SEO, and `npm run check:lighthouse` passes.
- Smoke suite grew from 6 to 7 tests (poster assets exist; exactly one `<h1>` per URL).

**Sprint 2 — the updates hub**

*From one hard-coded component to a real archive*
- `/fan-pulse` was a 487-line client component with the twelve entries inlined in JSX, a hand-maintained `dateSort: 20260709` integer beside every human date, and a `visibleCount` that hid records behind a "load more". It is now three pieces: `src/data/updates.ts` (the records and the date/grouping helpers), `src/components/UpdatesHub.tsx` (search, filters, year groups) and a statically generated article route at `/fan-pulse/[slug]`.
- Dates are ISO (`YYYY-MM-DD`) with an explicit `precision: "day" | "month"`. Two entries only ever had a month, so the UI prints "Nov 2025" instead of inventing the 20th. `<time dateTime>` and sorting both read the same field, so they cannot drift.
- The hub is a server component with `CollectionPage` + `ItemList` JSON-LD; every entry page is prerendered with `NewsArticle` + `citation`, `dynamicParams = false`, its own canonical and `publishedTime`. Twelve new URLs, each with `lastModified` set to the entry's own date so a rebuild never tells a crawler that old reporting changed.
- Search matches title, summary, tag and outlet. Category chips carry `aria-pressed` plus counts, a pressed chip toggles back to all, the result count is an `aria-live` region, and the empty state offers "Clear filters". The lead card is only pinned on the unfiltered view — while someone is searching, a fixed "latest" is just one more result in the way.
- **Motion removed on purpose.** No scroll-reveal on the archive; only hover states transition. Content that fades in on scroll is content a visitor can miss, and an archive is the last place to hide a record behind an animation.
- Every entry names the outlet that reported it. Where the recorded link is the outlet's front page rather than the article, the page says so in a sentence instead of implying a precise citation. One `UPDATES_LAST_VERIFIED` date ("last checked 9 Jul 2026") replaces any per-entry "verified" claim.
- `context` paragraphs only restate what is already published elsewhere on this site (film pages, filmography, awards). They are never new reporting.

*One source for the official accounts*
- Instagram was three different values: the footer linked `instagram.com/alluarjun`, the archive displayed `@alluarjunonline`, and the person JSON-LD pointed at `instagram.com/alluarjunofficial`. Only `@alluarjunonline` is the verified account. `src/lib/social.ts` now defines the three profiles once, and the footer, the archive and `sameAs` all read from it. Facebook was dropped rather than guessed.
- The archive's "official handles" cards were static `div`s, not links; the footer's social buttons were 40 px. Both are real 44 px links now, and their `aria-label` carries the handle.

*Bugs found while wiring it up*
- `/movies/[slug]` and `/filmography/[slug]` answered **200** for unknown slugs. `notFound()` ran after the route shell had already streamed, so the status line was sent before the page decided it did not exist — a soft 404 that search engines will index. Both now set `dynamicParams = false` and return a real 404; the smoke suite asserts it.
- The root `loading.tsx` put an 80vh Suspense fallback in the initial HTML and swapped the real page in after paint. Measured CLS was 0.0 on some loads and 0.2–0.4 on others (home, `/movies/raaka` and `/fan-pulse` all hit it). Every route here is prerendered, so the fallback had no slow route to cover; it is removed and CLS measured **0.0 across twelve loads**. A genuinely dynamic segment added later should get its own `loading.tsx` inside that segment.
- The entry page's previous/next footer left half the grid empty for the newest entry; the older card now spans the row.
- `aria-controls` added to the mobile menu button, pointing at the drawer's new `id`.

### Measured result

| Metric | Before | After |
|---|---|---|
| Lighthouse accessibility | 96 | **100** |
| Lighthouse best practices / SEO | 100 / 100 | **100 / 100** |
| Transfer (homepage, cold) | 944 KB | **864–888 KB** |
| Images | 182 KB | **98 KB** |
| DOM nodes | 6,188 | **2,727** |
| Desktop page height | 32,849 px | **21,581 px** |
| Mobile page height | 39,014 px | **28,547 px** |
| Hero mobile image | 119 KB JPEG | **35 KB WebP** |
| WebGL contexts at load | 5 | **2** (hero only) |

Lighthouse performance (31–42) and TBT (4–8 s) are not meaningful here: headless Chrome renders every WebGL heading with SwiftShader. Layout stability is 0.002 and the transfer/a11y numbers are real. The last manual pass also confirmed zero console errors/warnings, no horizontal overflow, and the footer contrast fix (`text-smoke/40` at 1.8:1 → `text-smoke/90`).

### Sprint 1 measured

| Metric | Before Sprint 1 | After Sprint 1 |
|---|---|---|
| Lighthouse a11y — `/movies/raaka` | 89 | **100** |
| Lighthouse a11y — 7 routes | 89–96 | **100 × 7** |
| `<h1>` elements on a movie page | 3 | **1** |
| Heaviest 8 images | 2,348 KB | **969 KB** |
| Font transfer | 220 KB | **164 KB** |
| Total transfer (homepage) | 888 KB | **801 KB** |
| Initial JS | 453 KB | **436 KB** |
| Fan-art cards | 12 invented, 12 broken images | **0, honest empty state** |
| Fabricated engagement blocks | 16 | **0** |
| Countdown dates | 1 hard-coded guess | **0 — windows only** |
| Smoke tests | 6 | **7** |

Everything above was verified against a production build (`next build && next start`): `tsc --noEmit` clean, `npm run test:smoke` 7/7, `npm run check:lighthouse` passing, and ESLint unchanged at the 14 intentional `react-hooks` / ref-during-render errors in the WebGL components.

### Sprint 2 measured

| Metric | Before Sprint 2 | After Sprint 2 |
|---|---|---|
| `/fan-pulse` source | 12 entries inlined in a 487-line client component | 12 records in `src/data/updates.ts` + one client component for filtering |
| Update URLs | 1 (`/fan-pulse`) | **13** (hub + 12 entry pages) |
| Sitemap URLs | 45 | **57** |
| Entry-page client JS | — | **0 KB of page-specific JS** (server component; only the shared layout hydrates) |
| Lighthouse a11y — hub / entry page | — | **100 / 100** |
| Soft-404 dynamic route families | 2 | **0** |
| CLS with `loading.tsx` present | 0.0–0.4, intermittently | **0.0** (12 measured loads) |
| Instagram URLs in the codebase | 3 different values | **1** |
| Smoke tests | 7 | **9** |

`tsc --noEmit` clean, `npm run build` prerenders 65 pages (57 sitemap URLs + API routes + manifest/robots/OG), `npm run test:smoke` 9/9, `npm run check:lighthouse` passing (a11y 100 · bp 100 · seo 100 · CLS 0.000 · DOM 2,849 · 801 KB total), ESLint unchanged at 14 errors / 29 problems.

### Phase M1 measured — mobile shell, WebGL and budget

Detailed working is in `MOBILE-STRATEGY-2026-11.md` §13. Summary:

| Metric | Before M1 | After M1 |
|---|---:|---:|
| `/privacy` initial JS (gz) | 245 KB | **159 KB** |
| `/` initial JS, HTML-parse (gz) | 306 KB | **265 KB** |
| `/` JS transferred at 390 px (gz) | 423 KB | **272 KB** |
| `/` total transfer at 390 px | 526 KB | **362 KB** |
| Homepage height at 390 px | 29.9 screens | **22.9 screens** |
| `<canvas>` elements at 390 px | 2 | **0** |
| three.js chunk requested on mobile | yes (149 KB gz) | **no** |
| Font transfer | 164 KB | **60 KB** |
| Lighthouse total transfer / scripts | 845 KiB / — | **740 KiB / 33** |
| Route templates over JS budget | — | **0 / 24** |

*Shell de-framed.* `Navbar`, `Footer` (now a server component), `MobileSidebar`,
`SectionNav`, `PageTransition`, `Preloader`, `CustomCursor` and `not-found.tsx` no longer
import `framer-motion`; the CSS primitives live in `globals.css`. `MotionProvider` is deleted.
`DesktopChrome` lazy-loads `CustomCursor`, `CursorGlow`, `GoldScanline` and `SectionNav` behind
`matchMedia("(pointer: fine)")`, so phones never request them. `lucide-react` is out of the
shell entirely — five inline glyphs in `icons/UiIcons.tsx` replace it.

The single largest contributor was **`not-found.tsx`**: Next bundles the root not-found
boundary into every route's client graph, so one framer-based 404 page was costing the whole
site. De-framing it alone dropped `/privacy` 245 → 197 KB gz.

*WebGL off mobile.* `ThreeHeading` and `ThreeMovieTitle` now bail before touching `three` and
load it with `await import()` inside the effect, and their `<canvas>` is gated on
`useMediaQuery(WEBGL_QUERY)`. A 390 px phone requests no three.js chunk at all.

*Three real bugs found by measuring:*
- The hero portrait rendered into a **zero-height box on every viewport**: `ParallaxSection`'s
  inner `motion.div` had no `h-full w-full`. This is the "height value of 0" warning in §3.4 —
  the `<picture>` nesting was never the cause.
- Removing the hero `<picture>`'s `preload` silently made the LCP image **lazy**
  (`next/image`'s default). Restored with explicit `loading="eager"` + `fetchPriority="high"`.
- `next/font/google` with `subsets: ["latin", "latin-ext"]` fetched **106 KB gz of unused glyph
  blocks** because one `₹` (U+20B9) sits in latin-ext. Migrated to `next/font/local` with
  latin-only variable fonts: 10 woff2 files → 2, 12 font faces → 3, font transfer 164 → 60 KB.

*Budgets are now measured, not aspirational.* `npm run check:js`
(`scripts/check-js-budget.mjs`) parses every prerendered route and fails over its ceiling — all
24 templates pass. `npm run check:lighthouse` now reads `lighthouse-budget.json` as its single
source of truth and enforces every size and count entry; the budgets were rewritten from a
measured cold load.

`tsc --noEmit` clean, `npm run build` prerenders 65 pages, `npm run test:smoke` 9/9,
Lighthouse 100/100/100 with CLS 0.000.

### Deliberate deviations

- **Playwright replaced by `node:test`.** A crawl-level suite catches the failures that matter (5xx, missing metadata, duplicated landmarks, dead nav) without a browser download in CI. Screenshot diffs remain a possible later addition.
- **Fan wall stays local-only**, with explicit copy on the wall itself and the privacy page. A moderated backend is a product decision, not a polish task.
- **No live YouTube/news feeds.** They need API keys, quotas and a server cache; the current cards are clearly presented as curated.
- **Awards and timeline are now single-sourced.** `src/data/awards.ts` (5 categories, 27 listings) and `src/data/timeline.ts` (29 milestones, 14 turning points) feed both the homepage teasers and the full routes, so counts, dates and the National Award credit can no longer drift; the homepage renders the three most prestigious cabinets and the 14 highlights, while `/awards` and `/timeline` render everything.
- **Homepage is 28.5 k px, not the 15 k budget.** Getting there means cutting About, Upcoming or Box Office in half; all three are now teasers, and further cuts would remove content rather than chrome.
- **Initial JS is 453 KB, not 250 KB.** three.js accounts for the gap; replacing the WebGL headings with CSS 3D is the only way under that line and would change the site's signature look.
- **The countdown shows a window, not a date.** A live ticker needs a real release date, and none has been announced for either film. Shipping a guessed date would have produced a countdown that silently expired or reset; the ring now reads "Expected 2027" / "TBA" and says so in words.
- **The fan-art wall launches empty.** Twelve invented artworks were worse than no artworks: they looked like a working community and every image 404'd. The wall now states that nothing is seeded, and the form previews a card locally instead of pretending to publish. A real wall needs a backend and a moderation policy — the same product decision as the fan wall, not a polish task.
- **The updates hub is a dated log, not a live feed.** Every entry records what a named outlet reported on a known date, and the page shows one "last checked" date rather than a per-entry verification stamp. A live feed needs a news API, a quota and a cache; without one, the honest artefact is an archive that says what it is.
- **No follower counts or engagement numbers anywhere.** They change daily, and a stale number reads as a claim. The social cards show the handle and link out.
- **Update entry pages ship no page-specific client JavaScript.** They are server components; search and filtering live only on the hub. An article should read instantly, and the only interactive things on it are links.
- **The root `loading.tsx` is gone.** It was added in Sprint 1 and measured 0.2–0.4 CLS on several routes, because the streamed fallback was swapped for the real page after paint. Every route is prerendered, so it covered nothing. Restore it inside a segment only if that segment becomes genuinely dynamic.
- **M1's JS targets were wrong, and the docs now say so.** `/privacy` ≤ 100 KB gz and `/` ≤ 150 KB gz were written before a build existed to measure. Summing the chunks every App Router route must download gives a **~145 KB gzip floor** (react-dom 71, RSC flight 36, router 13, shims 18) before any site code runs. `/privacy` is now 159 KB — 91 % framework. The targets in `MOBILE-STRATEGY-2026-11.md` §6.6 and §11 are annotated with what was actually measured rather than quietly left standing.
- **`framer-motion` is still on the homepage.** The shell is framer-free, but ~40 page-level components in the nine chapters still use `whileInView`. That is ~79 KB gz on a phone (`44iq6j42d2h4k.js` 39 KB runtime plus part of the 40 KB page chunk). It is deferred to **M1b** rather than half-done: converting some chapters and not others would ship two animation systems to the same page.
- **Mobile grids are still one column.** `MovieTweetFeed`, `SocialFeed`, `Upcoming`, `FanWall`, `FanExperience`, `CollaboratorsNetwork`, `Awards`, `FanArtGallery` and `/gallery` are unchanged at 390 px. This is the main reason the mobile homepage only fell from 29.9 to 22.9 screens instead of to ~16 — after M1 the length is dominated by card density, not by chrome. It is Phase M2.
- **AVIF pre-encoding and blur placeholders were skipped.** `next/image` with correct `sizes` already serves 13 KB where a 251 KB JPEG was being sent, so the manual pipeline would have duplicated work the optimizer does. `sizes` was added to the four `<Image>` calls that were missing it.
- **Lighthouse performance stays at ~38 and is not a gate.** Headless Chrome rasterises the remaining WebGL headings through SwiftShader. The gates that are enforced are a11y/BP/SEO 100, CLS 0.000, and the resource budgets, all of which are real.

