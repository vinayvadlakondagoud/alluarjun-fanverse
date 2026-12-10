"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import SignatureAA from "./SignatureAA";

/**
 * SignatureAA3D — Allu Arjun's actual "AA" autograph as real WebGL
 * extruded typography. The stroke geometry traces the exact same pen
 * strokes as the SVG autograph (SignatureAA / public/aa-signature.jpg), in his
 * true signing order:
 *   1. The RIGHT A first — left leg up to the apex, right leg bowing
 *      outward as it sweeps down.
 *   2. Then the LEFT A in one continuous motion — up the left leg to
 *      the apex, down to a bottom V, kicking back up-left to a sharp
 *      point, and without lifting the pen the same stroke slashes on
 *      as the long crossbar clean through both letterforms to the far
 *      right, completing the signature smoothly.
 * Each stroke is a chunky ribbon Shape extruded with beveled edges —
 * solid molten-gold metal, not flat ink. Strokes are written on along
 * the true pen path (the geometry grows tip-first, following the nib —
 * a glowing pen-point light rides the stroke tip as it signs), then
 * the metal settles into a slow molten shimmer + presentation sway
 * that shows off the extrusion depth. Falls back to the SVG autograph
 * when WebGL is unavailable.
 */

type Pt = [number, number];

interface StrokeDef {
  /** polyline in monogram space (x right, y up; SVG coords / 100, y flipped) */
  pts: Pt[];
  width: number;
  z: number;
  start: number;
  dur: number;
}

/** Sample a cubic bezier into points (excluding the first point). */
function cubic(p0: Pt, c1: Pt, c2: Pt, p1: Pt, n: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1],
    ]);
  }
  return out;
}

/* The autograph — a 1:1 trace of the SVG paths in SignatureAA.tsx
   (viewBox 480×330, converted to y-up units: x/100, (330 − y)/100).
   True signing order: right A first, then left A flowing straight
   into the crossbar as one continuous stroke. */
const STROKES: StrokeDef[] = [
  // Stroke 1 — the RIGHT A first: "M 193 305 L 291 25 Q 301 189 375 315"
  // (quadratic promoted to cubic, sampled smooth)
  {
    pts: [
      [1.93, 0.25], [2.91, 3.05],
      ...cubic([2.91, 3.05], [2.977, 1.957], [3.257, 0.99], [3.75, 0.15], 14),
    ],
    width: 0.15, z: 0, start: 0, dur: 0.7,
  },
  // Stroke 2 — then the LEFT A in one continuous motion:
  // "M 46 286 L 146 20 L 156 265 L 14 163 L 459 153" — leg to apex,
  // down to the bottom V, kick back to the sharp point, and the same
  // stroke slashes on as the crossbar to the far right.
  {
    pts: [[0.46, 0.44], [1.46, 3.10], [1.56, 0.65], [0.14, 1.67], [2.37, 1.72], [4.59, 1.77]],
    width: 0.15, z: 0.06, start: 0.85, dur: 1.15,
  },
];

const CX = 2.37;   // ink centre x  (spans 0.14 – 4.59)
const CY = 1.62;   // ink centre y  (spans 0.15 – 3.10)
const SIGN_W = 4.8;
const SIGN_H = 3.3;
const SIGN_END = 2.0; // last stroke start + dur

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/** Build the pen stroke as per-segment quads + round joint/cap discs.
 *  (A single ribbon outline self-intersects at the sharp apexes and
 *  Shape-fill then floods the letter's inner gap — building each
 *  segment as its own small shape keeps the A's counters open, with
 *  the discs giving smooth SVG-style round joins and caps.) */
function strokeShapes(pts: Pt[], width: number): THREE.Shape[] {
  const half = width / 2;
  const shapes: THREE.Shape[] = [];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 1e-5) continue;
    const nx = (-dy / len) * half;
    const ny = (dx / len) * half;
    const s = new THREE.Shape();
    s.moveTo(x0 + nx, y0 + ny);
    s.lineTo(x1 + nx, y1 + ny);
    s.lineTo(x1 - nx, y1 - ny);
    s.lineTo(x0 - nx, y0 - ny);
    s.closePath();
    shapes.push(s);
  }
  // round joins at every bend + round caps at both ends
  for (const [x, y] of pts) {
    const c = new THREE.Shape();
    c.absarc(x, y, half, 0, Math.PI * 2, false);
    shapes.push(c);
  }
  return shapes;
}

