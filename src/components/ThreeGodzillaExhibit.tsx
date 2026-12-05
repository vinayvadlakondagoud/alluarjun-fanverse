"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/* ─────────────────────────────────────────────────────────────────────────
   ThreeGodzillaExhibit — the Countdown Zone's kaiju statue, built from the
   REAL 3D structure of Godzilla (2014) by Pumpkin (@savounited), Sketchfab,
   CC Attribution 4.0 (https://sketchfab.com/3d-models/godzilla-ca862e19cad04f95af49263405ee04dd).

   The .glb is a rigged Legendary Godzilla (eyelids, eyes, body, mouth, teeth)
   with NO textures — geometry, normals and UVs only. Everything you see is
   therefore lighting, a generated hide material, and the camera.

   Two things this file exists to get right:

   1. FRAMING. The model is a skinned mesh whose geometry is stored in a compact
      bind pose; only the skeleton expands it to full size. `Box3.setFromObject`
      measures the bind-pose geometry, not the skinned result — so the old code
      believed the creature was small, scaled it up, and framed a chest close-up
      with the head and tail outside the canvas. The measurement below unions
      `SkinnedMesh.computeBoundingBox()` (which *does* apply bone transforms),
      then fits that box to the *unobscured* part of the section, so the whole
      animal reads head to tail above the countdown card.

   2. MATERIAL. A glTF with no textures and `KHR_materials_pbrSpecularGlossiness`
      (unsupported by three's core loader) lands as a default metalness-1
      surface: dark, flat, plastic. The hide here is generated — charcoal scale
      plates, mottling, molten cracks in the crevices — and lit by an ACES tone
      mapper over a PMREM environment so it reads as stone-and-lava rather than
      clay.

   3. LIGHT. A `UnrealBloomPass` is what turns the emissive cracks, eyes and
      molten rim into actual light; without it they are flat orange pixels. A
      cold atomic back-rim against the warm key gives the silhouette the
      complementary separation that makes the animal read as three-dimensional
      rather than as a painted cut-out.

   The rig is posed into a snarl (jaw opened) before the bounds are measured, so
   the fit includes the open mouth. Static by design — orbit to inspect, no idle
   animation. Renders only while visible; the caller supplies the poster still
   for phones, tablets and the moment before the GLB has loaded.
   ──────────────────────────────────────────────────────────────────────── */

interface ThreeGodzillaExhibitProps {
  fallback: ReactNode;
}

/** World height the statue is normalised to. Everything else is relative to it. */
const TARGET_HEIGHT = 6;

/** Vertical field of view. Long-ish lens, poster compression. */
const FOV = 34;

/**
 * Fraction of the section the silhouette may occupy, measured from the top.
 *
 * The chapter heading lives in the first ~18 %, so the crest starts just below
 * it; the feet are allowed to run past the bottom edge so the plinth bleeds out
 * of frame instead of leaving a strip of empty stage under the statue.
 */
const FRAME_TOP = 0.17;
const FRAME_BOTTOM = 1.0;

/**
 * Horizontal band, as NDC units of the half-width (1 = flush with the edge).
 *
 * Landscape is allowed to overscan: the right half of the stage sits behind the
 * console card, so spending frame on a tail nobody can see only shrinks the
 * animal. The framing then pins the silhouette's left edge 10 % in from the
 * canvas. Portrait cannot overscan the same way — it crops to the head and
 * shoulders and only lets the shoulders bleed a little.
 */
const FRAME_SIDE_LANDSCAPE = 1.9;
const FRAME_SIDE_PORTRAIT = 0.86;

/** Texture repeat across the hide. Low enough that the plates read as plates. */
const HIDE_REPEAT: [number, number] = [5.0, 6.0];

/** Post-processing. Bloom is what turns emissive lava into actual light. */
const BLOOM_STRENGTH = 0.82;
const BLOOM_RADIUS = 0.5;
const BLOOM_THRESHOLD = 0.5;

/** ── generated textures ────────────────────────────────────────────────── */

/** Charcoal hide: scale plates, mottling and soot. Used as `map`. */
function makeHideCanvas(): HTMLCanvasElement {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Near-black basalt. The albedo stays deliberately low-contrast: painted
  // scale outlines are what made the earlier hide read as a 2D illustration.
  // Relief has to come from the normal map and the lighting, not the colour.
  ctx.fillStyle = "#161311";
  ctx.fillRect(0, 0, size, size);

  // Scale plates: staggered rows of soft, rounded crowns. Each plate is lit
  // from its top-left so the Sobel pass below turns it into real relief.
  const step = 15;
  for (let row = 0, y = 0; y < size + step; row += 1, y += step) {
    const offset = row % 2 === 0 ? 0 : step / 2;
    for (let x = -step; x < size + step; x += step) {
      const cx = x + offset + (Math.random() - 0.5) * 2.4;
      const cy = y + (Math.random() - 0.5) * 2.4;
      const rx = 5.4 + Math.random() * 1.8;
      const ry = 3.7 + Math.random() * 1.3;
      const tone = 26 + Math.random() * 18;
      const g = ctx.createRadialGradient(
        cx - rx * 0.35,
        cy - ry * 0.45,
        0,
        cx,
        cy,
        rx * 1.2
      );
      g.addColorStop(0, `rgba(${Math.round(tone + 20)},${Math.round(tone + 15)},${Math.round(tone + 10)},0.92)`);
      g.addColorStop(0.62, `rgba(${Math.round(tone)},${Math.round(tone - 3)},${Math.round(tone - 6)},0.88)`);
      g.addColorStop(1, `rgba(${Math.max(6, Math.round(tone - 20))},${Math.max(5, Math.round(tone - 22))},${Math.max(4, Math.round(tone - 24))},0.55)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (Math.random() - 0.5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mineral mottling and soot, so the tiling never announces itself.
  ctx.globalCompositeOperation = "overlay";
  for (let i = 0; i < 120; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 24 + Math.random() * 80;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = Math.random() > 0.55;
    g.addColorStop(0, light ? "rgba(190,175,155,0.07)" : "rgba(0,0,0,0.14)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // A handful of deep fissures across the whole hide.
  ctx.globalCompositeOperation = "multiply";
  ctx.lineCap = "round";
  for (let i = 0; i < 34; i += 1) {
    ctx.strokeStyle = `rgba(5,4,3,${0.2 + Math.random() * 0.3})`;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s += 1) {
      x += (Math.random() - 0.5) * 64;
      y += (Math.random() - 0.5) * 64;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Fine grain: breaks up the smooth gradients under a grazing key light.
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 12;
    img.data[i] = Math.max(0, Math.min(255, img.data[i] + n));
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n));
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  return canvas;
}

/**
 * Normals derived from the hide's own luminance (Sobel). This is the single
 * biggest reason the statue reads as sculpted rather than shrink-wrapped: an
 * untextured mesh lit by a directional light has one smooth gradient across the
 * whole body, which the eye reads as plastic. Real scale relief needs to break
 * that gradient per plate.
 */
function makeNormalTexture(source: HTMLCanvasElement, strength = 2.3): THREE.CanvasTexture {
  const w = source.width;
  const h = source.height;
  const src = source.getContext("2d")!.getImageData(0, 0, w, h).data;

  const lum = (x: number, y: number) => {
    const px = ((x + w) % w) + ((y + h) % h) * w;
    const i = px * 4;
    return (src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114) / 255;
  };

  const out = new ImageData(w, h);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const dx = (lum(x + 1, y) - lum(x - 1, y)) * strength;
      const dy = (lum(x, y + 1) - lum(x, y - 1)) * strength;
      const len = Math.sqrt(dx * dx + dy * dy + 1);
      const i = (y * w + x) * 4;
      out.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      out.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      out.data[i + 3] = 255;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.putImageData(out, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(HIDE_REPEAT[0], HIDE_REPEAT[1]);
  tex.anisotropy = 4;
  return tex;
}

function makeHideTextures(): {
  color: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
} {
  const canvas = makeHideCanvas();

  const color = new THREE.CanvasTexture(canvas);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = THREE.RepeatWrapping;
  color.wrapT = THREE.RepeatWrapping;
  color.repeat.set(HIDE_REPEAT[0], HIDE_REPEAT[1]);
  color.anisotropy = 4;

  // Roughness must NOT be the colour map: that map is nearly black, and a
  // roughness map is multiplied in, so it would drive roughness to ~0.15 and
  // turn the hide into wet obsidian. This one lives in 0.62–0.98 instead — matte
  // rock, with slightly polished plate crowns where the scale catches light.
  const w = canvas.width;
  const h = canvas.height;
  const src = canvas.getContext("2d")!.getImageData(0, 0, w, h).data;
  const out = new ImageData(w, h);
  for (let i = 0; i < src.length; i += 4) {
    const l = (src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114) / 255;
    const k = Math.min(1, l * 3.4);
    const v = Math.round((0.62 + k * 0.36) * 255);
    out.data[i] = v;
    out.data[i + 1] = v;
    out.data[i + 2] = v;
    out.data[i + 3] = 255;
  }
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = w;
  roughCanvas.height = h;
  roughCanvas.getContext("2d")!.putImageData(out, 0, 0);

  const rough = new THREE.CanvasTexture(roughCanvas);
  rough.wrapS = THREE.RepeatWrapping;
  rough.wrapT = THREE.RepeatWrapping;
  rough.repeat.set(HIDE_REPEAT[0], HIDE_REPEAT[1]);
  rough.anisotropy = 4;

  return { color, normal: makeNormalTexture(canvas), rough };
}

/**
 * Molten cracks, used as an emissive map so fire only shows where the hide has
 * split. Sparse and thin on purpose: the bloom pass turns each line into real
 * light, so a broad map reads as blotchy rust instead of lava.
 */
function makeLavaTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, size, size);

  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const drawCrack = () => {
    let x = Math.random() * size;
    let y = Math.random() * size;
    const points: Array<[number, number]> = [[x, y]];
    const steps = 6 + Math.floor(Math.random() * 8);
    for (let s = 0; s < steps; s += 1) {
      x += (Math.random() - 0.5) * 42;
      y += (Math.random() - 0.5) * 42;
      points.push([x, y]);
    }

    const stroke = (width: number, color: string) => {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let p = 1; p < points.length; p += 1) ctx.lineTo(points[p][0], points[p][1]);
      ctx.stroke();
    };

    // Dim halo, then the white-hot filament inside it.
    stroke(3.2 + Math.random() * 1.6, "rgba(255,58,8,0.14)");
    stroke(0.55 + Math.random() * 0.6, `rgba(255,${Math.round(140 + Math.random() * 80)},${Math.round(70 + Math.random() * 50)},0.9)`);

    // A couple of short branches.
    const branch = 1 + Math.floor(Math.random() * 3);
    for (let b = 0; b < branch; b += 1) {
      const start = points[Math.floor(Math.random() * points.length)];
      let bx = start[0];
      let by = start[1];
      ctx.lineWidth = 0.5 + Math.random() * 0.5;
      ctx.strokeStyle = "rgba(255,120,40,0.8)";
      ctx.beginPath();
      ctx.moveTo(bx, by);
      for (let s = 0; s < 3; s += 1) {
        bx += (Math.random() - 0.5) * 34;
        by += (Math.random() - 0.5) * 34;
        ctx.lineTo(bx, by);
      }
      ctx.stroke();
    }
  };

  for (let c = 0; c < 10; c += 1) drawCrack();

  // Hot nodes where cracks cross.
  for (let g = 0; g < 18; g += 1) {
    const gx = Math.random() * size;
    const gy = Math.random() * size;
    const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 2 + Math.random() * 4);
    gr.addColorStop(0, "rgba(255,214,150,0.7)");
    gr.addColorStop(0.5, "rgba(255,110,30,0.28)");
    gr.addColorStop(1, "rgba(255,70,10,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(gx - 8, gy - 8, 16, 16);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(HIDE_REPEAT[0], HIDE_REPEAT[1]);
  tex.anisotropy = 4;
  return tex;
}

/** Molten ring around the plinth rim. Broken into arcs so it reads as cracked
 *  rock rather than a product-display hoop. */
function makeRingTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 64;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";

  const arcs = 7;
  for (let a = 0; a < arcs; a += 1) {
    const start = (a / arcs) * w + 6;
    const end = ((a + 1) / arcs) * w - 10;
    const blobs = 18 + Math.floor(Math.random() * 12);
    for (let i = 0; i < blobs; i += 1) {
      const x = start + Math.random() * (end - start);
      const y = 12 + Math.random() * 40;
      const r = 1.4 + Math.random() * 4.2;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(255,${Math.round(120 + Math.random() * 90)},40,${0.35 + Math.random() * 0.35})`);
      gr.addColorStop(1, "rgba(255,60,15,0)");
      ctx.fillStyle = gr;
      ctx.fillRect(x - 8, y - 8, 16, 16);
    }
  }

  // A few white-hot joints.
  for (let i = 0; i < 10; i += 1) {
    const x = Math.random() * w;
    const y = 16 + Math.random() * 32;
    const r = 1.5 + Math.random() * 2.5;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,225,170,0.8)");
    gr.addColorStop(1, "rgba(255,110,30,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(x - 6, y - 6, 12, 12);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  return t;
}

/** Soft contact shadow under the statue, so it does not float. */
function makeContactTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(0,0,0,0.85)");
  g.addColorStop(0.45, "rgba(0,0,0,0.45)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Screen-space backdrop: a cold storm sky over a crimson horizon, with a soft
 * teal halo behind the statue. This is the "contrast colour" half of the look —
 * the creature is lit warm from the front and rimmed cold from behind, so the
 * silhouette separates from the sky instead of dissolving into it.
 */
function makeBackdropTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;

  const sky = ctx.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, "#060811");
  sky.addColorStop(0.4, "#0a0a14");
  sky.addColorStop(0.7, "#16070a");
  sky.addColorStop(1, "#240a06");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size, size);

  // Cold atomic halo, high and behind the head. This is what separates the
  // silhouette from the night instead of letting the snout vanish into it.
  const cold = ctx.createRadialGradient(size * 0.13, size * 0.27, 0, size * 0.13, size * 0.27, size * 0.48);
  cold.addColorStop(0, "rgba(74,150,220,0.42)");
  cold.addColorStop(0.45, "rgba(34,82,140,0.16)");
  cold.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = cold;
  ctx.fillRect(0, 0, size, size);

  // Furnace glow along the floor line.
  const warm = ctx.createRadialGradient(size * 0.36, size * 0.78, 0, size * 0.36, size * 0.78, size * 0.6);
  warm.addColorStop(0, "rgba(210,66,24,0.38)");
  warm.addColorStop(0.45, "rgba(120,30,12,0.18)");
  warm.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, size, size);

  // Vignette so the edges fall away and the statue owns the centre.
  const vig = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.18, size * 0.5, size * 0.5, size * 0.78);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(0.65, "rgba(0,0,0,0.28)");
  vig.addColorStop(1, "rgba(0,0,0,0.78)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  // Dither: 8-bit gradients this dark band badly on large displays.
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 3;
    img.data[i] = Math.max(0, Math.min(255, img.data[i] + n));
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n));
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Fresnel rim emission. A standard material lit from one side has no edge
 * separation, so the animal merges into the sky. This adds a hot contour that
 * the bloom pass turns into a glowing outline — the difference between "a
 * model" and "a creature that is generating heat".
 */
