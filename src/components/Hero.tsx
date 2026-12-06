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
import Image from "next/image";
import dynamic from "next/dynamic";
import KineticText from "./KineticText";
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

/** The wordmark, split so the CSS title sequence can land it letter by letter.
 *  The space is a sized span rather than a text node so `inline-flex` keeps
 *  the word gap identical at every size. */
const NAME_GLYPHS: string[] = ["A", "L", "L", "U", " ", "A", "R", "J", "U", "N"];

/** CSS rendering of the hero name — the same markup ThreeName falls back to.
 *  It is always in the document, underneath the WebGL stage, so the letter
 *  sequence is already running at first paint on every device. When the 3D
 *  name has painted its first frame the two cross-fade (see `nameReady`),
 *  which reads as the flat title turning into metal rather than a second
 *  entrance. */
function NameFallback({ fading = false }: { fading?: boolean }) {
  return (
    <div
      className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ease-out ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* The wordmark fills the same stage box the WebGL name is fitted to:
          27.5 vmin tracks the 3D glyph height, 19 vw keeps it inside a phone's
          frame. Using one expression for every width means a touch tablet
          (which never mounts WebGL) still gets a full-size name instead of the
          old shrunken 8 vw badge. */}
      {/* The fill lives on each letter, not on this span. `background-clip:
          text` is resolved against the element's own text layout, so with the
          fill on the parent a transformed letter kept its colour pinned at the
          final position — the wordmark was fully painted from first paint and
          only the glow moved, which is why the entrance looked like no
          entrance at all. One metal ramp per glyph means the fill travels with
          the letter, and a light source at each letter's top-left reads as
          polished metal rather than a flat wash. */}
      <span
        aria-hidden="true"
        className="aa-hero-name font-mass text-[min(19vw,clamp(150px,27.5vmin,350px))] leading-[0.85] tracking-[-0.01em] uppercase whitespace-nowrap"
      >
        {NAME_GLYPHS.map((ch, i) =>
          ch === " " ? (
            <span key={i} className="aa-hero-word-gap" />
          ) : (
            <span
              key={i}
              className="aa-hero-letter"
              style={{ "--aa-i": i } as CSSProperties}
            >
              {ch}
            </span>
          ),
        )}
      </span>
    </div>
  );
}

