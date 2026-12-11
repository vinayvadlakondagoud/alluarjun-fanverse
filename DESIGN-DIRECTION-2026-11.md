# Design Direction — November 2026

**Scope:** the visual and interaction decisions taken after the October audit and
the mobile strategy review, the prototypes that were actually built, what the
measurements said, and what remains open.

**Status:** implemented and uncommitted on top of `ba949b3`. Companion to
`WEBSITE-AUDIT-2026-10.md` (what was wrong) and `MOBILE-STRATEGY-2026-11.md`
(what it costs and how it loads).

---

## 0. The one-sentence brief

> The hero is a fifteen-second film. The site is a library.

The homepage should open like a title sequence and then behave like an archive:
quiet, indexed, and quick to leave. Every decision below is justified against
that sentence, not against "what looks impressive in a dribbble shot".

---

## 1. What "professional" actually meant

The complaint was "messy alignment". It was not a spacing-taste problem; it was
three structural defects and two literal artefacts.

| Symptom | Cause | Fix |
| --- | --- | --- |
| Chapter markers drifted left or right of the heading under them | `ChapterKicker` was positioned against the viewport while each section used a different container width | Kicker now takes the section's own width (`wide` / `7xl` / `6xl` / `5xl` / `4xl`) and renders inside the same container |
| A hairline appeared to scroll down the whole page | `section::before` drew a full-bleed 1px rule on *every* section, plus a fixed `GoldScanline` element | Both deleted, not hidden |
| A permanent strip of dead space on the right | `scrollbar-gutter: stable` reserved ~15 px even when the scrollbar was hidden | Scrollbar hidden with no reserved gutter (`scrollbar-width: none`, `::-webkit-scrollbar { width: 0 }`) |
| Chapters bled into each other | Divider + CTA + next section heading each contributed their own whitespace | Chapter boundary is now one rhythm: section padding → CTA (`pt-5 pb-10`) → divider (`py-6`) → next kicker |
| Duplicate icon stack clipped by the header | The hero repeated the navbar's three social links in its own top-right rail | Removed; the header is the single place for outbound social |

**The rule that came out of it:** a section owns exactly one container width, and
everything inside it — kicker, heading, grid, closing CTA — aligns to that
container's left edge. If two sections disagree, that is a deliberate, documented
choice, not an accident.

---

## 2. The hero

### 2.1 Direction

A three-plane depth diorama was prototyped: backplate, subject, foreground haze,
each translated at a different rate on pointer move and scroll. The
`hero-bg.jpg` was split into three layers at build time by
`scripts/build-hero-layers.mjs`, with the layer geometry exported to
`src/lib/heroLayers.ts` and rendered by `src/components/HeroDiorama.tsx`
(preview route: `/hero-preview`).

**Result: honest failure.** `hero-bg.jpg` is a tight studio portrait against a
flat backdrop. There is no separable depth structure — the "subject" and the
"backplate" are the same contiguous mass, so the planes read as a soft ghost of
the portrait doubling behind itself, not as a diorama. It was not shipped.

> **Caveat for whoever picks this up:** split-plane parallax needs *art with
> depth*. Commission a hero composite where the subject, the mid-ground and the
> background are separable — or shoot the still with a genuine shallow depth of
> field so the planes have different focus. No amount of CSS will add depth that
> the photograph does not contain.

### 2.2 Hero media: a still, two encodes, one crop

The hero's first photographic key art was the night-car still from
`gallery-5.jpg`. It has since been replaced by a studio portrait supplied by the
site owner (`hero-portrait-source.jpg`): 736 × 1308, seated, black tuxedo
over a black shirt, tungsten bokeh behind the left shoulder, and the
photographer's solid black matte above the hair and below the hands.

That matte is not waste. It is the dark band the chapter rail and the credits sit
in, and it is what lets the plate be pushed 12 % down the stage without any cut
edge showing. The still is upscaled and encoded twice:

| File | Pixels | Weight | Use |
| --- | --- | --- | --- |
| `hero-portrait-mobile.webp` | 780 × 1386 | 23 KB | `< 768 px` |
| `hero-portrait-desktop.webp` | 1240 × 2204 | 40 KB | `≥ 768 px` |

