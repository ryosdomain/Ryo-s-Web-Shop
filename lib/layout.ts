import type { Product } from "@/data/products";

/**
 * Wall-slot engine. Products are spread evenly over every wall and rack face:
 *  1. each surface gets a share of the products proportional to its length,
 *  2. inside a surface the frames are spaced at equal distances,
 *  3. if there are more products than room, the extras are left out
 *     (featured products first) and `overflow` is true -> show the shop link.
 */
const H = Math.PI / 2;
export const PITCH = 2.2; // minimum metres between frame centres

type Surface = {
  id: string;
  origin: [number, number, number]; // centre of the surface at frame height
  along: [number, number]; // left -> right direction as seen by a visitor (x, z)
  ry: number; // frame rotation so it faces into the room
  len: number; // usable length in metres
};

// Order = the tour a visitor naturally takes (back wall, right wall, front wall, left wall, racks).
export const SURFACES: Surface[] = [
  { id: "back", origin: [0, 2.3, -5.93], along: [1, 0], ry: 0, len: 15 },
  { id: "right", origin: [7.93, 2.3, 0], along: [0, 1], ry: -H, len: 10.5 },
  { id: "front", origin: [0, 2.3, 5.93], along: [-1, 0], ry: Math.PI, len: 15 },
  { id: "left", origin: [-7.93, 2.3, 0], along: [0, -1], ry: H, len: 10.5 },
  { id: "rackL-in", origin: [-2.9, 1.95, 0], along: [0, -1], ry: H, len: 5.4 },
  { id: "rackR-in", origin: [2.9, 1.95, 0], along: [0, 1], ry: -H, len: 5.4 },
  { id: "rackL-out", origin: [-3.1, 1.95, 0], along: [0, 1], ry: -H, len: 5.4 },
  { id: "rackR-out", origin: [3.1, 1.95, 0], along: [0, -1], ry: H, len: 5.4 },
];

export type Slot = { x: number; y: number; z: number; ry: number; product: Product };

export function planMart(all: Product[]) {
  const caps = SURFACES.map((s) => Math.floor(s.len / PITCH));
  const capacity = caps.reduce((a, b) => a + b, 0);

  // keep featured products when space runs out, but preserve the original order on the walls
  const keep = new Set([...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)].slice(0, capacity));
  const shown = all.filter((p) => keep.has(p));
  const n = shown.length;

  // share products between surfaces (largest-remainder method)
  const raw = caps.map((c) => (c * n) / capacity);
  const counts = raw.map(Math.floor);
  let left = n - counts.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]);
  for (let pass = 0; left > 0 && pass < 4; pass++) {
    for (const [, i] of order) {
      if (left > 0 && counts[i] < caps[i]) {
        counts[i]++;
        left--;
      }
    }
  }

  const slots: Slot[] = [];
  let next = 0;
  SURFACES.forEach((s, i) => {
    const c = counts[i];
    for (let k = 0; k < c; k++) {
      const off = ((k + 0.5) / c - 0.5) * s.len; // equal spacing along the surface
      slots.push({
        x: s.origin[0] + s.along[0] * off,
        y: s.origin[1],
        z: s.origin[2] + s.along[1] * off,
        ry: s.ry,
        product: shown[next++],
      });
    }
  });

  return { slots, capacity, shown, hidden: all.length - n, overflow: all.length > capacity };
}