function addHeatRim(
  material: THREE.MeshStandardMaterial,
  color: THREE.Color,
  strength: number
) {
  const uniforms = {
    uRimColor: { value: color },
    uRimStrength: { value: strength },
  };
  material.userData.rim = uniforms;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = uniforms.uRimColor;
    shader.uniforms.uRimStrength = uniforms.uRimStrength;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform vec3 uRimColor;
uniform float uRimStrength;`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
{
  vec3 viewDir = normalize( vViewPosition );
  float fres = 1.0 - clamp( dot( normalize( normal ), viewDir ), 0.0, 1.0 );
  fres = pow( fres, 2.4 );
  totalEmissiveRadiance += uRimColor * fres * uRimStrength;
}`
      );
  };
  material.customProgramCacheKey = () => "godzilla-heat-rim";
  material.needsUpdate = true;
}

/** ── measurement ───────────────────────────────────────────────────────── */

/**
 * Union of the *deformed* bounds of every mesh in the hierarchy.
 *
 * `Box3.setFromObject` reads `geometry.boundingBox`, which for a SkinnedMesh is
 * the un-posed bind geometry. `SkinnedMesh.computeBoundingBox()` applies the
 * bone transforms, so this is the only measurement that matches what is drawn.
 */
function measureDeformed(root: THREE.Object3D): THREE.Box3 {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const scratch = new THREE.Box3();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh & { isSkinnedMesh?: boolean };
    if (!mesh.isMesh) return;

    if (mesh.isSkinnedMesh) {
      const skinned = mesh as unknown as THREE.SkinnedMesh;
      skinned.skeleton?.update();
      skinned.computeBoundingBox?.();
      if (skinned.boundingBox) {
        scratch.copy(skinned.boundingBox).applyMatrix4(skinned.matrixWorld);
        box.union(scratch);
      }
      return;
    }

    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const geomBox = mesh.geometry.boundingBox;
    if (geomBox) {
      scratch.copy(geomBox).applyMatrix4(mesh.matrixWorld);
      box.union(scratch);
    }
  });

  return box;
}

