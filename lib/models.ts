import * as THREE from "three";
import type { ModelType } from "@/data/products";

export const MODEL_TYPES: ModelType[] = ["headphones", "bottle", "watch", "lamp", "gift", "speaker"];

/** Basic standard-material mesh helper (used by the mart scene). */
export const mesh = (g: THREE.BufferGeometry, c: THREE.ColorRepresentation, x = 0, y = 0, z = 0, m = 0.2, r = 0.4) => {
  const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }));
  o.position.set(x, y, z);
  return o;
};

export const mkTex = (w: number, h: number, f: (x: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  f(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
};

export const PM = (c: THREE.ColorRepresentation, o?: THREE.MeshPhysicalMaterialParameters) =>
  new THREE.MeshPhysicalMaterial({ color: c, metalness: 0, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.14, envMapIntensity: 0.55, ...o });

/** Rounded, bevelled slab. */
const RR = (w: number, h: number, r: number, d: number, b: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 16 });
  g.translate(0, 0, -d / 2);
  return g;
};

/** Detailed procedural product shapes for the hero carousel. */
export function buildModel(t: ModelType, c: string) {
  const g = new THREE.Group();
  const V = THREE.Vector3, W = 0xffffff, K = 0x1d1b3a, DS = THREE.DoubleSide;
  const CY = THREE.CylinderGeometry, TO = THREE.TorusGeometry, SP = THREE.SphereGeometry, BX = THREE.BoxGeometry;
  const me = (ge: THREE.BufferGeometry, mt: THREE.Material) => new THREE.Mesh(ge, mt);
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };
  const LA = (a: number[][]) => new THREE.LatheGeometry(a.map((p) => new THREE.Vector2(p[0], p[1])), 64);
  const SG = (a: THREE.Vector3, b: THREE.Vector3, r: number, mt: THREE.Material) => {
    const d = new V().subVectors(b, a), L = d.length(), m = me(new CY(r, r, L, 20), mt);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize());
    return m;
  };
  const mc = PM(c), mw = PM(W, { roughness: 0.28 }), mk = PM(K, { roughness: 0.5, clearcoat: 0.4 });
  const mm = PM(0xdfe1ec, { metalness: 1, roughness: 0.18, clearcoat: 0 }), rub = PM(0x15131f, { roughness: 0.88, clearcoat: 0 });

  if (t === "headphones") {
    add(me(new TO(0.64, 0.055, 20, 80, Math.PI), mc), 0, -0.1, 0);
    const pad = add(me(new TO(0.585, 0.045, 16, 80, Math.PI * 0.7), rub), 0, -0.1, 0);
    pad.rotation.z = Math.PI * 0.15;
    [-1, 1].forEach((s) => {
      const cup = add(me(new CY(0.27, 0.25, 0.2, 56), mc), s * 0.64, -0.1, 0);
      cup.rotation.z = (s * Math.PI) / 2;
      add(me(new CY(0.2, 0.2, 0.03, 56), mm), s * 0.745, -0.1, 0).rotation.z = Math.PI / 2;
      add(me(new TO(0.2, 0.085, 24, 48), rub), s * 0.52, -0.1, 0).rotation.y = Math.PI / 2;
      add(me(new TO(0.265, 0.018, 12, 56), mm), s * 0.735, -0.1, 0).rotation.y = Math.PI / 2;
      add(me(new SP(0.055, 20, 14), mm), s * 0.64, 0.16, 0);
    });
  }
  if (t === "bottle") {
    add(me(LA([[0, -0.62], [0.3, -0.62], [0.36, -0.55], [0.36, 0.3], [0.32, 0.45], [0.19, 0.56], [0.18, 0.68]]), PM(c, { side: DS })));
    add(me(new CY(0.364, 0.364, 0.34, 64, 1, true), PM(W, { roughness: 0.6, clearcoat: 0.3, side: DS })), 0, -0.1, 0);
    add(me(new TO(0.2, 0.025, 12, 48), mm), 0, 0.68, 0).rotation.x = Math.PI / 2;
    add(me(new CY(0.2, 0.2, 0.24, 48), rub), 0, 0.8, 0);
    add(me(new TO(0.12, 0.03, 12, 32, Math.PI), mk), 0, 0.92, 0);
    add(me(new TO(0.362, 0.012, 8, 64), PM(c, { emissive: c, emissiveIntensity: 1.4, clearcoat: 0 })), 0, -0.5, 0).rotation.x = Math.PI / 2;
  }
  if (t === "watch") {
    add(me(RR(0.74, 0.88, 0.2, 0.14, 0.035), PM(c, { metalness: 0.85, roughness: 0.22, clearcoat: 0.3 })));
    const scr = mkTex(256, 320, (x, w, h) => {
      x.fillStyle = "#050509";
      x.fillRect(0, 0, w, h);
      const rings: [number, string][] = [[0.38, "#ff3d6e"], [0.3, "#7cff6b"], [0.22, "#2ec4ff"]];
      rings.forEach(([r, col], i) => {
        x.lineWidth = 14;
        x.lineCap = "round";
        x.strokeStyle = col + "33";
        x.beginPath(); x.arc(w / 2, h * 0.46, w * r, 0, 7); x.stroke();
        x.strokeStyle = col;
        x.beginPath(); x.arc(w / 2, h * 0.46, w * r, -1.57, -1.57 + 6.28 * (0.82 - i * 0.18)); x.stroke();
      });
      x.fillStyle = "#fff";
      x.font = "700 44px Sora,sans-serif";
      x.textAlign = "center";
      x.fillText("9:41", w / 2, h * 0.93);
    });
    add(me(new THREE.PlaneGeometry(0.58, 0.73), new THREE.MeshBasicMaterial({ map: scr })), 0, 0, 0.108);
    add(me(new CY(0.055, 0.055, 0.1, 24), mm), 0.4, 0.12, 0).rotation.z = Math.PI / 2;
    add(me(new BX(0.05, 0.2, 0.06), mm), 0.39, -0.14, 0);
    [1, -1].forEach((s) => {
      const st = add(me(RR(0.5, 0.9, 0.09, 0.07, 0.025), PM(0xf4f1ff, { roughness: 0.6, clearcoat: 0.2 })), 0, s * 0.8, -0.07);
      st.rotation.x = -s * 0.3;
    });
  }
  if (t === "lamp") {
    add(me(LA([[0, -0.7], [0.46, -0.7], [0.46, -0.64], [0.2, -0.58], [0, -0.58]]), PM(K, { roughness: 0.45, side: DS })));
    const b = new V(-0.2, 0.05, 0), d = new V(0.22, 0.5, 0);
    g.add(SG(new V(0, -0.6, 0), b, 0.035, mm), SG(b, d, 0.03, mm));
    add(me(new SP(0.06, 24, 16), mm), -0.2, 0.05, 0);
    const sh = new THREE.Group();
    sh.position.copy(d);
    sh.rotation.z = 0.6;
    g.add(sh);
    sh.add(me(LA([[0.1, 0.22], [0.13, 0.2], [0.38, -0.24]]), PM(c, { side: DS, roughness: 0.35 })));
    sh.add(me(LA([[0.085, 0.2], [0.35, -0.22]]), new THREE.MeshStandardMaterial({ color: 0xffe9b0, emissive: 0xffd27a, emissiveIntensity: 1.5, side: DS })));
    const bl = me(new SP(0.1, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffe27a, emissiveIntensity: 2 }));
    bl.position.y = -0.08;
    sh.add(bl);
    const pl3 = new THREE.PointLight(0xffd27a, 0.7, 3.5);
    pl3.position.y = -0.2;
    sh.add(pl3);
  }
  if (t === "gift") {
    const pap = mkTex(256, 256, (x, w, h) => {
      x.fillStyle = c;
      x.fillRect(0, 0, w, h);
      x.fillStyle = "rgba(255,255,255,.38)";
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc(16 + i * 32 + (j % 2) * 16, 16 + j * 32, 5, 0, 7); x.fill(); }
    });
    const bx = PM(c, { map: pap, roughness: 0.45, clearcoat: 0.6 }), rb = PM(W, { roughness: 0.25, clearcoat: 1 });
    add(me(new BX(0.95, 0.72, 0.95), bx), 0, -0.14, 0);
    add(me(new BX(1.03, 0.2, 1.03), bx), 0, 0.32, 0);
    add(me(new BX(0.15, 0.74, 0.97), rb), 0, -0.14, 0);
    add(me(new BX(0.97, 0.74, 0.15), rb), 0, -0.14, 0);
    add(me(new BX(0.16, 0.21, 1.05), rb), 0, 0.32, 0);
    add(me(new BX(1.05, 0.21, 0.16), rb), 0, 0.32, 0);
    [1, -1].forEach((s) => {
      const l = add(me(new TO(0.17, 0.05, 14, 32), rb), s * 0.17, 0.6, 0);
      l.scale.set(1, 1.35, 1);
      l.rotation.z = -s * 0.85;
      const tl = add(me(new BX(0.09, 0.32, 0.02), rb), s * 0.12, 0.44, 0.08);
      tl.rotation.z = s * 0.5;
    });
    add(me(new SP(0.09, 20, 14), rb), 0, 0.5, 0);
  }
  if (t === "speaker") {
    add(me(RR(0.96, 1.26, 0.2, 0.6, 0.035), PM(c, { roughness: 0.55, clearcoat: 0.25 })));
    const gr = mkTex(512, 640, (x, w, h) => {
      x.fillStyle = "#14121d";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#46415f";
      for (let j = 0; j < 40; j++) for (let i = 0; i < 32; i++) { x.beginPath(); x.arc(8 + i * 16 + (j % 2) * 8, 8 + j * 16, 3.4, 0, 7); x.fill(); }
    });
    add(me(new THREE.PlaneGeometry(0.8, 1.02), new THREE.MeshStandardMaterial({ map: gr, metalness: 0.6, roughness: 0.5 })), 0, -0.02, 0.337);
    add(me(new TO(0.27, 0.03, 12, 48), mm), 0, -0.2, 0.34);
    add(me(new TO(0.11, 0.02, 12, 32), mm), 0, 0.36, 0.34);
    add(me(new CY(0.05, 0.05, 0.02, 24), mw), 0, -0.52, 0.342).rotation.x = Math.PI / 2;
    [-0.22, 0, 0.22].forEach((x) => add(me(new CY(0.05, 0.05, 0.03, 24), mk), x, 0.68, 0));
  }
  return g;
}
