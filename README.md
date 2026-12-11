<div align="center">

# ALLU ARJUN — FANVERSE

### A cinematic fan tribute to India's Icon Star

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-087EA4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-CC%20BY--NC%204.0-red?style=for-the-badge)](https://creativecommons.org/licenses/by-nc/4.0/)

An unofficial, non-commercial tribute to Allu Arjun — 22 films, 50+ awards, one National Award.
Built as a **library behind a film**: a fifteen-second hero, then a quiet, indexed archive.

**Live:** https://alluarjun-website.vercel.app

![The homepage hero: extruded gold ALLU ARJUN over the portrait plate, the AA autograph signing the last letter, and a gold-on-black archive index](docs/preview.jpg)

</div>

---

## What this is

A nine-chapter homepage opens like a title sequence — WebGL extruded type, a portrait lit
like a poster, a hold-to-whistle gesture — and then hands the visitor to 23 real pages:
filmography, awards, timeline, quotes, gallery, videos, the Pushpa universe, collaborators,
a dated news archive, a quiz, and five film-specific micro-sites.

The design rule is **trust before spectacle**: no invented release dates, no guessed social
handles, no engagement numbers that cannot be verified. Where a figure is an estimate it
says so on the page.

---

## The homepage

| # | Chapter | Section | What it does |
|---|---------|---------|--------------|
| 01 | The Arrival | `#hero` | Three.js name, portrait hero plate, hold-to-whistle, title sequence |
| 02 | The Many Faces | `#name-wall` | Five screen identities, auto-cycling spotlight |
| 03 | The Icon Star | `#about` | Career narrative, key-fact grid, NFA context |
| 04 | Upcoming Blockbusters | `#upcoming` | Raaka, AA23, AA24, AA25, Pushpa 3 with production state |
| 05 | The Vault | `#filmography` | 22 films, genre filters, detail modals |
| 06 | The Numbers Speak | `#boxoffice` | Inflation-adjusted gross, animated counters, verdicts |
| 07 | Trophy Wall | `#awards` | Award cube, stats grid, honour roll |
| 08 | The Timeline | `#timeline` | Two decades across four career eras |
| 09 | Countdown Zone | `#countdown` | Real GLB kaiju exhibit + release-window console |

Every chapter ends with one door to the page that owns the full story — the homepage never
tries to *be* every page.

---

## Highlights

**3D that earns its bytes**
- A 471 KB rigged Godzilla GLB, rendered with raw three.js (no R3F), real `UnrealBloomPass`
  post-processing, and a camera fitted to the *deformed vertex silhouette* rather than a
  bind-pose bounding box — so the tallest dorsal spine cannot fall outside the frame.
- Gated at ≥1024 px with a fine pointer. Phones get a 45 KB still plate and a tap-to-open
  full-screen viewer, so the three.js chunk never enters their payload.

**Performance is a gate, not an aspiration**
- `npm run check:js` enforces a gzip budget on all 25 route templates (`/` 262 KB of 280).
- `npm run check:lighthouse` enforces resource budgets and fails on regressions.
- Latest run: a11y **100**, best-practices **100**, SEO **100**, **CLS 0.000**,
  731 KB total. Perf 49 in the audit container is CPU-bound on software WebGL.

**Mobile is the primary canvas**
- Installable PWA, safe-area aware, native scrollbar hidden with no reserved gutter.
- `prefers-reduced-motion` honoured for both CSS and JavaScript animation
  (`<MotionConfig reducedMotion="user">`).
- Desktop-only chrome (custom cursor, scroll rail) is lazy-gated behind a fine-pointer query.

**Two fonts, 60 KB**
Inter (variable) for text, Anton for display. The Telugu wordmark is SVG, so it costs zero
font bytes and never falls back to a tofu box.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | React 19 · TypeScript 5 |
| Styling | Tailwind CSS v4 (CSS-first) |
| 3D | three.js 0.185 (raw `WebGLRenderer`, `EffectComposer`) |
| Animation | CSS keyframes + a residual framer-motion layer |
| Data | Typed local files (`src/data/*`) — no CMS, no database |
| Server | Two route handlers: BookMyShow proxy, Web Vitals sink |
| Hosting | Vercel |

---

## Getting started

```bash
git clone https://github.com/vinayvadlakondagoud/alluarjun-fanverse.git
cd alluarjun-fanverse
npm install
npm run dev          # http://localhost:3000
```

| Script | Purpose |
|---|---|
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build, 66 prerendered pages |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run test:smoke` | Route smoke test |
| `npm run check:js` | Per-template gzip budget gate |
| `npm run check:lighthouse` | Performance budget gate |

---

## Project structure

```
public/
  models/      godzilla_2014.glb (lit by the countdown exhibit)
  images/      hero plates, Godzilla stills, gallery, editorial crops
  posters/     21 film posters
src/
  app/         23 page routes, 2 route handlers, sitemap, manifest
  components/  sections, 3D scenes, shell chrome
  data/        films, updates, awards, timeline — typed content
  lib/         site constants, social handles, media queries
scripts/       JS budget + Lighthouse gates
tests/         smoke test
```

---

## Deployment

Live on Vercel at **https://alluarjun-website.vercel.app**, with the GitHub integration
connected: every push to `main` builds and promotes to production, every other branch gets a
preview URL. No environment variables are required.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/vinayvadlakondagoud/alluarjun-fanverse)

Or from the CLI:

```bash
npm i -g vercel
vercel
```

**Canonical URL.** `src/lib/site.ts` resolves the origin in this order:
`NEXT_PUBLIC_SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL` (set automatically on Vercel) →
`https://alluarjun-website.vercel.app`. Canonicals, Open Graph tags and `/sitemap.xml`
therefore follow the deployment with no manual step. On a custom domain, add the domain in
Vercel and set `NEXT_PUBLIC_SITE_URL` so the sitemap and OG tags follow it.

**Response headers.** `next.config.ts` sets `X-Content-Type-Options`, `Referrer-Policy`,
`Permissions-Policy` (camera allowed for the same origin only — `/ar-experience` needs it)
and `X-Frame-Options`. HSTS and TLS are handled by Vercel.

**CI.** `.github/workflows/ci.yml` type-checks, builds, enforces the gzip budget and runs the
route smoke test against a real `next start` on every push and pull request.

---

## Documentation

| File | Contents |
|---|---|
| `WEBSITE-AUDIT-2026-10.md` | What was wrong, measured, and deliberately left alone |
| `MOBILE-STRATEGY-2026-11.md` | Mobile/perf analysis, cost model, M1 results |
| `DESIGN-DIRECTION-2026-11.md` | Hero, type, colour, section and 3D decisions — including the prototypes that failed |

`/hero-preview` is an internal, `noindex` study of a depth-diorama hero. It is not linked,
not in the sitemap, and not part of the site.

---

## Credits

- **Godzilla (2014) model** — “Godzilla” by [Pumpkin](https://sketchfab.com/3d-models/godzilla-ca862e19cad04f95af49263405ee04dd),
  licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modified: material,
  lighting, bloom, camera framing, jaw pose.
- **Type** — Inter and Anton, licensed under the SIL Open Font License.
- **Film stills, posters and marks** — property of their respective owners; used for
  non-commercial editorial commentary.

---

## Disclaimer

This is an **unofficial, non-commercial fan project**. It is not affiliated with, endorsed
by, sponsored by, or connected to Allu Arjun, his family, his management, Geetha Arts,
Sukumar Writings, Mythri Movie Makers, or any production house, studio, distributor or brand
mentioned on these pages.

Nothing here should be read as an official statement from the actor or his representatives.
Film details, box-office figures and release dates are compiled from public reporting; where
a figure is an estimate, it is labelled as one.

---

<div align="center">

**Built with admiration for the Icon Star**

*“Style is something each of us already has. All we need to do is find it.”* — Allu Arjun

</div>