/**
 * Deformed vertices in world space, sampled for silhouette work.
 *
 * A `Box3` is axis-aligned, so cropping the animal to its head and shoulders
 * with one leaves phantom corners: the tallest dorsal spine is midway down the
 * tail, so `box.max.y` describes a point that does not exist inside the crop,
 * and the camera pulls back to fit empty air. Having the actual points lets the
 * portrait crop be measured over the vertices that are really there.
 */
function sampleDeformedPoints(root: THREE.Object3D, stride = 3): THREE.Vector3[] {
  root.updateMatrixWorld(true);
  const points: THREE.Vector3[] = [];
  const scratch = new THREE.Vector3();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh & { isSkinnedMesh?: boolean };
    if (!mesh.isMesh) return;
    const position = mesh.geometry.getAttribute("position");
    if (!position) return;

    if (mesh.isSkinnedMesh) {
      const skinned = mesh as unknown as THREE.SkinnedMesh;
      skinned.skeleton?.update();
      skinned.computeBoundingBox?.();
      for (let i = 0; i < position.count; i += stride) {
        skinned.getVertexPosition(i, scratch);
        points.push(scratch.clone().applyMatrix4(skinned.matrixWorld));
      }
      return;
    }

    for (let i = 0; i < position.count; i += stride) {
      scratch
        .fromBufferAttribute(position, i)
        .applyMatrix4(mesh.matrixWorld);
      points.push(scratch.clone());
    }
  });

  return points;
}

