import * as THREE from "three";
import type { Product } from "@/data/products";

/** Soft radial glow (white, tinted per product by the material colour). */
/** Soft rectangular glow (white, tinted per product by the material colour). */
export function haloTexture() {
  return canvasTex(256, 288, (x, w, h) => {
    const rw = 140, rh = 172; // roughly the frame's proportions
    x.shadowColor = "rgba(255,255,255,1)";
    x.shadowBlur = 40;        // glow softness
    x.shadowOffsetX = 2000;   // draw only the shadow, not the rectangle itself
    x.fillStyle = "#fff";
    for (let i = 0; i < 2; i++) { // twice for a stronger glow
      x.beginPath();
      x.roundRect((w - rw) / 2 - 2000, (h - rh) / 2, rw, rh, 14);
      x.fill();
    }
  });
}

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
type Draw = (x: CanvasRenderingContext2D, w: number, h: number) => void;

export function canvasTex(w: number, h: number, draw: Draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  return new THREE.CanvasTexture(c);
}
function tile(t: THREE.CanvasTexture, rx: number, ry: number, aniso: number) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = aniso;
  return t;
}

/** Polished oak planks (2m x 2m tile, repeats). */
export function woodTexture(aniso: number) {
  const t = canvasTex(1024, 1024, (x, W) => {
    const rows = 10, rh = W / rows, cs = ["#e8c08a", "#dcae74", "#efcb97", "#d6a46a", "#e3b77f"];
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < 2; k++)
        [0, -1024].forEach((d) => {
          let s = r * 97 + k * 31 + 7;
          const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
          x.save();
          x.translate(((r * 0.37) % 1) * 512 + k * 512 + d, r * rh);
          x.beginPath(); x.rect(0, 0, 512, rh); x.clip();
          x.fillStyle = cs[(r * 3 + k * 2) % 5];
          x.fillRect(0, 0, 512, rh);
          const g = x.createLinearGradient(0, 0, 0, rh);
          g.addColorStop(0, "rgba(255,255,255,.14)");
          g.addColorStop(1, "rgba(120,60,20,.12)");
          x.fillStyle = g;
          x.fillRect(0, 0, 512, rh);
          for (let i = 0; i < 34; i++) {
            const y = R() * rh;
            x.strokeStyle = `rgba(110,60,25,${0.08 + R() * 0.14})`;
            x.lineWidth = 1 + R();
            x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(256, y + (R() - 0.5) * 8, 512, y + (R() - 0.5) * 4); x.stroke();
          }
          if (R() < 0.3) {
            x.strokeStyle = "rgba(110,60,25,.3)";
            x.lineWidth = 2;
            x.beginPath(); x.ellipse(60 + R() * 380, rh / 2, 10 + R() * 8, 5 + R() * 3, 0, 0, 7); x.stroke();
          }
          x.strokeStyle = "rgba(70,35,12,.6)";
          x.lineWidth = 3;
          x.strokeRect(0, 0, 512, rh);
          x.restore();
        });
  });
  return tile(t, 8, 6, aniso);
}

/** Fluted pink wall panels. */
export function fluteTexture(aniso: number) {
  const t = canvasTex(512, 64, (x) => {
    for (let i = 0; i < 8; i++) {
      const g = x.createLinearGradient(i * 64, 0, i * 64 + 64, 0);
      g.addColorStop(0, "#fff4f9"); g.addColorStop(0.5, "#ffc6e1"); g.addColorStop(1, "#f2a6cc");
      x.fillStyle = g;
      x.fillRect(i * 64, 0, 64, 64);
    }
  });
  return tile(t, 8, 1, aniso);
}

