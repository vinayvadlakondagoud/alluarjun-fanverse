"use client";

import { useRef, useEffect, useState, type ReactNode } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

/* ─────────────────────────────────────────────────────────────────────────
   ThreeGodzilla — a cinematic 3D kaiju looming behind the Countdown Zone.

   The silhouette is NOT hand-plotted in 3D anymore. It's authored as a real
   SVG outline (a roaring King-of-the-Monsters side-profile — blocky open jaws,
   jagged dorsal plates, heavy tail, powerful clawed legs) that was verified
   visually as a rendered image, then parsed with SVGLoader and extruded into
   true 3D geometry. Because the shape comes from artwork we've actually SEEN,
   it reads unmistakably as Godzilla — like a poster silhouette given depth.

   The hide is charcoal veined with molten lava (an emissive crack texture that
   flows). Dorsal plates glow and ripple. FIRE MODE — hover the section (or the
   periodic auto-roar for touch) — ignites the heat: the veins blaze, the eye
   flares, the furnace roars, an atomic breath blasts from the open jaws, ember
   sparks storm up and the camera trembles. Falls back to the CSS monster when
   WebGL is unavailable.
   ──────────────────────────────────────────────────────────────────────── */

interface ThreeGodzillaProps {
  hovered: boolean;
  fallback: ReactNode;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* ── The verified silhouette, authored as SVG (viewBox 0 0 1200 1000) ──────
   fill colours tag the three material groups so we can split them after load:
   #141414 = hide,  #ff3a1e = glowing dorsal plates,  #efe6d0 = fangs.        */
const BODY_D = `
  M 76 655
  L 196 610 L 250 582 L 306 575 L 356 540 L 416 548 L 460 510 L 506 530 L 546 490 L 580 520
  L 588 448 L 618 466 L 628 392 L 658 410 L 668 336 L 698 356 L 704 288 L 732 308 L 742 240 L 770 260 L 782 206
  C 796 176, 808 150, 824 134
  C 842 116, 866 106, 892 110
  L 936 118 L 946 132
  L 1010 138 L 1082 148 L 1122 154
  L 1132 190
  L 1076 198 L 1036 206
  L 1052 232 L 1128 250 L 1134 278 L 1078 286 L 1024 284
  C 998 292, 982 308, 972 338
  C 958 372, 966 410, 984 446
  C 996 470, 1004 494, 1018 518
  L 1038 530 L 1027 542 L 1012 534 L 999 546 L 986 538
  C 980 514, 972 488, 964 468
  C 974 542, 986 626, 974 706
  C 966 754, 968 802, 952 852
  L 944 892
  L 1008 934 L 991 913 L 972 934 L 953 913 L 934 934 L 915 913 L 894 931
  C 888 861, 878 816, 866 792
  C 844 835, 812 853, 784 843
  C 772 863, 766 879, 762 893
  L 696 931
  L 680 913 L 662 931 L 644 913 L 626 931 L 608 929
  C 602 859, 596 789, 590 717
  C 502 701, 382 745, 260 747
  C 180 747, 120 707, 76 655
  Z`;

/* Dorsal plate triangles (tail → neck order), aligned to the silhouette ridge. */
const PLATE_TRIS: [number, number][][] = [
  [[306, 575], [356, 540], [416, 548]],
  [[416, 548], [460, 510], [506, 530]],
  [[506, 530], [546, 490], [580, 520]],
  [[580, 520], [588, 448], [618, 466]],
  [[618, 466], [628, 392], [658, 410]],
  [[658, 410], [668, 336], [698, 356]],
  [[698, 356], [704, 288], [732, 308]],
  [[732, 308], [742, 240], [770, 260]],
  [[770, 260], [782, 206], [806, 178]],
];
const PLATES_D = PLATE_TRIS.map((t) => `M ${t[0][0]} ${t[0][1]} L ${t[1][0]} ${t[1][1]} L ${t[2][0]} ${t[2][1]} Z`).join(" ");

/* Fangs in the maw. */
const FANGS_D = [
  "M 1050 206 L 1058 226 L 1066 206 Z",
  "M 1074 200 L 1082 220 L 1090 200 Z",
  "M 1076 238 L 1084 218 L 1092 238 Z",
].join(" ");

const SVG_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1000">
  <path fill="#141414" d="${BODY_D}"/>
  <path fill="#ff3a1e" d="${PLATES_D}"/>
  <path fill="#efe6d0" d="${FANGS_D}"/>
</svg>`;

/* Key silhouette anchors (SVG space) reused to place the ember eye + breath. */
const EYE_SVG: [number, number] = [908, 150];
const MOUTH_SVG: [number, number] = [1132, 250];
const BELLY_SVG: [number, number] = [900, 660];

/* Molten-lava crack texture — black hide with branching orange/gold veins,
   used as an emissiveMap so fire shows only in the cracks. */
function makeCrackTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000000";
  x.fillRect(0, 0, 512, 512);
  x.lineCap = "round";

  const vein = (px: number, py: number, ang: number, len: number, w: number, depth: number) => {
    if (depth > 6 || len < 5 || w < 0.35) return;
    const nx = px + Math.cos(ang) * len;
    const ny = py + Math.sin(ang) * len;
    const g = x.createLinearGradient(px, py, nx, ny);
    const heat = clamp01(1 - depth * 0.16);
    g.addColorStop(0, `rgba(255,${Math.round(150 + 90 * heat)},${Math.round(40 + 90 * heat)},0.95)`);
    g.addColorStop(1, "rgba(150,30,12,0.15)");
    x.strokeStyle = g;
    x.lineWidth = w;
    x.shadowColor = "rgba(255,110,40,0.9)";
    x.shadowBlur = 7;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(nx, ny);
    x.stroke();
    if (Math.random() < 0.85) vein(nx, ny, ang + (Math.random() - 0.5) * 1.1, len * 0.75, w * 0.7, depth + 1);
    if (Math.random() < 0.5) vein(nx, ny, ang - (Math.random() - 0.5) * 1.2, len * 0.6, w * 0.55, depth + 1);
  };
  for (let i = 0; i < 18; i++) {
    vein(Math.random() * 512, Math.random() * 512, Math.random() * Math.PI * 2, 34 + Math.random() * 40, 3 + Math.random() * 2, 0);
  }
  x.shadowBlur = 0;
  for (let i = 0; i < 12; i++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const r = 4 + Math.random() * 10;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, "rgba(255,210,130,0.9)");
    g.addColorStop(0.5, "rgba(255,110,40,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.beginPath();
    x.arc(px, py, r, 0, Math.PI * 2);
    x.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.4, 1.4);
  return tex;
}

export default function ThreeGodzilla({ hovered, fallback }: ThreeGodzillaProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const runningRef = useRef(false);
  const hoveredRef = useRef(hovered);
  const mouseRef = useRef({ x: 0, y: 0 });
  const cleanupRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const mount = mountRef.current;
    if (!canvas || !mount) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;

    try {
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        throw new Error("WebGL not supported");
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setSize(mount.clientWidth, mount.clientHeight, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.3;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100);
      camera.position.set(0, 0, 13);
      camera.lookAt(0, 0.4, 0);

      /* ── Volcanic lighting rig ─────────────────────────────────────── */
      scene.add(new THREE.AmbientLight("#2a0e0c", 0.9));
      const key = new THREE.DirectionalLight("#ff8a5a", 0.95);
      key.position.set(7, 8, 9);
      scene.add(key);
      const rim = new THREE.DirectionalLight("#ff2e1f", 2.8);
      rim.position.set(-7, 5, -8);
      scene.add(rim);
      const rim2 = new THREE.DirectionalLight("#ffd08a", 1.1);
      rim2.position.set(9, 3, -5);
      scene.add(rim2);
      const coolTop = new THREE.DirectionalLight("#48597e", 0.32);
      coolTop.position.set(-1, 11, 3);
      scene.add(coolTop);

      /* ── Parse the SVG silhouette → shapes, grouped by fill colour ──── */
      const svgData = new SVGLoader().parse(SVG_MARKUP);
      const bodyShapes: THREE.Shape[] = [];
      const plateShapes: THREE.Shape[] = [];
      const fangShapes: THREE.Shape[] = [];
      svgData.paths.forEach((p) => {
        const style = (p.userData?.style ?? {}) as { fill?: string };
        const fill = (style.fill || "").toLowerCase();
        const shapes = p.toShapes();
        if (fill.includes("ff3a1e")) plateShapes.push(...shapes);
        else if (fill.includes("efe6d0")) fangShapes.push(...shapes);
        else bodyShapes.push(...shapes);
      });

      const BODY_DEPTH = 74;     // in SVG units; scaled to world below
      const PLATE_DEPTH = 26;
      const FANG_DEPTH = 16;
      const FRONT = BODY_DEPTH / 2; // front face of the hide (SVG units)

      /* Body geometry (extruded), and its SVG-space bounds → world transform. */
      const bodyGeos = bodyShapes.map((sh) => {
        const g = new THREE.ExtrudeGeometry(sh, {
          depth: BODY_DEPTH, bevelEnabled: true,
          bevelThickness: 10, bevelSize: 7, bevelSegments: 2, curveSegments: 14,
        });
        g.translate(0, 0, -BODY_DEPTH / 2);
        return g;
      });
      const bounds = new THREE.Box3();
      bodyGeos.forEach((g) => {
        g.computeBoundingBox();
        bounds.union(g.boundingBox!);
      });
      const MONSTER_H = 6.7;
      const svgH = bounds.max.y - bounds.min.y;
      const sc = MONSTER_H / svgH;
      const cx = (bounds.min.x + bounds.max.x) / 2;
      const cyBot = bounds.max.y; // SVG bottom (feet)

      // Maps a raw SVG geometry (y-down) into world units: centred in x,
      // feet on y = 0, head up, depth scaled. (scale y negative = flip.)
      const M = new THREE.Matrix4()
        .makeScale(sc, -sc, sc)
        .multiply(new THREE.Matrix4().makeTranslation(-cx, -cyBot, 0));
      const toWorld = (px: number, py: number, pz = 0) =>
        new THREE.Vector3(px, py, pz).applyMatrix4(M);

      const monster = new THREE.Group();
      scene.add(monster);

      const crackTex = makeCrackTexture();

      /* Hide material — charcoal shot with molten emissive veins. */
      const bodyMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#130b0a"),
        roughness: 0.82,
        metalness: 0.34,
        emissive: new THREE.Color("#ffffff"),
        emissiveMap: crackTex,
        emissiveIntensity: 0.32,
        side: THREE.DoubleSide,
      });
      bodyGeos.forEach((g) => {
        g.applyMatrix4(M);
        monster.add(new THREE.Mesh(g, bodyMat));
      });

      /* Glowing dorsal plates — extruded triangles standing proud of the hide. */
      const plates: { mat: THREE.MeshStandardMaterial; idx: number }[] = [];
      plateShapes.forEach((sh, i) => {
        const g = new THREE.ExtrudeGeometry(sh, { depth: PLATE_DEPTH, bevelEnabled: false });
        g.translate(0, 0, FRONT); // sit in front of the hide (no z-fighting)
        g.applyMatrix4(M);
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#3a0f0a"),
          roughness: 0.5, metalness: 0.3,
          emissive: new THREE.Color("#ff5a3c"),
          emissiveIntensity: 0.6,
          side: THREE.DoubleSide,
        });
        monster.add(new THREE.Mesh(g, mat));
        plates.push({ mat, idx: i });
      });

      /* Fangs. */
      const fangMat = new THREE.MeshStandardMaterial({
        color: "#efe6d0", roughness: 0.5, emissive: "#3a2410", emissiveIntensity: 0.25, side: THREE.DoubleSide,
      });
      fangShapes.forEach((sh) => {
        const g = new THREE.ExtrudeGeometry(sh, { depth: FANG_DEPTH, bevelEnabled: false });
        g.translate(0, 0, FRONT + 4);
        g.applyMatrix4(M);
        monster.add(new THREE.Mesh(g, fangMat));
      });

      /* Blazing ember EYE + brow light. */
      const eyeMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#1a0503"),
        emissive: new THREE.Color("#ffb347"),
        emissiveIntensity: 2.4,
        roughness: 0.25,
      });
      const eyePos = toWorld(EYE_SVG[0], EYE_SVG[1], FRONT + 8);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), eyeMat);
      eye.position.copy(eyePos);
      monster.add(eye);
      const eyeLight = new THREE.PointLight("#ff6a3c", 0.7, 4.5, 1.8);
      eyeLight.position.set(eyePos.x + 0.1, eyePos.y, eyePos.z + 0.6);
      monster.add(eyeLight);

      /* Belly furnace — warms the underside. */
      const bellyPos = toWorld(BELLY_SVG[0], BELLY_SVG[1], BODY_DEPTH);
      const furnace = new THREE.PointLight("#ff5a3c", 1.7, 30, 1.6);
      furnace.position.copy(bellyPos);
      monster.add(furnace);

      /* ── Atomic FIRE BREATH — twin additive cones from the open jaws ── */
      const beam = new THREE.Group();
      const BEAM_LEN = 8.5;
      const outerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc46a"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const innerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff3d0"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.7, BEAM_LEN, 22, 1, true), outerMat);
      const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.29, BEAM_LEN, 18, 1, true), innerMat);
      [outerCone, innerCone].forEach((c) => {
        c.rotation.z = -Math.PI / 2; // apex points +x (out of the mouth)
        c.position.x = BEAM_LEN / 2;
        beam.add(c);
      });
      const mouthLight = new THREE.PointLight("#ffb35a", 0, 15, 1.5);
      beam.add(mouthLight);
      beam.position.copy(toWorld(MOUTH_SVG[0], MOUTH_SVG[1], FRONT));
      beam.rotation.z = 0.36; // roaring upward-right
      beam.scale.setScalar(0.001);
      monster.add(beam);

      /* Ground-fire glow pool (CanvasTexture — no black-slab planes). */
      const glowCanvas = document.createElement("canvas");
      glowCanvas.width = 256;
      glowCanvas.height = 128;
      const gctx = glowCanvas.getContext("2d");
      if (gctx) {
        const grad = gctx.createRadialGradient(128, 64, 6, 128, 64, 124);
        grad.addColorStop(0, "rgba(255,150,80,0.85)");
        grad.addColorStop(0.35, "rgba(255,90,60,0.4)");
        grad.addColorStop(0.7, "rgba(180,40,25,0.14)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, 256, 128);
      }
      const glowTex = new THREE.CanvasTexture(glowCanvas);
      const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
      const glowPool = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), glowMat);
      glowPool.rotation.x = -Math.PI / 2;
      glowPool.position.set(0, 0.02, 1.6);
      monster.add(glowPool);

      /* ── Ember spark field (GPU points, recycled) ───────────────────── */
      const SPARK_COUNT = 220;
      const sparkPos = new Float32Array(SPARK_COUNT * 3);
      const sparkCol = new Float32Array(SPARK_COUNT * 3);
      const sparkVel = new Float32Array(SPARK_COUNT);
      const sparkSeed = new Float32Array(SPARK_COUNT);
      const palette = [new THREE.Color("#ff5a3c"), new THREE.Color("#d4a843"), new THREE.Color("#ff9a44")];
      const spanX = (bounds.max.x - bounds.min.x) * sc;
      for (let i = 0; i < SPARK_COUNT; i++) {
        sparkPos[i * 3] = -spanX * 0.55 + Math.random() * spanX;
        sparkPos[i * 3 + 1] = Math.random() * MONSTER_H;
        sparkPos[i * 3 + 2] = -0.6 + Math.random() * 1.8;
        const c = palette[i % 3];
        sparkCol[i * 3] = c.r;
        sparkCol[i * 3 + 1] = c.g;
        sparkCol[i * 3 + 2] = c.b;
        sparkVel[i] = 0.012 + Math.random() * 0.03;
        sparkSeed[i] = Math.random() * Math.PI * 2;
      }
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
      sparkGeo.setAttribute("color", new THREE.BufferAttribute(sparkCol, 3));
      const sparkMat = new THREE.PointsMaterial({ size: 0.09, transparent: true, opacity: 0.55, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
      const sparks = new THREE.Points(sparkGeo, sparkMat);
      monster.add(sparks);

      /* ── Fit — feet on the floor, beast fills the left / centre. ─────── */
      const CORE_W = 6.4;
      let baseY = 0;
      const fit = () => {
        const halfH = camera.position.z * Math.tan((camera.fov * Math.PI) / 180 / 2);
        const halfW = halfH * camera.aspect;
        const s = Math.min(1.42, (halfH * 2 * 0.96) / MONSTER_H, (halfW * 2 * 1.02) / CORE_W);
        monster.scale.setScalar(s);
        baseY = -halfH * 0.94;
        monster.position.y = baseY;
        // shift left so the roaring head sits around the centre-left,
        // tail sweeps off the left edge (bleed).
        monster.position.x = -halfW * 0.5 - 0.2;
      };
      fit();

      /* ── Animation loop ─────────────────────────────────────────────── */
      let t = 0;
      let heat = 0;
      let beamAmt = 0;

      const renderLoop = () => {
        if (disposed) return;
        rafRef.current = requestAnimationFrame(renderLoop);
        t += 0.016;

        // Heat: hover ignites; a periodic auto-roar covers touch devices.
        const cyc = t % 13;
        const autoRoar = prefersReduced ? 0 : clamp01((cyc - 9) / 0.9) * (1 - clamp01((cyc - 11.4) / 0.9)) * 0.9;
        const target = Math.max(hoveredRef.current ? 1 : 0, autoRoar);
        heat += (target - heat) * 0.045;

        // Presence — near-profile at rest; turns to face the viewer while it
        // roars, with a slow breathing sway + mouse parallax.
        monster.rotation.y = -0.14 - heat * 0.12 + mouseRef.current.x * 0.05 + (prefersReduced ? 0 : Math.sin(t * 0.32) * 0.02);
        monster.rotation.x = -mouseRef.current.y * 0.018 + heat * 0.015;
        if (!prefersReduced) {
          monster.position.y = baseY + Math.sin(t * 0.9) * 0.03;
        }

        // Lava veins flow + blaze with heat.
        crackTex.offset.y -= 0.0006 * (1 + heat * 4);
        crackTex.offset.x += 0.0002 * (1 + heat * 2);
        const flick = prefersReduced ? 0 : Math.sin(t * 23) * 0.5 + Math.sin(t * 41) * 0.5;
        bodyMat.emissiveIntensity = 0.28 + heat * 1.2 + flick * 0.05 * (0.4 + heat);

        // Dorsal charge-up — an ember ripple runs tail → neck, faster when hot.
        const rippleSpeed = 2 + heat * 6;
        plates.forEach((p) => {
          const pulse = Math.max(0, Math.sin(t * rippleSpeed - p.idx * 0.7));
          p.mat.emissiveIntensity = 0.4 + heat * 0.7 + pulse * (0.55 + heat * 1.9);
        });

        // Eye + furnace flicker.
        eyeMat.emissiveIntensity = 1.9 + heat * 2.6 + flick * 0.3;
        eyeLight.intensity = 0.55 + heat * 1.7;
        furnace.intensity = 1.5 + heat * 2.6 + flick * 0.3;
        rim.intensity = 2.5 + heat * 1.5;
        glowMat.opacity = 0.42 + heat * 0.36;

        // Atomic fire breath — opens past the heat threshold.
        const beamTarget = heat > 0.5 ? 1 : 0;
        beamAmt += (beamTarget - beamAmt) * 0.08;
        const jag = prefersReduced ? 1 : 1 + Math.sin(t * 37) * 0.1;
        beam.scale.set(Math.max(0.001, beamAmt * jag), Math.max(0.001, beamAmt * (2 - jag) * 0.9), Math.max(0.001, beamAmt));
        outerMat.opacity = beamAmt * 0.55;
        innerMat.opacity = beamAmt * 0.8;
        mouthLight.intensity = beamAmt * (3.2 + (jag - 1) * 12);

        // Rising embers — drift up, sway, recycle; faster while roaring.
        if (!prefersReduced) {
          const pos = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
          for (let i = 0; i < SPARK_COUNT; i++) {
            let y = pos.getY(i) + sparkVel[i] * (1 + heat * 2.4);
            const xNew = pos.getX(i) + Math.sin(t * 2 + sparkSeed[i]) * 0.004;
            if (y > MONSTER_H + 0.3) {
              y = 0;
              pos.setX(i, -spanX * 0.55 + ((sparkSeed[i] * 997) % spanX));
            } else {
              pos.setX(i, xNew);
            }
            pos.setY(i, y);
          }
          pos.needsUpdate = true;
          sparkMat.opacity = 0.5 + heat * 0.42;
        }

        // Roar tremor — camera shake at full heat.
        camera.position.x = prefersReduced ? 0 : Math.sin(t * 31) * 0.024 * heat;
        camera.position.y = prefersReduced ? 0 : Math.cos(t * 27) * 0.016 * heat;

        renderer.render(scene, camera);
      };

      const start = () => { if (!runningRef.current && !disposed) { runningRef.current = true; renderLoop(); } };
      const stop = () => { runningRef.current = false; cancelAnimationFrame(rafRef.current); };

      const io = new IntersectionObserver(
        (entries) => { entries[0]?.isIntersecting ? start() : stop(); },
        { threshold: 0.01 }
      );
      io.observe(mount);

      const onPointer = (e: PointerEvent) => {
        mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      const onResize = () => {
        if (disposed || !mountRef.current) return;
        const w = mountRef.current.clientWidth;
        const h = mountRef.current.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        fit();
      };
      window.addEventListener("resize", onResize);

      renderer.render(scene, camera);
      setReady(true);

      cleanupRef.current = () => {
        disposed = true;
        stop();
        io.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("resize", onResize);
        crackTex.dispose();
        glowTex.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
            obj.geometry.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m.dispose());
          }
        });
        renderer.dispose();
      };
    } catch (err) {
      console.warn("ThreeGodzilla WebGL init failed:", err);
      setReady(false);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  return (
    <div ref={mountRef} aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Deep volcanic atmosphere behind the beast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 120% 90% at 26% 58%, #200806 0%, #150504 26%, #0a0304 52%, #050406 100%)",
        }}
      />

      {/* WebGL kaiju */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full transition-opacity duration-1000"
        style={{ opacity: ready ? 1 : 0 }}
      />

      {/* CSS monster fallback (no WebGL) */}
      {!ready && <div className="absolute inset-0">{fallback}</div>}

      {ready && (
        <>
          {/* drifting smoke band */}
          <div
            className="absolute bottom-[8%] left-0 w-full h-48 opacity-[0.07] animate-pulse"
            style={{
              background:
                "linear-gradient(90deg, transparent 5%, rgba(232,76,61,0.5) 25%, transparent 45%, rgba(212,168,67,0.35) 65%, transparent 85%)",
              filter: "blur(24px)",
            }}
          />
          {/* readability scrim — keeps the right-side content legible, leaves the beast clear */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 56% 62% at 70% 52%, rgba(5,4,6,0.55) 0%, transparent 72%)",
            }}
          />
          {/* top darkness vignette */}
          <div
            className="absolute inset-x-0 top-0 h-[22%]"
            style={{ background: "linear-gradient(to bottom, #050406 0%, transparent 100%)" }}
          />
          {/* ground ember line */}
          <div
            className="absolute bottom-0 left-0 w-full h-40"
            style={{
              background:
                "linear-gradient(to top, rgba(255,90,60,0.2) 0%, rgba(232,76,61,0.09) 30%, transparent 100%)",
            }}
          />
        </>
      )}
    </div>
  );
}
