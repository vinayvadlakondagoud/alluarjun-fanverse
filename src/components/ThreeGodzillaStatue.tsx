"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/* ─────────────────────────────────────────────────────────────────────────
   ThreeGodzillaStatue — a true volumetric 3D kaiju statue for the
   Countdown Zone. NOT a flat extrusion: the beast is built as real 3D
   mass (torso, chest, hips, neck, head with open jaws + fangs, dorsal
   plates, arms, bent legs, and a long tail that curves behind in space).

   Static by design — no fire mode, no breath, no idle animation. It
   stands as a museum exhibit: rotate it with drag (OrbitControls),
   inspect the volcanic hide with emissive lava cracks, gold rim light
   and crimson fill. Renders only while visible; falls back to the CSS
   GodzillaStage artwork when WebGL is unavailable.
   ──────────────────────────────────────────────────────────────────────── */

interface ThreeGodzillaStatueProps {
  fallback: ReactNode;
}

const HIDE = new THREE.Color(0xffffff);
const PLATE_EMISSIVE = new THREE.Color(0xff5a1f);
const EYE_EMISSIVE = new THREE.Color(0xffaa22);

function makeLavaTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#191512";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1100; i++) {
    ctx.fillStyle = `rgba(${22 + Math.random() * 24}, ${15 + Math.random() * 16}, 13, ${0.22 + Math.random() * 0.34})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2.6, 1 + Math.random() * 2.6);
  }

  for (let c = 0; c < 26; c++) {
    let x = 24 + Math.random() * (size - 48);
    let y = 24 + Math.random() * (size - 48);
    ctx.strokeStyle = "#ff7a26";
    ctx.lineWidth = 1.3 + Math.random() * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 7 + Math.floor(Math.random() * 10);
    for (let s = 0; s < steps; s++) {
      x += (Math.random() - 0.5) * 36;
      y += (Math.random() - 0.5) * 36;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.globalCompositeOperation = "lighter";
  for (let g = 0; g < 64; g++) {
    const gx = Math.random() * size;
    const gy = Math.random() * size;
    const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 4 + Math.random() * 11);
    gr.addColorStop(0, "rgba(255,140,50,0.4)");
    gr.addColorStop(1, "rgba(255,80,20,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(gx - 15, gy - 15, 30, 30);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1.6);
  tex.anisotropy = 4;
  return tex;
}

function capsule(
  radius: number,
  length: number,
  material: THREE.Material
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 5, 10), material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/* One dorsal plate — a flattened cone leaning back along the spine. */
function plate(
  radius: number,
  height: number,
  material: THREE.Material,
  lean: number
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 3), material);
  mesh.geometry.scale(0.62, 1, 0.34);
  mesh.rotation.x = lean;
  return mesh;
}

/* Fangs — tiny cones jutting out of the maw. */
function fang(x: number, y: number, z: number, rotZ: number, material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.17, 4), material);
  mesh.position.set(x, y, z);
  mesh.rotation.z = rotZ;
  mesh.rotation.x = -0.9;
  return mesh;
}

/* Tail segments — oriented capsules following a 3D curve. */
function addTail(group: THREE.Group, material: THREE.Material) {
  const pts: [number, number, number][] = [
    [0.02, 1.92, -0.16],
    [0.05, 1.68, -0.5],
    [0.09, 1.42, -0.84],
    [0.12, 1.16, -1.18],
    [0.12, 0.9, -1.5],
    [0.09, 0.66, -1.8],
    [0.05, 0.45, -2.06],
    [0.0, 0.28, -2.28],
    [-0.06, 0.15, -2.46],
  ];
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  for (let i = 0; i < pts.length - 1; i++) {
    const a = new THREE.Vector3(...pts[i]);
    const b = new THREE.Vector3(...pts[i + 1]);
    const seg = capsule(
      THREE.MathUtils.lerp(0.3, 0.055, i / (pts.length - 1)),
      a.distanceTo(b),
      material
    );
    seg.position.copy(a).add(b).multiplyScalar(0.5);
    dir.copy(b).sub(a).normalize();
    seg.quaternion.setFromUnitVectors(up, dir);
    group.add(seg);
  }
}

function buildGodzilla(material: THREE.Material, plateMat: THREE.Material, eyeMat: THREE.Material, fangMat: THREE.Material): THREE.Group {
  const god = new THREE.Group();

  /* ── Legs — power stance, knees slightly bent ─────────────────────── */
  for (const side of [-1, 1]) {
    const thigh = capsule(0.24, 0.58, material);
    thigh.position.set(side * 0.58, 1.12, 0.1);
    thigh.rotation.z = side * -0.12;
    thigh.rotation.x = -0.22;
    god.add(thigh);

    const calf = capsule(0.17, 0.5, material);
    calf.position.set(side * 0.5, 0.52, -0.16);
    calf.rotation.x = 0.38;
    calf.rotation.z = side * 0.08;
    god.add(calf);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.78), material);
    foot.position.set(side * 0.48, 0.08, -0.02);
    foot.rotation.y = side * 0.22;
    god.add(foot);

    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), material);
      claw.position.set(side * (0.48 + c * 0.16), 0.04, 0.36 + Math.abs(c) * 0.04);
      claw.rotation.x = Math.PI;
      god.add(claw);
    }
  }

  /* ── Torso — chest + belly mass ───────────────────────────────────── */
  const chest = capsule(0.62, 0.85, material);
  chest.position.set(0, 2.74, 0.1);
  chest.scale.set(1, 1.06, 0.92);
  god.add(chest);

  const belly = capsule(0.5, 0.62, material);
  belly.position.set(0, 1.98, 0.04);
  belly.scale.set(1, 0.96, 1.04);
  god.add(belly);

  /* ── Arms — out and down, claws forward ───────────────────────────── */
  for (const side of [-1, 1]) {
    const upper = capsule(0.15, 0.5, material);
    upper.position.set(side * 0.86, 2.6, 0.12);
    upper.rotation.z = side * -0.58;
    upper.rotation.x = 0.24;
    god.add(upper);

    const fore = capsule(0.11, 0.46, material);
    fore.position.set(side * 1.12, 2.18, 0.4);
    fore.rotation.z = side * -0.22;
    fore.rotation.x = 0.62;
    god.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), material);
    hand.position.set(side * 1.2, 1.98, 0.58);
    god.add(hand);

    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.13, 4), material);
      claw.position.set(side * (1.2 + c * 0.1), 1.95, 0.7);
      claw.rotation.x = Math.PI / 2;
      god.add(claw);
    }
  }

  /* ── Neck + head with open jaws ───────────────────────────────────── */
  const neck = capsule(0.21, 0.62, material);
  neck.position.set(0.02, 3.26, 0.44);
  neck.rotation.x = 0.6;
  god.add(neck);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), material);
  skull.position.set(0.02, 3.62, 0.66);
  skull.scale.set(0.95, 0.9, 1.05);
  god.add(skull);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.64), material);
  snout.position.set(0.02, 3.56, 1.1);
  snout.rotation.x = 0.12;
  god.add(snout);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.5), material);
  jaw.position.set(0.02, 3.36, 1.0);
  jaw.rotation.x = 0.34;
  god.add(jaw);

  /* fangs — upper and lower maw */
  god.add(fang(-0.11, 3.5, 1.28, 0.45, fangMat));
  god.add(fang(0.15, 3.5, 1.28, -0.45, fangMat));
  god.add(fang(-0.09, 3.34, 1.18, 0.55, fangMat));
  god.add(fang(0.13, 3.34, 1.18, -0.55, fangMat));

  /* eyes — molten amber orbs */
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), eyeMat);
    eye.position.set(side * 0.16, 3.68, 0.82);
    god.add(eye);
  }

  /* ── Dorsal plates — tallest at the shoulders, tapering to the tail ─ */
  const spine: [number, number, number][] = [
    [0.02, 3.52, 0.3],
    [0.03, 3.3, 0.02],
    [0.04, 3.08, -0.26],
    [0.06, 2.86, -0.52],
    [0.08, 2.62, -0.78],
    [0.09, 2.36, -1.04],
    [0.08, 2.08, -1.3],
    [0.06, 1.78, -1.56],
    [0.03, 1.46, -1.8],
    [0.0, 1.12, -2.02],
    [-0.03, 0.76, -2.22],
  ];
  spine.forEach((p, i) => {
    const t = i / (spine.length - 1);
    const h = THREE.MathUtils.lerp(0.42, 0.16, 1 - Math.abs(t - 0.3) / 0.7) * 1.55;
    const sp = plate(0.15, Math.max(0.2, h), plateMat, 0.28 + t * 0.22);
    sp.position.set(p[0], p[1], p[2]);
    sp.rotation.y = t * 0.6 - 0.2;
    god.add(sp);
  });

  /* ── Tail — heavy at the base, curling away behind ────────────────── */
  addTail(god, material);

  return god;
}

export default function ThreeGodzillaStatue({ fallback }: ThreeGodzillaStatueProps) {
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

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    } catch {
      setReady(false);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(3.1, 2.35, 5.6);
    camera.lookAt(0, 1.95, 0);

    lavaTex = makeLavaTexture();

    const hideMat = new THREE.MeshStandardMaterial({
      color: HIDE,
      map: lavaTex,
      emissiveMap: lavaTex,
      emissive: new THREE.Color(0xff5a1f),
      emissiveIntensity: 0.9,
      roughness: 0.92,
      metalness: 0.1,
      flatShading: true,
    });
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x45281a,
      emissive: PLATE_EMISSIVE,
      emissiveIntensity: 2.2,
      roughness: 0.55,
      flatShading: true,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xffe08a,
      emissive: EYE_EMISSIVE,
      emissiveIntensity: 3.4,
      roughness: 0.25,
    });
    const fangMat = new THREE.MeshStandardMaterial({
      color: 0xe9e2d2,
      roughness: 0.35,
      flatShading: true,
    });

    const god = buildGodzilla(hideMat, plateMat, eyeMat, fangMat);
    scene.add(god);

    /* ── Stage — volcanic plinth with a molten ring ─────────────────── */
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.75, 0.22, 36),
      new THREE.MeshStandardMaterial({ color: 0x0d0a09, roughness: 0.95, flatShading: true })
    );
    plinth.position.y = -0.11;
    scene.add(plinth);

    const ringTex = (() => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#0a0807";
      ctx.fillRect(0, 0, 256, 64);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 220; i++) {
        const y = 10 + Math.random() * 44;
        const x = Math.random() * 256;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, 3 + Math.random() * 6);
        gr.addColorStop(0, "rgba(255,120,40,0.55)");
        gr.addColorStop(1, "rgba(255,70,20,0)");
        ctx.fillStyle = gr;
        ctx.fillRect(x - 9, y - 9, 18, 18);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.repeat.set(3, 1);
      return t;
    })();

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.18, 0.07, 8, 48),
      new THREE.MeshStandardMaterial({
        map: ringTex,
        emissiveMap: ringTex,
        emissive: new THREE.Color(0xff5a1f),
        emissiveIntensity: 1.9,
        roughness: 0.4,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    scene.add(ring);

    /* ── Lighting — gold key, crimson rim, cool fill ────────────────── */
    scene.add(new THREE.AmbientLight(0x4a4038, 0.5));
    const key = new THREE.DirectionalLight(0xffc98a, 1.9);
    key.position.set(-4, 6, 3.5);
    scene.add(key);
    const rim = new THREE.PointLight(0xff1c2f, 22, 16);
    rim.position.set(3.5, 2.4, -2.4);
    scene.add(rim);
    const fill = new THREE.PointLight(0x3b4a5e, 8, 14);
    fill.position.set(-3.5, 1.6, -1.5);
    scene.add(fill);
    const groundGlow = new THREE.PointLight(0xff6a2c, 14, 7);
    groundGlow.position.set(0.6, 0.3, 0.9);
    scene.add(groundGlow);

    /* ── Orbit controls — inspect the statue, stay above ground ─────── */
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 1.9, 0);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !reduceMotion;
    controls.dampingFactor = 0.07;
    controls.rotateSpeed = 0.9;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = 1.72;
    controls.minAzimuthAngle = -1.15;
    controls.maxAzimuthAngle = 1.15;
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
    };
    onResize();
    window.addEventListener("resize", onResize);

    const renderLoop = () => {
      if (disposed || !running) return;
      controls!.update();
      renderer!.render(scene, camera);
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

    const io = new IntersectionObserver(
      (entries) => (entries[0]?.isIntersecting ? start() : stop()),
      { threshold: 0.02 }
    );
    io.observe(mount);

    renderer.render(scene, camera);
    setReady(true);

    return () => {
      disposed = true;
      stop();
      io.disconnect();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointerdown", hideHint);
      controls?.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      hideMat.dispose();
      plateMat.dispose();
      eyeMat.dispose();
      fangMat.dispose();
      ringTex.dispose();
      lavaTex?.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden
      className="absolute inset-0 overflow-hidden z-0"
      style={{
        background:
          "radial-gradient(ellipse 120% 95% at 32% 56%, #200806 0%, #140504 30%, #0a0304 58%, #050406 100%)",
      }}
    >
      <canvas
        ref={canvasRef}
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
