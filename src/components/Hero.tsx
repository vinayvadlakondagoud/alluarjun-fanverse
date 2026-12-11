"use client";

import {
  motion,
  MotionConfig,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import KineticText from "./KineticText";
import SignatureAA from "./SignatureAA";
import TitleCycler from "./TitleCycler";
import ErrorBoundary from "./ErrorBoundary";
import ChapterKicker from "./ChapterKicker";
import ParallaxSection from "./ParallaxSection";
import { FILM_COUNT, AWARD_COUNT } from "@/lib/site";
import { useMediaQuery, WEBGL_QUERY } from "@/lib/useMediaQuery";

// Three.js scenes are heavy WebGL bundles — load them client-side only,
// after hydration, so they never block the initial render and can't SSR-crash.
// They are additionally gated behind `WEBGL_QUERY`, so a phone never fetches
// the ~595 KB three.js chunk for a decorative heading.
const ThreeName = dynamic(() => import("./ThreeName"), { ssr: false });
const SignatureAA3D = dynamic(() => import("./SignatureAA3D"), { ssr: false });

/** The wordmark is the live WebGL name, baked once into nine transparent
 *  images (see §2.3.1 in DESIGN-DIRECTION-2026-11.md). Each entry is the letter's
 *  box inside the baked strip, as a percentage, plus the stacking order that
 *  keeps the centre letters' front faces over their neighbours' extruded
 *  sides — the same occlusion the 3D depth buffer produced. */
const WORDMARK: { left: number; width: number; z: number }[] = [
  { left: 0, width: 13.671, z: 69 },
  { left: 11.214, width: 11.367, z: 76 },
  { left: 20.43, width: 10.906, z: 83 },
  { left: 29.954, width: 11.367, z: 90 },
  { left: 46.237, width: 11.06, z: 99 },
  { left: 56.989, width: 11.367, z: 91 },
  { left: 67.127, width: 10.599, z: 84 },
  { left: 76.037, width: 12.442, z: 77 },
  { left: 86.022, width: 13.978, z: 69 },
];

/** The hero wordmark. Every device gets the same metal — the desktop render,
 *  baked — so a phone never downloads three.js for a heading and never falls
 *  back to flat type. The CSS entrance drops the letters one at a time; the
 *  WebGL name later cross-fades over it on desktop, which now reads as the
 *  same object catching the light rather than a second arrival. */
function NameFallback({ fading = false }: { fading?: boolean }) {
  return (
    <div
      className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ease-out ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="aa-hero-wordmark" aria-hidden="true">
        <div className="aa-hero-art">
          {WORDMARK.map((letter, i) => (
            <span
              key={i}
              className="aa-hero-art-letter"
              style={
                {
                  left: `${letter.left}%`,
                  width: `${letter.width}%`,
                  zIndex: letter.z,
                  "--aa-i": i,
                } as CSSProperties
              }
            >
              <picture>
                <source
                  media="(min-width: 900px)"
                  srcSet={`/images/hero/wordmark-2400-${i}.webp`}
                />
                <img
                  src={`/images/hero/wordmark-960-${i}.webp`}
                  alt=""
                  draggable={false}
                  decoding="async"
                />
              </picture>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Deterministic particle data (no Math.random at render time).
// Drift is slow enough to read as dust in a projector beam: the old 6–14 s
// loop made a dozen motes rise through the title while the name was landing.
const PARTICLES = Array.from({ length: 22 }).map((_, i) => ({
  size: 2 + (i % 4) * 0.8,
  left: ((i * 17 + 5) % 100),
  top: ((i * 23 + 12) % 100),
  drift: 34 + (i % 5) * 16,
  duration: 10 + (i % 4) * 3.5,
  delay: (i % 6) * 0.7,
  ember: i % 5 === 0,
}));

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const showWebGL = useMediaQuery(WEBGL_QUERY);
  // Flips when the WebGL name has painted its first frame and the CSS cascade
  // has finished. Until then the CSS wordmark stays visible, so the hero never
  // shows an empty stage while the three.js chunk loads.
  const [nameReady, setNameReady] = useState(false);
  // The 3D name may paint before or after the CSS cascade ends. These two
  // refs let the reveal wait for both, whichever is slower.
  const threeReadyRef = useRef(false);
  const handoverDueRef = useRef(false);
  const handoverRef = useRef<HTMLSpanElement>(null);

  const maybeRevealName = useCallback(() => {
    if (threeReadyRef.current && handoverDueRef.current) setNameReady(true);
  }, []);

  // The CSS entrance is the clock. A hidden 2.8 s animation marks the end of
  // the cascade, so the 3D name lands after the last letter even if hydration
  // was slow — the old JS timer started at hydration, which let a fast CSS
  // entrance finish and then made the 3D name appear late.
  useEffect(() => {
    const el = handoverRef.current;
    if (!el) return;
    const onEnd = () => {
      handoverDueRef.current = true;
      maybeRevealName();
    };
    el.addEventListener("animationend", onEnd);
    const anim = el.getAnimations()[0];
    if (anim && anim.playState === "finished") {
      handoverDueRef.current = true;
      maybeRevealName();
    }
    return () => el.removeEventListener("animationend", onEnd);
  }, [maybeRevealName]);

  // Reduced motion collapses the CSS cascade to its final frame, so the timer
  // never runs. The 3D name should still cross-fade in as soon as it is ready.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      handoverDueRef.current = true;
      maybeRevealName();
    }
  }, [maybeRevealName]);

  // Restart the whole CSS entrance from the top. Removing the class after a
  // forced reflow is what makes the browser replay every animation; a plain
  // `getAnimations().play()` is unreliable once a CSS animation has finished.
  const replayEntrance = useCallback(() => {
    const root = containerRef.current;
    if (!root) return;
    setNameReady(false);
    handoverDueRef.current = false;
    root.classList.add("aa-hero-replay");
    void root.offsetWidth;
    root.classList.remove("aa-hero-replay");
  }, []);

  // A tab opened in the background runs the entrance before anyone sees it.
  // When it is first shown, play it again — this is the "letters only show"
  // case: the drop had already finished behind another tab.
  useEffect(() => {
    if (document.visibilityState !== "hidden") return;
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        document.removeEventListener("visibilitychange", onVisible);
        replayEntrance();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [replayEntrance]);

  // Back/forward cache restores the finished document. Replay it so the hero
  // still welcomes someone returning to the page.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) replayEntrance();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [replayEntrance]);

  // The navbar logo can ask for the entrance again without reloading.
  useEffect(() => {
    const onReplay = () => replayEntrance();
    window.addEventListener("aa:hero-replay", onReplay);
    return () => window.removeEventListener("aa:hero-replay", onReplay);
  }, [replayEntrance]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "55%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.6 });
  const smy = useSpring(my, { stiffness: 60, damping: 18, mass: 0.6 });

  const handleMouse = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const resetMouse = () => { mx.set(0); my.set(0); };

  const glowX = useTransform(smx, [-0.5, 0.5], [-50, 50]);
  const glowYm = useTransform(smy, [-0.5, 0.5], [-32, 32]);
  const gridRotX = useTransform(smy, [-0.5, 0.5], [63, 57]);
  const gridRotZ = useTransform(smx, [-0.5, 0.5], [-2, 2]);

  return (
    /* `reducedMotion="user"` makes every framer transition in the hero honour
       the OS setting: transforms are skipped, opacity still fades. The global
       CSS `prefers-reduced-motion` block only reaches CSS animations — these
       are JavaScript-driven, so without this the hero kept sliding and scaling
       for visitors who asked it not to. */
    <MotionConfig reducedMotion="user">
    <section
      ref={containerRef}
      id="hero"
      onMouseMove={handleMouse}
      onMouseLeave={resetMouse}
      className="relative h-[100svh] min-h-[560px] overflow-hidden bg-obsidian pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      style={{ perspective: "1600px" }}
    >
      {/* ===== CINEMATIC STAGE ===== */}
      <div className="absolute inset-0 z-0">
        {/* RESPONSIVE HERO MEDIA — one key art, two widths: a phone encode and
            a desktop encode, chosen by <picture> so neither device downloads
            the other's pixels. */}
        <div className="absolute inset-0 overflow-hidden">
          <ParallaxSection speed={0.05} className="absolute inset-0">
            <div className="flex h-full w-full items-center justify-center">
            {/* The still is a seated studio portrait, 736 × 1308 with the
                photographer's black matte above the hair and below the hands.
                That matte is not waste: it is the dark band the chapter rail
                and the credits sit in, so it is kept rather than cropped away.
                On phones it is full-bleed; from `md` up it sits in a centred
                column one viewport tall. Because the frame is wider than a
                phone, `cover` only ever trims the sides — the full figure, head
                to hands, is always in shot. */}
            {/* `aspect` + `h-full` + `w-auto` derives the column width from the
                section height at every desktop shape — including a short
                landscape window, where a `vh`-based width would have
                mis-measured. The aspect is the file's own, so `cover` is a
                no-op: nothing is cropped at any desktop height. The plate is
                pushed down 12 % by CSS so the head clears the eyebrow line;
                the empty top band makes that shift invisible. */}
            <div className="aa-hero-plate relative h-full w-full md:h-full md:w-auto md:aspect-[736/1308]">
            <picture className="relative block h-full w-full">
              {/* Two encodes of the same still: 780 px for phones (23 KB) and
                  1240 px for the desktop column (40 KB). The source is 736 px
                  wide, so the desktop file is a 1.7× upscale — honest under the
                  grade and the grain, and still a third of the old key art. */}
              <source media="(max-width: 767px)" srcSet="/images/hero-portrait-mobile.webp" />
              <img
                src="/images/hero-portrait-desktop.webp"
                alt=""
                /* The portrait is the LCP element, so it is eager and high
                   priority. No `preload` link is emitted for a raw <img>, and
                   the preload scanner still finds the mobile <source> above. */
                loading="eager"
                fetchPriority="high"
                decoding="async"
                /* A warm low-key studio frame with a black suit and a lit face:
                   barely any muting, just a touch of contrast and saturation so
                   the skin and the tungsten bokeh stay alive, under a little
                   warmth. The mask is the important part: its radii are now
                   inside the frame, so the column's left and right edges really
                   do dissolve into the stage instead of ending on a seam. */
                className="w-full h-full object-cover object-[50%_50%] contrast-[1.07] saturate-[1.06] opacity-95 [mask-image:radial-gradient(ellipse_52%_64%_at_50%_40%,black_0%,black_52%,transparent_96%)]"
              />
            </picture>
            </div>
            </div>
          </ParallaxSection>
          {/* Readability scrim, tuned to this still rather than to a grey
              cyclorama. The face is the whole point of the art, so the darkening
              happens in two bands instead of evenly: a soft one behind the
              chapter rail at the top, and a much stronger one from ~62 % down,
              where the title, the tags and the scroll hint sit over the black
              suit and the matte. The face's own band stays almost clear. */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, rgba(8,7,10,0.58) 0%, rgba(8,7,10,0.06) 26%, rgba(8,7,10,0.10) 40%, rgba(8,7,10,0.58) 48%, rgba(8,7,10,0.70) 56%, rgba(8,7,10,0.95) 100%)",
            }}
          />
        </div>

        {/* Atmosphere — a charcoal-bronze core melting into obsidian, so the
            gold name sits in warm dark air instead of dead black. Neutral enough
            that it never tints the metal: the letters must read as the only
            gilded object in the frame. */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            background:
              "radial-gradient(ellipse 95% 75% at 50% 40%, rgba(34,31,27,0.28) 0%, rgba(23,21,18,0.34) 32%, rgba(13,12,11,0.55) 62%, rgba(6,5,5,0.88) 100%)",
          }}
        />

        {/* smouldering light shafts — warm ochre beams falling across the stage */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              "linear-gradient(115deg, transparent 22%, rgba(212,168,67,0.04) 34%, transparent 46%, rgba(212,168,67,0.03) 58%, transparent 70%), linear-gradient(245deg, transparent 30%, rgba(255,196,110,0.03) 46%, transparent 62%)",
          }}
        />

        {/* spotlight cone from above onto the name — champagne, never rose */}
        <div
          className="absolute inset-x-0 top-0 h-[75%] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 42% 100% at 50% 0%, rgba(255,246,232,0.06) 0%, rgba(212,168,67,0.02) 55%, transparent 80%)",
          }}
        />

        {/* Key light on the face. The plate is shifted 12 % down and its head
            sits at 33 % of the viewport at every size, so one height-relative
            ellipse lands on the cheekbones on a phone and a desktop alike. It
            is barely there on the skin, but it lifts the portrait out of the
            matte and gives the shoulders a warm rim. Raised 15 % in the hero
            pass: on the short desktop composition the smaller stage leaves more
            black around the face, and the lift also gives the portrait a little
            more presence on a phone. */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 34vh 26vh at 50% 33%, rgba(255,214,175,0.126) 0%, rgba(255,170,120,0.046) 45%, transparent 72%)",
          }}
        />

        {/* mouse-tracked colour washes — amber core, bronze kick */}
        <motion.div style={{ x: glowX, y: glowYm }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[80vw] max-w-[1100px] h-[50vh] max-h-[560px] rounded-full bg-[#c9971f]/[0.11] blur-[120px]" />
          <div className="absolute bottom-[12%] left-[10%] sm:left-[16%] w-[50vw] max-w-[420px] aspect-square rounded-full bg-[#7a5410]/[0.12] blur-[150px]" />
          <div className="absolute top-[8%] right-[6%] sm:right-[12%] w-[45vw] max-w-[360px] aspect-square rounded-full bg-[#ffcf7a]/[0.07] blur-[140px]" />
        </motion.div>

        {/* 3D perspective floor grid receding under the letters. The mask dies
            out well before the container's top edge: a horizon that reaches the
            edge draws a 1 px gold line straight across the name. */}
        <div className="absolute inset-x-0 bottom-0 h-[46%] overflow-hidden [mask-image:linear-gradient(to_top,black_18%,rgba(0,0,0,0.55)_36%,transparent_68%)]">
          <motion.div
            className="absolute -inset-x-[40%] -bottom-[62%] top-0 origin-bottom"
            style={{
              rotateX: gridRotX,
              rotateZ: gridRotZ,
              backgroundImage:
                "linear-gradient(rgba(212,168,67,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(212,168,67,0.10) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
            }}
          />
          {/* horizon glow where grid meets darkness */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#d4a843]/[0.06] to-transparent" />
        </div>

        {/* The giant "AA" monogram that used to sit behind the letters is gone:
            the navbar already carries the monogram, the wordmark is the
            identity, and behind the name it was the third watermark competing
            with the birth-year numeral and the particles. */}
      </div>

      {/* Floating gold spark particles */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        {PARTICLES.map((p, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full ${p.ember ? "bg-[#ffcf7a]/40" : "bg-[#d4a843]/28"}`}
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              top: `${p.top}%`,
            }}
            animate={{
              y: [0, -p.drift],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Grain */}
      <div className="absolute inset-0 z-10 bg-grain pointer-events-none" />

      {/* Cinematic bars */}
      <div className="absolute top-0 left-0 w-full h-[12vh] bg-gradient-to-b from-obsidian to-transparent z-30 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-[15vh] bg-gradient-to-t from-obsidian to-transparent z-30 pointer-events-none" />

      {/* Decorative corner lines. Desktop only: at 390 px the 200 px rule at
          top-[20%] cut straight through the chapter kicker and read as a stray
          artefact rather than as framing. */}
      <div className="hidden md:block absolute top-[20%] left-0 w-[200px] h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent z-20" />
      <div className="hidden md:block absolute top-[80%] right-0 w-[200px] h-px bg-gradient-to-l from-transparent via-gold/20 to-transparent z-20" />

      {/* The hero used to repeat the three social links in its own top-right
          rail. The fixed navbar already renders exactly those links ~24 px
          above it, so the rail read as a second, half-hidden icon stack
          clipped by the header. Removed: the header is the single place for
          outbound social links. */}

      {/* ===== MAIN CONTENT ===== */}
      <motion.div
        style={{ y: textY, opacity }}
        className="relative z-40 h-full flex flex-col items-center justify-center text-center px-4"
      >
        {/* Top rail — chapter marker and eyebrow. They sit at 13 % of the
            viewport, in the dark matte above the subject's head and clear of the
            fixed header. The portrait plate is pushed down 12 % below, so the
            rail never lands on the forehead; the name keeps the middle, tucked
            just under the beard, which is where it belongs. */}
        <div className="absolute inset-x-0 top-[13%] flex flex-col items-center px-4">
          {/* Narrative marker. The entrance is CSS on server-rendered markup,
              so it is already running before React hydrates; the framer
              `whileInView` variant stays for the other chapters. */}
          <div className="aa-hero-kicker">
            <ChapterKicker
              chapter="01"
              title="The Arrival"
              inline
              animate={false}
              emphasis
            />
          </div>

          {/* Kinetic eyebrow */}
          <KineticText
            text="A FAN TRIBUTE TO"
            className="mt-3 md:mt-4"
            delay={120}
          />
        </div>

        {/* WebGL 3D extruded name — one uniform signature gold across BOTH
            words, freestanding letters. Full-width stage, name scaled to ~78%
            of viewport width so it reads bold yet balanced. The canvas is
            decorative, so the page's real heading is the text below it. */}
        <h1 className="sr-only">
          Allu Arjun — The Icon Star
        </h1>
        <div className="aa-hero-stack">
          <div className="aa-hero-stage relative w-screen">
            {/* Baked wordmark: the entrance every device gets, at first paint. */}
            <NameFallback fading={showWebGL && nameReady} />

            {/* WebGL wordmark: cross-fades in over the flat one once it has
                actually rendered. `reveal` skips the drop-in intro, because the
                CSS letters already made the entrance — this is the material
                change, not a second arrival. */}
            {showWebGL && (
              <div
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  nameReady ? "opacity-100" : "opacity-0"
                }`}
              >
                <ErrorBoundary label="ThreeName" fallback={null}>
                  <ThreeName
                    reveal
                    onReady={() => {
                      threeReadyRef.current = true;
                      maybeRevealName();
                    }}
                    className="w-full h-full"
                  />
                </ErrorBoundary>
              </div>
            )}

            {/* AA monogram autograph — the hero's signing gesture, always
                present. Where three.js is already running it is the extruded
                molten-gold ink; everywhere else (phones, tablets, no-WebGL) it
                is the SVG autograph, so the signature never disappears and a
                phone never grows a second WebGL context for it. It signs the
                last letter rather than the whole word: the box sits at the
                wordmark's lower-right corner, at roughly three-quarters of its
                old size, and only the final N is under the nib. */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: showWebGL ? 3.6 : 3.1, duration: 0.5 }}
              className="absolute -bottom-2 right-[2%] sm:-bottom-2 sm:right-[2%] md:-bottom-3 md:right-[2%] lg:-bottom-4 lg:right-[3%] w-[78px] h-[50px] sm:w-[112px] sm:h-[72px] md:w-[190px] md:h-[106px] lg:w-[225px] lg:h-[126px] pointer-events-none [filter:drop-shadow(0_8px_16px_rgba(0,0,0,0.5))]"
              style={{ transform: "rotate(-6deg)" }}
            >
              {showWebGL ? (
                <ErrorBoundary label="SignatureAA3D">
                  <SignatureAA3D delay={3.7} className="w-full h-full" />
                </ErrorBoundary>
              ) : (
                <SignatureAA delay={3.3} className="w-full h-full" />
              )}
            </motion.div>
          </div>

          {/* Rotating screen names — one gold family, timed by CSS so the
              beat stays even when hydration is slow. */}
          <div
            className="aa-hero-rise mt-6 md:mt-8 w-full"
            style={{ "--aa-delay": "3200ms" } as CSSProperties}
          >
            <TitleCycler />
          </div>

          {/* Tags */}
          <div className="mt-6 md:mt-8 flex flex-wrap justify-center gap-3 md:gap-5">
            {["Actor", "Dancer", "NFA Winner", "Pan-Indian", `${FILM_COUNT} Films`, `${AWARD_COUNT} Awards`].map(
              (tag, i) => (
                <span
                  key={tag}
                  className="aa-hero-rise text-[10px] md:text-xs font-mono tracking-[0.2em] text-smoke/85 uppercase flex items-center gap-2"
                  style={{ "--aa-delay": `${3300 + i * 55}ms` } as CSSProperties}
                >
                  <span className="w-1 h-1 bg-gold/30 rounded-full" />
                  {tag}
                </span>
              )
            )}
          </div>

          {/* One way in. The hero used to end on "scroll to explore" — a cue
              with no destination — while every clickable route lived below the
              fold. These two are the only actions in the first five seconds:
              the filmography is the primary door, the story is the quiet one.
              The bottom mouse glyph still carries the scroll cue on tall
              screens; on a short window the pair is enough. */}
          <div
            className="aa-hero-rise mt-6 md:mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 md:gap-x-7"
            style={{ "--aa-delay": "3620ms" } as CSSProperties}
          >
            <Link
              href="/filmography"
              className="group inline-flex items-center gap-2 border-b border-gold/30 pb-1.5 font-mono text-[10px] tracking-[0.22em] uppercase text-gold/85 transition-colors duration-300 hover:border-gold/60 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold/60"
            >
              Explore the filmography
              <ArrowUpRight
                size={12}
                aria-hidden
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center border-b border-ivory/15 pb-1.5 font-mono text-[10px] tracking-[0.22em] uppercase text-ivory/55 transition-colors duration-300 hover:border-ivory/35 hover:text-ivory/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold/60"
            >
              The story
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Giant ghost birth-year numeral — bottom-left, bleeding off-canvas */}
      <div
        aria-hidden="true"
        className="aa-hero-rise pointer-events-none absolute bottom-[-2%] -left-[2%] z-10 select-none"
        style={{ "--aa-delay": "3300ms" } as CSSProperties}
      >
        <span className="block font-mass leading-none text-transparent [-webkit-text-stroke:1px_rgba(212,168,67,0.08)] text-[34vw] md:text-[22vw]">
          1982
        </span>
      </div>

      {/* Scroll indicator */}
      <div className="aa-hero-scroll-icon absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-40">
        <div
          className="aa-hero-rise flex flex-col items-center gap-2"
          style={{ "--aa-delay": "3550ms" } as CSSProperties}
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-5 h-8 border border-gold/30 rounded-full flex items-start justify-center p-1.5"
          >
            <motion.div className="w-1 h-1.5 bg-gold/50 rounded-full" />
          </motion.div>
        </div>
      </div>

      {/* CSS timeline marker for the 3D handover. Invisible, 1×1, and driven
          by the same first paint as the letters. */}
      <span ref={handoverRef} className="aa-hero-handover" aria-hidden="true" />
    </section>
    </MotionConfig>
  );
}
