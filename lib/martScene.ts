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
  setStick(x: number, y: number): void; // joystick, each -1..1 (x right, y forward)
};

export function createMart(
  canvas: HTMLCanvasElement,
  slots: Slot[],
  onPick: (p: Product) => void,
  onCounter?: () => void,
): MartApi {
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

  scene.add(
    new THREE.HemisphereLight(0xffffff, 0xffd6f0, 0.8),
    new THREE.AmbientLight(0xffffff, 0.35),
  );
  [-4, 0, 4].forEach((x) =>
    [-3, 3].forEach((z) => {
      const l = new THREE.PointLight(0xfff1d6, 0.42, 13);
      l.position.set(x, 3.8, z);
      scene.add(l);
    }),
  );

  const plane = (
    w: number,
    h: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    ry = 0,
    rx = 0,
  ) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, 0);
    scene.add(o);
    return o;
  };
  const box = (
    w: number,
    h: number,
    d: number,
    c: THREE.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    m?: number,
    rr?: number,
  ) => {
    const o = M(new THREE.BoxGeometry(w, h, d), c, x, y, z, m, rr);
    scene.add(o);
    return o;
  };

  // floor, skirting, walls
  const wood = T.woodTexture(aniso);
  plane(
    16,
    12,
    new THREE.MeshPhysicalMaterial({
      map: wood,
      bumpMap: wood,
      bumpScale: 0.3,
      roughness: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
    0,
    0,
    0,
    0,
    -Math.PI / 2,
  );
  (
    [
      [16, 0.12, 0.06, 0, 0.06, -5.97],
      [16, 0.12, 0.06, 0, 0.06, 5.97],
      [0.06, 0.12, 12, -7.97, 0.06, 0],
      [0.06, 0.12, 12, 7.97, 0.06, 0],
    ] as const
  ).forEach((a) => box(a[0], a[1], a[2], 0xffffff, a[3], a[4], a[5]));
  const wb = (t: THREE.Texture) =>
    new THREE.MeshStandardMaterial({
      map: t,
      bumpMap: t,
      bumpScale: 0.5,
      roughness: 0.8,
    });
  const sideWall = T.wallTexture(12, "#d5fbe9", "rgba(18,160,110,.3)", 8);
  plane(16, 4.2, wb(T.fluteTexture(aniso)), 0, 2.1, -6);
  plane(
    16,
    4.2,
    wb(T.wallTexture(16, "#e6e0ff", "rgba(124,92,255,.3)", 8)),
    0,
    2.1,
    6,
    Math.PI,
  );
  plane(12, 4.2, wb(sideWall), -8, 2.1, 0, Math.PI / 2);
  plane(12, 4.2, wb(sideWall), 8, 2.1, 0, -Math.PI / 2);
  plane(
    16,
    0.14,
    new THREE.MeshBasicMaterial({ color: 0xff3d9a }),
    0,
    0.9,
    -5.97,
  );

  // ceiling: tiles, beams, crown molding with glow strips, pendants, light panels
  const ceil = T.ceilingTexture(aniso);
  plane(
    16,
    12,
    new THREE.MeshStandardMaterial({
      map: ceil,
      bumpMap: ceil,
      bumpScale: 0.4,
      roughness: 0.95,
    }),
    0,
    4.2,
    0,
    0,
    Math.PI / 2,
  );
  const bm = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.6,
  });
  [-4.5, 0, 4.5].forEach((z) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 0.24), bm);
    b.position.set(0, 4.09, z);
    scene.add(b);
  });
  [-6, -2, 2, 6].forEach((x) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 12), bm);
    b.position.set(x, 4.09, 0);
    scene.add(b);
  });
  (
    [
      [16, 0.22, 0, -5.89, "#ff3d9a"],
      [16, 0.22, 0, 5.89, "#7c5cff"],
      [0.22, 12, -7.89, 0, "#12d68a"],
      [0.22, 12, 7.89, 0, "#12d68a"],
    ] as const
  ).forEach((a) => {
    box(a[0], 0.2, a[1], 0xffffff, a[2], 4.1, a[3]);
    const s = new THREE.Mesh(
      new THREE.BoxGeometry(
        a[0] > 1 ? a[0] : 0.05,
        0.04,
        a[1] > 1 ? a[1] : 0.05,
      ),
      new THREE.MeshBasicMaterial({ color: a[4], toneMapped: false }),
    );
    s.position.set(a[2], 3.97, a[3]);
    scene.add(s);
  });
  const pend = ["#ff3d9a", "#12d68a", "#7c5cff", "#ff9f1c", "#2ec4ff"];
  [-4.5, 4.5].forEach((z) =>
    [-6, -3, 0, 3, 6].forEach((x, i) => {
      box(0.02, 0.8, 0.02, 0x1d1b3a, x, 3.8, z);
      const s = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 20, 16),
        new THREE.MeshBasicMaterial({ color: pend[i], toneMapped: false }),
      );
      s.position.set(x, 3.35, z);
      scene.add(s);
    }),
  );
  const glow = T.glowTexture();
  [-4, 0, 4].forEach((x) =>
    [-3, 3].forEach((z) => {
      plane(
        2.4,
        1,
        new THREE.MeshBasicMaterial({ color: 0xfff6dc, toneMapped: false }),
        x,
        4.19,
        z,
        0,
        Math.PI / 2,
      );
      plane(
        3.6,
        1.8,
        new THREE.MeshBasicMaterial({
          map: glow,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        }),
        x,
        4.18,
        z,
        0,
        Math.PI / 2,
      );
    }),
  );
    const SIGN_Y = 3.5;
  plane(
    7.2,
    1.1,
    new THREE.MeshBasicMaterial({
      map: T.signTexture(SITE.name),
      transparent: true,
      toneMapped: false,
      fog: false,
    }),
    0,
    SIGN_Y,
    -5.95,
  );
  const signGlow = new THREE.MeshBasicMaterial({
    map: T.signGlowTexture(),
    color: 0xff3d9a,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    fog: false,
  });
  plane(9.0, 1.2, signGlow, 0, SIGN_Y, -5.96);

  // racks + checkout counter
  const occluders: THREE.Object3D[] = [],
    bounds: number[][] = [];
  const boxMats = [
    "#ff3d9a",
    "#12d68a",
    "#7c5cff",
    "#ff9f1c",
    "#2ec4ff",
    "#ffd23f",
  ].map(
    (c, i) =>
      new THREE.MeshStandardMaterial({
        map: T.boxTexture(c, i),
        roughness: 0.6,
      }),
  );
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const peg = T.pegTexture();
  [-3, 3].forEach((cx) => {
    const pan = box(0.16, 3, 6, 0xffffff, cx, 1.5, 0, 0, 0.6);
    (pan.material as THREE.MeshStandardMaterial).map = peg;
    const base = box(1.3, 0.3, 6.1, 0x7c5cff, cx, 0.15, 0, 0.2, 0.4);
    occluders.push(pan, base);
    bounds.push([cx - 0.7, cx + 0.7, -3.1, 3.1]);
    [-1, 1].forEach((s) =>
      [0.45, 0.85].forEach((y) => {
        box(0.55, 0.05, 6, 0xffffff, cx + s * 0.35, y, 0, 0.1, 0.5);
        for (let z = -2.8; z < 2.8; z += 0.5) {
          const h = 0.18 + rand() * 0.16;
          const bx = new THREE.Mesh(
            new THREE.BoxGeometry(
              0.26 + rand() * 0.08,
              h,
              0.26 + rand() * 0.08,
            ),
            boxMats[Math.floor(rand() * 6)],
          );
          bx.position.set(
            cx + s * (0.28 + rand() * 0.12),
            y + 0.025 + h / 2,
            z + rand() * 0.1,
          );
          bx.rotation.y = (rand() - 0.5) * 0.35;
          scene.add(bx);
        }
      }),
    );
  });
  // ---- checkout counter (clickable) ----
  const counter = new THREE.Group();
  counter.position.set(5.5, 0, 4.5);
  scene.add(counter);
  const counterMeshes: THREE.Mesh[] = [];
  const std = (c: THREE.ColorRepresentation, m = 0.2, rr = 0.5) =>
    new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: rr });
  const part = (
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    counter.add(o);
    return o;
  };
  const slats = T.fluteTexture(aniso).clone();
  slats.repeat.set(3, 1);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: slats,
    roughness: 0.55,
  });
  const topWood = wood.clone();
  topWood.repeat.set(1.4, 0.5);
  const topMat = new THREE.MeshPhysicalMaterial({
    map: topWood,
    roughness: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });
  const dark = std(0x1d1b3a, 0.3, 0.45),
    chrome = std(0xdfe1ec, 1, 0.2);
  part(2.6, 0.98, 0.9, bodyMat, 0, 0.49, 0); // cabinet
  part(2.64, 0.08, 0.94, dark, 0, 0.04, 0); // kick plate
  part(2.76, 0.06, 1.04, topMat, 0, 1.01, 0); // wooden top
  part(1.5, 0.03, 0.62, std(0x24222f, 0, 0.9), -0.55, 1.055, -0.06); // conveyor belt
  part(1.5, 0.05, 0.04, chrome, -0.55, 1.075, -0.4);
  part(1.5, 0.05, 0.04, chrome, -0.55, 1.075, 0.28);
  part(0.05, 0.17, 0.5, std(0xff3d9a), 0.3, 1.11, -0.05); // divider bar
  [
    [-0.95, 0],
    [-0.55, 1],
    [-0.2, 2],
  ].forEach(([x, i]) => {
    const it = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.2, 0.2),
      boxMats[i],
    );
    it.position.set(x, 1.17, -0.06);
    it.rotation.y = x * 0.6;
    counter.add(it);
  });
  const screenTex = T.canvasTex(256, 160, (x, w, h) => {
    x.fillStyle = "#14121d";
    x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#ff3d9a");
    g.addColorStop(1, "#7c5cff");
    x.fillStyle = g;
    x.fillRect(0, 0, w, 38);
    x.fillStyle = "#fff";
    x.font = "700 22px Sora,sans-serif";
    x.textBaseline = "middle";
    x.fillText("CHECKOUT", 14, 20);
    x.fillStyle = "rgba(255,255,255,.55)";
    x.font = "500 15px Sora,sans-serif";
    x.fillText("Tap to pay or ask the cashier", 14, 76);
    x.fillStyle = "#12d68a";
    x.beginPath();
    x.roundRect(14, 100, 228, 40, 12);
    x.fill();
    x.fillStyle = "#08261b";
    x.font = "700 18px Sora,sans-serif";
    x.textAlign = "center";
    x.fillText("READY", w / 2, 121);
  });
  part(0.08, 0.2, 0.08, dark, 1.0, 1.16, 0.05); // terminal stand
  part(0.5, 0.05, 0.38, dark, 1.0, 1.065, 0.05);
  part(0.54, 0.38, 0.04, dark, 1.0, 1.36, 0.03);
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.3),
    new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
  );
  scr.position.set(1.0, 1.36, 0);
  scr.rotation.y = Math.PI;
  counter.add(scr);
  part(0.17, 0.05, 0.24, dark, 0.55, 1.065, -0.32); // card reader
  part(
    0.1,
    0.006,
    0.07,
    new THREE.MeshBasicMaterial({ color: 0x12d68a, toneMapped: false }),
    0.55,
    1.093,
    -0.33,
  );
  part(0.24, 0.14, 0.26, std(0xf4f1ff, 0, 0.6), 1.15, 1.11, 0.3); // receipt printer
  part(0.1, 0.12, 0.01, std(0xffffff, 0, 0.9), 1.15, 1.24, 0.3);
  const signTex = T.canvasTex(512, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#ff3d9a");
    g.addColorStop(1, "#7c5cff");
    x.fillStyle = g;
    x.beginPath();
    x.roundRect(0, 0, w, h, 26);
    x.fill();
    x.fillStyle = "#fff";
    x.font = "800 66px Sora,sans-serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText("CHECKOUT", w / 2, h / 2 + 4);
  });
  const hang = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.4),
    new THREE.MeshBasicMaterial({
      map: signTex,
      toneMapped: false,
      transparent: true,
    }),
  );
  hang.position.set(0, 2.85, 0);
  hang.rotation.y = Math.PI;
  counter.add(hang);
  [-0.65, 0.65].forEach((x) => part(0.015, 1, 0.015, dark, x, 3.55, 0));
  counter.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.userData.counter = true;
      counterMeshes.push(o as THREE.Mesh);
    }
  });
  bounds.push([4.3, 6.7, 4.1, 4.9]);

  // ---- decorations ----
  const leafCols = ["#2f9e5b", "#3fbf72", "#1f8a4c"];
  const plant = (x: number, z: number, sc: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 * sc, 0.2 * sc, 0.5 * sc, 24),
      std(0xffffff, 0, 0.35),
    );
    pot.position.y = 0.25 * sc;
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.28 * sc, 0.025 * sc, 8, 24),
      std(0xff3d9a, 0.1, 0.4),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.5 * sc;
    g.add(pot, rim);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283;
      const leaf = new THREE.Mesh(
        new THREE.IcosahedronGeometry((0.2 + (i % 3) * 0.05) * sc, 0),
        new THREE.MeshStandardMaterial({
          color: leafCols[i % 3],
          roughness: 0.8,
          flatShading: true,
        }),
      );
      leaf.position.set(
        Math.cos(a) * 0.2 * sc,
        (0.8 + (i % 4) * 0.2) * sc,
        Math.sin(a) * 0.2 * sc,
      );
      g.add(leaf);
    }
    scene.add(g);
    bounds.push([x - 0.45, x + 0.45, z - 0.45, z + 0.45]);
  };
  [
    [-7.2, -5.2, 1.3],
    [7.2, -5.2, 1.3],
    [-7.2, 5.2, 1.3],
    [-3, 3.9, 0.9],
    [3, 3.9, 0.9],
  ].forEach(([x, z, sc]) => plant(x, z, sc));
  plane(
    2.6,
    7.4,
    new THREE.MeshStandardMaterial({
      map: T.rugTexture(aniso),
      roughness: 0.95,
    }),
    0,
    0.012,
    0,
    0,
    -Math.PI / 2,
  ); // runner rug
  plane(
    1.8,
    0.9,
    new THREE.MeshStandardMaterial({
      roughness: 0.95,
      map: T.canvasTex(256, 128, (x, w, h) => {
        x.fillStyle = "#1d1b3a";
        x.fillRect(0, 0, w, h);
        x.strokeStyle = "#ff3d9a";
        x.lineWidth = 5;
        x.strokeRect(8, 8, w - 16, h - 16);
        x.fillStyle = "#fff";
        x.font = "800 42px Sora,sans-serif";
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText("WELCOME", w / 2, h / 2 + 2);
      }),
    }),
    0,
    0.012,
    5.35,
    0,
    -Math.PI / 2,
  ); // doormat
  plane(
    0.8,
    0.8,
    new THREE.MeshStandardMaterial({
      roughness: 0.5,
      map: T.canvasTex(256, 256, (x, w) => {
        x.fillStyle = "#fff";
        x.beginPath();
        x.arc(w / 2, w / 2, w / 2 - 4, 0, 7);
        x.fill();
        x.strokeStyle = "#1d1b3a";
        x.lineWidth = 10;
        x.stroke();
        x.lineCap = "round";
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.283;
          x.lineWidth = i % 3 ? 3 : 6;
          x.beginPath();
          x.moveTo(w / 2 + Math.sin(a) * 100, w / 2 - Math.cos(a) * 100);
          x.lineTo(w / 2 + Math.sin(a) * 112, w / 2 - Math.cos(a) * 112);
          x.stroke();
        }
        x.strokeStyle = "#1d1b3a";
        x.lineWidth = 8;
        x.beginPath();
        x.moveTo(w / 2, w / 2);
        x.lineTo(w / 2 - 38, w / 2 - 42);
        x.stroke();
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(w / 2, w / 2);
        x.lineTo(w / 2 + 60, w / 2 - 28);
        x.stroke();
        x.fillStyle = "#ff3d9a";
        x.beginPath();
        x.arc(w / 2, w / 2, 9, 0, 7);
        x.fill();
      }),
    }),
    0,
    3.5,
    5.94,
    Math.PI,
  ); // wall clock
  [0xff3d9a, 0x12d68a, 0x7c5cff].forEach((c, i) => {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.22, 0.2, 20),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }),
    );
    b.position.set(-6.4, 0.1 + i * 0.12, 5.1);
    scene.add(b);
  }); // stacked baskets

  // product frames (positions come from lib/layout.ts)
  const clickable: THREE.Mesh[] = [];
  const haloTex = T.haloTexture();
  const halos: THREE.MeshBasicMaterial[] = [];
  slots.forEach((s) => {
    const p = s.product;
    const g = new THREE.Group();
    g.position.set(s.x, s.y, s.z);
    g.rotation.y = s.ry;
  const haloMat = new THREE.MeshBasicMaterial({
  map: haloTex, color: p.color, transparent: true, opacity: 0.6,
  depthWrite: false, toneMapped: false,
});
halos.push(haloMat);
const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.6), haloMat);
halo.position.z = 0.04; // in front of the wall/panel, just behind the frame's front face
halo.renderOrder = 1;
    const img = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1.25),
      new THREE.MeshBasicMaterial({
        map: T.productTexture(p),
        toneMapped: false,
      }),
    );
    img.position.z = 0.07;
    img.userData.product = p;
    g.add(
      halo,
      M(new THREE.BoxGeometry(1.28, 1.58, 0.1), p.color, 0, 0, 0, 0.6, 0.25),
      M(new THREE.BoxGeometry(1.12, 1.42, 0.12), 0xffffff, 0, 0, 0, 0, 0.8),
      img,
    );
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
  let active = false,
    paused = false,
    visible = false,
    yaw = 0,
    pitch = 0;
  let down: { x: number; y: number; m: number } | null = null;
  let hover: THREE.Mesh | null = null;
  let overCounter = false;
  let stickX = 0,
    stickY = 0;
  const ray = new THREE.Raycaster();
  const ok = (x: number, z: number) =>
    Math.abs(x) < 7.5 &&
    Math.abs(z) < 5.5 &&
    !bounds.some(
      (b) =>
        x > b[0] - 0.4 && x < b[1] + 0.4 && z > b[2] - 0.4 && z < b[3] + 0.4,
    );

  const hit = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        -((e.clientY - b.top) / b.height) * 2 + 1,
      ),
      cam,
    );
    const h = ray.intersectObjects([
      ...clickable,
      ...counterMeshes,
      ...occluders,
    ])[0];
    return h && (h.object.userData.product || h.object.userData.counter)
      ? h.object
      : null;
  };
  const setCounterGlow = (on: boolean) => {
    overCounter = on;
    bodyMat.emissive.setHex(on ? 0x3a1224 : 0x000000);
  };
  const onDown = (e: PointerEvent) => {
    if (!active) return;
    if (hover) {
      hover.parent!.scale.setScalar(1);
      hover = null;
    }
    if (overCounter) setCounterGlow(false);
    down = { x: e.clientX, y: e.clientY, m: 0 };
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!active) return;
    if (down) {
      const dx = e.clientX - down.x,
        dy = e.clientY - down.y;
      down.m += Math.abs(dx) + Math.abs(dy);
      yaw -= dx * 0.005;
      pitch = Math.max(-1.1, Math.min(1.1, pitch - dy * 0.005));
      down.x = e.clientX;
      down.y = e.clientY;
      return;
    }
    const h = hit(e);
    const o = h && h.userData.product ? (h as THREE.Mesh) : null;
    const c = !!h && !!h.userData.counter;
    if (o !== hover) {
      hover?.parent!.scale.setScalar(1);
      hover = o;
      o?.parent!.scale.setScalar(1.06);
    }
    if (c !== overCounter) setCounterGlow(c);
    canvas.style.cursor = o || c ? "pointer" : "";
  };
  const onUp = (e: PointerEvent) => {
    if (!active || !down) return;
    const m = down.m;
    down = null;
    if (m < 8) {
      const h = hit(e);
      if (h?.userData.product) onPick(h.userData.product as Product);
      else if (h?.userData.counter) onCounter?.();
    }
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!active || paused) return;
    keys[e.code] = true;
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    keys[e.code] = false;
  };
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

  let raf = 0,
    last = performance.now();
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible) return;
    if (active && !paused) {
      const k = keys,
        sp = (k.ShiftLeft ? 5.5 : 3.2) * dt;
      yaw += ((k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0)) * 1.8 * dt;
      const f = Math.max(
          -1,
          Math.min(
            1,
            (k.KeyW || k.ArrowUp ? 1 : 0) -
              (k.KeyS || k.ArrowDown ? 1 : 0) +
              stickY,
          ),
        ),
        s = Math.max(
          -1,
          Math.min(1, (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + stickX),
        );
      const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp,
        dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
      if (ok(cam.position.x + dx, cam.position.z)) cam.position.x += dx;
      if (ok(cam.position.x, cam.position.z + dz)) cam.position.z += dz;
    }
    halos.forEach((m, i) => { m.opacity = 0.5 + Math.sin(now / 700 + i * 1.3) * 0.12; });
    signGlow.opacity = 0.6 + Math.sin(now / 600) * 0.15;
    cam.rotation.set(pitch, yaw, 0);
    r.render(scene, cam);
  };
  raf = requestAnimationFrame(tick);
  setBrightness(SITE.defaultBrightness);

  return {
    setActive(v) {
      active = v;
      if (!v) {
        Object.keys(keys).forEach((k) => (keys[k] = false));
        down = null;
        stickX = stickY = 0;
      }
      canvas.style.touchAction = v ? "none" : "pan-y";
      canvas.style.cursor = v ? "grab" : "";
    },
    setStick: (x, y) => {
      stickX = x;
      stickY = y;
    },
    setPaused: (v) => {
      paused = v;
    },
    setVisible: (v) => {
      visible = v;
    },
    setBrightness,
    setKey: (code, d) => {
      keys[code] = d;
    },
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