// Deterministic particle data (no Math.random at render time)
const PARTICLES = Array.from({ length: 22 }).map((_, i) => ({
  size: 2 + (i % 4) * 0.8,
  left: ((i * 17 + 5) % 100),
  top: ((i * 23 + 12) % 100),
  drift: 40 + (i % 5) * 20,
  duration: 6 + (i % 4) * 2,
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
        {/* RESPONSIVE HERO MEDIA — a different frame for every screen:
            desktop uses the wide hero shot, mobile swaps to a dedicated
            portrait crop via <picture>, exactly like premium tribute sites */}
        <div className="absolute inset-0 overflow-hidden">
          <ParallaxSection speed={0.05} className="absolute inset-0">
            <div className="flex h-full w-full items-center justify-center">
            {/* Both hero files are PORTRAIT (1600 × 2387 and 900 × 1600). The old
                layer forced them into the full viewport with `cover`, so a 16:9
                window showed only the middle 38 % of the photo — sunglasses at
                the top edge, chin at the bottom, the head sliced off. The frame
                now keeps the picture's own aspect ratio: on phones it stays
                full-bleed, from `md` up it is a centred column exactly one
                viewport tall and 0.67× as wide. Nothing is ever cropped out of
                the top, and the gutters either side are the stage's own
                gradients rather than a blown-up face. */}
            {/* `aspect` + `h-full` + `w-auto` derives the column width from the
                section height, so the portrait keeps its own 1600:2387 ratio at
                every desktop shape — including a short landscape window, where
                a `vh`-based width would have mis-measured. */}
            <div className="aa-hero-plate relative h-full w-full md:h-full md:w-auto md:aspect-[1600/2387]">
            <picture className="relative block h-full w-full">
              {/* A raw <source> bypasses next/image, so this crop is pre-encoded
                  to WebP: 119 KB JPEG -> 35 KB, the single largest mobile win. */}
              <source media="(max-width: 767px)" srcSet="/images/hero-mobile.webp" />
              <Image
                src="/images/hero-bg.jpg"
                alt=""
                fill
                sizes="(max-width: 767px) 100vw, 900px"
                /* `preload` is deliberately NOT set. Next emits the preload link
                   from the <img> srcset, ignoring the <source> above — so a phone
                   preloaded a 640w desktop JPEG and then threw it away when the
                   portrait crop won, wasting a request and ~14 KB. Without it the
                   preload scanner finds whichever source matches. `loading` must
                   stay eager: `preload` also implied `priority`, and without it
                   the LCP image would be lazy. */
                loading="eager"
                fetchPriority="high"
                /* The portrait is the emotional anchor. It used to be buried
                   under three opaque layers at 60 % opacity and 0.72
                   brightness, which left a flat maroon smudge where the face
                   should be. It now reads as a proper monochrome-lit portrait —
                   partially desaturated, not erased — with the studio backdrop
                   melted into the stage. */
                className="w-full h-full object-cover object-[50%_22%] md:object-center saturate-[0.45] contrast-[1.1] brightness-[0.84] opacity-[0.74] [mask-image:radial-gradient(ellipse_58%_62%_at_50%_38%,black_0%,black_36%,transparent_74%)]"
              />
            </picture>
              {/* The photo is a grey cyclorama. Even as a centred column it
                  would end on a hard vertical edge, so its own radial mask does
                  the dissolving and this extra bottom fade beds the shoulders
                  into the stage. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1/3 md:block bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent"
              />
            </div>
            </div>
          </ParallaxSection>
          {/* readability scrim so the WebGL letters stay punchy over the photo */}
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/20 to-obsidian/90" />
        </div>

        {/* deep crimson atmosphere — dark maroon core melting into obsidian,
            so the red letters sit in matching hot light instead of dead black.
            Alpha (not opaque) so the portrait underneath still reads.
            Dialled back from 0.42/0.50/0.68/0.90: at full strength it flattened
            the portrait into a single maroon field. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 95% 75% at 50% 40%, rgba(43,13,10,0.30) 0%, rgba(28,8,6,0.38) 32%, rgba(16,5,4,0.58) 62%, rgba(6,4,5,0.88) 100%)",
          }}
        />

        {/* smouldering light shafts — angled crimson beams falling across the stage */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              "linear-gradient(115deg, transparent 22%, rgba(232,41,28,0.07) 34%, transparent 46%, rgba(232,41,28,0.05) 58%, transparent 70%), linear-gradient(245deg, transparent 30%, rgba(255,90,60,0.045) 46%, transparent 62%)",
          }}
        />

        {/* spotlight cone from above onto the name — near-white, faint rose */}
        <div
          className="absolute inset-x-0 top-0 h-[75%] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 42% 100% at 50% 0%, rgba(255,235,230,0.08) 0%, rgba(232,41,28,0.035) 55%, transparent 80%)",
          }}
        />

        {/* mouse-tracked colour washes — scarlet core, blood-red kick */}
        <motion.div style={{ x: glowX, y: glowYm }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[80vw] max-w-[1100px] h-[50vh] max-h-[560px] rounded-full bg-[#e8291c]/[0.13] blur-[120px]" />
          <div className="absolute bottom-[12%] left-[10%] sm:left-[16%] w-[50vw] max-w-[420px] aspect-square rounded-full bg-[#8f0d06]/[0.14] blur-[150px]" />
          <div className="absolute top-[8%] right-[6%] sm:right-[12%] w-[45vw] max-w-[360px] aspect-square rounded-full bg-[#ff6a55]/[0.08] blur-[140px]" />
        </motion.div>

        {/* 3D perspective floor grid receding under the letters */}
        <div className="absolute inset-x-0 bottom-0 h-[46%] overflow-hidden [mask-image:linear-gradient(to_top,black_30%,transparent_95%)]">
          <motion.div
            className="absolute -inset-x-[40%] -bottom-[62%] top-0 origin-bottom"
            style={{
              rotateX: gridRotX,
              rotateZ: gridRotZ,
              backgroundImage:
                "linear-gradient(rgba(232,41,28,0.13) 1px, transparent 1px), linear-gradient(90deg, rgba(232,41,28,0.13) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
              transformStyle: "preserve-3d",
            }}
          />
          {/* horizon glow where grid meets darkness */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#e8291c]/[0.07] to-transparent" />
        </div>

        {/* giant ghost monogram watermark, barely-there depth layer */}
        <motion.div
          style={{ x: glowX }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <span className="font-mass text-[46vw] leading-none text-transparent select-none [-webkit-text-stroke:1px_rgba(232,41,28,0.05)]">
            AA
          </span>
        </motion.div>
      </div>

      {/* Floating crimson spark particles */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        {PARTICLES.map((p, i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full ${p.ember ? "bg-[#ff5a3c]/40" : "bg-[#e8291c]/30"}`}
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
        {/* Chapter kicker — narrative marker. The entrance is CSS on
            server-rendered markup, so it is already running before React
            hydrates; the framer `whileInView` variant stays for the other
            chapters. */}
        <div className="aa-hero-kicker">
          <ChapterKicker chapter="01" title="The Arrival" inline animate={false} />
        </div>

        {/* Kinetic eyebrow */}
        <KineticText
          text="A FAN TRIBUTE TO"
          className="mb-3 md:mb-5"
          delay={120}
        />

        {/* WebGL 3D extruded name — one uniform signature red across BOTH
            words, freestanding letters. Full-width stage, name scaled to ~78%
            of viewport width so it reads bold yet balanced. The canvas is
            decorative, so the page's real heading is the text below it. */}
        <h1 className="sr-only">
          Allu Arjun — The Icon Star
        </h1>
        <div className="relative w-screen h-[clamp(180px,32vmin,410px)]">
          {/* Flat wordmark: the entrance every device gets, at first paint. */}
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
              <ErrorBoundary label="ThreeName" fallback={<NameFallback />}>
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

          {/* AA monogram autograph — real WebGL 3D molten-gold ink,
              signed over the lower-right of the name. Desktop only: the
              wrapper is `hidden sm:block`, so on a phone it was an invisible
              canvas burning a second WebGL context. */}
          {showWebGL && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.9, duration: 0.5 }}
              className="hidden sm:block absolute -bottom-3 right-2 sm:-bottom-8 sm:right-[6%] md:-bottom-14 md:right-[10%] lg:right-[13%] w-[190px] sm:w-[190px] md:w-[270px] lg:w-[320px] h-[110px] sm:h-[110px] md:h-[150px] lg:h-[175px] pointer-events-none"
              style={{ transform: "rotate(-6deg)" }}
            >
              <ErrorBoundary label="SignatureAA3D">
                <SignatureAA3D delay={3.0} className="w-full h-full" />
              </ErrorBoundary>
            </motion.div>
          )}
        </div>

        {/* Rotating screen names — each with its own colour grade. CSS delay
            keeps the beat even when hydration is slow. */}
        <div
          className="aa-hero-rise mt-6 md:mt-8 w-full"
          style={{ "--aa-delay": "2500ms" } as CSSProperties}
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
                style={{ "--aa-delay": `${2600 + i * 55}ms` } as CSSProperties}
              >
                <span className="w-1 h-1 bg-gold/30 rounded-full" />
                {tag}
              </span>
            )
          )}
        </div>

        {/* Scroll hint */}
        <div
          className="aa-hero-rise mt-10 md:mt-14"
          style={{ "--aa-delay": "2700ms" } as CSSProperties}
        >
          <p className="font-mono text-[10px] tracking-[0.4em] text-smoke/75 uppercase mb-3">
            Scroll to explore
          </p>
        </div>
      </motion.div>

      {/* Giant ghost birth-year numeral — bottom-left, bleeding off-canvas */}
      <div
        aria-hidden="true"
        className="aa-hero-rise pointer-events-none absolute bottom-[-2%] -left-[2%] z-10 select-none"
        style={{ "--aa-delay": "2550ms" } as CSSProperties}
      >
        <span className="block font-mass leading-none text-transparent [-webkit-text-stroke:1px_rgba(212,168,67,0.08)] text-[34vw] md:text-[22vw]">
          1982
        </span>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-40">
        <div
          className="aa-hero-rise flex flex-col items-center gap-2"
          style={{ "--aa-delay": "2750ms" } as CSSProperties}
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
