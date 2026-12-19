import "./three-config";
import * as THREE from "three";
import type { Product } from "@/data/products";
import type { Slot } from "./layout";
import { SITE } from "@/config/site";
import * as T from "./textures";
import { mesh as M } from "./models";
import { disposeScene } from "./dispose";

export type MartApi = {
  setActive(v: boolean): void; // walking enabled (after pressing "Enter")
  setPaused(v: boolean): void; // freeze movement while a modal is open
  setVisible(v: boolean): void; // stop rendering when off-screen
  setBrightness(v: number): void; // percent, 10-120
  setKey(code: string, down: boolean): void; // on-screen pad
  dispose(): void;
};

export function createMart(canvas: HTMLCanvasElement, slots: Slot[], onPick: (p: Product) => void): MartApi {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  r.outputColorSpace = THREE.LinearSRGBColorSpace;
  r.useLegacyLights = true;
  r.toneMapping = THREE.LinearToneMapping;
  const aniso = r.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfdf6ff);
  scene.fog = new THREE.Fog(0xfdf6ff, 16, 34);
  const cam = new THREE.PerspectiveCamera(70, 1, 0.1, 60);
  cam.position.set(0, 1.7, 4.6);
  cam.rotation.order = "YXZ";

  scene.add(new THREE.HemisphereLight(0xffffff, 0xffd6f0, 0.8), new THREE.AmbientLight(0xffffff, 0.35));
  [-4, 0, 4].forEach((x) => [-3, 3].forEach((z) => {
    const l = new THREE.PointLight(0xfff1d6, 0.42, 13);
    l.position.set(x, 3.8, z);
    scene.add(l);
  }));

  const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, 0);
    scene.add(o);
    return o;
  };
  const box = (w: number, h: number, d: number, c: THREE.ColorRepresentation, x: number, y: number, z: number, m?: number, rr?: number) => {
    const o = M(new THREE.BoxGeometry(w, h, d), c, x, y, z, m, rr);
    scene.add(o);
    return o;
  };

  // floor, skirting, walls
  const wood = T.woodTexture(aniso);
  plane(16, 12, new THREE.MeshPhysicalMaterial({ map: wood, bumpMap: wood, bumpScale: 0.3, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 }), 0, 0, 0, 0, -Math.PI / 2);
  ([[16, 0.12, 0.06, 0, 0.06, -5.97], [16, 0.12, 0.06, 0, 0.06, 5.97], [0.06, 0.12, 12, -7.97, 0.06, 0], [0.06, 0.12, 12, 7.97, 0.06, 0]] as const)
    .forEach((a) => box(a[0], a[1], a[2], 0xffffff, a[3], a[4], a[5]));
  const wb = (t: THREE.Texture) => new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.5, roughness: 0.8 });
  const sideWall = T.wallTexture(12, "#d5fbe9", "rgba(18,160,110,.3)", 8);
  plane(16, 4.2, wb(T.fluteTexture(aniso)), 0, 2.1, -6);
  plane(16, 4.2, wb(T.wallTexture(16, "#e6e0ff", "rgba(124,92,255,.3)", 8)), 0, 2.1, 6, Math.PI);
  plane(12, 4.2, wb(sideWall), -8, 2.1, 0, Math.PI / 2);
  plane(12, 4.2, wb(sideWall), 8, 2.1, 0, -Math.PI / 2);
  plane(16, 0.14, new THREE.MeshBasicMaterial({ color: 0xff3d9a }), 0, 0.9, -5.97);

  // ceiling: tiles, beams, crown molding with glow strips, pendants, light panels
  const ceil = T.ceilingTexture(aniso);
  plane(16, 12, new THREE.MeshStandardMaterial({ map: ceil, bumpMap: ceil, bumpScale: 0.4, roughness: 0.95 }), 0, 4.2, 0, 0, Math.PI / 2);
  const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  [-4.5, 0, 4.5].forEach((z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 0.24), bm); b.position.set(0, 4.09, z); scene.add(b); });
  [-6, -2, 2, 6].forEach((x) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 12), bm); b.position.set(x, 4.09, 0); scene.add(b); });
  ([[16, 0.22, 0, -5.89, "#ff3d9a"], [16, 0.22, 0, 5.89, "#7c5cff"], [0.22, 12, -7.89, 0, "#12d68a"], [0.22, 12, 7.89, 0, "#12d68a"]] as const).forEach((a) => {
    box(a[0], 0.2, a[1], 0xffffff, a[2], 4.1, a[3]);
    const s = new THREE.Mesh(new THREE.BoxGeometry(a[0] > 1 ? a[0] : 0.05, 0.04, a[1] > 1 ? a[1] : 0.05), new THREE.MeshBasicMaterial({ color: a[4], toneMapped: false }));
    s.position.set(a[2], 3.97, a[3]);
    scene.add(s);
  });
  const pend = ["#ff3d9a", "#12d68a", "#7c5cff", "#ff9f1c", "#2ec4ff"];
  [-4.5, 4.5].forEach((z) => [-6, -3, 0, 3, 6].forEach((x, i) => {
    box(0.02, 0.8, 0.02, 0x1d1b3a, x, 3.8, z);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), new THREE.MeshBasicMaterial({ color: pend[i], toneMapped: false }));
    s.position.set(x, 3.35, z);
    scene.add(s);
  }));
  const glow = T.glowTexture();
  [-4, 0, 4].forEach((x) => [-3, 3].forEach((z) => {
    plane(2.4, 1, new THREE.MeshBasicMaterial({ color: 0xfff6dc, toneMapped: false }), x, 4.19, z, 0, Math.PI / 2);
    plane(3.6, 1.8, new THREE.MeshBasicMaterial({ map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), x, 4.18, z, 0, Math.PI / 2);
  }));
  plane(7.2, 1.1, new THREE.MeshBasicMaterial({ map: T.signTexture(SITE.name), transparent: true }), 0, 3.62, -5.95);

  // racks + checkout counter
  const occluders: THREE.Object3D[] = [], bounds: number[][] = [];
  const palette = [0xff3d9a, 0x12d68a, 0x7c5cff, 0xff9f1c, 0x2ec4ff, 0xffd23f];
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const peg = T.pegTexture();
  [-3, 3].forEach((cx) => {
    const pan = box(0.16, 3, 6, 0xffffff, cx, 1.5, 0, 0, 0.6);
    (pan.material as THREE.MeshStandardMaterial).map = peg;
    const base = box(1.3, 0.3, 6.1, 0x7c5cff, cx, 0.15, 0, 0.2, 0.4);
    occluders.push(pan, base);
    bounds.push([cx - 0.7, cx + 0.7, -3.1, 3.1]);
    [-1, 1].forEach((s) => [0.45, 0.85].forEach((y) => {
      box(0.55, 0.05, 6, 0xffffff, cx + s * 0.35, y, 0, 0.1, 0.5);
      for (let z = -2.8; z < 2.8; z += 0.5) {
        const h = 0.18 + rand() * 0.16;
        box(0.3, h, 0.3, palette[Math.floor(rand() * 6)], cx + s * (0.28 + rand() * 0.12), y + 0.025 + h / 2, z + rand() * 0.1, 0.1, 0.6);
      }
    }));
  });
  const counter = box(2.4, 1, 0.8, 0xff3d9a, 5.5, 0.5, 4.5, 0.2, 0.4);
  box(2.5, 0.08, 0.9, 0xffffff, 5.5, 1.04, 4.5);
  box(0.5, 0.35, 0.4, 0x1d1b3a, 5.9, 1.26, 4.5);
  occluders.push(counter);
  bounds.push([4.3, 6.7, 4.1, 4.9]);

  // product frames (positions come from lib/layout.ts)
  const clickable: THREE.Mesh[] = [];
  slots.forEach((s) => {
    const p = s.product;
    const g = new THREE.Group();
    g.position.set(s.x, s.y, s.z);
    g.rotation.y = s.ry;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2), new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.2 }));
    halo.position.z = -0.03;
    const img = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.25), new THREE.MeshBasicMaterial({ map: T.productTexture(p) }));
    img.position.z = 0.07;
    img.userData.product = p;
    g.add(halo, M(new THREE.BoxGeometry(1.28, 1.58, 0.1), p.color, 0, 0, 0, 0.6, 0.25), M(new THREE.BoxGeometry(1.12, 1.42, 0.12), 0xffffff, 0, 0, 0, 0, 0.8), img);
    scene.add(g);
    clickable.push(img);
  });

  // brightness
  const setBrightness = (v: number) => {
    r.toneMappingExposure = v / 100;
    const c = new THREE.Color(0xfdf6ff).multiplyScalar(v / 100);
    (scene.fog as THREE.Fog).color.copy(c);
    (scene.background as THREE.Color).copy(c);
  };

  // controls
  const keys: Record<string, boolean> = {};
  let active = false, paused = false, visible = false, yaw = 0, pitch = 0;
  let down: { x: number; y: number; m: number } | null = null;
  let hover: THREE.Mesh | null = null;
  const ray = new THREE.Raycaster();
  const ok = (x: number, z: number) => Math.abs(x) < 7.5 && Math.abs(z) < 5.5 && !bounds.some((b) => x > b[0] - 0.4 && x < b[1] + 0.4 && z > b[2] - 0.4 && z < b[3] + 0.4);

  const pick = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
    const h = ray.intersectObjects([...clickable, ...occluders])[0];
    return h && h.object.userData.product ? (h.object as THREE.Mesh) : null;
  };
  const onDown = (e: PointerEvent) => {
    if (!active) return;
    if (hover) { hover.parent!.scale.setScalar(1); hover = null; }
    down = { x: e.clientX, y: e.clientY, m: 0 };
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!active) return;
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      down.m += Math.abs(dx) + Math.abs(dy);
      yaw -= dx * 0.005;
      pitch = Math.max(-1.1, Math.min(1.1, pitch - dy * 0.005));
      down.x = e.clientX; down.y = e.clientY;
      return;
    }
    const o = pick(e);
    if (o !== hover) {
      hover?.parent!.scale.setScalar(1);
      hover = o;
      o?.parent!.scale.setScalar(1.06);
      canvas.style.cursor = o ? "pointer" : "";
    }
  };
  const onUp = (e: PointerEvent) => {
    if (!active || !down) return;
    const m = down.m;
    down = null;
    if (m < 8) { const o = pick(e); if (o) onPick(o.userData.product as Product); }
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!active || paused) return;
    keys[e.code] = true;
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent) => { keys[e.code] = false; };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  const ro = new ResizeObserver(() => {
    const b = canvas.parentElement!.getBoundingClientRect();
    if (!b.width) return;
    r.setSize(b.width, b.height, false);
    cam.aspect = b.width / b.height;
    cam.updateProjectionMatrix();
  });
  ro.observe(canvas.parentElement!);

  let raf = 0, last = performance.now();
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible) return;
    if (active && !paused) {
      const k = keys, sp = (k.ShiftLeft ? 5.5 : 3.2) * dt;
      yaw += ((k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0)) * 1.8 * dt;
      const f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0), s = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0);
      const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
      if (ok(cam.position.x + dx, cam.position.z)) cam.position.x += dx;
      if (ok(cam.position.x, cam.position.z + dz)) cam.position.z += dz;
    }
    cam.rotation.set(pitch, yaw, 0);
    r.render(scene, cam);
  };
  raf = requestAnimationFrame(tick);
  setBrightness(SITE.defaultBrightness);

  return {
    setActive(v) {
      active = v;
      if (!v) { Object.keys(keys).forEach((k) => (keys[k] = false)); down = null; }
      canvas.style.touchAction = v ? "none" : "pan-y";
      canvas.style.cursor = v ? "grab" : "";
    },
    setPaused: (v) => { paused = v; },
    setVisible: (v) => { visible = v; },
    setBrightness,
    setKey: (code, d) => { keys[code] = d; },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      disposeScene(scene);
      r.dispose();
    },
  };
}
