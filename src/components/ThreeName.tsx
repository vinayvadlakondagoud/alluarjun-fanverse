"use client";

import { useRef, useEffect, useCallback, type CSSProperties } from "react";
import * as THREE from "three";
import { buildLetter, GLYPHS, LETTER_GAP } from "@/lib/glyphs";

/* ── Deterministic pseudo-random ─────────────────────────────────────── */
function prand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function easeOutExpo(x: number): number {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}
function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/* ── Letter config — ONE uniform signature gold across the whole name ── */
const NAME: { ch: string }[] = [
  { ch: "A" },
  { ch: "L" },
  { ch: "L" },
  { ch: "U" },
  { ch: "A" },
  { ch: "R" },
  { ch: "J" },
  { ch: "U" },
  { ch: "N" },
];
const GAP_INDEX = 4; // word space before "ARJUN"

/* ── Geometry ────────────────────────────────────────────────────────── */
const WORD_GAP = 0.95;
const LETTER_DEPTH = 0.85;
const PARTICLE_COUNT = 70;

/* Canvas bleed — the WebGL stage extends well past its layout box vertically
   (nearly full hero height) and horizontally, so letters drop down from the
   top of the viewport and hover-tilted letters never clip at the edge. */
const BLEED_X = 1.35;
const BLEED_Y = 2.85;
const CAMERA_FOV = 52;
const REST_Z = 14.0;
const bleedStyle: CSSProperties = {
  width: `${BLEED_X * 100}%`,
  height: `${BLEED_Y * 100}%`,
  left: `${(-(BLEED_X - 1) / 2) * 100}%`,
  top: `${(-(BLEED_Y - 1) / 2) * 100}%`,
};

interface Rig {
  root: THREE.Group;
  faceMats: THREE.MeshPhysicalMaterial[];
  slot: number;
  baseTilt: number;
  introFromX: number;
  introFromY: number;
  introFromZ: number;
  introRotX: number;
  introRotY: number;
  introRotZ: number;
  introDelay: number;
}

