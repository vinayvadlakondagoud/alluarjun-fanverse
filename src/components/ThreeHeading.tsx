"use client";

import { useRef, useEffect, useState, useCallback, type ReactNode, type CSSProperties } from "react";
import type * as ThreeNS from "three";
import { useMediaQuery, WEBGL_QUERY } from "@/lib/useMediaQuery";

/* three.js and the glyph library are ~149 KB gzip. They are imported inside
   the effect, *after* the mobile bail-out below, so a phone never requests
   either. The module used to import both at the top, which meant every phone
   downloaded the whole engine to render a heading it then replaced with CSS. */

export interface HeadingSegment {
  text: string;
  tone: "gold" | "ivory";
}

/* Canvas bleed — the WebGL stage physically extends beyond the layout box
   (via CSS), so tilted/hovered letters have real room and never clip at
   the frame edge. The word itself is still sized to the layout box. */
const BLEED_X = 1.26;
const BLEED_Y = 2.0;
const bleedStyle: CSSProperties = {
  width: `${BLEED_X * 100}%`,
  height: `${BLEED_Y * 100}%`,
  left: `${(-(BLEED_X - 1) / 2) * 100}%`,
  top: `${(-(BLEED_Y - 1) / 2) * 100}%`,
};

interface ThreeHeadingProps {
  segments: HeadingSegment[];
  /** CSS heading rendered underneath — real text for SEO/a11y + fallback. */
  fallback: ReactNode;
  className?: string;
  /** Height utility classes for the canvas stage. */
  heightClass?: string;
}

/**
 * ThreeHeading — a reusable single-line WebGL 3D word built from the shared
 * glyph library. Renders real beveled letterforms, pauses its render loop
 * when scrolled out of view, and falls back to the supplied CSS heading if
 * WebGL is unavailable.
 */
