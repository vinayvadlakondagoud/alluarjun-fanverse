"use client";

import { useEffect, useState } from "react";
import HeroDiorama from "@/components/HeroDiorama";
import HeroWhistle from "@/components/HeroWhistle";
import { HERO_LAYERS, HERO_MOBILE_BYTES, HERO_DESKTOP_BYTES } from "@/lib/heroLayers";

/**
 * A judgement surface, not a product. Everything here is what the real hero
 * would be minus the nine chapters underneath it, so the diorama and the hold
 * gesture can be tested on a phone at 390 px before the art direction is locked.
 *
 * What it proves:
 *  - three planes read as depth at 390 px with 86 KB of pictures
 *  - the hold gesture animates without a single React render
 *  - the title sequence adds no LCP cost (it is text, painted after the hero)
 */

const TITLE_MS = 3300;

type TitleState = "idle" | "playing" | "done";

export default function HeroPreviewClient() {
  const [title, setTitle] = useState<TitleState>("idle");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTitle("done");
      return;
    }
    // Once per session, so a reload is not punished with the intro again.
    if (sessionStorage.getItem("aa-hero-title") === "1") {
      setTitle("done");
      return;
    }
    sessionStorage.setItem("aa-hero-title", "1");
    setTitle("playing");
    const timer = window.setTimeout(() => setTitle("done"), TITLE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const mobileKB = Math.round(HERO_MOBILE_BYTES / 1024);
  const desktopKB = Math.round(HERO_DESKTOP_BYTES / 1024);

  return (
    <section
      data-hero
      className="relative isolate flex h-[100svh] min-h-[600px] flex-col items-center justify-center overflow-hidden bg-obsidian px-5 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
    >
      <HeroDiorama />

      {/* ── title sequence ─────────────────────────────────────────────── */}
      {title === "playing" && (
        <div
          className="absolute inset-0 z-30 grid place-content-center gap-3 bg-obsidian text-center"
          aria-hidden="true"
        >
          <span className="aa-title-kicker font-mono text-[10px] uppercase text-gold/70">
            Icon&nbsp;Star
          </span>
          <span className="aa-title-sweep">
            <span className="aa-title-name block font-mass text-[13vw] leading-[0.82] uppercase text-ivory md:text-[9vw]">
              Allu&nbsp;Arjun
            </span>
          </span>
          <button
            type="button"
            onClick={() => setTitle("done")}
            className="mt-6 justify-self-center font-mono text-[10px] uppercase tracking-[0.3em] text-smoke/70 transition-colors hover:text-gold"
          >
            Skip
          </button>
        </div>
      )}

      {/* ── the lockup ─────────────────────────────────────────────────── */}
      <div className="relative z-20 flex w-full max-w-4xl flex-col items-center text-center">
        <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.42em] text-gold/75 md:text-[11px]">
          A Fan Tribute
        </p>

        {/* The real heading. The 3D/wordmark treatment is decorative and sits
            beside it, which is why the heading itself can stay sr-only. */}
        <h1 className="sr-only">Allu Arjun — The Icon Star</h1>

        <div
          aria-hidden="true"
          className="font-mass text-[15vw] leading-[0.82] uppercase tracking-[-0.015em] text-gradient-gold glow-gold-text md:text-[9vw]"
        >
          Allu&nbsp;Arjun
        </div>

        {/* Second tier of the identity. In production this is SVG paths, not a
            webfont: a Telugu face at display weight would add 60–90 KB. */}
        <p
          aria-hidden="true"
          lang="te"
          className="mt-3 text-[4.4vw] leading-none text-gold/80 md:text-[1.6vw]"
        >
          అల్లు అర్జున్
        </p>

        <p className="mt-6 max-w-md text-balance text-[13px] leading-relaxed text-ivory/75 md:text-sm">
          Hold the dial. The stage answers.
        </p>

        <HeroWhistle className="mt-7 md:mt-9" />
      </div>

      {/* ── the receipt ────────────────────────────────────────────────── */}
      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/5 bg-obsidian/70 backdrop-blur-sm">
        <dl className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.16em] text-smoke/80">
          {HERO_LAYERS.map((layer) => (
            <div key={layer.name} className="flex items-baseline gap-2">
              <dt>{layer.name}</dt>
              <dd className="text-gold/80">
                {layer.width.mobile}w · {Math.round(layer.bytes.mobile / 1024)} KB
              </dd>
            </div>
          ))}
          <div className="flex items-baseline gap-2">
            <dt>mobile</dt>
            <dd className="text-gold/70">{mobileKB} KB · no webgl</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt>desktop</dt>
            <dd className="text-gold/70">{desktopKB} KB</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
