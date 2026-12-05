import type { CSSProperties } from "react";

/* ─────────────────────────────────────────────────────────────────────────
   GodzillaPoster — the Countdown Zone's kaiju for every surface that does not
   get the WebGL exhibit (phones, tablets, coarse pointers) and for the moment
   before the GLB has loaded.

   It is a still of the *actual* exhibit — same model, same camera, same hide
   material, same lava veins, same plinth — captured from the renderer. Using
   the scene instead of stock artwork means the beast is the same creature at
   every width, and the chapter keeps one art direction (charcoal + molten
   cracks) instead of switching to a blue photo on small screens.

   Two shapes:

     `bleed`  desktop backdrop — full-section, cropped to the left, with a
              readability wedge under the console and cinematic vignettes.
     `card`   the framed plate used below `lg`, where the console spans the
              full width and the animal owns its own block in the flow.

   Both plates are ~50 KB.
   ──────────────────────────────────────────────────────────────────────── */

const READABILITY_WEDGE: CSSProperties = {
  background:
    "linear-gradient(100deg, transparent 26%, rgba(8,4,5,0.35) 46%, rgba(6,4,6,0.78) 66%, rgba(5,4,6,0.94) 82%, rgba(5,4,6,0.97) 100%)",
};

export default function GodzillaPoster({
  variant = "bleed",
}: {
  variant?: "bleed" | "card";
}) {
  if (variant === "card") {
    return (
      <div aria-hidden className="absolute inset-0">
        <picture>
          <source media="(min-width: 640px)" srcSet="/images/godzilla-stage-1600.webp" />
          <img
            src="/images/godzilla-stage-760.webp"
            alt=""
            loading="eager"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </picture>
      </div>
    );
  }

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden z-0">
      <picture>
        <source media="(min-width: 1024px)" srcSet="/images/godzilla-stage-1600.webp" />
        <img
          src="/images/godzilla-stage-760.webp"
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-x-0 bottom-0 h-[112%] w-full object-cover object-left"
        />
      </picture>

      {/* Darkens the right edge so the launch console stays legible over the
          hide. Only where the console actually sits beside the statue. */}
      <div className="absolute inset-0 hidden lg:block" style={READABILITY_WEDGE} />

      {/* Cinematic vignettes, matching the 3D stage. */}
      <div
        className="absolute inset-x-0 top-0 h-[24%]"
        style={{ background: "linear-gradient(to bottom, #050406 0%, transparent 100%)" }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[16%]"
        style={{ background: "linear-gradient(to top, #050406 0%, transparent 100%)" }}
      />
    </div>
  );
}