/** Wall with a diamond lattice, chair rail and raised wainscot panels (canvas covers the whole wall once). */
export function wallTexture(w: number, base: string, ln: string, aniso: number) {
  const W = 2048, H = 1024;
  const t = canvasTex(W, H, (x) => {
    x.fillStyle = base;
    x.fillRect(0, 0, W, H);
    x.save();
    x.scale(W / w, H / 4.2);
    x.strokeStyle = ln;
    x.lineWidth = 0.014;
    x.save();
    x.beginPath(); x.rect(0, 0, w, 3); x.clip();
    x.beginPath();
    for (let i = -6; i < w / 0.6 + 6; i++) { x.moveTo(i * 0.6, 0); x.lineTo(i * 0.6 + 3, 3); x.moveTo(i * 0.6, 0); x.lineTo(i * 0.6 - 3, 3); }
    x.stroke();
    x.restore();
    x.fillStyle = "#fff"; x.fillRect(0, 3, w, 0.1);
    x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(0, 3.1, w, 0.04);
    for (let p = 0.35; p < w - 0.6; p += 1.35) {
      x.fillStyle = "rgba(255,255,255,.3)"; x.fillRect(p, 3.3, 1.1, 0.75);
      x.lineWidth = 0.025; x.strokeStyle = "rgba(0,60,60,.25)"; x.strokeRect(p, 3.3, 1.1, 0.75);
      x.strokeStyle = "rgba(255,255,255,.95)";
      x.beginPath(); x.moveTo(p, 4.05); x.lineTo(p, 3.3); x.lineTo(p + 1.1, 3.3); x.stroke();
    }
    x.restore();
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.16)" : "rgba(40,60,90,.05)";
      x.fillRect(rnd(0, W), rnd(0, H), rnd(1, 3), rnd(1, 3));
    }
  });
  t.anisotropy = aniso;
  return t;
}

export function ceilingTexture(aniso: number) {
  const t = canvasTex(256, 256, (x) => {
    x.fillStyle = "#fbf9ff"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2500; i++) { x.fillStyle = "rgba(120,110,170,.12)"; x.fillRect(rnd(0, 256), rnd(0, 256), 1.5, 1.5); }
    x.strokeStyle = "#d9d1ee"; x.lineWidth = 4; x.strokeRect(0, 0, 256, 256);
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 2; x.strokeRect(5, 5, 246, 246);
  });
  return tile(t, 20, 15, aniso);
}

export function pegTexture() {
  const t = canvasTex(64, 64, (x) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, 64, 64);
    x.fillStyle = "#ddd3f5"; x.beginPath(); x.arc(32, 32, 5, 0, 7); x.fill();
  });
  return tile(t, 24, 12, 4);
}

/** Soft rectangular glow around ceiling light panels. */
export function glowTexture() {
  return canvasTex(256, 128, (x) => {
    x.shadowColor = "rgba(255,236,190,1)";
    x.shadowBlur = 30;
    x.fillStyle = "rgba(255,244,214,.95)";
    x.fillRect(43, 28, 170, 72);
  });
}

const SIGN_TEXT = "#ffffff"; // text colour (single colour)
const SIGN_NEON = "#ff3d9a"; // neon stroke colour

export function signTexture(name: string) {
  return canvasTex(1024, 160, (x, w, h) => {
    const text = name.toUpperCase();
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.lineJoin = "round";

    // shrink long names so they always fit
    let size = 96;
    x.font = `800 ${size}px Sora,sans-serif`;
    while (x.measureText(text).width > w - 90 && size > 40) {
      size -= 4;
      x.font = `800 ${size}px Sora,sans-serif`;
    }

    // dark backing so the neon pops
    x.fillStyle = "rgba(20,16,40,.85)";
    x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 28); x.fill();

    const cx = w / 2, cy = h / 2 + 4;
    x.strokeStyle = SIGN_NEON;
    x.shadowColor = SIGN_NEON;

    // neon strokes: wide soft glow, tighter glow, crisp outline
    x.shadowBlur = 34; x.lineWidth = 12; x.strokeText(text, cx, cy);
    x.shadowBlur = 16; x.lineWidth = 7;  x.strokeText(text, cx, cy);
    x.shadowBlur = 0;  x.lineWidth = 4;  x.strokeText(text, cx, cy);

    // single-colour text on top
    x.fillStyle = SIGN_TEXT;
    x.fillText(text, cx, cy);
  });
}
/** Soft wide rectangular glow for behind the wall sign (tinted by the material colour). */
export function signGlowTexture() {
  return canvasTex(512, 128, (x, w, h) => {
    x.shadowColor = "#fff";
    x.shadowBlur = 36;
    x.shadowOffsetX = 2000; // draw only the shadow
    x.fillStyle = "#fff";
    for (let i = 0; i < 2; i++) {
      x.beginPath();
      x.roundRect(60 - 2000, 30, w - 120, h - 60, 20);
      x.fill();
    }
  });
}