/**
 * Head-and-shoulders slice for portrait frames.
 *
 * The animal is 11.5 units long against a 6-unit height, so fitting all of it
 * into a 390 × 660 canvas turns it into a lizard-shaped strip. Portrait frames
 * the front of the creature instead — skull, neck and chest, tail discarded.
 *
 * The slice is taken over the deformed vertices rather than an axis-aligned
 * box: the tallest dorsal spine is midway down the tail, so a box crop carries
 * a phantom corner and the camera backs off to fit empty air.
 */
function portraitPoints(
  points: THREE.Vector3[],
  full: THREE.Box3,
  fullSize: THREE.Vector3
): THREE.Vector3[] {
  // +Z is the head end for this model. 26 % of the body length covers the
  // skull, neck and shoulders; 42 % of the height drops the legs.
  const zCut = full.max.z - fullSize.z * 0.26;
  const yCut = full.min.y + fullSize.y * 0.42;
  const slice = points.filter((p) => p.z >= zCut && p.y >= yCut);
  return slice.length > 32 ? slice : points;
}

/** World position of the head bone, used to pick which way is "front". */
function findHead(root: THREE.Object3D): THREE.Vector3 | null {  let head: THREE.Object3D | null = null;
  root.traverse((obj) => {
    if (head || !obj.name) return;
    const name = obj.name.toLowerCase();
    // Bone names look like "bip_head_Godzilla_(2014)_Armature"; the `_end`
    // helpers sit one joint further and are not the skull.
    if (name.includes("bip_head") && !name.includes("_end")) head = obj;
  });
  return head ? (head as THREE.Object3D).getWorldPosition(new THREE.Vector3()) : null;
}

/**
 * World x/z the animal actually stands on.
 *
 * The bounding-box centre is dominated by the tail, so using it as the origin
 * puts the plinth under the tail and leaves the feet hanging off the edge. The
 * foot IK targets are exactly the footprint; the pelvis is the fallback.
 */
function findFootprint(root: THREE.Object3D): THREE.Vector3 | null {
  let left: THREE.Object3D | null = null;
  let right: THREE.Object3D | null = null;
  let pelvis: THREE.Object3D | null = null;

  root.traverse((obj) => {
    if (!obj.name) return;
    const name = obj.name.toLowerCase();
    if (name.startsWith("foot_ik.l") && !name.endsWith("_end")) left = obj;
    else if (name.startsWith("foot_ik.r") && !name.endsWith("_end")) right = obj;
    else if (name.startsWith("bip_pelvis")) pelvis = obj;
  });

  if (left && right) {
    const a = (left as THREE.Object3D).getWorldPosition(new THREE.Vector3());
    const b = (right as THREE.Object3D).getWorldPosition(new THREE.Vector3());
    return a.add(b).multiplyScalar(0.5);
  }
  return pelvis ? (pelvis as THREE.Object3D).getWorldPosition(new THREE.Vector3()) : null;
}

/** ── material dressing ─────────────────────────────────────────────────── */

function dressMaterials(
  gltf: THREE.Object3D,
  hide: { color: THREE.Texture; normal: THREE.Texture; rough: THREE.Texture },
  lavaTex: THREE.Texture
) {
  const hides: THREE.MeshStandardMaterial[] = [];
  const teeth: THREE.MeshStandardMaterial[] = [];
  const eyes: THREE.MeshStandardMaterial[] = [];
  const mouths: THREE.MeshStandardMaterial[] = [];

  gltf.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    // Skinned bounds are computed in bind pose, so the renderer's own frustum
    // test can cull the animal while it is filling the screen. Never cull it.
    obj.frustumCulled = false;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!(m instanceof THREE.MeshStandardMaterial)) return;
      const name = (m.name || "").toLowerCase();
      if (name.includes("mouth")) mouths.push(m);
      else if (name.includes("eye") && !name.includes("lid")) eyes.push(m);
      else if (name.includes("teeth")) teeth.push(m);
      else hides.push(m);
    });
  });

  hides.forEach((m) => {
    // Keep a hint of the glTF tint, then let the generated hide carry the detail.
    m.color.setHex(0xffffff);
    m.map = hide.color;
    m.normalMap = hide.normal;
    m.normalScale.set(0.95, 0.95);
    m.roughnessMap = hide.rough;
    m.roughness = 1;
    m.metalness = 0.08;
    m.emissive = new THREE.Color("#ff6a22");
    m.emissiveMap = lavaTex;
    // The cracks are cooling magma, not neon: bright enough to bloom, dim
    // enough that the charcoal hide stays the dominant read.
    m.emissiveIntensity = 0.85;
    m.envMapIntensity = 0.85;
    m.side = THREE.FrontSide;
    m.needsUpdate = true;
    addHeatRim(m, new THREE.Color("#ff7a2a"), 0.32);
  });

  teeth.forEach((m) => {
    m.color.setHex(0x9c907a);
    m.map = null;
    m.normalMap = null;
    m.roughness = 0.62;
    m.metalness = 0;
    m.emissive = new THREE.Color("#000000");
    m.emissiveIntensity = 0;
    m.envMapIntensity = 0.6;
    m.needsUpdate = true;
  });

  // The mouth is its own mesh. Without this it inherits the hide's lava
  // emissive and turns the open jaw into a white-hot bar that the bloom pass
  // smears across the whole head.
  mouths.forEach((m) => {
    m.color.setHex(0x1c0606);
    m.map = null;
    m.normalMap = null;
    m.roughness = 0.42;
    m.metalness = 0;
    m.emissive = new THREE.Color("#000000");
    m.emissiveIntensity = 0;
    m.envMapIntensity = 0.35;
    m.needsUpdate = true;
  });

  eyes.forEach((m) => {
    m.color.setHex(0xfff2cf);
    m.map = null;
    m.roughness = 0.1;
    m.metalness = 0;
    m.emissive = new THREE.Color("#ffb347");
    m.emissiveMap = null;
    m.emissiveIntensity = 3.0;
    m.envMapIntensity = 1.4;
    m.needsUpdate = true;
  });

  return { hides, eyes };
}

