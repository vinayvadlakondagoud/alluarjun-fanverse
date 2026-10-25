"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

/* ─────────────────────────────────────────────────────────────────────────
   ThreeGodzillaExhibit — the Countdown Zone's kaiju statue, built from the
   REAL 3D structure of Godzilla (2014) by Pumpkin (@savounited), Sketchfab,
   CC Attribution 4.0 (https://sketchfab.com/3d-models/godzilla-ca862e19cad04f95af49263405ee04dd).

   The actual .glb (rigged Legendary Godzilla — eyelids, eyes, body, mouth,
   teeth) is loaded, normalized to a museum scale and dressed as the Fire
   Godzilla statue: volcanic charcoal hide shot with molten lava veins,
   amber burning eyes, stone plinth with a molten ring, gold key light and
   crimson rim. Static by design — orbit to inspect (drag), no idle
   animation. Renders only while visible; falls back to the CSS
   GodzillaStage artwork when WebGL is unavailable.
   ──────────────────────────────────────────────────────────────────────── */

interface ThreeGodzillaExhibitProps {
  fallback: ReactNode;
}

const TARGET_HEIGHT = 6.0;

/* Molten-lava crack canvas — black hide with branching orange veins,
   used as a subtle emissiveMap over the body so fire shows in the cracks. */
function makeLavaTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0a0706";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = `rgba(${30 + Math.random() * 26}, ${20 + Math.random() * 18}, 16, ${0.16 + Math.random() * 0.26})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2.2, 1 + Math.random() * 2.2);
  }

  for (let c = 0; c < 20; c++) {
    let x = 20 + Math.random() * (size - 40);
    let y = 20 + Math.random() * (size - 40);
    ctx.strokeStyle = `rgba(255,${Math.round(110 + Math.random() * 80)},${Math.round(30 + Math.random() * 40)},0.9)`;
    ctx.lineWidth = 1.1 + Math.random() * 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 6 + Math.floor(Math.random() * 9);
    for (let s = 0; s < steps; s++) {
      x += (Math.random() - 0.5) * 34;
      y += (Math.random() - 0.5) * 34;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.globalCompositeOperation = "lighter";
  for (let g = 0; g < 42; g++) {
    const gx = Math.random() * size;
    const gy = Math.random() * size;
    const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 4 + Math.random() * 10);
    gr.addColorStop(0, "rgba(255,140,50,0.34)");
    gr.addColorStop(1, "rgba(255,80,20,0)");
    ctx.fillStyle = gr;
    ctx.fillRect(gx - 14, gy - 14, 28, 28);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.6, 1.2);
  tex.anisotropy = 4;
  return tex;
}

/* Molten ring texture — embers crawling around the plinth rim. */
function makeRingTexture(): THREE.CanvasTexture {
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
}

/* ── Fire Godzilla dressing: charcoal hide + lava veins, amber eyes ───────
   The model's material names (Eye_Lids, Eyes, Body, Mouth, Teeth) let us
   treat each part precisely. */
