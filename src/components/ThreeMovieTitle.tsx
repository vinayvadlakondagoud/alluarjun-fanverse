"use client";

import { useRef, useEffect, useState, useCallback, type ReactNode, type CSSProperties } from "react";
import type * as ThreeNS from "three";
import { useMediaQuery, WEBGL_QUERY } from "@/lib/useMediaQuery";

/* three.js (~149 KB gzip) and the glyph library are imported inside the effect,
   after the mobile bail-out, so a phone never downloads them. */

interface ThreeMovieTitleProps {
  /** Title text — supports A–Z glyph set + digits + spaces. */
  text: string;
  /** Movie theme primary color (hex) — drives the metal face. */
  primary: string;
  /** Movie theme secondary color (hex) — drives rim/fill lighting. */
  secondary: string;
  /** CSS fallback rendered under the canvas (SEO / no-WebGL). */
  fallback: ReactNode;
  className?: string;
  heightClass?: string;
}

/* Canvas bleed — the WebGL stage extends beyond the layout box so parallax-
   tilted letters never clip at the frame edge. */
const BLEED_X = 1.24;
const BLEED_Y = 1.7;
const bleedStyle: CSSProperties = {
  width: `${BLEED_X * 100}%`,
  height: `${BLEED_Y * 100}%`,
  left: `${(-(BLEED_X - 1) / 2) * 100}%`,
  top: `${(-(BLEED_Y - 1) / 2) * 100}%`,
};

/**
 * ThreeMovieTitle — cinematic WebGL 3D extruded movie title.
 * Real beveled letterforms tinted to the movie's color scheme, with a
 * staggered rise-and-settle entrance, roaming focus light, specular sweep,
 * mirror floor and mouse parallax. Pauses off-screen; CSS fallback when
 * WebGL is unavailable.
 */