/** Cut a polyline at fraction p of its arc length — the pen's path so far. */
function partialPolyline(pts: Pt[], p: number): Pt[] {
  const segLens: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    const l = Math.hypot(dx, dy);
    segLens.push(l);
    total += l;
  }
  // never fully zero — keep a nib-tip sliver so the geometry stays valid
  const target = Math.max(total * p, 0.02);
  const out: Pt[] = [pts[0]];
  let walked = 0;
  for (let i = 0; i < segLens.length; i++) {
    if (walked + segLens[i] <= target) {
      out.push(pts[i + 1]);
      walked += segLens[i];
    } else {
      const f = (target - walked) / segLens[i];
      out.push([
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
      ]);
      break;
    }
  }
  return out;
}

function buildStrokeGeo(pts: Pt[], def: StrokeDef): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(strokeShapes(pts, def.width), {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
    steps: 1,
  });
  geo.translate(-CX, -CY, def.z - 0.1);
  return geo;
}

export default function SignatureAA3D({
  className = "",
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const runningRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const mount = mountRef.current;
    if (!canvas || !mount) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;

    try {
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !window.matchMedia("(pointer: coarse)").matches, alpha: true, powerPreference: "high-performance" });
      } catch {
        throw new Error("WebGL not supported");
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.5;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, mount.clientWidth / mount.clientHeight, 0.1, 100);
      camera.position.set(0, 0, 7);

      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const es = new THREE.Scene();
        es.background = new THREE.Color("#080604");
        es.add(new THREE.AmbientLight("#8a6728", 0.16));
        /* The same old-gold studio as the wordmark, scaled to this smaller
           camera. The metal needs panels to reflect; a near-black environment
           is what made the thin strokes read as dull bronze. Rendered once into
           the PMREM, then disposed — no per-frame cost. */
        const topPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(10, 7),
          new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff8ec") })
        );
        topPanel.position.set(0, 7, 0);
        topPanel.rotation.x = Math.PI / 2;
        es.add(topPanel);
        const leftPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(5, 4),
          new THREE.MeshBasicMaterial({ color: new THREE.Color("#f5cd7c") })
        );
        leftPanel.position.set(-7, 1.5, 3);
        leftPanel.rotation.y = Math.PI / 3;
        es.add(leftPanel);
        const rightPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(5, 4),
          new THREE.MeshBasicMaterial({ color: new THREE.Color("#e0ad4a") })
        );
        rightPanel.position.set(7, 1.5, 3);
        rightPanel.rotation.y = -Math.PI / 3;
        es.add(rightPanel);
        scene.environment = pmrem.fromScene(es, 0.04).texture;
        pmrem.dispose();
        [topPanel, leftPanel, rightPanel].forEach((p) => {
          p.geometry.dispose();
          (p.material as THREE.Material).dispose();
        });
      } catch { /* non-critical */ }

      scene.add(new THREE.AmbientLight("#f7f0e4", 0.4));
      const key = new THREE.DirectionalLight("#fff8ef", 2.4);
      key.position.set(3, 5, 6);
      scene.add(key);
      const fill = new THREE.DirectionalLight("#b07c1c", 0.7);
      fill.position.set(-5, 1.5, 4);
      scene.add(fill);
      const frontFill = new THREE.DirectionalLight("#ffe8bc", 1.1);
      frontFill.position.set(0, 0, 6);
      scene.add(frontFill);
      const rim = new THREE.DirectionalLight("#e6ecf5", 1.1);
      rim.position.set(0, 4, -8);
      scene.add(rim);

      const group = new THREE.Group();

      // ── Each stroke: ribbon Shape → beveled ExtrudeGeometry. During
      //    the signing the geometry is rebuilt tip-first along the pen
      //    path each frame, so the mark writes itself on in true stroke
      //    order — including the first A's kick-back.
      const strokes: {
        mesh: THREE.Mesh;
        mat: THREE.MeshStandardMaterial;
        def: StrokeDef;
        done: boolean;
      }[] = [];

      for (const def of STROKES) {
        const mat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#e6b23e"),
          metalness: 0.92,
          roughness: 0.14,
          envMapIntensity: 4.0,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          emissive: new THREE.Color("#8f5f14"),
          emissiveIntensity: 0.3,
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(buildStrokeGeo(def.pts, def), mat);
        mesh.visible = false;
        group.add(mesh);
        strokes.push({ mesh, mat, def, done: false });
      }

      // Slight backward tilt so the extrusion depth reads immediately
      group.rotation.x = -0.14;
      scene.add(group);

      // ── Pen nib — a small molten point of light riding the stroke
      //    tip while the autograph writes itself on
      const nibMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff3cf") });
      const nib = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), nibMat);
      nib.visible = false;
      const nibLight = new THREE.PointLight("#ffd97a", 2.6, 3.2, 2);
      nib.add(nibLight);
      group.add(nib);

      const fitScale = () => {
        const halfH = camera.position.z * Math.tan((camera.fov * Math.PI) / 180 / 2);
        const halfW = halfH * camera.aspect;
        group.scale.setScalar(Math.min((halfW * 1.92) / SIGN_W, (halfH * 1.8) / SIGN_H));
      };
      fitScale();

      let t = 0;
      let signed = false;

      const renderLoop = () => {
        if (disposed) return;
        rafRef.current = requestAnimationFrame(renderLoop);
        t += 0.016;
        // Signing clock — reduced motion signs instantly
        const st = prefersReduced ? 99 : Math.max(0, t - delay);

        if (!signed) {
          let tip: Pt | null = null;
          for (const s of strokes) {
            if (s.done) continue;
            const p = clamp01((st - s.def.start) / s.def.dur);
            if (p <= 0) continue;
            s.mesh.visible = true;
            const eased = easeInOut(p);
            s.mesh.geometry.dispose();
            if (p >= 1) {
              s.mesh.geometry = buildStrokeGeo(s.def.pts, s.def);
              s.done = true;
            } else {
              const partial = partialPolyline(s.def.pts, eased);
              s.mesh.geometry = buildStrokeGeo(partial, s.def);
              const [tx, ty] = partial[partial.length - 1];
              tip = [tx, ty];
              nib.position.set(tx - CX, ty - CY, s.def.z + 0.18);
            }
          }
          // the glowing pen point rides the stroke tip while signing
          nib.visible = tip !== null;
          if (tip) {
            const flicker = 1 + Math.sin(t * 26) * 0.12;
            nib.scale.setScalar(flicker);
            nibLight.intensity = 2.6 * flicker;
          }
          if (st > SIGN_END + 0.3) { signed = true; nib.visible = false; }
        }

        // Once signed: molten shimmer + gentle presentation sway that
        // rolls the extruded faces through the light
        if (st > SIGN_END + 0.8) {
          const glow = 0.3 + Math.sin(t * 2.4) * 0.12;
          for (const s of strokes) s.mat.emissiveIntensity = glow;
        }
        if (!prefersReduced && signed) {
          group.rotation.y = Math.sin(t * 0.45) * 0.16;
          group.rotation.x = -0.14 + Math.sin(t * 0.6) * 0.035;
          group.position.y = Math.sin(t * 0.8) * 0.03;
        }

        renderer.render(scene, camera);
      };

      const start = () => { if (!runningRef.current && !disposed) { runningRef.current = true; renderLoop(); } };
      const stop = () => { runningRef.current = false; cancelAnimationFrame(rafRef.current); };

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
        const nw = mountRef.current.clientWidth;
        const nh = mountRef.current.clientHeight;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
        fitScale();
      };
      window.addEventListener("resize", onResize);

      renderer.render(scene, camera);
      setReady(true);

      cleanupRef.current = () => {
        disposed = true;
        stop();
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
        window.removeEventListener("resize", onResize);
        strokes.forEach((s) => { s.mat.dispose(); s.mesh.geometry.dispose(); });
        nib.geometry.dispose();
        nibMat.dispose();
        renderer.dispose();
      };
    } catch (err) {
      console.warn("SignatureAA3D WebGL init failed:", err);
      setReady(false);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [delay]);

  return (
    <div ref={mountRef} className={`relative ${className}`} aria-hidden="true">
      {/* soft glow bed behind the mark */}
      <div className="absolute inset-0 blur-2xl bg-gold/[0.07] rounded-full" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {/* SVG autograph as the no-WebGL fallback */}
      {!ready && (
        <SignatureAA delay={delay} className="absolute inset-0 w-full h-full" />
      )}
    </div>
  );
}