export default function ThreeHeading({
  segments,
  fallback,
  className = "",
  heightClass = "h-[92px] md:h-[132px]",
}: ThreeHeadingProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const runningRef = useRef(false);
  const mouseRef = useRef({ x: 0, y: 0 });
  const cleanupRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  /* Desktop only. Resolves false on the server and on the first client render,
     so the effect's first pass is a no-op and the <canvas> is not in the DOM
     at all on a phone — previously it mounted an empty 300×150 backing store
     for a heading the phone would never render in WebGL. */
  const showWebGL = useMediaQuery(WEBGL_QUERY);
  const segRef = useRef(segments);
  segRef.current = segments;
  const segKey = JSON.stringify(segments);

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
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    let disposed = false;

    /* Phones get the CSS heading, not a sixth WebGL context. At these sizes
       the extrusion is barely legible, and iOS Safari caps live contexts
       aggressively — losing one leaves a blank gold heading with no recovery.
       Four good contexts beat five plus a coin-flip. */
    if (window.matchMedia("(max-width: 767px)").matches) return;

    const init = async () => {
    try {
      const THREE = await import("three");
      const { buildLetter, H, LETTER_GAP } = await import("@/lib/glyphs");
      if (disposed) return;

      let renderer: ThreeNS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarsePointer, alpha: true, powerPreference: "high-performance" });
      } catch {
        throw new Error("WebGL not supported");
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      // Oversized stage (bleed) — CSS centres it over the layout box, so
      // mouse-tilt and float never clip the letters at the box edge.
      renderer.setSize(mount.clientWidth * BLEED_X, mount.clientHeight * BLEED_Y, false);
      // ACES filmic + higher exposure — same cinematic pipeline as the hero
      // name, so headings read bright molten metal instead of dull brass.
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.45;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        40,
        (mount.clientWidth * BLEED_X) / (mount.clientHeight * BLEED_Y),
        0.1,
        100
      );
      camera.position.set(0, 0, 5);

      /* ── Procedural studio environment — bright white top softbox + warm
             gold side panels. Panel-based env (like the hero) feeds crisp
             highlight shapes into the metal so faces sparkle instead of
             reading as flat dull brass. ─────────────────────────────── */
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const es = new THREE.Scene();
        es.background = new THREE.Color("#0a0603");
        es.add(new THREE.AmbientLight("#d4a843", 0.22));

        const topPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(14, 9),
          new THREE.MeshBasicMaterial({ color: "#fff7e8" }),
        );
        topPanel.position.set(0, 10, 0);
        topPanel.rotation.x = Math.PI / 2;
        es.add(topPanel);

        const leftPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(6, 5),
          new THREE.MeshBasicMaterial({ color: "#ffcf6e" }),
        );
        leftPanel.position.set(-10, 2, 4);
        leftPanel.rotation.y = Math.PI / 3;
        es.add(leftPanel);

        const rightPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(6, 5),
          new THREE.MeshBasicMaterial({ color: "#e8b64f" }),
        );
        rightPanel.position.set(10, 2, 4);
        rightPanel.rotation.y = -Math.PI / 3;
        es.add(rightPanel);

        scene.environment = pmrem.fromScene(es, 0.04).texture;
        pmrem.dispose();
        [topPanel, leftPanel, rightPanel].forEach((p) => {
          p.geometry.dispose();
          (p.material as ThreeNS.Material).dispose();
        });
      } catch { /* non-critical */ }

      /* ── Lighting — brighter cinematic rig: strong near-white key, warm
             gold bounce from both sides, cool platinum rim to carve the
             silhouettes, plus a travelling specular sweep glint. ─────── */
      scene.add(new THREE.AmbientLight("#f7ecd8", 0.5));
      const key = new THREE.DirectionalLight("#fff7e6", 2.6);
      key.position.set(4, 5, 6);
      scene.add(key);
      const fill = new THREE.DirectionalLight("#e8b64f", 0.9);
      fill.position.set(-5, 2, 4);
      scene.add(fill);
      const fillRight = new THREE.DirectionalLight("#e8b64f", 0.55);
      fillRight.position.set(5, 1.5, 4);
      scene.add(fillRight);
      const rim = new THREE.DirectionalLight("#e6ecf5", 1.2);
      rim.position.set(0, 3, -6);
      scene.add(rim);
      // Golden furnace glow behind the word — letters pop off the page.
      const backGlow = new THREE.PointLight("#d4a843", 1.4, 18, 1.8);
      backGlow.position.set(0, -0.4, -4);
      scene.add(backGlow);
      // Specular sweep — bright glint travelling across the heading.
      const sweep = new THREE.PointLight("#fffbe8", 3.2, 12, 1.3);
      sweep.position.set(-9, 0.9, 4);
      scene.add(sweep);

      // [face, side] pairs — ExtrudeGeometry group 0 = caps, group 1 = walls.
      // Physical faces with clearcoat + a low emissive core so the metal
      // reads bright, liquid and self-lit — the hero-name treatment.
      const goldFace = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#f0c05a"),
        metalness: 0.95,
        roughness: 0.1,
        envMapIntensity: 2.7,
        clearcoat: 0.85,
        clearcoatRoughness: 0.06,
        emissive: new THREE.Color("#d4a843"),
        emissiveIntensity: 0.22,
      });
      const goldSide = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#a1762a"),
        metalness: 0.95,
        roughness: 0.28,
        envMapIntensity: 1.5,
      });
      const ivoryFace = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#fdfaf2"),
        metalness: 0.55,
        roughness: 0.16,
        envMapIntensity: 1.8,
        clearcoat: 0.7,
        clearcoatRoughness: 0.1,
        emissive: new THREE.Color("#f5f0e8"),
        emissiveIntensity: 0.12,
      });
      const ivorySide = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#b5ac98"),
        metalness: 0.6,
        roughness: 0.36,
        envMapIntensity: 1.0,
      });
      const goldMat = [goldFace, goldSide];
      const ivoryMat = [ivoryFace, ivorySide];

      // Lay out all segments on one continuous baseline.
      const wordGroup = new THREE.Group();
      const letters: ThreeNS.Group[] = [];
      const segs = segRef.current;
      let x = 0;
      for (const seg of segs) {
        const mat = seg.tone === "gold" ? goldMat : ivoryMat;
        for (const ch of seg.text) {
          if (ch === " ") { x += 0.9; continue; }
          const { group, width } = buildLetter(ch, mat, 0.4);
          group.position.x = x;
          wordGroup.add(group);
          letters.push(group);
          x += width + LETTER_GAP;
        }
      }
      const total = Math.max(0.001, x - LETTER_GAP);
      wordGroup.children.forEach((c) => (c.position.x -= total / 2));
      scene.add(wordGroup);

      const fitScale = () => {
        const halfH = camera.position.z * Math.tan((camera.fov * Math.PI) / 180 / 2);
        const halfW = halfH * camera.aspect;
        // Size against the *layout box* (stage ÷ bleed) so the bleed margin
        // stays free as safe room for tilt/hover instead of shrinking the word.
        const boxHalfW = halfW / BLEED_X;
        const boxHalfH = halfH / BLEED_Y;
        const s = Math.min(1, (boxHalfW * 1.9) / total, (boxHalfH * 1.62) / H);
        wordGroup.scale.setScalar(s);
      };
      fitScale();

      const rot = { x: 0, y: 0 };
      let t = 0;
      const sweepSpan = Math.max(9, total * 0.85);

      const renderLoop = () => {
        if (disposed) return;
        rafRef.current = requestAnimationFrame(renderLoop);
        t += 0.016;
        const targetY = mouseRef.current.x * 0.32 + (prefersReduced ? 0 : Math.sin(t * 0.4) * 0.08);
        const targetX = -mouseRef.current.y * 0.2;
        rot.y += (targetY - rot.y) * 0.06;
        rot.x += (targetX - rot.x) * 0.06;
        wordGroup.rotation.y = rot.y;
        wordGroup.rotation.x = rot.x;
        if (!prefersReduced) {
          letters.forEach((l, i) => { l.position.y = Math.sin(t * 1.1 + i * 0.5) * 0.02; });
          // Travelling specular glint — a bright highlight rolls across the word.
          sweep.position.x = -sweepSpan + ((t * 2.2) % (sweepSpan * 2));
          // Molten shimmer — emissive core gently breathes.
          goldFace.emissiveIntensity = 0.22 + (Math.sin(t * 1.6) + 1) * 0.09;
          ivoryFace.emissiveIntensity = 0.12 + (Math.sin(t * 1.6 + 1.2) + 1) * 0.05;
        }
        renderer.render(scene, camera);
      };

      const start = () => { if (!runningRef.current && !disposed) { runningRef.current = true; renderLoop(); } };
      const stop = () => { runningRef.current = false; cancelAnimationFrame(rafRef.current); };

      // Pause the loop while the heading is off-screen or the tab is hidden.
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
        { threshold: 0.01 }
      );
      io.observe(mount);
      document.addEventListener("visibilitychange", sync);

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

      // First paint even if IO hasn't fired yet.
      renderer.render(scene, camera);
      setReady(true);

      cleanupRef.current = () => {
        disposed = true;
        stop();
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
        window.removeEventListener("resize", onResize);
        [goldFace, goldSide, ivoryFace, ivorySide].forEach((m) => m.dispose());
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry.dispose();
        });
        renderer.dispose();
      };
    } catch (err) {
      console.warn("ThreeHeading WebGL init failed:", err);
      setReady(false);
    }
    };

    /* Every ThreeHeading used to open a WebGL context the moment it mounted —
       five contexts deep before the visitor had scrolled anywhere. Build the
       renderer only once the heading is actually on screen; the CSS fallback
       is already painted underneath, so nothing shifts. */
    const gate = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          gate.disconnect();
          void init();
        }
      },
      { rootMargin: "0px" }
    );
    gate.observe(mount);

    return () => {
      gate.disconnect();
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [segKey, showWebGL]);

  return (
    <div
      ref={mountRef}
      onMouseMove={handleMouse}
      onMouseLeave={() => { mouseRef.current.x = 0; mouseRef.current.y = 0; }}
      aria-label={words(segments)}
      role="heading"
      aria-level={2}
      className={`relative w-full ${heightClass} ${className}`}
      style={{ perspective: "1000px" }}
    >
      {/* Ambient light stage — brighter gold aura + white-hot core so the
          metal letters sit in glowing atmosphere; fades out at the edges. */}
      <div
        aria-hidden
        className="absolute pointer-events-none transition-opacity duration-1000"
        style={{
          ...bleedStyle,
          opacity: ready ? 1 : 0,
          background:
            "radial-gradient(ellipse 40% 52% at 50% 47%, rgba(255,236,180,0.10) 0%, transparent 60%), radial-gradient(ellipse 62% 78% at 50% 48%, rgba(212,168,67,0.20) 0%, rgba(212,168,67,0.08) 42%, transparent 72%)",
        }}
      />
      {/* glowing horizon line under the word */}
      <div
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[72%] h-px pointer-events-none transition-opacity duration-1000"
        style={{
          opacity: ready ? 0.8 : 0,
          background:
            "linear-gradient(90deg, transparent, rgba(240,192,90,0.6), transparent)",
          boxShadow: "0 0 18px 2px rgba(212,168,67,0.28)",
        }}
      />
      {/* Oversized canvas — bleeds past the layout box so tilted letters
          never get cut; pointer-events-none keeps neighbours clickable. */}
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

function words(segments: HeadingSegment[]): string {
  return segments.map((s) => s.text).join("");
}
