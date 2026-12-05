/**
 * Derive the hero depth-diorama layers from the existing hero stills.
 *
 * The production hero is meant to be hand-cut (or cut from a depth map with
 * Depth Anything / MiDaS at build time, then hand-retouched). This script is the
 * *placeholder* cut: it derives three separable tone planes from the one still
 * that already ships, so the parallax can be judged on a phone before anyone
 * spends money on art.
 *
 *   back     heavily blurred, darkened  -> the studio backdrop, moves least
 *   mid      light blur, elliptical mask -> the plane the subject sits in
 *   subject  sharp, tighter mask         -> the LCP layer, moves most
 *
 * Blur is doing double duty: it sells the depth AND it collapses entropy, so the
 * blurred planes compress to a fraction of the sharp one. That is why a
 * three-layer diorama can weigh less than one flat hero photo.
 *
 * Run: node scripts/build-hero-layers.mjs
 */
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = "public/images/hero";

/** One source per breakpoint. The component picks with srcset/sizes. */
const SOURCES = {
  desktop: { file: "public/images/hero-bg.jpg", width: 1280 },
  mobile: { file: "public/images/hero-mobile.webp", width: 700 },
};

/**
 * Alpha mask for a layer that should fade out at the edges. `feather` is the
 * percentage of the radius that stays fully opaque.
 */
function ellipseMask(w, h, { cx, cy, r, feather }) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
       <defs>
         <radialGradient id="m" cx="${cx}" cy="${cy}" r="${r}">
           <stop offset="0%" stop-color="#fff"/>
           <stop offset="${feather}%" stop-color="#fff"/>
           <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
         </radialGradient>
       </defs>
       <rect width="100%" height="100%" fill="url(#m)"/>
     </svg>`
  );
}

const LAYERS = [
  {
    name: "back",
    blur: 22,
    brightness: 0.55,
    saturation: 0.55,
    quality: 50,
    mask: null,
  },
  {
    name: "mid",
    blur: 9,
    brightness: 0.72,
    saturation: 0.75,
    quality: 52,
    mask: { cx: "50%", cy: "34%", r: "78%", feather: 62 },
  },
  {
    name: "subject",
    blur: 0,
    brightness: 1,
    saturation: 1,
    quality: 70,
    mask: { cx: "50%", cy: "43%", r: "60%", feather: 54 },
  },
];

await mkdir(OUT_DIR, { recursive: true });

const manifest = {};

for (const [breakpoint, source] of Object.entries(SOURCES)) {
  const meta = await sharp(source.file).metadata();
  const width = Math.min(source.width, meta.width);

  for (const layer of LAYERS) {
    let pipe = sharp(source.file).resize({ width });
    if (layer.blur > 0) pipe = pipe.blur(layer.blur);
    pipe = pipe.modulate({
      brightness: layer.brightness,
      saturation: layer.saturation,
    });

    // Round-trip through PNG so the mask composites against a clean alpha
    // channel rather than against WebP's already-lossy edge pixels.
    let buffer = await pipe.png().toBuffer();
    const { height } = await sharp(buffer).metadata();

    if (layer.mask) {
      const mask = ellipseMask(width, height, layer.mask);
      buffer = await sharp(buffer)
        .composite([{ input: mask, blend: "dest-in" }])
        .png()
        .toBuffer();
    }

    const out = path.join(OUT_DIR, `${layer.name}-${breakpoint}.webp`);
    await sharp(buffer)
      .webp({ quality: layer.quality, effort: 6 })
      .toFile(out);

    const { size } = await stat(out);
    // Normalise Windows separators before deriving the public URL.
    const publicPath = out.replace(/\\/g, "/").split("public/")[1];
    manifest[breakpoint] ??= {};
    manifest[breakpoint][layer.name] = {
      src: `/${publicPath}`,
      width,
      height,
      bytes: size,
    };
  }
}

const total = (bp) =>
  Object.values(manifest[bp]).reduce((sum, l) => sum + l.bytes, 0);

for (const [bp, layers] of Object.entries(manifest)) {
  console.log(`\n${bp}`);
  for (const [name, layer] of Object.entries(layers)) {
    console.log(
      `  ${name.padEnd(8)} ${String(Math.round(layer.bytes / 1024)).padStart(4)} KB  ` +
        `${layer.width}x${layer.height}  ${layer.src}`
    );
  }
  console.log(`  ${"total".padEnd(8)} ${String(Math.round(total(bp) / 1024)).padStart(4)} KB`);
}

console.log("\n--- copy into src/lib/heroLayers.ts ---");
console.log(JSON.stringify(manifest, null, 2));
