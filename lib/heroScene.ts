import "./three-config";
import * as THREE from "three";
import type { Product } from "@/data/products";
import { MODEL_TYPES, PM, buildModel, mkTex } from "./models";
import { createFluid } from "./fluid";
import { disposeScene } from "./dispose";

export type HeroApi = { next(): void; prev(): void; goTo(i: number): void; spin(): void; setVisible(v: boolean): void; dispose(): void };
type Opts = {
  home: HTMLElement; // the hero <section> (gets --px / --py for the parallax word)
  items: Product[];
  onSelect: (i: number) => void; // the product in front changed
  onOpen: (p: Product) => void; // user clicked the product that is already in front
  blocked: () => boolean; // true while the mart / a modal owns the keyboard
};

export function createHero(canvas: HTMLCanvasElement, fluidCanvas: HTMLCanvasElement, o: Opts): HeroApi {
  const { home, items } = o;
  const n = items.length;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;

  const hr = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  hr.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  hr.outputColorSpace = THREE.LinearSRGBColorSpace;
  hr.useLegacyLights = true;
  const hs = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  cam.position.set(0, 2.4, 12);
  cam.lookAt(0, -0.2, 0);
  hs.add(new THREE.HemisphereLight(0xffffff, 0xffc2e6, 0.35));
  const dl = new THREE.DirectionalLight(0xffffff, 1.2);
  dl.position.set(4, 8, 7);
  hs.add(dl);
  const pl = new THREE.PointLight(0xff3d9a, 0.8, 20);
  pl.position.set(-5, 2, 4);
  const pl2 = new THREE.PointLight(0x12d68a, 0.8, 20);
  pl2.position.set(5, 2, 4);
  hs.add(pl, pl2);

  // soft studio reflections for the glossy products
  const pm = new THREE.PMREMGenerator(hr), es = new THREE.Scene();
  es.background = new THREE.Color(0.2, 0.2, 0.27);
  const sb = (w: number, h: number, x: number, y: number, z: number, col: string, k: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    es.add(m);
  };
  sb(6, 3.5, -8, 9, 8, "#ffffff", 2.2); sb(1.6, 9, 13, 2, 5, "#ffffff", 1.8); sb(4, 2.2, -12, -1, 6, "#ff3d9a", 1.4);
  sb(4, 2.2, 12, 0, -6, "#12d68a", 1.4); sb(5, 1.6, 0, 12, -4, "#2ec4ff", 1.2);
  const envRT = pm.fromScene(es, 0.03);
  hs.environment = envRT.texture;
  disposeScene(es);

  const step = (Math.PI * 2) / n, R = Math.min(4.2, Math.max(2.8, n * 0.6));
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(R + 1.4, R + 1.4, 0.12, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.2 }));
  plat.position.y = -1.2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 1.4, 0.05, 8, 100), new THREE.MeshBasicMaterial({ color: 0xff3d9a }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.14;
  hs.add(plat, ring);

  const SHT = mkTex(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(20,10,50,.85)"); g.addColorStop(0.5, "rgba(20,10,50,.3)"); g.addColorStop(1, "rgba(20,10,50,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  });
  const nodes = items.map((p, i) => {
    const it = new THREE.Group(), m = buildModel(p.model ?? MODEL_TYPES[i % MODEL_TYPES.length], p.color);
    m.scale.setScalar(1.45);
    const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.1, 64), PM(p.color, { roughness: 0.22, clearcoat: 1 }));
    pd.position.y = -1.1;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: SHT, transparent: true, depthWrite: false, opacity: 0.6 }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = -1.04;
    it.add(m, pd, sh);
    hs.add(it);
    return { it, m };
  });

  // sparkles + glow under the front product
  const NP = 220, pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3);
  const pal5 = ["#ff3d9a", "#12d68a", "#7c5cff", "#2ec4ff", "#ffb02e"].map((c) => new THREE.Color(c));
  for (let i = 0; i < NP; i++) {
    const a = Math.random() * 6.283, r = R * (0.7 + Math.random() * 1.1), c = pal5[i % 5];
    pp.set([Math.cos(a) * r, -1 + Math.random() * 3.6, Math.sin(a) * r], i * 3);
    pc.set([c.r, c.g, c.b], i * 3);
  }
  pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  pg.setAttribute("color", new THREE.BufferAttribute(pc, 3));
  const dot = mkTex(32, 32, (x) => { x.fillStyle = "#fff"; x.beginPath(); x.arc(16, 16, 14, 0, 7); x.fill(); });
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, map: dot }));
  hs.add(pts);
  const glowTex = mkTex(256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.5, "rgba(255,255,255,.3)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  });
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ color: 0xff3d9a, transparent: true, depthWrite: false, map: glowTex }));
  gl.rotation.x = -Math.PI / 2;
  gl.position.set(0, -1.12, R);
  hs.add(gl);

  // carousel state
  let rot = 0, target = 0, drag = false, lx = 0, vel = 0, idle = 0, cur = -1, visible = true;
  const goTo = (i: number) => {
    const k = Math.round(-target / step);
    let d = (((i - k) % n) + n) % n;
    if (d > n / 2) d -= n;
    target -= d * step;
    idle = 0;
    fx.burst = 1;
  };
  const mv = (d: number) => { target -= d * step; idle = 0; fx.burst = 1; };

  // fluid + fx state
  const fluid = createFluid(fluidCanvas);
  const PAL = ["#ff3d9a", "#7c5cff", "#2ec4ff", "#12d68a"].map((c) => new THREE.Color(c));
  const fx = { t: 0, pr: 0, sv: 0, burst: 0, amb: 0, seed: 1, acc: new THREE.Color("#ff3d9a"), tc: new THREE.Color("#ff3d9a"),
    pp: items.map(() => ({ x: 0, y: 0, ok: 0 })), pc: items.map((p) => new THREE.Color(p.color)) };
  const pt = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, v: 0, in: false };
  const pv = new THREE.Vector3();
  const cl = (v: number) => Math.max(-400, Math.min(400, v));
  const dc = (c: THREE.Color, k: number) => c.clone().multiplyScalar(k);
  const SIM = 128;

  const heroFx = (t: number, dt: number) => {
    const k = Math.min(1, dt * 8), ox = pt.x, oy = pt.y, fd = Math.min(dt, 0.033), ar = fluid.aspect;
    pt.x += (pt.tx - pt.x) * k;
    pt.y += (pt.ty - pt.y) * k;
    pt.v += (Math.min(Math.hypot(pt.x - ox, pt.y - oy) / Math.max(dt, 0.001), 3) - pt.v) * Math.min(1, dt * 6);
    const sp = Math.abs((rot - fx.pr) / Math.max(dt, 0.001));
    fx.pr = rot;
    fx.sv += (sp - fx.sv) * Math.min(1, dt * 6);
    fx.t += dt;
    fx.acc.lerp(fx.tc, Math.min(1, dt * 3));
    const mix = () => fx.acc.clone().lerp(PAL[(Math.random() * 4) | 0], 0.45);

    if (fx.seed) {
      fx.seed = 0;
      for (let i = 0; i < 6; i++) fluid.splat(0.15 + i * 0.14, 0.3 + Math.random() * 0.3, (Math.random() - 0.5) * 160, (Math.random() - 0.5) * 160, dc(PAL[i % 4], 0.4), 0.016);
    }
    if (pt.in && pt.v > 0.04) fluid.splat(pt.x, pt.y, cl(((pt.x - ox) / fd) * SIM * 0.9), cl(((pt.y - oy) / fd) * SIM * 0.9), dc(mix(), 0.3), 0.006);

    const hb = canvas.getBoundingClientRect(), mb = home.getBoundingClientRect();
    nodes.forEach(({ it }, i) => {
      pv.copy(it.position);
      pv.y += 0.3;
      pv.project(cam);
      const x = (hb.left + ((pv.x + 1) / 2) * hb.width - mb.left) / mb.width;
      const y = 1 - (hb.top + ((1 - pv.y) / 2) * hb.height - mb.top) / mb.height;
      const p = fx.pp[i];
      if (p.ok && sp > 0.2 && Math.cos(i * step + rot) > -0.3)
        fluid.splat(x, y, cl(((x - p.x) / fd) * SIM * 0.6), cl(((y - p.y) / fd) * SIM * 0.6), dc(fx.pc[i], Math.min(0.32, 0.1 + sp * 0.025)), 0.008);
      p.x = x; p.y = y; p.ok = 1;
    });
    if (fx.burst) {
      fx.burst = 0;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283;
        fluid.splat(0.5 + ((Math.cos(a) * 0.08) / ar) * 1.6, 0.45 + Math.sin(a) * 0.1, Math.cos(a) * 260, Math.sin(a) * 260, dc(fx.acc, 0.42), 0.009);
      }
    }
    fx.amb -= dt;
    if (fx.amb < 0) {
      fx.amb = 2 + Math.random() * 1.5;
      fluid.splat(0.1 + Math.random() * 0.8, 0.15 + Math.random() * 0.6, (Math.random() - 0.5) * 140, (Math.random() - 0.5) * 140, dc(PAL[(Math.random() * 4) | 0], 0.26), 0.014);
    }
    fluid.step(fd, fx.t);

    cam.position.x += ((pt.x - 0.5) * 2 - cam.position.x) * Math.min(1, dt * 3);
    cam.position.y += (2.4 + (pt.y - 0.5) * 0.9 - cam.position.y) * Math.min(1, dt * 3);
    cam.lookAt(0, -0.2, 0);
    (ring.material as THREE.MeshBasicMaterial).color.lerp(fx.acc, 0.08);
    (gl.material as THREE.MeshBasicMaterial).color.lerp(fx.acc, 0.08);
    (gl.material as THREE.MeshBasicMaterial).opacity = 0.7 + Math.sin(t * 2) * 0.1;
    pl.color.lerp(fx.acc, 0.05);
    pts.rotation.y += dt * (0.05 + fx.sv * 0.12) * (reduced ? 0.2 : 1);
    pts.position.y = Math.sin(t * 0.5) * 0.12;
    home.style.setProperty("--px", (pt.x - 0.5).toFixed(3));
    home.style.setProperty("--py", (pt.y - 0.5).toFixed(3));
  };

  // input
  const onDown = (e: PointerEvent) => { drag = true; lx = e.clientX; vel = 0; hd = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); };
  const onMove = (e: PointerEvent) => { if (!drag) return; const d = e.clientX - lx; rot += d * 0.009; target = rot; vel = d * 0.009; lx = e.clientX; };
  const rel = () => { if (!drag) return; drag = false; target = Math.round((rot + vel * 14) / step) * step; idle = 0; };
  let hd: { x: number; y: number } | null = null;
  const rc = new THREE.Raycaster(), mp = new THREE.Vector2();
  const onUp = (e: PointerEvent) => {
    rel();
    if (!hd) return;
    const moved = Math.hypot(e.clientX - hd.x, e.clientY - hd.y);
    hd = null;
    if (moved > 6) return;
    const b = canvas.getBoundingClientRect();
    mp.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    rc.setFromCamera(mp, cam);
    const hit = rc.intersectObjects(nodes.map((x) => x.it), true)[0];
    if (!hit) return;
    let ob: THREE.Object3D | null = hit.object;
    while (ob && !nodes.some((x) => x.it === ob)) ob = ob.parent;
    const i = nodes.findIndex((x) => x.it === ob);
    if (i < 0) return;
    fx.burst = 1;
    if (i === cur) o.onOpen(items[i]);
    else goTo(i);
  };
  const onKey = (e: KeyboardEvent) => {
    if (!visible || o.blocked() || (e.target as HTMLElement | null)?.matches?.("input,textarea")) return;
    if (e.code === "ArrowRight") mv(1);
    if (e.code === "ArrowLeft") mv(-1);
  };
  const onHomeMove = (e: PointerEvent) => {
    const b = home.getBoundingClientRect();
    pt.tx = (e.clientX - b.left) / b.width;
    pt.ty = 1 - (e.clientY - b.top) / b.height;
    pt.in = true;
  };
  const onHomeLeave = () => { pt.in = false; };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", rel);
  home.addEventListener("pointermove", onHomeMove);
  home.addEventListener("pointerleave", onHomeLeave);
  window.addEventListener("keydown", onKey);

  const rz = new ResizeObserver(() => {
    const b = canvas.parentElement!.getBoundingClientRect();
    if (b.width) {
      hr.setSize(b.width, b.height, false);
      cam.aspect = b.width / b.height;
      cam.updateProjectionMatrix();
      cam.position.z = cam.aspect < 1 ? 14.5 : cam.aspect > 1.5 ? 12.2 : 13;
    }
    const h = home.getBoundingClientRect();
    fluid.resize(h.width, h.height);
  });
  rz.observe(canvas.parentElement!);
  rz.observe(home);

  let raf = 0, last = performance.now();
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05), t = now / 1000;
    last = now;
    if (!visible) return;
    if (!drag) { rot += (target - rot) * 0.08; idle++; if (idle > 300) { target -= step; idle = 0; } } else idle = 0;
    nodes.forEach(({ it, m }, i) => {
      const a = i * step + rot;
      it.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
      it.scale.setScalar(0.7 + 0.3 * Math.pow(Math.max(0, Math.cos(a)), 2));
      m.rotation.y = t * 0.8 + i;
      m.position.y = Math.sin(t * 1.6 + i) * 0.1;
    });
    ring.rotation.z = rot;
    const ix = ((Math.round(-rot / step) % n) + n) % n;
    if (ix !== cur) { cur = ix; fx.tc.set(items[ix].color); fx.burst = 1; o.onSelect(ix); }
    heroFx(t, dt);
    hr.render(hs, cam);
  };
  raf = requestAnimationFrame(tick);

  return {
    next: () => mv(1),
    prev: () => mv(-1),
    goTo,
    spin: () => { target -= step * n; idle = 0; },
    setVisible: (v) => { visible = v; },
    dispose() {
      cancelAnimationFrame(raf);
      rz.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", rel);
      home.removeEventListener("pointermove", onHomeMove);
      home.removeEventListener("pointerleave", onHomeLeave);
      window.removeEventListener("keydown", onKey);
      fluid.dispose();
      disposeScene(hs);
      envRT.dispose();
      pm.dispose();
      hr.dispose();
    },
  };
}