Both come from a Lanczos resize plus `sharpen({ sigma: 0.6, m1: 0.6, m2: 1.2 })`
and WebP q78 (effort 6). Together they are 146 KB lighter than the previous key
art (210 KB across the two old encodes), because the source is smooth and most of
the frame is black. It remains the LCP element, so it is eager,
`fetchPriority="high"`, and never hidden behind a fade.

The 736 px source sets a hard ceiling: the desktop encode is a 1.7 × upscale. At
the column's ~500 px render it is honest, but it is not a native 2 × file. A
higher-resolution export of the same frame is the one upgrade that would visibly
sharpen the face on a Retina desktop; nothing in the layout can substitute for
it.

| Viewport | Treatment |
| --- | --- |
| `< 768 px` | full-bleed `object-cover object-[50%_50%]`; because the frame is wider than a phone, `cover` trims only the sides |
| `≥ 768 px` | centred column at `aspect-[736/1308]` × section height — the file's own ratio, so `cover` crops nothing at any desktop height |
| All | `.aa-hero-plate` translates 12 % down, so the head clears the rail; the black matte makes the move invisible |
| All | radial mask 52 % × 64 % at 50 % / 40 %: the radii sit inside the frame, so the column's sides and bottom really dissolve instead of ending on a seam |

Two layers do the lighting:

- **Grade** — only `contrast-[1.07] saturate-[1.06] opacity-95`. The frame is
  already low-key and rim-lit; the old muting would have killed the skin. The
  crimson atmosphere stays at `opacity-50`.
- **Key light** — a height-relative ellipse (34 vh × 26 vh at 50 % / 33 %, warm
  white at 11 %) sits above the scrim. The head lands at 33 % of the viewport at
  every size, so one ellipse finds the cheekbones on a phone and a desktop
  alike, lifting the face out of the matte and warming the shoulders.

The **two-band scrim** is unchanged: almost clear through the face and the name,
then a strong ramp from ~48 % down, where the title, the tags and the scroll hint
sit over the black suit and the matte.

Composition rules that follow:

- **The rail stays at 13 %.** The plate's shift is what keeps the eyebrow off the
  forehead now, rather than the rail moving.
- **The stack drops on every device.** Mobile translates 0.5 × the stage height,
  desktop 0.55 × (the old 0.23 / 0.30 pair is gone). Measured, the letters sit at
  ~46 % of the viewport on both 390 × 844 and 375 × 667, and on 1440 × 900 the
  name clears the chin by ~27 px. Name, title, tags and hint still move as one
  lockup.
- **The bottom fade span is gone.** It was there to bed the old jacket into the
  stage; the new mask fades the bottom and the still's own matte does the rest.
- **Very short phones hide the mouse glyph.** At 568 px tall the credit block and
  the fixed scroll cue collided, so `.aa-hero-scroll-icon` is hidden below 640 px
  and the word "SCROLL" carries the cue alone.
- **Desktop keeps the poster proportion.** At 1440 px the wordmark is ~1100 px
  wide and the portrait a 506 px column, so the face owns the top third and the
  name owns the chest. A visibly larger face would need a smaller name or a
  two-column hero; that is a different composition, not a bigger crop.

`gallery-5.jpg` is back to being a Gallery still only. The hero now uses a frame
that appears nowhere else on the site.


### 2.3 Motion

