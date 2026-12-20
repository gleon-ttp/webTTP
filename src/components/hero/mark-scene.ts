import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MARK_CENTER, MARK_CUT, MARK_P, MARK_T1, MARK_T2 } from "@/lib/mark";

/**
 * Imperative Three.js scene for the hero: the TTP monogram as three extruded
 * pieces that assemble on load, tilt toward the pointer and drift apart
 * (an exploded view) as the hero scrolls away.
 */

type SceneOptions = {
  reducedMotion: boolean;
  lowPower: boolean;
  onReady?: () => void;
};

export type MarkScene = {
  setPointer: (x: number, y: number) => void;
  setScroll: (progress: number) => void;
  setActive: (active: boolean) => void;
  resize: () => void;
  dispose: () => void;
};

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function shapesFromPath(d: string) {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  return data.paths.flatMap((p) => p.toShapes());
}

export function createMarkScene(container: HTMLElement, opts: SceneOptions): MarkScene | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  // Render at the screen's real density so the mark stays crisp. On phones the canvas is
  // small, so even 3x screens stay cheap; large desktop canvases are capped at 2x.
  const maxDpr = opts.lowPower ? 3 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  camera.position.set(0, 0, 118);

  // Image-based lighting from a procedural room, kept dim so the metal reads dark.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
  scene.environment = envTex;

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(30, 40, 60);
  scene.add(key);
  // Raking light from above: catches the bevels so every edge of the mark reads sharply.
  const top = new THREE.DirectionalLight(0xdfe8ff, 1.6);
  top.position.set(-10, 80, 20);
  scene.add(top);
  const rim = new THREE.DirectionalLight(0x3678ff, 6);
  rim.position.set(-60, 20, -30);
  scene.add(rim);
  const under = new THREE.PointLight(0x3678ff, 900, 160, 2);
  under.position.set(10, -40, 30);
  scene.add(under);

  const metal = new THREE.MeshPhysicalMaterial({
    color: 0x262e40,
    metalness: 0.9,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.15,
  });
  const accentMetal = new THREE.MeshPhysicalMaterial({
    color: 0x3270f0,
    metalness: 0.7,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.1,
  });
  const cutMaterial = new THREE.MeshBasicMaterial({ color: 0x5b93ff, transparent: true, opacity: 0 });

  const depth = 7;
  const extrude: THREE.ExtrudeGeometryOptions = {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.9,
    bevelSize: 0.55,
    bevelSegments: 6,
    curveSegments: 64,
  };

  // Mark is authored in SVG space (y down). Root flips y and recentres it.
  const root = new THREE.Group();
  const flip = new THREE.Group();
  flip.scale.set(1, -1, 1);
  flip.position.set(-MARK_CENTER.x, MARK_CENTER.y, -depth / 2);
  root.add(flip);
  scene.add(root);

  const geometries: THREE.BufferGeometry[] = [];
  const makePiece = (d: string, mat: THREE.Material) => {
    const geo = new THREE.ExtrudeGeometry(shapesFromPath(d), extrude);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    const group = new THREE.Group();
    group.add(mesh);
    flip.add(group);
    return group;
  };

  const t1 = makePiece(MARK_T1, metal);
  const t2 = makePiece(MARK_T2, metal);
  const p = makePiece(MARK_P, accentMetal);

  // Thin light sheet that fills the slanted cut once the pieces lock together.
  const cutGeo = new THREE.ExtrudeGeometry(shapesFromPath(MARK_CUT), { depth: 0.6, bevelEnabled: false });
  geometries.push(cutGeo);
  const cut = new THREE.Mesh(cutGeo, cutMaterial);
  cut.position.z = depth / 2 - 0.3;
  flip.add(cut);

  // Start offsets for the assembly (in flipped SVG space: +y is down).
  const pieces = [
    { obj: t1, from: new THREE.Vector3(-26, 10, -40), rot: new THREE.Euler(0.5, -0.9, 0.2), delay: 0 },
    { obj: t2, from: new THREE.Vector3(4, -30, -60), rot: new THREE.Euler(-0.8, 0.3, -0.25), delay: 0.12 },
    { obj: p, from: new THREE.Vector3(30, 6, -30), rot: new THREE.Euler(0.3, 0.9, 0.4), delay: 0.24 },
  ];
  // Exploded-view direction per piece, applied with scroll.
  const explode = [new THREE.Vector3(-5, 2, 14), new THREE.Vector3(0, 0, -6), new THREE.Vector3(7, -3, 22)];

  const pointer = new THREE.Vector2(0, 0);
  const pointerSmooth = new THREE.Vector2(0, 0);
  let scroll = 0;
  let scrollSmooth = 0;
  let active = true;
  let raf = 0;
  let disposed = false;
  let readyFired = false;
  const start = performance.now();
  const assemblyDuration = opts.reducedMotion ? 0 : 2.1;

  const fit = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    // Keep the ~44-unit mark comfortably inside the frame at any aspect.
    const fovRad = (camera.fov * Math.PI) / 180;
    const needH = 62;
    const needW = 62 / camera.aspect;
    const dist = Math.max(needH, needW) / (2 * Math.tan(fovRad / 2));
    camera.position.z = dist;
    camera.updateProjectionMatrix();
  };
  fit();

  const frame = (now: number) => {
    if (disposed) return;
    const t = (now - start) / 1000;

    pointerSmooth.lerp(pointer, opts.reducedMotion ? 1 : 0.06);
    scrollSmooth += (scroll - scrollSmooth) * (opts.reducedMotion ? 1 : 0.1);

    pieces.forEach((pc, i) => {
      const local = assemblyDuration === 0 ? 1 : Math.min(Math.max((t - 0.15 - pc.delay) / assemblyDuration, 0), 1);
      const k = easeOutExpo(local);
      const inv = 1 - k;
      const ex = explode[i].clone().multiplyScalar(scrollSmooth);
      pc.obj.position.set(pc.from.x * inv + ex.x, pc.from.y * inv + ex.y, pc.from.z * inv + ex.z);
      pc.obj.rotation.set(pc.rot.x * inv, pc.rot.y * inv, pc.rot.z * inv);
    });

    const settled = assemblyDuration === 0 ? 1 : easeOutExpo(Math.min(Math.max((t - 1.2) / 1.4, 0), 1));
    cutMaterial.opacity = settled * (1 - Math.min(scrollSmooth * 2, 1)) * 0.9;

    const idle = opts.reducedMotion ? 0 : Math.sin(t * 0.35) * 0.12;
    root.rotation.y = -0.38 + idle + pointerSmooth.x * 0.32 + scrollSmooth * 0.5;
    root.rotation.x = 0.1 - pointerSmooth.y * 0.22 + scrollSmooth * 0.25;
    root.position.y = opts.reducedMotion ? 0 : Math.sin(t * 0.6) * 0.6;

    rim.position.x = -60 + pointerSmooth.x * 30;

    renderer.render(scene, camera);
    if (!readyFired) {
      readyFired = true;
      opts.onReady?.();
    }

    const animating = !opts.reducedMotion || t < 0.1;
    if (active && animating) raf = requestAnimationFrame(frame);
    else raf = 0;
  };
  raf = requestAnimationFrame(frame);

  const kick = () => {
    if (!raf && active && !disposed) raf = requestAnimationFrame(frame);
  };

  return {
    setPointer(x, y) {
      pointer.set(x, y);
      if (opts.reducedMotion) kick();
    },
    setScroll(progress) {
      scroll = Math.min(Math.max(progress, 0), 1);
      if (opts.reducedMotion) kick();
    },
    setActive(next) {
      active = next;
      if (next) kick();
    },
    resize() {
      fit();
      kick();
      if (opts.reducedMotion) renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      geometries.forEach((g) => g.dispose());
      metal.dispose();
      accentMetal.dispose();
      cutMaterial.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
