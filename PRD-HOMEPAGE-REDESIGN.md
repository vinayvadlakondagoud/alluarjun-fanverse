# PRD: Allu Arjun — Homepage / Main Page Redesign
**Version:** 2.0 | **Date:** July 15, 2026

---

## 1. Design Study: ntrneel.live Patterns Observed

| Element | ntrneel.live Approach | Our Unique Take (Gold/Icon Star Identity) |
|---|---|---|
| Hero title | "DRAGON" — massive 3D letter image (pre-rendered PNG) | "ALLU ARJUN" — live WebGL 3D coverflow carousel of individual letter-blocks (interactive, not static) |
| Vertical text reveal | "T-Series Presents" — individual letters rotate from -90° to 0° | "THE ICON STAR PRESENTS" — same kinetic reveal with gold gradient text |
| Name branding | NTR × NEEL with a blood-red × symbol | "ICON × STYLIST" with gold × symbol |
| Color grading | Blood red (#d90429) + ember gold (#e89b3e) on coal black | Gold (#d4a843) + ember (#e84c3d) on obsidian (#050508) |
| Countdown | Giant Anton numerals with colored blur glow on hover | Same scale, gold/ember gradient glow, metallic ring |
| About section | Split 50/50 — text left, image right with grayscale hover-to-color | 60/40 — narrative left, stacked 3D portrait cards right with depth parallax |
| Timeline | Horizontal scroll (desktop) / vertical (mobile) with pulsing red nodes | Horizontal scroll with gold nodes, 3D tilt cards, ember pulse |
| Social sidebar | Fixed right-side icons (Instagram, X) | Fixed left-side icons (Instagram, YouTube, X, Facebook) + right-side section nav dots |
| Mobile menu | Hamburger → full-screen overlay menu | Hamburger → slide-in sidebar with 3D letter blocks + section links |
| Typography | Bebas (display), Anton (mass), Cinzel (serif accent), Poppins (body) | Anton (mass), Oswald (heading), Playfair Display (display/italic), Inter (body), JetBrains Mono (mono) |

---

## 2. The Five Names — Color Grading System

Each name/talent for Allu Arjun gets a unique **color-graded 3D letter treatment**, displayed as a staggered "name wall" in Section 3. These are NOT just text — they are 3D block-letter platforms with distinct material palettes.

| # | Name | Color Palette | Material Feel | Meaning |
|---|---|---|---|---|
| 1 | **ICON STAR** | Gold → Amber → Deep Bronze | Polished gold metal, clearcoat, warm reflections | The industry-given title; premium, award-winning aura |
| 2 | **STYLYSH STAR** (stylized "Stylish") | Chrome → Silver → Ice White | Brushed aluminum, high-gloss, cool reflections | His fashion-forward, style-icon identity |
| 3 | **PAN INDIA STAR** | Saffron → White → Green (Indian tricolor hint) | Matte ceramic with gold inlay, earthy depth | His crossing of regional boundaries |
| 4 | **MALLU ARJUN** | Tropical Green → Coconut → Sandy Gold | Organic texture, warm patina, handcrafted feel | The Kerala connection, beloved in Malayalam industry |
| 5 | **BUNNY** | Ember Red → Crimson → Dark Blood | Aggressive metallic, raw steel, battle-scarred | His childhood nickname — raw, mass, street-level energy |

### Rendering approach
- Each name is a **CSS 3D coverflow card** (like FilmographyVault) — not WebGL — for performance
- Each card: 3D extruded letter block with face/side material separation, reflection, hover tilt
- Cards are arranged in a **vertical stagger** (not horizontal carousel) — a "name tower"
- Active card scales up, others recede with depth and opacity
- **Auto-cycles** through names every 3.5s; pauses on hover; swipeable on mobile
- Each card has a **subtitle line** explaining the name (e.g., "National Award Winner" under Icon Star)

---

## 3. Section-by-Section Breakdown — Homepage

### 3.1 PRELOADER — "The Arrival"
**Purpose:** Build anticipation before the hero loads

- Full-screen obsidian black
- Gold horizontal line expands from center outward (like a camera shutter opening)
- "ALLU ARJUN" letters fly in from scattered 3D positions and assemble (same as current ThreeName assembly animation, but faster — 1.2s total)
- Tagline fades in: "THE ICON STAR"
- Entire preloader exits with a **diagonal gold sweep** (signature brand transition)
- **Duration:** 2.5s max, then auto-exits

### 3.2 HERO — "The Icon Entry" (full viewport)
**Purpose:** Maximum first-impression impact

**Layout:**
```
┌─────────────────────────────────────────────────┐
│  [≡] hamburger                        [×] social │  ← fixed nav bar
│                                                   │
│         THE ICON STAR PRESENTS                    │  ← vertical kinetic text reveal
│                                                   │
│         ┌───────────────────────────┐             │
│         │  3D COVERFLOW NAME       │             │  ← current CoverflowName component
│         │  A L L U  A R J U N     │             │     (enhanced with glow rings)
│         │  ◄ ► dots               │             │
│         └───────────────────────────┘             │
│                                                   │
│         "ICON × STYLYSH"                         │  ← × symbol with gold flash
│         THE ICON STAR                             │  ← italic subtitle
│                                                   │
│    [Actor] [Dancer] [NFA Winner] [21 Films]      │  ← tag badges
│                                                   │
│              ↓ scroll to explore                  │
└─────────────────────────────────────────────────┘
│         hero-bg.jpg (parallax depth layers)       │
│         about-portrait.jpg (foreground subject)   │
│         gold/ember ambient glows                  │
│         grain overlay + cinematic bars            │
└─────────────────────────────────────────────────┘
```

**Enhancements over current:**
1. **"THE ICON STAR PRESENTS"** — vertical kinetic text reveal (each letter rotates in from -90°, staggered 50ms delay). Gold gradient, monospace font.
2. **"ICON × STYLYSH"** — below the name, with a gold × symbol that pulses with a glow ring on load
3. **Glow rings** around the active letter in the coverflow (animated `box-shadow` with gold pulse)
4. **Social icons** — fixed top-right corner: Instagram, YouTube, X (with hover color shift to ember)
5. **Scroll progress bar** — thin gold line at the very top of the viewport (already exists as ScrollProgress)

### 3.3 NAME WALL — "The Many Faces" (Section 2)
**Purpose:** Showcase Allu Arjun's multiple identities with color-graded 3D cards

**Layout:**
```
┌─────────────────────────────────────────────────┐
│                                                   │
│          THE MANY FACES OF                       │
│          ═══════════════                          │
│          ALLU ARJUN                               │
│                                                   │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐          │
│  │ ICON    │  │ STYLYSH │  │ PAN     │          │  ← 3D tilt cards
│  │ STAR    │  │ STAR    │  │ INDIA   │          │     (vertical stack,
│  │ (gold)  │  │ (chrome)│  │ (tricol)│          │      color-graded)
│  └─────────┘  └─────────┘  └─────────┘          │
│  ┌─────────┐  ┌─────────┐                        │
│  │ MALLU   │  │ BUNNY   │                        │
│  │ ARJUN   │  │         │                        │
│  │ (green) │  │ (ember) │                        │
│  └─────────┘  └─────────┘                        │
│                                                   │
│  "5 names. 1 legend. Infinite style."            │
│                                                   │
└─────────────────────────────────────────────────┘
```

**3D Card Treatment:**
- Each card: 120×160px (mobile) / 160×220px (desktop)
- 3D depth: two shadow layers behind the face (-8px, -16px translateZ)
- Face material: gradient matching the color palette
- Side material: darker shade of the same hue
- Hover: rotateX(-5°) rotateY(8°) + scale(1.05) + glow shadow
- Reflection: flipped clone at 15% opacity with mask fade
- Background: subtle radial glow matching the card's color
- Auto-scroll: cards slowly drift upward (parallax on scroll)

### 3.4 CAREER NARRATIVE — "The Rise" (Section 3)
**Purpose:** Tell Allu Arjun's story with impact

**Layout:** Split 60/40 (text | portrait)

**Left side — Story:**
```
THE RISE
════════

From the son of legendary producer Allu Aravind to becoming
Indian cinema's most stylish superstar — Allu Arjun's journey
is a masterclass in reinvention.

He doesn't just act... he DOMINATES every frame.

A FORCE. A STYLE ICON. A LEGACY.
Remember the name.
```

- "THE RISE" — massive gold gradient heading, Oswald font
- Narrative text — Inter body, ivory with gold highlights on key phrases
- "DOMINATES" — Anton font, uppercase, gold with glow text-shadow
- "A FORCE. A STYLE ICON. A LEGACY." — three separate lines, each in a different style (Anton gold, Playfair italic gold, Anton white)
- "Remember the name." — Smoke color, Bebas/Mono, small

**Right side — Portrait:**
- Stacked 3D cards (3 layers) of the portrait image
- Each layer offset by translateZ(-6px) with decreasing opacity
- On scroll: layers separate with parallax (front layer moves fastest)
- On hover: grayscale-to-color transition (like ntrneel.live)
- Large ghost text behind: "ICON" in 180px Anton, 5% opacity, rotated -12°

### 3.5 AWARDS SHOWCASE — "Trophy Wall" (Section 4)
**Purpose:** Visual impact of Allu Arjun's achievements

**Layout:** 3D rotating cube display + stats grid

**3D Cube Row (4 cubes):**
- Same CubeBlock component from Awards.tsx
- Each cube auto-rotates, showing 4 faces
- Gold metallic material, beveled edges
- Cubes: "50+ Awards" / "NFA 2023" / "7 Filmfare" / "22+ Years"

**Stats Grid (below cubes):**
- 5-column grid of stat blocks
- Each: number (mass font, gold gradient) + label (mono, smoke)
- Counter animation on scroll-into-view (numbers count up)
- 3D depth: each block has a subtle translateZ hover effect

### 3.6 FILMOGRAPHY VAULT — "Blockbuster Vault" (Section 5)
**Purpose:** Interactive 3D showcase of film career

*(Already built — FilmographyVault.tsx. No major changes needed.)*

**Minor enhancements:**
- Add section header: "BLOCKBUSTER VAULT" in gold gradient
- Add scroll-triggered entrance for the coverflow (currently always visible)
- Add a "View All 22 Films →" CTA below the grid

### 3.7 COUNTDOWN — "Next Mass Entry" (Section 6)
**Purpose:** Build anticipation for upcoming releases

**Layout:** Giant countdown + next release card

**Countdown Ring:**
- SVG ring with gold stroke, animated fill
- Days / Hours / Minutes / Seconds in Anton numerals
- Gold glow pulse on the active unit
- Below: "NEXT MASS ENTRY" label

**Release Card:**
- Next upcoming film (e.g., Raaka) shown as a 3D poster card
- Tilt-on-hover, verdict badge, director credit
- "Notify Me" button with gold ripple effect

### 3.8 TIMELINE — "The Icon Journey" (Section 7)
**Purpose:** Visual career timeline

**Desktop:** Horizontal scrollable timeline
- Gold line running through center
- Cards alternate above/below the line
- Each card: year (gold, Anton) + title + description + "View Post" button
- Pulsing gold nodes at each milestone
- Cards have 3D tilt on hover

**Mobile:** Vertical timeline
- Gold line on left, cards on right
- Same card design, stacked vertically

### 3.9 PUSHPA UNIVERSE — "Raj Mouli of Fire" (Section 8)
**Purpose:** Franchise micro-hub

*(Already built — PushpaUniverse.tsx. Keep as-is.)*

### 3.10 SOCIAL HUB — "Connect" (Section 9)
**Purpose:** Social media integration + fan engagement

**Layout:** Video cards + social stats + fan pulse

- Video Hub (already built SocialFeed.tsx)
- Fan topics/trending (already built FanPulse.tsx)
- Social stats counter (Instagram followers, YouTube subs, etc.)

---

## 4. Mobile Sidebar — "The Command Center"

### 4.1 Desktop Sidebar (fixed left)
```
┌──┐
│ IG│  ← Instagram icon (gold, hover → ember)
│ YT│  ← YouTube icon
│ X │  ← X/Twitter icon
│ FB│  ← Facebook icon
└──┘
```
- Fixed left side, vertically centered
- Gold icons at 40% opacity, hover to 100% with color shift
- `mix-blend-mode: difference` for visibility over any background

### 4.2 Desktop Section Nav Dots (fixed right)
```
┌──┐
│ ●│  ← active section (gold, pulsing)
│ ○│  ← inactive section (charcoal)
│ ○│
│ ○│
│ ○│
└──┘
```
- Fixed right side, vertically centered
- Click to scroll to section
- Active dot matches current scroll position (IntersectionObserver)
- Gold glow on active dot

### 4.3 Mobile Sidebar (hamburger → slide-in)
**Trigger:** Hamburger icon (3 gold lines) in top-left

**Panel:**
```
┌──────────────────────────┐
│  ✕ close                  │
│                           │
│  ┌─────────────────────┐ │
│  │  ALLU ARJUN          │ │  ← gold gradient text
│  │  The Icon Star       │ │
│  └─────────────────────┘ │
│                           │
│  ● Icon Entry (Hero)     │  ← section links
│  ○ The Many Faces        │
│  ○ The Rise              │
│  ○ Trophy Wall           │
│  ○ Blockbuster Vault     │
│  ○ Mass Entry            │
│  ○ Icon Journey          │
│  ○ Pushpa Universe       │
│  ○ Connect               │
│                           │
│  ┌─────────────────────┐ │
│  │ IG  YT  X  FB       │ │  ← social row
│  └─────────────────────┘ │
│                           │
│  © 2026 Fan Tribute      │
└──────────────────────────┘
```

**Behavior:**
- Slides in from left (translateX: -100% → 0)
- Backdrop: black/70 with blur
- Each section link has a gold left-border on hover
- Active section highlighted with gold text + dot
- Close on: ✕ button, backdrop tap, section link click, swipe left
- **3D letter blocks** float behind the menu text (decorative, low opacity)

---

## 5. New 3D Design Elements

### 5.1 Glow Rings (Hero)
- Animated concentric circles around the active letter
- Gold stroke, 1px, fading outward
- Pulse animation: scale 0.8 → 1.2, opacity 0.3 → 0
- 3 rings, staggered timing

### 5.2 Name Tower (Section 2)
- 3D letter cards stacked vertically with offset
- Each card has:
  - Front face: letter + name (color-graded gradient)
  - Right side: darker shade (ExtrudeGeometry feel via CSS)
  - Bottom depth layer: translateZ(-8px)
  - Reflection: flipped clone with mask

### 5.3 Parallax Depth Layers (Hero)
- Already exists (hero-bg, portrait, glows)
- Enhancement: add a 4th layer — floating gold particles (CSS, not canvas, for lighter weight)
- Particles: small gold dots (2-4px), random positions, slow upward drift

### 5.4 Section Dividers
- Each section separated by a gold gradient line (already exists)
- Enhancement: add a diamond/gem shape at the center of each divider
- Gem: CSS clip-path pentagon, gold gradient, subtle rotation animation

### 5.5 3D Card Stack (About section)
- 3 portrait cards stacked with depth offset
- On scroll: cards separate (front moves faster)
- On hover: cards fan out slightly (rotateY spread)
- Each card has a gold border at 10% opacity

### 5.6 Cinematic Bars Enhancement
- Top/bottom gradient bars (already exist)
- Enhancement: add subtle gold edge glow to the bars
- `box-shadow: 0 0 15px rgba(212,168,67,0.1)` on the bar edges

---

## 6. Color Grading System

### 6.1 Global Palette (already defined)
| Token | Hex | Usage |
|---|---|---|
| obsidian | #050508 | Background, deep space |
| onyx | #0c0c14 | Card backgrounds |
| charcoal | #161622 | Borders, subtle BGs |
| gold | #d4a843 | Primary accent |
| gold-light | #f0d68a | Highlights, gradients |
| gold-deep | #b8922e | Shadows, depth |
| ivory | #f5f0e8 | Body text |
| smoke | #8a8a98 | Secondary text |
| ember | #e84c3d | Secondary accent, danger |
| crimson | #dc143c | Alerts, Pushpa theme |

### 6.2 Name-Specific Gradients
```
ICON STAR:     linear-gradient(135deg, #f0d68a, #d4a843, #8a6f2a)
STYLYSH STAR:  linear-gradient(135deg, #e8e8e8, #ffffff, #a0a0a0, #ffffff, #e8e8e8)
PAN INDIA:     linear-gradient(135deg, #ff9933, #ffffff, #138808)
MALLU ARJUN:   linear-gradient(135deg, #2ecc71, #27ae60, #d4a843)
BUNNY:         linear-gradient(135deg, #e84c3d, #c0392b, #8b0000)
```

### 6.3 Section Color Coding
| Section | Accent Color | Reason |
|---|---|---|
| Hero | Gold | Premium, icon status |
| Name Wall | Multi (per name) | Diversity of identities |
| Career Narrative | Gold + Ivory | Storytelling warmth |
| Awards | Gold | Achievement, prestige |
| Filmography | Gold | Career showcase |
| Countdown | Ember + Gold | Urgency + anticipation |
| Timeline | Gold | Journey, milestones |
| Pushpa Universe | Ember/Crimson | Franchise identity |
| Connect/Social | Gold | Community, warmth |

---

## 7. Typography System

| Font | Weight | Usage |
|---|---|---|
| Anton | 400 | Mass headings, numbers, countdown, letter blocks |
| Oswald | 400-700 | Section headings, nav labels |
| Playfair Display | 400-700 italic | Subtitles, quotes, "The Icon Star" |
| Inter | 300-600 | Body text, descriptions |
| JetBrains Mono | 400 | Labels, tags, mono accents |

---

## 8. Animation & Motion

### 8.1 Page Load Sequence
1. Preloader: 2.5s (gold line expand + letter assembly + tagline)
2. Diagonal gold sweep transition → Hero reveals
3. Hero content: staggered fade-in (tagline → name → subtitle → tags)
4. Name Wall: cards slide up from bottom, staggered 100ms
5. Subsequent sections: scroll-triggered entrance (opacity + translateY)

### 8.2 Scroll Animations
- All sections use `useInView` with `once: true`
- Entrance: opacity 0→1, translateY 40→0, duration 0.8s
- 3D cards: rotateX 8→0 on entrance
- Counters: number count-up from 0 to final value
- Timeline: horizontal scroll with drag (already built)

### 8.3 Hover Micro-interactions
- 3D cards: rotateX/Y ±5-8° (mouse-tracked)
- Buttons: gold ripple on click (CSS `::after` expanding circle)
- Links: gold underline reveal (width 0→100%)
- Social icons: color shift (gold → ember) + scale(1.1)
- Navigation dots: gold glow pulse on active

### 8.4 Reduced Motion
- All animations respect `prefers-reduced-motion: reduce`
- 3D rotations disabled → flat layout
- Parallax disabled → static layers
- Transitions reduced to 0.01ms

---

## 9. Responsive Breakpoints

| Breakpoint | Layout Changes |
|---|---|
| < 640px (mobile) | Single column, hamburger sidebar, vertical timeline, smaller letter blocks |
| 640-1024px (tablet) | 2-column where applicable, collapsible sidebar |
| > 1024px (desktop) | Full layout, fixed sidebars, horizontal timeline, coverflow name |

---

## 10. Component Inventory (New + Existing)

### New Components Needed
| Component | Purpose | Complexity |
|---|---|---|
| `NameWall.tsx` | 5 color-graded 3D name cards with auto-cycle | High |
| `KineticText.tsx` | Vertical letter-by-letter reveal animation | Medium |
| `GoldSweep.tsx` | Diagonal page transition overlay | Low |
| `GlowRing.tsx` | Animated concentric glow rings | Low |
| `SectionDivider.tsx` | Gold line + diamond gem separator | Low |
| `MobileSidebar.tsx` | Slide-in sidebar for mobile navigation | High |
| `SectionNav.tsx` | Fixed right-side section navigation dots | Medium |
| `Preloader.tsx` | Cinematic intro sequence | High |
| `CounterBlock.tsx` | Animated number counter with glow | Medium |
| `DepthStack.tsx` | 3D stacked card with parallax separation | Medium |

### Existing Components (Enhanced)
| Component | Enhancement |
|---|---|
| `CoverflowName.tsx` | Add glow rings, kinetic text above, × symbol |
| `Hero.tsx` | Add preloader integration, social icons, section nav |
| `FilmographyVault.tsx` | Add scroll-triggered entrance, "View All" CTA |
| `Awards.tsx` | Add counter animation to stats |
| `Timeline.tsx` | Add gold node pulse, card tilt enhancement |
| `globals.css` | Add name gradient utilities, glow ring keyframes, gem divider |

---

## 11. Performance Budgets

| Metric | Target |
|---|---|
| LCP | < 2.5s |
| FID | < 100ms |
| CLS | < 0.1 |
| Total JS (page) | < 180KB gzipped |
| Total CSS | < 30KB gzipped |
| Image assets | WebP/AVIF, lazy-loaded, responsive srcset |
| 3D effects | CSS transforms preferred over WebGL where possible |
| Fonts | 2KB-5KB per weight, `font-display: swap` |

---

## 12. Accessibility

- All 3D effects degrade gracefully (flat fallback)
- `prefers-reduced-motion` disables all animations
- Keyboard navigation: all interactive elements focusable
- ARIA labels on all buttons and navigation
- Color contrast: gold on obsidian = 7.2:1 ratio (AA+ compliant)
- Skip-to-content link for screen readers
- Alt text on all images

---

## 13. File Structure (Proposed)

```
src/
├── app/
│   ├── page.tsx              ← homepage composition
│   ├── globals.css           ← enhanced design system
│   └── layout.tsx            ← root layout (unchanged)
├── components/
│   ├── Preloader.tsx         ← NEW
│   ├── Hero.tsx              ← enhanced
│   ├── KineticText.tsx       ← NEW (vertical letter reveal)
│   ├── CoverflowName.tsx     ← enhanced (glow rings)
│   ├── NameWall.tsx          ← NEW (5 name cards)
│   ├── GoldSweep.tsx         ← NEW (page transition)
│   ├── GlowRing.tsx          ← NEW
│   ├── SectionDivider.tsx    ← NEW
│   ├── MobileSidebar.tsx     ← NEW
│   ├── SectionNav.tsx        ← NEW (desktop right-side dots)
│   ├── DepthStack.tsx        ← NEW (3D stacked cards)
│   ├── CounterBlock.tsx      ← NEW
│   ├── About.tsx             ← enhanced (depth stack portrait)
│   ├── Awards.tsx            ← enhanced (counter animation)
│   ├── FilmographyVault.tsx  ← enhanced
│   ├── Timeline.tsx          ← enhanced (gold nodes)
│   ├── Upcoming.tsx          ← unchanged
│   ├── PushpaUniverse.tsx    ← unchanged
│   ├── SocialFeed.tsx        ← unchanged
│   ├── FanPulse.tsx          ← unchanged
│   ├── Footer.tsx            ← unchanged
│   ├── ScrollProgress.tsx    ← unchanged
│   ├── BackToTop.tsx         ← unchanged
│   ├── ThemeToggle.tsx       ← unchanged
│   ├── CustomCursor.tsx      ← unchanged
│   └── LoadingScreen.tsx     ← replaced by Preloader
└── lib/
    └── glyphs.ts             ← unchanged (letter geometry)
```

---

## 14. Implementation Priority

| Phase | Components | Est. Time |
|---|---|---|
| **Phase 1** | Preloader, KineticText, NameWall, MobileSidebar | 2-3 days |
| **Phase 2** | GlowRing, SectionDivider, DepthStack, SectionNav | 1-2 days |
| **Phase 3** | GoldSweep, CounterBlock, Hero enhancements | 1-2 days |
| **Phase 4** | Awards/About/Timeline enhancements, polish | 1-2 days |
| **Phase 5** | Responsive testing, accessibility audit, performance | 1 day |

**Total estimated:** 6-10 days

---

## 15. Success Criteria

- [ ] Homepage loads in < 2.5s on 3G
- [ ] All 5 names render with distinct color grading
- [ ] Mobile sidebar opens/closes smoothly at 60fps
- [ ] 3D effects work on mid-range devices (iPhone 12, Pixel 6)
- [ ] `prefers-reduced-motion` disables all animations
- [ ] Lighthouse score > 90 (Performance, Accessibility, Best Practices)
- [ ] No layout shift during load (CLS < 0.1)
- [ ] All interactive elements keyboard-accessible