| Element | Decision |
| --- | --- |
| Name | The **live WebGL wordmark**, rendered once and baked into nine transparent WebP letters (2400 px and 960 px sets). Every device composites the same metal; a phone gets the desktop extrusion without downloading three.js, and nothing anywhere falls back to flat type |
| Signature | Molten-gold `AA` autograph, WebGL ink, signed over the lower-right of the name at ≥ `sm` |
| Signature interaction | **Hold-to-whistle** — a synthesised WebAudio whistle (`HeroWhistle.tsx`), no audio file |
| Title sequence | 3.3 s, CSS-only, starts at first paint on every visit (`aa-hero-*`): plate settles, kicker and eyebrow flip in, then the name falls letter by letter in slow motion (0.24–3.1 s) and the supporting lines follow (3.2–3.55 s). No overlay, no `sessionStorage` gate, no JavaScript timer |
| Name entrance | A real drop: each letter falls 135 % of its own height, tipping 24° back around its baseline, accelerating under its own weight, landing with a 6 % squash and a 1.6 % rebound — 1100 ms per letter, 220 ms after the letter before it, the first at 240 ms. A short red bloom flashes at the baseline on the landing frame. Only `transform` and `opacity` animate |
| Metal | Not type. The bake is the real `MeshPhysicalMaterial` render — PMREM environment, key/fill/rim lights, bloom — so the front face, the extruded side and the specular highlight are the 3D object rather than a gradient imitating one. Each letter is rendered **alone** so its side sliver belongs to it; the nine are stacked centre-out (z 69 → 99 → 69) so the centre glyphs' front faces occlude their neighbours' sides exactly as the depth buffer did |
| Handover | The images are the entrance, and on phones they are the wordmark. At 3.3 s desktop cross-fades the live canvas over them in 700 ms; because it is the same scene, the swap reads as the metal catching the light, not a second arrival. Timed by an invisible CSS animation, not a JS timer, so slow hydration cannot make the 3D name arrive late |
| Replay | A background tab runs the entrance before anyone sees it, so the hero replays on first visibility. The wordmark is also the replay control: clicking the logo on `/` jumps to the hero and dispatches `aa:hero-replay` instead of reloading, keeping the warmed 3D chunk |
| Parallax | The portrait drifts 5 % on scroll; the headline drifts 55 % and fades over the first 45 % of the scroll |
| Pointer | Colour washes and the floor grid track the cursor through a spring (`stiffness 60`, `damping 18`), so they lag rather than snap |
| Particles | 22 deterministic embers, no `Math.random` at render time |
| Reduced motion | `<MotionConfig reducedMotion="user">` wraps the hero. The global CSS block only reaches CSS animations; framer transitions are JavaScript, so without this the hero kept sliding for visitors who asked it not to |
| WebGL gating | `WEBGL_QUERY` + `FINE_POINTER`; a phone never downloads the ~595 KB three.js chunk for a decorative heading |

The phone hero was also re-proportioned: the name used to render at 11vw,
which left it sitting as a badge in the middle of the frame with two-thirds of
the width empty. It is now sized against the same stage box the WebGL name is
fitted to — `min(78vw, 3.522 × stage height) × 1.0845` — so it fills a phone's
frame and a touch tablet that never mounts WebGL gets the full-size name.

#### 2.3.1 Why the name is an image, not type

The first attempt drew the name in CSS from the Anton face under a metal
gradient. It was cheap and it dropped on time, but it was not the wordmark
anyone had designed: no extrusion, no environment, no specular. The second
attempt ran the real WebGL name on desktop only, which left phones with the
flat stand-in and a visible downgrade between devices.

The current build takes the WebGL name once and cuts it into nine transparent
letters. It costs 27 KB on a phone (nine 960 px WebPs) and 55 KB on desktop
(2400 px), needs no JavaScript, cannot fall back, and because each letter is its
own element the word still arrives one glyph at a time.

A re-bake only has to keep the scene identical: `PerspectiveCamera` 52° at
`(0, 0.4, 14)` looking at `(0, -0.05, 0)`, the PMREM environment, the light rig
and the `MeshPhysicalMaterial` in `ThreeName.tsx`, with the glyphs from
`src/lib/glyphs.ts`. Render each letter with the others hidden, crop to the union
bounding box of all nine, and the strip carries the wordmark's aspect (6.4455)
and each letter's `left` / `width` percentages. If the camera or the lights move,
the live name and the baked one part company at the handover — re-bake in the
same commit.

### 2.4 The first five seconds

The title sequence is the one screen a first-time visitor sees before deciding
whether the site is worth a scroll. Five decisions were revisited after the
homepage pass:

| Problem | Decision |
| --- | --- |
| At 800 × 563 the centred stack put the wordmark across the mouth — the portrait was lit, but the face was hidden | On short desktop windows (`min-width: 768px` and `max-height: 700px`) the stage is capped to `clamp(130px, 26vh, 190px)` and the stack drops `0.72 ×` the stage. Both the baked letters and the WebGL name derive their size from that token, so the cap is one rule for both renderers. At 800 × 563 the name lands on the chest, under the beard; at 1440 × 900 nothing changes |
| The signature read as a scribble across `ARJUN` | Sized to ~73 % of its old box and anchored at the wordmark's lower-right corner (`right: 2–3 %`). Only the last N is under the nib; the autograph hangs past the name, which is how a signature behaves |
| No clickable destination above the fold — only "scroll to explore" | The stack now ends on two text links: **Explore the filmography** (gold, underlined) and **The story** (quiet). One primary door, one aside. The mouse glyph still carries the scroll cue on tall screens; on a short window the pair is enough |
| Three overlays behind the name | The giant `AA` monogram is gone. The navbar already carries the monogram; the birth-year numeral and the particles make the depth without it |
| Particles rose through the landing letters | Loop slowed from 6–14 s to 10–20.5 s with a shorter drift, so they read as dust in the projector beam rather than as activity |
| The face was too dark on short windows | Key light raised 15 % (`0.11 → 0.126`, inner stop `0.04 → 0.046`); the warm rim on the shoulders stays |

The hero remains the only centred chapter. The rule from §1 still holds: one
container, one rhythm — but the hero is a title card, and a title card is
allowed to be loud.

---

## 3. Typography

Exactly **two families**, both self-hosted Latin subsets via `next/font/local`,
60 KB total:

| Role | Family | File | Why |
| --- | --- | --- | --- |
| Body / UI | Inter (variable) | `inter-latin-var.woff2` | Neutral, survives small sizes, no licensing cost |
| Display / "mass" | Anton (400) | `anton-latin-400.woff2` | Condensed, poster-weight, reads as film marketing rather than as a startup landing page |

No third font was added for the "cinematic" feel; that job is done by scale,
tracking and colour instead. A Telugu wordmark is drawn as **SVG** rather than
loaded as a third family — zero font bytes, perfect scaling, and no risk of a
Telugu web font falling back to a tofu box on a device that lacks it.

### 3.1 Body copy and labels

Body text is **15 px on phones, 16 px from `md`**, sentence case, and stops at
**62ch**. It is set in `.aa-prose` so the measure, colour and leading cannot be
re-invented per section. Long paragraphs of tracked capitals were the single
biggest tell that this was a fan page rather than an archive.

Uppercase tracking is now a **label** style, not a headline style:

| Element | Treatment |
| --- | --- |
| Chapter rails, ledger headers, status chips | `.aa-label` — 10 px mono, `0.22em`, gold at 80 % |
| Display headings ("THE NUMBERS SPEAK") | Anton, uppercase — display type, allowed to be loud |
| Body paragraphs, card notes, captions | `.aa-prose` — sentence case, 15–16 px, 62ch |
| Provenance | `.aa-source` — 11 px mono, ivory at 60 %, sentence case |

The rule of thumb: **if a string runs past twelve words, it is prose, not a
label**, and it loses the caps and the tracking.

---

## 4. Colour and credibility

### 4.1 The palette rule

Written down once and enforced everywhere:

> **archive = gold · story = ivory · now = crimson, as an accent only.**

- **Gold** is the material of the archive: figures, ledger rules, labels,
  links into the filmography. A gold wordmark is the identity.
- **Ivory** is the reading colour. Story paragraphs, decks and captions are
  ivory; never crimson, never a gradient.
- **Crimson** marks the present tense: a live badge, a dot, a hairline, the
  "now" chapter's rail. It is **not a text colour** — `#dc143c` on `#050508`
  measures 2.9:1 at full strength and can never pass body-text contrast.

Section backgrounds stay `obsidian`; the only surfaces that lift are cards at
`charcoal` with a 10 % gold border. The fire gradient survives in tags and
underlines only; the `BLOCKBUSTERS` and `ZONE` headline fills are now gold,
because a fire-filled display word pulled the eye away from the name.

### 4.2 The contrast floor

Measured on `#050508`:

| Opacity | Gold text | Verdict |
| --- | --- | --- |
| 40 % | 2.24:1 | fail |
| 50 % | 2.93:1 | fail |
| 55 % | 3.33:1 | fail |
| 60 % | 3.78:1 | fail |
| **70 %** | **4.83:1** | **minimum for text** |
| 80 % | 6.07:1 | labels |