function dressMaterials(gltf: THREE.Group, lavaTex: THREE.CanvasTexture) {
  const hides: THREE.MeshStandardMaterial[] = [];
  const teeth: THREE.MeshStandardMaterial[] = [];
  const eyes: THREE.MeshStandardMaterial[] = [];

  gltf.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      const name = (m.name || "").toLowerCase();
      if (m instanceof THREE.MeshStandardMaterial) {
        if (name.includes("eye") && !name.includes("lid")) {
          eyes.push(m);
        } else if (name.includes("lid")) {
          hides.push(m);
        } else if (name.includes("teeth")) {
          teeth.push(m);
        } else {
          hides.push(m);
        }
      }
    });
  });

  hides.forEach((m) => {
    m.color.multiplyScalar(0.5).lerp(new THREE.Color("#1c1210"), 0.55);
    m.roughness = 0.72;
    m.metalness = 0.12;
    m.emissive = new THREE.Color("#ff5a1f");
    m.emissiveMap = lavaTex;
    m.emissiveIntensity = 0.5;
    m.needsUpdate = true;
  });

  teeth.forEach((m) => {
    m.color.lerp(new THREE.Color("#d8cfc0"), 0.85);
    m.roughness = 0.4;
    m.metalness = 0;
    m.emissive = new THREE.Color("#3a2410");
    m.emissiveIntensity = 0.22;
    m.needsUpdate = true;
  });

  eyes.forEach((m) => {
    m.color = new THREE.Color("#ffd9a0");
    m.roughness = 0.25;
    m.metalness = 0;
    m.emissive = new THREE.Color("#ffaa22");
    m.emissiveMap = null;
    m.emissiveIntensity = 3.2;
    m.needsUpdate = true;
  });

  return { hides, eyes };
}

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
    let ringTex: THREE.CanvasTexture | null = null;
    let eyeMats: THREE.MeshStandardMaterial[] = [];
    let hideMats: THREE.MeshStandardMaterial[] = [];
    let embers: THREE.Points | null = null;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !window.matchMedia("(pointer: coarse)").matches,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);

    const disposeScene = () => {
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m instanceof THREE.MeshStandardMaterial) {
              [m.map, m.emissiveMap, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap].forEach((t) => t?.dispose());
            }
            m.dispose();
          });
        }
      });
    };

    lavaTex = makeLavaTexture();
    ringTex = makeRingTexture();

    /* ── Stage — volcanic plinth with a molten ring ─────────────────── */
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.7, 0.22, 36),
      new THREE.MeshStandardMaterial({ color: 0x0d0a09, roughness: 0.95, flatShading: true })
    );
    plinth.position.y = -0.11;
    scene.add(plinth);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.13, 0.07, 8, 48),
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

    /* ── Ember spark field around the plinth ────────────────────────── */
    const SPARK_COUNT = 180;
    const sparkPos = new Float32Array(SPARK_COUNT * 3);
    const sparkCol = new Float32Array(SPARK_COUNT * 3);
    const sparkVel = new Float32Array(SPARK_COUNT);
    const sparkSeed = new Float32Array(SPARK_COUNT);
    const palette = [new THREE.Color("#ff5a3c"), new THREE.Color("#d4a843"), new THREE.Color("#ff9a44")];
    for (let i = 0; i < SPARK_COUNT; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 1.1 + Math.random() * 3.6;
      sparkPos[i * 3] = Math.cos(ang) * r;
      sparkPos[i * 3 + 1] = -0.05 + Math.random() * 0.15;
      sparkPos[i * 3 + 2] = Math.sin(ang) * r;
      const c = palette[i % 3];
      sparkCol[i * 3] = c.r;
      sparkCol[i * 3 + 1] = c.g;
      sparkCol[i * 3 + 2] = c.b;
      sparkVel[i] = 0.008 + Math.random() * 0.02;
      sparkSeed[i] = Math.random() * Math.PI * 2;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    sparkGeo.setAttribute("color", new THREE.BufferAttribute(sparkCol, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.07,
      transparent: true,
      opacity: 0.5,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    embers = new THREE.Points(sparkGeo, sparkMat);
    scene.add(embers);

    /* ── Load the real kaiju — Godzilla (2014) by Pumpkin, CC-BY ───── */
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let model: THREE.Group | null = null;
    let modelBBox: THREE.Box3 | null = null;

    const loader = new GLTFLoader();
    /* The GLB is meshopt-compressed (1.9 MB → 470 KB). The decoder ships with
       three itself, so this costs one ~29 KB module already in the chunk. */
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      "/models/godzilla_2014.glb",
      (gltf) => {
        if (disposed) return;
        model = gltf.scene;

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        if (size.y > 0.001) {
          const scale = TARGET_HEIGHT / size.y;
          model.scale.setScalar(scale);
        }
        modelBBox = new THREE.Box3().setFromObject(model);
        const center = modelBBox.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= modelBBox.min.y;
        modelBBox.translate(new THREE.Vector3(-center.x, -modelBBox.min.y, -center.z));

        const dressed = dressMaterials(model, lavaTex!);
        hideMats = dressed.hides;
        eyeMats = dressed.eyes;
        scene.add(model);

        /* Frame the beast: fit height + a share of tail depth. */
        const finalBox = new THREE.Box3().setFromObject(model);
        const h = finalBox.getSize(new THREE.Vector3()).y;
        const targetY = h * 0.34;
        const dist = (h * 0.5 * 1.18) / Math.tan((38 * Math.PI) / 180 / 2);
        camera.position.set(0, targetY + h * 0.38, dist);
        camera.lookAt(0, targetY, 0);
        controls!.target.set(0, targetY, 0);
        controls!.update();
        onResize();

        setReady(true);
      },
      undefined,
      (err) => {
        console.warn("Godzilla GLB failed to load:", err);
        setReady(false);
      }
    );

    /* ── Orbit controls — inspect the statue, stay above ground ─────── */
    controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !reduceMotion;
    controls.dampingFactor = 0.07;
    controls.rotateSpeed = 0.9;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = 1.72;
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

    /* ── Animation loop — statue breathes only as light/embers ──────── */
    const renderLoop = () => {
      if (disposed || !running) return;
      controls!.update();
      const t = performance.now() / 1000;

      if (!reduceMotion && embers) {
        const pos = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < SPARK_COUNT; i++) {
          const y = pos.getY(i) + sparkVel[i];
          if (y > 0.55) {
            const ang = Math.random() * Math.PI * 2;
            const r = 1.1 + Math.random() * 3.6;
            pos.setX(i, Math.cos(ang) * r);
            pos.setY(i, -0.05);
            pos.setZ(i, Math.sin(ang) * r);
          } else {
            pos.setX(i, pos.getX(i) + Math.sin(t * 2 + sparkSeed[i]) * 0.003);
            pos.setZ(i, pos.getZ(i) + Math.cos(t * 1.7 + sparkSeed[i]) * 0.003);
          }
        }
        pos.needsUpdate = true;
      }

      if (!reduceMotion) {
        const flicker = Math.sin(t * 23) * 0.5 + Math.sin(t * 41) * 0.5;
        hideMats.forEach((m) => (m.emissiveIntensity = 0.48 + flicker * 0.07));
        eyeMats.forEach((m) => (m.emissiveIntensity = 3.1 + flicker * 0.5));
        rim.intensity = 21 + flicker * 2.4;
        groundGlow.intensity = 13 + flicker * 2;
      }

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

    /* Run only while the statue is on screen AND the tab is foregrounded. */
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

    renderer.render(scene, camera);

    return () => {
      disposed = true;
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointerdown", hideHint);
      controls?.dispose();
      disposeScene();
      lavaTex?.dispose();
      ringTex?.dispose();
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
          <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-smoke/50 border border-smoke/15 rounded-full px-4 py-1.5 backdrop-blur-sm">
            Drag to inspect
          </span>
        </div>
      )}
    </div>
  );
}