/* ── component ─────────────────────────────────────────────────────────── */

export default function ThreeGodzillaExhibit({ fallback }: ThreeGodzillaExhibitProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);

  useEffect(() => {
    const mount = mountRef.current;
    const canvas = canvasRef.current;
    if (!mount || !canvas) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let rafId = 0;
    let running = false;
    let lavaTex: THREE.CanvasTexture | null = null;
    let hideTex: { color: THREE.CanvasTexture; normal: THREE.CanvasTexture; rough: THREE.CanvasTexture } | null = null;
    let ringTex: THREE.CanvasTexture | null = null;
    let contactTex: THREE.CanvasTexture | null = null;
    let backdropTex: THREE.CanvasTexture | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let composer: EffectComposer | null = null;
    let eyeMats: THREE.MeshStandardMaterial[] = [];
    let hideMats: THREE.MeshStandardMaterial[] = [];

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      // PBR without tone mapping clips every highlight to white and reads as
      // flat plastic. ACES is what makes lava look like it emits light.
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 400);

    backdropTex = makeBackdropTexture();
    scene.background = backdropTex;
    scene.fog = new THREE.FogExp2(0x07050a, 0.014);

    // Bloom is not decoration here: the eyes, the cracks and the molten ring are
    // emissive, and without a bloom pass they stay flat orange pixels. With it,
    // they light the air around the statue.
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(
      new UnrealBloomPass(new THREE.Vector2(1, 1), BLOOM_STRENGTH, BLOOM_RADIUS, BLOOM_THRESHOLD)
    );
    composer.addPass(new OutputPass());

    // A pre-filtered room probe gives the hide the broad, soft specular that
    // sells "rock" instead of "untextured mesh". Removed on unmount.
    pmrem = new THREE.PMREMGenerator(renderer);
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.75;

    const disposeScene = () => {
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m instanceof THREE.MeshStandardMaterial) {
              [m.map, m.emissiveMap, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap].forEach(
                (t) => t?.dispose()
              );
            }
            m.dispose();
          });
        }
      });
    };

    hideTex = makeHideTextures();
    lavaTex = makeLavaTexture();
    ringTex = makeRingTexture();
    contactTex = makeContactTexture();

    /* ── stage: plinth, molten ring, contact shadow ──────────────────── */
    // Sized from the model's actual footprint once it loads; these are just
    // pre-load placeholders so the scene is never empty.
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.05, 2.4, 0.2, 48),
      new THREE.MeshStandardMaterial({ color: 0x040303, roughness: 1, metalness: 0 })
    );
    plinth.position.y = -0.1;
    scene.add(plinth);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.055, 8, 64),
      new THREE.MeshStandardMaterial({
        map: ringTex,
        emissiveMap: ringTex,
        color: 0xffffff,
        emissive: new THREE.Color(0xff5a1f),
        emissiveIntensity: 1.6,
        roughness: 0.35,
        metalness: 0,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    const contact = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 5.2),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
      })
    );
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.012;
    scene.add(contact);

    /** Rebuild the plinth so the animal is standing on something its own size. */
    const sizePlinth = (radius: number) => {
      plinth.geometry.dispose();
      plinth.geometry = new THREE.CylinderGeometry(radius, radius * 1.14, 0.42, 64);
      plinth.position.y = -0.21;

      ring.geometry.dispose();
      ring.geometry = new THREE.TorusGeometry(radius * 0.9, 0.022, 8, 96);
      ring.position.y = 0.005;

      contact.geometry.dispose();
      contact.geometry = new THREE.PlaneGeometry(radius * 3.1, radius * 3.1);
    };

    /* ── lighting: warm key, cold atomic rim, molten bounce ──────────── */
    // Base ambience: cold sky, hot ground.
    scene.add(new THREE.HemisphereLight(0x7d9bc4, 0x2a0a05, 0.7));

    // Key from the camera side, warm. If the key sits opposite the camera the
    // visible half of the body is all shadow and the statue reads as a black
    // cut-out with glowing veins.
    const key = new THREE.DirectionalLight(0xffd2a1, 2.9);
    key.position.set(8, 6, 7);
    scene.add(key);

    // Cold atomic back-rim. This is the complementary colour that separates the
    // silhouette from the crimson sky instead of letting it dissolve into it.
    const atomic = new THREE.DirectionalLight(0x4aa8ff, 4.0);
    atomic.position.set(-6, 8, -7);
    scene.add(atomic);

    // Hot rim from behind-left, so the tail and dorsal edge catch fire.
    const rim = new THREE.PointLight(0xff2a14, 70, 26, 2);
    rim.position.set(-5, 3.4, -5);
    scene.add(rim);

    const rimWarm = new THREE.PointLight(0xff9a3c, 35, 20, 2);
    rimWarm.position.set(5.5, 2.2, -3.5);
    scene.add(rimWarm);

    const fill = new THREE.PointLight(0x4a7fae, 20, 18, 2);
    fill.position.set(-4, 1.6, 5);
    scene.add(fill);

    const groundGlow = new THREE.PointLight(0xff5a1c, 30, 10, 2);
    groundGlow.position.set(0, 0.35, 0);
    scene.add(groundGlow);

    /* ── ember spark field around the plinth ─────────────────────────── */
    const SPARK_COUNT = 150;
    const sparkPos = new Float32Array(SPARK_COUNT * 3);
    const sparkCol = new Float32Array(SPARK_COUNT * 3);
    const sparkVel = new Float32Array(SPARK_COUNT);
    const sparkSeed = new Float32Array(SPARK_COUNT);
    const palette = [
      new THREE.Color("#ff6a3c"),
      new THREE.Color("#d4a843"),
      new THREE.Color("#ffab55"),
    ];
    for (let i = 0; i < SPARK_COUNT; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const r = 1.0 + Math.random() * 3.2;
      sparkPos[i * 3] = Math.cos(ang) * r;
      sparkPos[i * 3 + 1] = -0.02 + Math.random() * 0.12;
      sparkPos[i * 3 + 2] = Math.sin(ang) * r;
      const c = palette[i % 3];
      sparkCol[i * 3] = c.r;
      sparkCol[i * 3 + 1] = c.g;
      sparkCol[i * 3 + 2] = c.b;
      sparkVel[i] = 0.006 + Math.random() * 0.015;
      sparkSeed[i] = Math.random() * Math.PI * 2;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    sparkGeo.setAttribute("color", new THREE.BufferAttribute(sparkCol, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.055,
      transparent: true,
      opacity: 0.45,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const embers = new THREE.Points(sparkGeo, sparkMat);
    scene.add(embers);

    /* ── model ───────────────────────────────────────────────────────── */
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /** Kept so a resize can re-fit without reloading the GLB. */
    let framed: {
      box: THREE.Box3;
      head: THREE.Vector3 | null;
      points: THREE.Vector3[];
    } | null = null;
    let lookTarget = new THREE.Vector3(0, TARGET_HEIGHT * 0.4, 0);

    /**
     * Fit the animal into the section.
     *
     * `Box3.setFromObject` cannot be trusted here (it measures the bind pose),
     * and a bounding-sphere fit throws away a third of the frame on a long
     * body. So the *deformed vertices* are projected into the camera basis and
     * the distance is solved until the visible silhouette fills the band below
     * the chapter heading. Using vertices rather than box corners matters: the
     * tallest dorsal spine sits midway down the tail, so a box corner can
     * describe a point that is off the side of the canvas.
     *
     * The orbit side is then chosen so the head lands on the left, clear of the
     * launch console on the right.
     */
    const fit = () => {
      if (!framed) return;
      const head = framed.head;
      const full = framed.box;
      const fullSize = full.getSize(new THREE.Vector3());
      const fullCenter = full.getCenter(new THREE.Vector3());

      // A portrait frame cannot hold an 11.5-unit animal. Fitting nose to tail
      // into a 390 × 844 canvas leaves a 200 px-tall lizard floating in a
      // 400 px-tall band. Portrait therefore frames the head, neck and
      // shoulders — the crop a poster would use — and leaves the full body to
      // landscape.
      const portrait = camera.aspect < 0.92;
      const pts = portrait ? portraitPoints(framed.points, full, fullSize) : framed.points;
      const box = new THREE.Box3().setFromPoints(pts);
      box.expandByScalar(fullSize.y * 0.015);

      const center = box.getCenter(new THREE.Vector3());

      // Long horizontal axis of the body, biased toward the head bone.
      const longIsZ = fullSize.z >= fullSize.x;
      const axis = new THREE.Vector3(longIsZ ? 0 : 1, 0, longIsZ ? 1 : 0);
      if (head) {
        const h = head.clone().sub(fullCenter);
        h.y = 0;
        if (h.lengthSq() > 1e-6) axis.copy(h.normalize());
      }
      const side = new THREE.Vector3(-axis.z, 0, axis.x);

      // NDC band. y is +1 at the top of the canvas.
      const maxNdcY = 1 - FRAME_TOP * 2;
      const minNdcY = 1 - FRAME_BOTTOM * 2;
      const bandCenterY = (maxNdcY + minNdcY) / 2;

      const solve = (sideSign: number) => {
        // How far the camera swings from broadside toward the head. Landscape
        // wants a three-quarter view; portrait wants a near-profile, because a
        // head-on crop of this model shows nothing but the snout.
        const wide = THREE.MathUtils.clamp((camera.aspect - 0.8) / 0.7, 0, 1);
        const axisBias = portrait ? 0.34 : THREE.MathUtils.lerp(1.0, 0.36, wide);
        const sideWeight = portrait ? 0.95 : 0.85;

        const dir = side
          .clone()
          .multiplyScalar(sideWeight * sideSign)
          .addScaledVector(axis, axisBias)
          .setY(portrait ? -0.1 : -0.03)
          .normalize();

        // Camera basis, built the same way `lookAt` builds it, so the NDC
        // numbers below match what the renderer will produce.
        const forward = dir.clone().negate();
        const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), forward);
        if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
        right.normalize();
        const up = new THREE.Vector3().crossVectors(forward, right).normalize();

        const tanV = Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
        const tanH = tanV * Math.max(0.2, camera.aspect);

        // Landscape may overscan horizontally (the tail sits behind the console
        // card); portrait must keep the head on the canvas.
        const xBand = portrait ? FRAME_SIDE_PORTRAIT : FRAME_SIDE_LANDSCAPE;

        // Silhouette samples in the camera basis, relative to the crop centre.
        // Fitting the *box* is wrong whenever the frame crops: `box.max.y` can
        // describe a spine that is off the side of the canvas, so the camera
        // backs off to include something nobody can see, and the animal ends up
        // floating in the upper third.
        const count = pts.length;
        const pu = new Float32Array(count);
        const px = new Float32Array(count);
        const py = new Float32Array(count);
        const tmp = new THREE.Vector3();
        for (let i = 0; i < count; i += 1) {
          tmp.copy(pts[i]).sub(center);
          pu[i] = tmp.dot(dir);
          px[i] = tmp.dot(right);
          py[i] = tmp.dot(up);
        }

        /** Vertical NDC extent of the points that are actually on the canvas. */
        const extent = (d: number, xLimit: number) => {
          let top = -Infinity;
          let bottom = Infinity;
          for (let i = 0; i < count; i += 1) {
            const depth = d - pu[i];
            if (depth < 0.2) continue;
            if (Math.abs(px[i]) > xLimit * depth * tanH) continue;
            const ny = py[i] / (depth * tanV);
            if (ny > top) top = ny;
            if (ny < bottom) bottom = ny;
          }
          return { top, bottom };
        };

        // Distance that makes the *visible* silhouette fill the band. The band
        // is asymmetric (it leaves the chapter heading its space), so this is a
        // 1-D search on projected height rather than a per-corner inequality.
        // Portrait has no heading to clear — it is the full-screen viewer — and
        // its subject is a portrait crop, so it is fitted by width instead and
        // centred in the frame.
        const bandCentre = portrait ? 0 : bandCenterY;
        let dist: number;

        if (portrait) {
          let needed = 0;
          for (let i = 0; i < count; i += 1) {
            needed = Math.max(needed, pu[i] + Math.abs(px[i]) / (xBand * tanH));
          }
          dist = needed;
        } else {
          const bandHeight = maxNdcY - minNdcY;
          let lo = 0.5;
          let hi = 800;
          for (let pass = 0; pass < 26; pass += 1) {
            const mid = (lo + hi) / 2;
            const { top, bottom } = extent(mid, 1);
            if (top - bottom > bandHeight) lo = mid;
            else hi = mid;
          }
          dist = (lo + hi) / 2;

          // Horizontal floor: never come so close that the body is cut away.
          let floor = 0;
          for (let i = 0; i < count; i += 1) {
            floor = Math.max(floor, pu[i] + Math.abs(px[i]) / (xBand * tanH));
          }
          dist = Math.max(dist, floor);
        }

        // Keep the nearest point comfortably in front of the camera.
        let nearest = -Infinity;
        for (let i = 0; i < count; i += 1) nearest = Math.max(nearest, pu[i]);
        dist = Math.max(dist, nearest + 0.6);

        // Centre the visible silhouette on the band.
        const { top, bottom } = extent(dist, 1);
        const centreY = (top + bottom) / 2;
        const target = center
          .clone()
          .addScaledVector(up, (centreY - bandCentre) * dist * tanV);

        // Horizontal placement. Landscape pins the silhouette's left edge so
        // the overscan is spent on the console side instead of pushing the head
        // off the canvas; portrait simply centres the crop.
        let xMin = Infinity;
        let xMax = -Infinity;
        for (let i = 0; i < count; i += 1) {
          const nx = px[i] / ((dist - pu[i]) * tanH);
          if (nx < xMin) xMin = nx;
          if (nx > xMax) xMax = nx;
        }
        target.addScaledVector(
          right,
          (portrait ? (xMin + xMax) / 2 : xMin + 0.8) * dist * tanH
        );

        camera.position.copy(target).addScaledVector(dir, dist);
        camera.lookAt(target);
        camera.updateMatrixWorld();

        return {
          dir,
          dist,
          target,
          headX: head ? head.clone().project(camera).x : 0,
        };
      };

      // Two mirrored camera positions; keep the one with the head on the left.
      const a = solve(1);
      const b = solve(-1);
      const best = head && b.headX < a.headX ? b : a;

      lookTarget = best.target;
      camera.position.copy(best.target).addScaledVector(best.dir, best.dist);
      camera.lookAt(best.target);
      camera.updateMatrixWorld();
      camera.near = Math.max(0.05, best.dist * 0.02);
      camera.far = best.dist * 12;
      camera.updateProjectionMatrix();

      // Widen the orbit window to contain the solved elevation *before* asking
      // the controls to sync. Order matters: `update()` clamps phi to the
      // limits it currently holds, and a clamped camera is sticky — setting the
      // target first rotated the whole statue to the old 83° ceiling and never
      // rotated it back.
      if (controls) {
        const phi = Math.acos(THREE.MathUtils.clamp(best.dir.y, -1, 1));
        controls.minPolarAngle = Math.max(0.28, phi - 0.6);
        controls.maxPolarAngle = Math.min(Math.PI - 0.06, phi + 0.6);
        controls.target.copy(lookTarget);
        controls.update();
      }

      // Opt-in tuning hook: `?stage-debug` exposes the *final* framing, which
      // is only known after the last resize. Writing it here means the numbers
      // always match the pixels.
      if (mount && window.location.search.includes("stage-debug")) {
        const r2 = (v: THREE.Vector3) => v.toArray().map((n) => +n.toFixed(2));
        mount.dataset.stage = JSON.stringify({
          size: box.getSize(new THREE.Vector3()).toArray().map((v) => +v.toFixed(2)),
          dir: r2(best.dir),
          target: r2(lookTarget),
          camera: r2(camera.position),
          dist: +camera.position.distanceTo(lookTarget).toFixed(2),
          aspect: +camera.aspect.toFixed(3),
          portrait,
        });
      }
    };

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      "/models/godzilla_2014.glb",
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        // The rig ships with the mouth almost shut, which reads as a museum
        // maquette. Open the jaw into a snarl *before* measuring: the posed jaw
        // changes the deformed bounds, so the camera fit has to include it.
        let jaw: THREE.Object3D | null = null;
        model.traverse((obj) => {
          if (!jaw && obj.name && /^jaw_/i.test(obj.name)) jaw = obj;
        });
        if (jaw) (jaw as THREE.Object3D).rotation.x -= 0.72;
        model.updateMatrixWorld(true);

        // Normalise to a known world height using the *deformed* bounds.
        let box = measureDeformed(model);
        const size = box.getSize(new THREE.Vector3());
        if (size.y > 1e-4) {
          model.scale.multiplyScalar(TARGET_HEIGHT / size.y);
          model.updateMatrixWorld(true);
          box = measureDeformed(model);
        }

        // Sit the feet on the plinth and centre the *footprint* on the origin.
        const footprint = findFootprint(model);
        const anchor = footprint ?? box.getCenter(new THREE.Vector3());
        model.position.x -= anchor.x;
        model.position.z -= anchor.z;
        model.position.y -= box.min.y;
        model.updateMatrixWorld(true);

        const dressed = dressMaterials(model, hideTex!, lavaTex!);
        hideMats = dressed.hides;
        eyeMats = dressed.eyes;
        scene.add(model);

        const finalBox = measureDeformed(model);
        framed = {
          box: finalBox,
          head: findHead(model),
          points: sampleDeformedPoints(model, 4),
        };

        // The base has to match the animal, not the other way round. Use the
        // shoulder width (the smaller horizontal dimension) rather than the
        // nose-to-tail length, or the plinth becomes a car park.
        const fSize = finalBox.getSize(new THREE.Vector3());
        const shoulders = Math.min(fSize.x, fSize.z);
        sizePlinth(THREE.MathUtils.clamp(shoulders * 0.82, 1.5, TARGET_HEIGHT * 0.42));

        // Park the camera before the first visible frame so the statue is never
        // seen mid-fit.
        fit();
        composer?.render();

        // Opt-in tuning hook: `?stage-debug` on the page exposes the renderer
        // so a bad camera can be diagnosed without a console.
        if (window.location.search.includes("stage-debug")) {
          (window as unknown as Record<string, unknown>).__godzilla = {
            renderer,
            scene,
            camera,
            composer,
            model,
          };
        }

        setReady(true);
      },
      undefined,
      (err) => {
        console.warn("Godzilla GLB failed to load:", err);
        setReady(false);
      }
    );

    /* ── orbit — inspect, never below the plinth or inside the statue ── */
    controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !reduceMotion;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.75;
    // Provisional window; `fit()` replaces it with one that contains the solved
    // camera elevation.
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI - 0.06;
    controls.update();

    const hideHint = () => setHintVisible(false);
    canvas.addEventListener("pointerdown", hideHint, { once: true });

    const onResize = () => {
      if (disposed || !mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer!.setSize(w, h, false);
      composer?.setSize(w, h);
      fit();
    };
    onResize();
    window.addEventListener("resize", onResize);

    /* ── loop: only light and embers move ───────────────────────────── */
    const renderLoop = () => {
      if (disposed || !running) return;
      controls!.update();
      const t = performance.now() / 1000;

      if (!reduceMotion) {
        const pos = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < SPARK_COUNT; i += 1) {
          const y = pos.getY(i) + sparkVel[i];
          if (y > 0.5) {
            const ang = Math.random() * Math.PI * 2;
            const r = 1.0 + Math.random() * 3.2;
            pos.setX(i, Math.cos(ang) * r);
            pos.setY(i, -0.02);
            pos.setZ(i, Math.sin(ang) * r);
          } else {
            pos.setX(i, pos.getX(i) + Math.sin(t * 2 + sparkSeed[i]) * 0.0025);
            pos.setZ(i, pos.getZ(i) + Math.cos(t * 1.7 + sparkSeed[i]) * 0.0025);
          }
        }
        pos.needsUpdate = true;

        const flicker = Math.sin(t * 19) * 0.5 + Math.sin(t * 37) * 0.5;
        hideMats.forEach((m) => {
          m.emissiveIntensity = 0.85 + flicker * 0.12;
          const rimUniforms = m.userData.rim as
            | { uRimStrength: { value: number } }
            | undefined;
          if (rimUniforms) rimUniforms.uRimStrength.value = 0.3 + flicker * 0.07;
        });
        eyeMats.forEach((m) => {
          m.emissiveIntensity = 2.9 + flicker * 0.3;
        });
        rim.intensity = 68 + flicker * 8;
        groundGlow.intensity = 28 + flicker * 4;
      }

      composer!.render();
      rafId = requestAnimationFrame(renderLoop);
    };

    const start = () => {
      if (running || disposed) return;
      running = true;
      rafId = requestAnimationFrame(renderLoop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    let inView = false;
    const sync = () => {
      if (inView && !document.hidden) start();
      else stop();
    };
    const io = new IntersectionObserver(
      (entries) => {
        inView = !!entries[0]?.isIntersecting;
        sync();
      },
      { threshold: 0.02 }
    );
    io.observe(mount);
    document.addEventListener("visibilitychange", sync);

    composer?.render();

    return () => {
      disposed = true;
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointerdown", hideHint);
      controls?.dispose();
      disposeScene();
      hideTex?.color.dispose();
      hideTex?.normal.dispose();
      hideTex?.rough.dispose();
      lavaTex?.dispose();
      ringTex?.dispose();
      contactTex?.dispose();
      backdropTex?.dispose();
      envRT?.dispose();
      pmrem?.dispose();
      composer?.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 overflow-hidden z-0"
      style={{
        background:
          "radial-gradient(ellipse 120% 95% at 32% 56%, #200806 0%, #140504 30%, #0a0304 58%, #050406 100%)",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 w-full h-full transition-opacity duration-1000"
        style={{ opacity: ready ? 1 : 0, touchAction: "none" }}
      />

      {!ready && <div className="absolute inset-0">{fallback}</div>}

      {ready && hintVisible && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-smoke/75 border border-smoke/15 rounded-full px-4 py-1.5 backdrop-blur-sm">
            Drag to inspect
          </span>
        </div>
      )}
    </div>
  );
}