Every `text-gold/35–65` that set words was raised to `text-gold/75–80`; the
dimmer tiers that remain are strokes, numerals and particles, never a label.
The worst offenders (a 6 px award caption, 8 px ledger years) also went up a
size. Ivory `/40` and `/45` fail the same test and were raised to `/55–70`
wherever they carried words rather than decoration. Crimson text was removed
rather than brightened, per §4.1.

### 4.3 Provenance

A fan archive that cites its numbers reads as an archive; one that does not
reads as a fan page. Three things are now on the page, not in a comment:

1. **Last updated** — `LAST_UPDATED` / `LAST_UPDATED_LABEL` in
   `src/data/boxOffice.ts`, printed in the footer and on the OG card.
2. **A source line** — the box-office ledger names studio releases and trade
   reports, states the method (rounded worldwide theatrical gross, restated in
   2026 rupees) and says plainly that the figures are indicative.
3. **Credits** — stills, posters and film titles are attributed to their
   studios and photographers in the footer, on the gallery and on the
   filmography index.

One ledger, one total. `src/data/boxOffice.ts` feeds both the homepage table
and the filmography stat row, so the two can no longer disagree; the old
hard-coded `₹3,853 Cr` beside a `₹1,829 Cr` ledger is exactly the sort of
contradiction this section exists to prevent.

---

## 5. Section architecture

Nine chapters on the homepage, kept. The audit's complaint was never the *count*
— it was that the homepage tried to **be** every page. Each chapter now ends with
a single `ExploreCta` that names what lives behind it and hands the visitor the
door.

The recommended seven (Hero / The Man / Now / Filmography / The Numbers / The
Record / The Fans) survive as the chapters visitors actually read; the remaining
two are compressed on mobile rather than cut, because deleting them would break
the filmography narrative the film-pages link back into.

Measured mobile homepage at 390 × 844 after the pass: **≈ 25 k px** (29.9
screens) and **zero horizontal overflow** (`scrollWidth === clientWidth === 390`).

---

## 6. The Godzilla exhibit — what it took to make it read as real

`public/models/godzilla_2014.glb` (471 KB, meshopt) is a **rigged, untextured**
glTF that declares `KHR_materials_pbrSpecularGlossiness`. three.js r185 does not
implement that extension, so the loader logs it and the meshes arrive with
default materials. Every material on screen is therefore written by us.

### 6.1 Material and light

- Charcoal / obsidian base, `roughness 1`, `metalness 0` on the plinth.
- Blue rim light from behind-left, amber key from front-right — the standard
  "creature reveal" two-light rig.
- Emissive orange cracks only where the mesh normals already suggest lava;
  `normalScale 0.95` so the detail survives the bloom.
- **Bloom is real post-processing** (`UnrealBloomPass` via `EffectComposer`), not
  a CSS glow. Threshold is set above the base albedo so only the rim, the eye and
  the cracks bloom; the body stays matte.
- Procedural broken-arc ring on the plinth (7 arcs on a 512 × 64 strip,
  `repeat.set(3, 1)`), so the base reads as a contained exhibit rather than a
  floating model.

### 6.2 Framing

- The jaw is opened (`jaw.rotation.x -= 0.72`) **before** measuring bounds, so
  the snarl is inside the camera fit.
- `Box3.setFromObject` is not trusted: it measures the **bind pose**. Instead,
  `sampleDeformedPoints()` walks every fourth deformed world vertex —
  `sampleDeformedPoints()` + `portraitPoints()` — and the `fit()` routine
  projects that point cloud into the camera basis and **binary-searches the
  distance** until the visible silhouette fills the band:
  - landscape: silhouette height fills `FRAME_TOP 0.17` → `FRAME_BOTTOM 1.0`,
    with a horizontal floor and the left edge pinned at `−0.8` NDC so the
    creature cannot slide under the launch console on the right;
  - portrait: width-fit at `FRAME_SIDE_PORTRAIT 0.86`, centred exactly.
- This matters because the tallest dorsal spine sits **midway down the tail**, so
  an axis-aligned box corner can describe a point that is off the side of the
  canvas. The phantom-box fit was making the animal small and low.