/** The picture inside a frame: the product image if it has one, otherwise a coloured card with its emoji. */
export function productTexture(p: Product) {
  const paint = (x: CanvasRenderingContext2D, img?: HTMLImageElement) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, 320, 400);
    const g = x.createLinearGradient(0, 0, 320, 400);
    g.addColorStop(0, p.color + "66"); g.addColorStop(1, "#ffffff");
    x.fillStyle = g; x.fillRect(0, 0, 320, 400);
    if (img) {
  const s = Math.max(320 / img.width, 400 / img.height);
  x.drawImage(img, (320 - img.width * s) / 2, (400 - img.height * s) / 2, img.width * s, img.height * s);

  // dim + tint the white background (dark product areas are barely affected)
  x.save();
  x.globalCompositeOperation = "multiply";
  x.globalAlpha = 0.10;            // tint strength
  x.fillStyle = p.color;
  x.fillRect(0, 0, 320, 400);

  // soft vignette toward the edges
  x.globalAlpha = 1;
  const v = x.createRadialGradient(160, 200, 90, 160, 200, 290);
  v.addColorStop(0, "#ffffff");
  v.addColorStop(1, "#b9b4cc");    // edge darkness
  x.fillStyle = v;
  x.fillRect(0, 0, 320, 400);
  x.restore();
  return;
}
    x.fillStyle = p.color + "33";
    x.beginPath(); x.arc(250, 80, 96, 0, 7); x.fill();
    x.beginPath(); x.arc(60, 340, 70, 0, 7); x.fill();
    x.fillStyle = "rgba(29,27,58,.12)";
    x.beginPath(); x.ellipse(160, 300, 80, 14, 0, 0, 7); x.fill();
    x.font = "170px serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(p.emoji ?? "🛍️", 160, 190);
  };
  const t = canvasTex(320, 400, (x) => paint(x));
  if (p.image) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { paint((t.image as HTMLCanvasElement).getContext("2d")!, img); t.needsUpdate = true; };
    img.src = p.image;
  }
  return t;
}

/** Printed cardboard-box look for the shelf boxes (stripes, dots or bands + a white label). */
export function boxTexture(color: string, variant: number) {
  return canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = color;
    x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(255,255,255,.16)";
    const v = variant % 3;
    if (v === 0) for (let i = 0; i < w; i += 36) x.fillRect(i, 0, 14, h);
    if (v === 1) for (let j = 0; j < h; j += 32) for (let i = 0; i < w; i += 32) { x.beginPath(); x.arc(i + 16, j + 16, 5, 0, 7); x.fill(); }
    if (v === 2) for (let j = 0; j < h; j += 40) x.fillRect(0, j, w, 14);
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,255,255,.22)");
    g.addColorStop(1, "rgba(0,0,0,.2)");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#fff";
    x.beginPath(); x.roundRect(26, 78, 204, 100, 16); x.fill();
    x.fillStyle = color;
    x.beginPath(); x.arc(72, 128, 26, 0, 7); x.fill();
    x.fillStyle = "#1d1b3a"; x.fillRect(112, 106, 96, 12);
    x.fillStyle = "rgba(29,27,58,.35)"; x.fillRect(112, 128, 74, 8); x.fillRect(112, 144, 88, 8);
    x.fillStyle = "rgba(0,0,0,.14)"; x.fillRect(0, 0, w, 7); x.fillRect(0, h - 7, w, 7);
    x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = 4; x.strokeRect(0, 0, w, h);
  });
}

/** Runner rug for the centre aisle. */
export function rugTexture(aniso: number) {
  const t = canvasTex(256, 768, (x, w, h) => {
    x.fillStyle = "#fff5fb";
    x.fillRect(0, 0, w, h);
    const cs = ["#ff3d9a", "#7c5cff", "#12d68a", "#2ec4ff"];
    for (let i = 0; i < 4; i++) { x.strokeStyle = cs[i]; x.lineWidth = 8; x.strokeRect(10 + i * 14, 10 + i * 14, w - 20 - i * 28, h - 20 - i * 28); }
    for (let j = 100; j < h - 90; j += 64) {
      x.fillStyle = cs[Math.floor(j / 64) % 4];
      x.beginPath(); x.moveTo(w / 2, j - 22); x.lineTo(w / 2 + 22, j); x.lineTo(w / 2, j + 22); x.lineTo(w / 2 - 22, j); x.closePath(); x.fill();
    }
    for (let i = 0; i < 4000; i++) { x.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.25)" : "rgba(60,30,90,.07)"; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });
  t.anisotropy = aniso;
  return t;
}