export default function ThreeMovieTitle({
  text,
  primary,
  secondary,
  fallback,
  className = "",
  heightClass = "h-[150px] md:h-[230px] lg:h-[290px]",
}: ThreeMovieTitleProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const runningRef = useRef(false);
  const mouseRef = useRef({ x: 0, y: 0 });
  const cleanupRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  /* Desktop only — see the note in ThreeHeading. */
  const showWebGL = useMediaQuery(WEBGL_QUERY);

  const handleMouse = useCallback((e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    mouseRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }, []);

  useEffect(() => {
    if (!showWebGL) return;
    const canvas = canvasRef.current;
    const mount = mountRef.current;
    if (!canvas || !mount) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;

    /* Phones get the CSS title. Same reasoning as ThreeHeading: the extrusion
       is illegible at this size and iOS Safari caps live WebGL contexts. */
    if (window.matchMedia("(max-width: 767px)").matches) return;

    void (async () => {
    try {
      const THREE = await import("three");
      const { buildLetter, H, LETTER_GAP } = await import("@/lib/glyphs");
      if (disposed) return;

      /** Shift a hex color's lightness — positive lightens, negative darkens. */
      const shade = (hex: string, amt: number): string => {
        const c = new THREE.Color(hex);
        const hsl = { h: 0, s: 0, l: 0 };
        c.getHSL(hsl);
        c.setHSL(hsl.h, Math.min(1, hsl.s * (amt > 0 ? 0.9 : 1.05)), Math.max(0.04, Math.min(0.92, hsl.l + amt)));
        return `#${c.getHexString()}`;
      };

      let renderer: ThreeNS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        throw new Error("WebGL not supported");
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      // Oversized stage (bleed) — CSS centres it over the layout box, so
      // parallax tilt never clips the letters at the box edge.
      renderer.setSize(mount.clientWidth * BLEED_X, mount.clientHeight * BLEED_Y, false);
      renderer.toneMapping = THREE.ReinhardToneMapping;
      renderer.toneMappingExposure = 1.25;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        38,
        (mount.clientWidth * BLEED_X) / (mount.clientHeight * BLEED_Y),
        0.1,
        100
      );
      camera.position.set(0, 0.35, 6.4);
      camera.lookAt(0, -0.1, 0);

      // Tinted environment so the metal picks up the movie's palette.
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const es = new THREE.Scene();
        es.background = new THREE.Color(shade(primary, -0.34));
        es.add(new THREE.AmbientLight(primary, 0.4));
        const strip = new THREE.Mesh(
          new THREE.PlaneGeometry(20, 4),
          new THREE.MeshBasicMaterial({ color: shade(primary, 0.28) })
        );
        strip.position.set(0, 4, -4);
        strip.rotation.x = -Math.PI / 3;
        es.add(strip);
        scene.environment = pmrem.fromScene(es, 0.04).texture;
        pmrem.dispose();
      } catch { /* non-critical */ }

      scene.add(new THREE.AmbientLight("#f5f0e8", 0.32));
      const key = new THREE.DirectionalLight("#fff5e6", 1.7);
      key.position.set(4, 6, 6);
      scene.add(key);
      const fill = new THREE.DirectionalLight(secondary, 0.85);
      fill.position.set(-6, 1.5, 4);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(shade(secondary, 0.15), 0.9);
      rim.position.set(0, 2, -6);
      scene.add(rim);
      // Roaming focus light — the "torch" that sweeps the letters.
      const focus = new THREE.PointLight(shade(primary, 0.2), 14, 12, 1.8);
      focus.position.set(0, 1.2, 2.6);
      scene.add(focus);

      // [face, side] PBR pair derived from the movie's primary color.
      const face = new THREE.MeshStandardMaterial({
        color: new THREE.Color(shade(primary, 0.1)),
        metalness: 0.96,
        roughness: 0.16,
        envMapIntensity: 1.8,
        emissive: new THREE.Color(shade(primary, -0.2)),
        emissiveIntensity: 0.08,
      });
      const side = new THREE.MeshStandardMaterial({
        color: new THREE.Color(shade(primary, -0.26)),
        metalness: 0.9,
        roughness: 0.38,
        envMapIntensity: 1.0,
      });
      const mats = [face, side];

      // Build the word.
      const wordGroup = new THREE.Group();
      const letters: { g: ThreeNS.Group; baseX: number }[] = [];
      let x = 0;
      for (const ch of text.toUpperCase()) {
        if (ch === " ") { x += 1.0; continue; }
        const { group, width } = buildLetter(ch, mats, 0.52);
        group.position.x = x;
        wordGroup.add(group);
        letters.push({ g: group, baseX: x });
        x += width + LETTER_GAP;
      }
      const total = Math.max(0.001, x - LETTER_GAP);
      wordGroup.children.forEach((c) => (c.position.x -= total / 2));
      scene.add(wordGroup);

      // Soft theme-tinted glow pool under the word — replaces the old dark
      // slab floor so the page background shows through (no black box).
      const glowCanvas = document.createElement("canvas");
      glowCanvas.width = 256;
      glowCanvas.height = 128;
      const gctx = glowCanvas.getContext("2d");
      if (gctx) {
        const grad = gctx.createRadialGradient(128, 64, 6, 128, 64, 120);
        grad.addColorStop(0, `${shade(primary, 0.15)}55`);
        grad.addColorStop(0.5, `${shade(primary, -0.05)}22`);
        grad.addColorStop(1, "#00000000");
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, 256, 128);
      }
      const glowTex = new THREE.CanvasTexture(glowCanvas);
      const floorGeo = new THREE.PlaneGeometry(16, 7);
      const floorMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -H / 2 - 0.28;
      scene.add(floor);

      // Dust particles tinted to the theme.
      const pCount = 90;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 14;
        pPos[i * 3 + 1] = Math.random() * 5 - 1.8;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
      }
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: new THREE.Color(shade(primary, 0.22)),
        size: 0.035,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      const fitScale = () => {
        const halfH = camera.position.z * Math.tan((camera.fov * Math.PI) / 180 / 2);
        const halfW = halfH * camera.aspect;
        // Size against the layout box (stage ÷ bleed) — bleed stays as free
        // safe room for parallax tilt instead of shrinking the title.
        const boxHalfW = halfW / BLEED_X;
        const boxHalfH = halfH / BLEED_Y;
        const s = Math.min(1.15, (boxHalfW * 1.9) / total, (boxHalfH * 1.56) / H);
        wordGroup.scale.setScalar(s);
      };
      fitScale();

      // Entrance choreography — letters rise from below and settle.
      const born = performance.now();
      const easeOutBack = (p: number) => {
        const c1 = 1.35;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
      };

      const rot = { x: 0, y: 0 };
      let t = 0;

      const renderLoop = () => {
        if (disposed) return;
        rafRef.current = requestAnimationFrame(renderLoop);
        t += 0.016;
        const elapsed = (performance.now() - born) / 1000;

        // entrance
        letters.forEach((l, i) => {
          const delay = 0.12 + i * 0.09;
          const p = prefersReduced ? 1 : Math.max(0, Math.min(1, (elapsed - delay) / 0.85));
          const e = easeOutBack(p);
          l.g.position.y = (1 - e) * -2.6;
          l.g.rotation.x = (1 - e) * -0.9;
          l.g.scale.setScalar(0.6 + 0.4 * e);
          if (!prefersReduced && p >= 1) {
            l.g.position.y = Math.sin(t * 1.05 + i * 0.55) * 0.025;
          }
        });

        // parallax + idle sway
        const targetY = mouseRef.current.x * 0.3 + (prefersReduced ? 0 : Math.sin(t * 0.35) * 0.07);
        const targetX = -mouseRef.current.y * 0.16;
        rot.y += (targetY - rot.y) * 0.06;
        rot.x += (targetX - rot.x) * 0.06;
        wordGroup.rotation.y = rot.y;
        wordGroup.rotation.x = rot.x;

        // roaming focus light
        if (!prefersReduced) {
          focus.position.x = Math.sin(t * 0.55) * (total * 0.42);
          focus.position.y = 0.9 + Math.sin(t * 0.9) * 0.5;
          face.emissiveIntensity = 0.06 + (Math.sin(t * 0.8) + 1) * 0.045;
          particles.rotation.y = t * 0.02;
        }

        renderer.render(scene, camera);
      };

      const start = () => { if (!runningRef.current && !disposed) { runningRef.current = true; renderLoop(); } };
      const stop = () => { runningRef.current = false; cancelAnimationFrame(rafRef.current); };

      const io = new IntersectionObserver(
        (entries) => { entries[0]?.isIntersecting ? start() : stop(); },
        { threshold: 0.01 }
      );
      io.observe(mount);

      const onResize = () => {
        if (disposed || !mountRef.current) return;
        const nw = mountRef.current.clientWidth * BLEED_X;
        const nh = mountRef.current.clientHeight * BLEED_Y;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
        fitScale();
      };
      window.addEventListener("resize", onResize);

      renderer.render(scene, camera);
      setReady(true);

      cleanupRef.current = () => {
        disposed = true;
        stop();
        io.disconnect();
        window.removeEventListener("resize", onResize);
        [face, side, floorMat, pMat].forEach((m) => m.dispose());
        glowTex.dispose();
        pGeo.dispose();
        floorGeo.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry.dispose();
        });
        renderer.dispose();
      };
    } catch (err) {
      console.warn("ThreeMovieTitle WebGL init failed:", err);
      setReady(false);
    }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [text, primary, secondary, showWebGL]);

  return (
    <div
      ref={mountRef}
      onMouseMove={handleMouse}
      onMouseLeave={() => { mouseRef.current.x = 0; mouseRef.current.y = 0; }}
      aria-label={text}
      role="heading"
      aria-level={1}
      className={`relative w-full ${heightClass} ${className}`}
      style={{ perspective: "1200px" }}
    >
      {/* Oversized canvas — bleeds past the layout box so tilted letters
          never clip; pointer-events-none keeps surrounding UI clickable. */}
      {showWebGL && (
        <canvas
          ref={canvasRef}
          className="absolute max-w-none pointer-events-none"
          style={bleedStyle}
        />
      )}
      <div
        aria-hidden={ready}
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        {fallback}
      </div>
    </div>
  );
}