Measured after the fix:

| Viewport | Camera distance | Result |
| --- | --- | --- |
| 390 × 660 (portrait) | 10.53 | Full head visible at ~40 % height, title chrome clear above |
| 1440 × 1000 (aspect 1.34) | 14.69 | Statue + plinth fully visible, crest ~24 % from top, console clear on the right |

### 6.3 Two bugs worth recording

1. **The sticky orbit clamp.** `OrbitControls.maxPolarAngle = 1.45` was applied
   *after* the camera had already been placed by the fit, and `controls.update()`
   snapped the camera to that limit — permanently. The creature sat low and small
   and no amount of re-fitting recovered it. The polar window must be widened
   **before** `controls.target.copy()` + `update()`.
2. **The bind-pose bounding box.** Covered above; the fix is vertex sampling,
   not a cleverer box.

### 6.4 Cost control

The exhibit is gated at `lg` (1024 px) **and** a fine pointer (`STAGE_3D_QUERY`).
Below that, a painted still (`godzilla-stage-760.webp`, ~59 KB) is shown as a
framed exhibit card, and tapping it opens the real GLB in a full-screen viewer
with proper dialog semantics (auto-focus, Escape, body-scroll lock, 40 px close
target). The 1.85 MB of model + three.js is mounted only when the section is
within one screen of the viewport, and never enters the initial payload.

---

## 7. Mobile

- The countdown restructured: header → framed portrait exhibit → console. The
  absolute stage that used to sit behind the console now exists at `lg` only.
- The exhibit card is `4/5` portrait, then `16/10` at `sm`, with a single
  full-plate tap target — a 10 px pill is not a thumb target, and a button parked
  bottom-right sat directly under the floating back-to-top control.
- `BackToTop` was rewritten framer-free with a rAF-latched scroll listener and a
  ref-driven progress ring; it stays hidden and `inert` until
  `scrollY > innerHeight × 0.8`.
- Native scrollbar hidden with no reserved gutter, so a phone gains the full
  width back and desktop stops showing a dead strip.

---

## 8. Premium tools — what is worth paying for

| Tool | Verdict |
| --- | --- |
| Type licensing (~$50–150 / face) | **Yes.** One strong display face is the cheapest way to stop looking like a template |
| Commissioned Telugu wordmark (₹15–40k) | **Yes.** It is the single asset that cannot be bought off a shelf and no font fallback can fake it |
| Spline | **No.** The GLB + raw three.js already does this, at a fraction of the runtime |
| Lottie | **No.** CSS keyframes cover the entrances; a Lottie runtime is 40 KB for animation the browser can already do |
| CMS | **No.** Content is 21 films and 12 dated updates; a typed file is more reliable than a schema |
| Stock 3D models | **No.** A creature that does not match the licensed one reads as generic |

---

## 9. Still open

- **M1b:** ~79 KB gz of `framer-motion` still ships on `/`, used by section
  reveals only. The shell is already framer-free.
- **Mobile grids:** several content grids are still `grid-cols-1` at 390 px.
  They should be two-up; the reference sites show two cards per screen.
- **Hero key art:** shipped — the studio portrait (§2.2). Its source is 736 px
  wide, so the desktop encode is a 1.7 × upscale; a higher-resolution export of
  the same frame is the one upgrade left. The split-plane diorama remains
  unshipped until there is a composite with separable planes (§2.1).
- **`GodzillaStage.tsx`** (911 lines of framer-motion embers) is no longer
  imported but is kept for rollback; delete once the exhibit is signed off.

---

## 10. Gates that must stay green

```
npm run check:js          # every route template under its gz budget
npm run check:lighthouse  # perf ≥ 40, a11y/bp/seo 100, CLS 0.000
```

Latest: `/` 263 KB gz (budget 280), `/countdown` 205 KB; Lighthouse perf 69 /
a11y 100 / bp 100 / seo 100, total 781 KB, images 95 KB, CLS 0.000. The new
portrait is why images dropped from 147 KB to 95 KB: the phone encode is 24 KB
against the old 75 KB. The perf score is dominated by software WebGL in the audit
container — it ranged 35–69 across back-to-back runs on the same build — so the
size, image and a11y gates are the ones to trust.