export default function ThreeName({
  className = "",
  onReady,
  reveal = false,
}: {
  className?: string;
  onReady?: () => void;
  /**
   * Skip the drop-in intro and start the camera at its resting distance. Used
   * when the CSS wordmark has already made the entrance: the canvas then
   * cross-fades in as a material change, not a second arrival.
   */
  reveal?: boolean;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const cleanupRef = useRef<(() => void) | null>(null);
  const focusRef = useRef(0);
  const revealRef = useRef(reveal);
  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    mouseRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const mount = mountRef.current;
    if (!canvas || !mount) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Antialiasing on a high-DPR phone costs more than it buys — the CSS
    // fallback covers weak GPUs, and a 1.5x cap keeps the melt crisp without
    // shading 4x the pixels.
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    let disposed = false;

    try {
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarsePointer, alpha: true, powerPreference: "high-performance" });
      } catch {
        throw new Error("WebGL not supported");
      }

      const initW = Math.max(1, mount.clientWidth * BLEED_X);
      const initH = Math.max(1, mount.clientHeight * BLEED_Y);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      // Stage is oversized (bleed) relative to the layout box — CSS keeps
      // it centred, so tilted & dropping letters have real room instead of clipping.
      renderer.setSize(initW, initH, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.55;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;

      const scene = new THREE.Scene();
      scene.background = null;

      const camera = new THREE.PerspectiveCamera(CAMERA_FOV, initW / initH, 0.1, 200);
      camera.position.set(0, 0.4, prefersReduced || revealRef.current ? REST_Z : 21.5);
      camera.lookAt(0, -0.05, 0);

      /* ── Procedural environment (old-gold studio) — a warm white top panel
             is the softbox, two brass side panels feed amber into the metal
             reflections, and the dark surround keeps the shadow side bronze ── */
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const es = new THREE.Scene();
        es.background = new THREE.Color("#080604");
        es.add(new THREE.AmbientLight("#8a6728", 0.16));

        const topPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(14, 9),
          new THREE.MeshBasicMaterial({ color: "#fff8ec" }),
        );
        topPanel.position.set(0, 10, 0);
        topPanel.rotation.x = Math.PI / 2;
        es.add(topPanel);

        const leftPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(6, 5),
          new THREE.MeshBasicMaterial({ color: "#f5cd7c" }),
        );
        leftPanel.position.set(-10, 2, 4);
        leftPanel.rotation.y = Math.PI / 3;
        es.add(leftPanel);

        const rightPanel = new THREE.Mesh(
          new THREE.PlaneGeometry(6, 5),
          new THREE.MeshBasicMaterial({ color: "#e0ad4a" }),
        );
        rightPanel.position.set(10, 2, 4);
        rightPanel.rotation.y = -Math.PI / 3;
        es.add(rightPanel);

        scene.environment = pmrem.fromScene(es, 0.04).texture;
        pmrem.dispose();
        [topPanel, leftPanel, rightPanel].forEach((p) => {
          p.geometry.dispose();
          (p.material as THREE.Material).dispose();
        });
      } catch { /* env not critical */ }

      /* ── Lighting rig — warm studio, neutral key ─────────────────── */
      scene.add(new THREE.AmbientLight("#f7f0e4", 0.34));

      // Key light — near-white with the faintest warm tint, from above-right.
      // Neutral (not gold) so the metal keeps its highlights white-hot.
      const key = new THREE.DirectionalLight("#fff8ef", 2.35);
      key.position.set(5.5, 8.5, 7);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 30;
      key.shadow.camera.left = -14;
      key.shadow.camera.right = 14;
      key.shadow.camera.top = 7;
      key.shadow.camera.bottom = -7;
      key.shadow.bias = -0.001;
      scene.add(key);

      // Fill lights — matched brass bounce from BOTH sides, so "ALLU"
      // and "ARJUN" receive an identical amber wash (no shadowed word)
      const fill = new THREE.DirectionalLight("#b07c1c", 0.7);
      fill.position.set(-7, 2.5, 5);
      scene.add(fill);
      const fillRight = new THREE.DirectionalLight("#b07c1c", 0.7);
      fillRight.position.set(7, 2.5, 5);
      scene.add(fillRight);

      // Rim light — cool platinum from behind, carves the silhouettes
      // against the dark stage (cool-vs-red contrast reads premium)
      const rim = new THREE.DirectionalLight("#e6ecf5", 1.35);
      rim.position.set(0, 5, -9);
      scene.add(rim);

      // Front softbox — a broad, low-intensity champagne wash straight down
      // the camera axis. Without it the flat front faces only see the dark
      // room behind the camera and collapse into one mustard tone.
      const frontFill = new THREE.DirectionalLight("#ffe8bc", 1.25);
      frontFill.position.set(0, 0.5, 10);
      scene.add(frontFill);

      // Specular sweep — bright glint travelling across the name
      const sweep = new THREE.PointLight("#fffaf0", 3.4, 15, 1.2);
      sweep.position.set(-12, 1.2, 5);
      scene.add(sweep);

      // Furnace glow smouldering behind the letters
      const backGlow = new THREE.PointLight("#c8912e", 1.7, 20, 1.7);
      backGlow.position.set(0, -0.5, -6);
      scene.add(backGlow);

      // Focus pool — follows the "lens" letter, warm gold spotlight
      const focusLight = new THREE.PointLight("#ffd98a", 2.5, 8, 1.6);
      focusLight.position.set(0, 0.4, 4);
      scene.add(focusLight);

      /* ── Materials — ONE signature gold shared by every letter.
             Identical face, side and emissive on both words, plus a baseline
             self-glow, so "ALLU" and "ARJUN" read as the SAME metal from
             every angle — no shadow tier ─────────────────────────────── */
      const goldFace = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#e6b23e"),
        metalness: 0.92,
        roughness: 0.13,
        envMapIntensity: 4.4,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        emissive: new THREE.Color("#8f5f14"),
        emissiveIntensity: 0.22,
      });
      const goldSide = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#6b4a0c"),
        metalness: 0.95,
        roughness: 0.3,
        envMapIntensity: 1.2,
      });

      /* ── Layout — kern from real glyph widths, no cards ──────────── */
      const widths = NAME.map((e) => GLYPHS[e.ch]?.w ?? 1.2);
      const slotPos: number[] = [];
      let cursor = 0;
      NAME.forEach((_, i) => {
        if (i === GAP_INDEX) cursor += WORD_GAP;
        slotPos.push(cursor + widths[i] / 2);
        cursor += widths[i] + LETTER_GAP;
      });
      const span = cursor - LETTER_GAP;
      slotPos.forEach((_, i) => { slotPos[i] -= span / 2; });

      const rigs: Rig[] = [];
      const nameGroup = new THREE.Group();
      const disposables: (THREE.BufferGeometry | THREE.Material)[] = [
        goldFace, goldSide,
      ];

      NAME.forEach((entry, i) => {
        const root = new THREE.Group();

        const faceMat = goldFace.clone();
        disposables.push(faceMat);
        const sideMat = goldSide;

        // Freestanding extruded massy letter — no slab behind it
        const { group: letter, width } = buildLetter(entry.ch, [faceMat, sideMat], LETTER_DEPTH);
        letter.position.x = -width / 2;
        root.add(letter);

        root.position.set(slotPos[i], 0, 0);
        nameGroup.add(root);

        rigs.push({
          root,
          faceMats: [faceMat],
          slot: slotPos[i],
          baseTilt: (prand(i * 5 + 2) - 0.5) * 0.11,
          introFromX: slotPos[i] + (prand(i * 3 + 1) - 0.5) * 4.4,
          introFromY: 7.4 + prand(i * 3) * 3.6,
          introFromZ: 1.8 + prand(i * 3 + 2) * 3.8,
          introRotX: (prand(i * 5 + 1) - 0.5) * 1.25,
          introRotY: (prand(i * 3 + 3) - 0.5) * 2.1,
          introRotZ: (prand(i * 5 + 3) - 0.5) * 0.65,
          introDelay: 0.06 + i * 0.085,
        });
      });
      scene.add(nameGroup);

      /* No floor mirror and no shadow catcher. The letters are a floating
         title card: the old mirrored clones read as a dark smear under the
         gold, and on a phone (which only ever sees the baked letters) they
         did not exist at all. Dropping them also matches the handover and
         removes nine extra meshes from every frame. */

      /* ── Gold spark + ember particles ────────────────────────────── */
      const pGeo = new THREE.BufferGeometry();
      const pPositions = new Float32Array(PARTICLE_COUNT * 3);
      const pColors = new Float32Array(PARTICLE_COUNT * 3);
      const pVels: number[] = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        pPositions[i * 3] = (prand(i * 7) - 0.5) * 22;
        pPositions[i * 3 + 1] = (prand(i * 7 + 1) - 0.5) * 8;
        pPositions[i * 3 + 2] = (prand(i * 7 + 2) - 0.5) * 10 - 2;
        // two spark tiers: hot gold sparks + deeper amber motes
        const isHot = prand(i * 7 + 3) > 0.62;
        pColors[i * 3] = isHot ? 1.0 : 0.78;
        pColors[i * 3 + 1] = isHot ? 0.86 : 0.55;
        pColors[i * 3 + 2] = isHot ? 0.52 : 0.18;
        pVels.push(
          (prand(i + 100) - 0.5) * 0.003,
          prand(i + 200) * 0.002 + 0.001,
          (prand(i + 300) - 0.5) * 0.002,
        );
      }
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
      pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
      const pMat = new THREE.PointsMaterial({
        size: 0.05,
        transparent: true,
        opacity: 0.55,
        sizeAttenuation: true,
        vertexColors: true,
      });
      disposables.push(pGeo, pMat);
      scene.add(new THREE.Points(pGeo, pMat));

      /* ── Fit name to viewport — sized against the *layout box* (stage ÷
             bleed) at the camera's RESTING distance (post dolly-in), so the
             settled name is exactly the intended size. Tuned to ~78% of the
             box width — big and bold but with breathing room; the bleed
             margin stays free for mouse-tilt and full-height drops ────── */
      let fit = 1;
      const computeFit = () => {
        const halfH = REST_Z * Math.tan((camera.fov * Math.PI) / 180 / 2);
        const halfW = halfH * camera.aspect;
        const boxHalfW = halfW / BLEED_X;
        const boxHalfH = halfH / BLEED_Y;
        fit = Math.min(1.1, (boxHalfW * 2 * 0.78) / span, (boxHalfH * 2 * 0.62) / 3.0);
        nameGroup.scale.setScalar(fit);
      };
      computeFit();

      /* ── Animation ────────────────────────────────────────────────── */
      /* Drop-in entrance — letters plunge from high above around the hero
         stage and slam down into place, one after another, driven by real
         elapsed time so 60 Hz and 144 Hz screens share the exact same beat. */
      const INTRO_DUR = 1.12;
      const introEnd = revealRef.current
        ? 0
        : rigs[rigs.length - 1].introDelay + INTRO_DUR;
      const camStartZ = prefersReduced || revealRef.current ? REST_Z : 21.5;
      const camEndZ = REST_Z;
      camera.position.z = camStartZ;

      const groupRot = { x: 0, y: 0 };
      let t = 0;
      let lastNow = performance.now();
      let running = false;
      let signaledReady = false;
      function animate(now = performance.now()) {
        if (disposed || !running) return;
        rafRef.current = requestAnimationFrame(animate);
        const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
        lastNow = now;
        t += dt;

        // Camera dolly-in
        if (t < 2.8 && !prefersReduced) {
          const k = easeOutExpo(Math.min(1, t / 2.8));
          camera.position.z = camStartZ + (camEndZ - camStartZ) * k;
        }

        // Focus lens drifts letter → letter after entrance
        if (t > introEnd && !prefersReduced) {
          focusRef.current += dt * 0.22;
        }

        // Mouse → tilt
        const lerp = 1 - Math.pow(0.04, dt);
        groupRot.y += (mouseRef.current.x * 0.16 - groupRot.y) * lerp;
        groupRot.x += (-mouseRef.current.y * 0.09 - groupRot.x) * lerp;
        nameGroup.rotation.y = groupRot.y;
        nameGroup.rotation.x = groupRot.x;

        // Specular sweep glint + impact furnace surge
        sweep.position.x = -12 + ((t * 2.8) % 28);
        const impactSurge =
          !prefersReduced && t > introEnd - 0.5 && t < introEnd + 0.9
            ? Math.sin(((t - (introEnd - 0.5)) / 1.4) * Math.PI) * 1.4
            : 0;
        backGlow.intensity = 1.7 + impactSurge;

        // Which letter holds the focus pool
        const focusIdx = Math.floor(((focusRef.current % NAME.length) + NAME.length) % NAME.length);
        const focusWorldX = slotPos[focusIdx];
        focusLight.position.x = focusWorldX * fit;

        rigs.forEach((rig, i) => {
          const off = (rig.slot - focusWorldX) / 1.9;
          const proximity = Math.max(0, 1 - Math.abs(off));

          const floatY = prefersReduced ? 0 : Math.sin(t * 0.9 + i * 0.65) * 0.05;
          const lift = proximity * 0.16;
          const scale = 1 + proximity * 0.06;
          const idleRotY = rig.baseTilt + (prefersReduced ? 0 : Math.sin(t * 0.5 + i * 1.3) * 0.04);

          let x = rig.slot;
          let y = floatY + lift;
          let z = 0;
          let rX = 0;
          let rY = idleRotY;
          let rZ = 0;
          let s = scale;
          let visible = true;
          let impactFlash = 0;

          // Drop-in entrance — letters plunge from around the top of the stage
          if (t < introEnd + 0.35 && !prefersReduced && !revealRef.current) {
            const raw = (t - rig.introDelay) / INTRO_DUR;
            if (raw <= 0) {
              visible = false;
            } else {
              const k = Math.min(1, raw);
              const e = easeOutBack(k);
              const posE = easeOutExpo(k);
              x = rig.introFromX * (1 - posE) + rig.slot * posE;
              y = rig.introFromY * (1 - e) + (floatY + lift) * e;
              z = rig.introFromZ * (1 - posE);
              rX = rig.introRotX * (1 - posE);
              rY = rig.introRotY * (1 - posE) + idleRotY * posE;
              rZ = rig.introRotZ * (1 - posE);
              s = 0.55 + 0.45 * e + proximity * 0.06 * k;
              if (k > 0.72 && k < 1) {
                impactFlash = Math.sin(((k - 0.72) / 0.28) * Math.PI) * 0.45;
              }
            }
          }

          rig.root.visible = visible;
          rig.root.position.set(x, y, z);
          rig.root.rotation.set(rX, rY, rZ);
          rig.root.scale.setScalar(s);

          // Uniform gold core glow + impact flash + molten focus pool
          rig.faceMats.forEach((m) => {
            m.emissiveIntensity = 0.3 + proximity * 0.35 + impactFlash;
          });
        });

        // Particle drift (time-normalized to 60fps equivalent)
        if (!prefersReduced) {
          const step = dt * 60;
          const posAttr = pGeo.getAttribute("position") as THREE.BufferAttribute;
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            posAttr.array[i * 3] += pVels[i * 3] * step;
            posAttr.array[i * 3 + 1] += pVels[i * 3 + 1] * step;
            posAttr.array[i * 3 + 2] += pVels[i * 3 + 2] * step;
            if (posAttr.array[i * 3 + 1] > 5) posAttr.array[i * 3 + 1] = -5;
            if (Math.abs(posAttr.array[i * 3]) > 12) posAttr.array[i * 3] *= -0.9;
          }
          posAttr.needsUpdate = true;
        }

        renderer.render(scene, camera);
        if (!signaledReady) {
          signaledReady = true;
          onReadyRef.current?.();
        }
      }

      /* Render on demand only: a hero canvas that keeps spinning while it is
         scrolled away (or while the tab is in the background) burns a phone's
         GPU for nothing. Both signals must be true to run. */
      let inView = true;
      const sync = () => {
        if (!disposed && inView && !document.hidden) {
          if (!running) {
            running = true;
            lastNow = performance.now();
            animate(lastNow);
          }
        } else if (running) {
          running = false;
          cancelAnimationFrame(rafRef.current);
        }
      };
      const io = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          sync();
        },
        { threshold: 0.01 },
      );
      io.observe(mount);
      document.addEventListener("visibilitychange", sync);
      sync();

      const onResize = () => {
        if (!mountRef.current || disposed) return;
        const nw = mountRef.current.clientWidth * BLEED_X;
        const nh = mountRef.current.clientHeight * BLEED_Y;
        if (!nw || !nh) return;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
        computeFit();
      };
      window.addEventListener("resize", onResize);

      cleanupRef.current = () => {
        disposed = true;
        running = false;
        cancelAnimationFrame(rafRef.current);
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
        window.removeEventListener("resize", onResize);
        renderer.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry.dispose();
        });
        disposables.forEach((d) => d.dispose());
      };
    } catch (err) {
      console.warn("ThreeName WebGL init failed:", err);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`relative ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { mouseRef.current.x = 0; mouseRef.current.y = 0; }}
      aria-hidden="true"
      style={{ perspective: "1200px" }}
    >
      {/* Oversized canvas — truly bleeds beyond the layout box so dropping
          & hover-tilted letters never get cut; pointer-events-none keeps
          the page clickable. */}
      <canvas
        ref={canvasRef}
        className="absolute max-w-none pointer-events-none"
        style={bleedStyle}
      />
    </div>
  );
}
