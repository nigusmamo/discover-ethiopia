import * as THREE from "three";
import { ribbonContour, type Contour } from "@/engine/geometry/facade";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Scroll ornament carved above the upper windows, laid out from the r20/r21
 * close-ups (r9, r10 agree):
 *   - a central stem rising from the arch moulding to a small knot,
 *   - a large spiral either side of the stem, curling outward then down and in,
 *   - outer tendrils sweeping to the panel edges and ending in small curls,
 *   - two leaf-shaped pendants below the spirals,
 *   - a small cross with flared arms on top.
 * Positions are measured from the photos as fractions of the panel width; the
 * exact curves are an interpretation, not a measured drawing.
 *
 * All 12 windows carry the same design; they differ only in how far eight
 * centuries of weathering have worn it away (r5, r17–r21). `wear` models that:
 * the relief gets shallower and softer-edged, spirals lose their inner turns,
 * and fragments break off.
 *
 * Origin: arch apex; +u right, +v up, relief towards +w.
 */
export interface OrnamentOptions {
  /** Design width in metres (≈ sunken panel width). */
  width: number;
  /** Relief height of the carving when fresh. */
  proud: number;
  /** 0 = crisp, 1 = almost erased. */
  wear: number;
  /** Seed for which fragments are lost, so each window erodes differently. */
  seed: number;
}

/** Small deterministic PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Low relief with rounded (bevelled) edges; softer edges read as erosion. */
function softRelief(c: Contour, proud: number, soften: number): THREE.BufferGeometry {
  const bevel = Math.min(soften, proud * 0.45);
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(c), {
    depth: Math.max(0.002, proud - 2 * bevel),
    bevelEnabled: bevel > 0.0005,
    bevelThickness: bevel,
    bevelSize: bevel * 0.6,
    bevelSegments: 2,
    curveSegments: 1,
  });
  g.translate(0, 0, bevel);
  return g;
}

const v = (x: number, y: number) => new THREE.Vector2(x, y);

/** Quadratic sweep from `from` (via `ctrl`) into a spiral entered at its top, winding `turns` inward. */
function scrollPath(
  from: THREE.Vector2,
  ctrl: THREE.Vector2,
  centre: THREE.Vector2,
  radius: number,
  turns: number,
  dir: 1 | -1,
): THREE.Vector2[] {
  const entry = v(centre.x, centre.y + radius);
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push(
      v(
        (1 - t) ** 2 * from.x + 2 * (1 - t) * t * ctrl.x + t * t * entry.x,
        (1 - t) ** 2 * from.y + 2 * (1 - t) * t * ctrl.y + t * t * entry.y,
      ),
    );
  }
  const steps = Math.round(30 * turns);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const a = Math.PI / 2 + dir * t * turns * Math.PI * 2;
    const r = radius * (1 - 0.6 * t);
    pts.push(v(centre.x + r * Math.cos(a), centre.y + r * Math.sin(a)));
  }
  return pts;
}

/** Pointed leaf, tip downward, rotated by `tilt` radians about its top. */
function leafContour(cx: number, top: number, w: number, h: number, tilt: number): Contour {
  const pts: Contour = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const y = Math.sin(a) > 0 ? (Math.sin(a) * h) / 4 : Math.sin(a) * h * 0.75;
    const taper = 1 - Math.max(0, -Math.sin(a)) ** 1.5 * 0.85;
    const x = (Math.cos(a) * w * taper) / 2;
    const yy = y - h / 4;
    pts.push(v(cx + x * Math.cos(tilt) - yy * Math.sin(tilt), top + x * Math.sin(tilt) + yy * Math.cos(tilt)));
  }
  return pts;
}

/** Greek cross with flared ("pattée") arms. */
function flaredCross(cy: number, size: number): Contour {
  const a = size / 2, n = size * 0.1, w = size * 0.24;
  return [
    v(-n, n), v(-w, a), v(w, a), v(n, n), v(a, w), v(a, -w),
    v(n, -n), v(w, -a), v(-w, -a), v(-n, -n), v(-a, -w), v(-a, w),
  ].map((p) => v(p.x, p.y + cy));
}

function lozenge(cy: number, size: number): Contour {
  return [v(0, cy - size), v(size * 0.7, cy), v(0, cy + size), v(-size * 0.7, cy)];
}

export function buildWindowOrnament({ width, proud, wear, seed }: OrnamentOptions): THREE.BufferGeometry {
  const random = rng(seed);
  const depth = proud * (1 - 0.72 * wear);
  const soften = 0.004 + 0.014 * wear;
  // Designed in units of the panel width (W = 1), then scaled to metres.
  const parts: THREE.BufferGeometry[] = [];
  /** Adds a carved element unless weathering has broken it away. */
  const add = (c: Contour, fragility: number) => {
    if (random() < wear * fragility) return;
    parts.push(softRelief(c.map((p) => p.multiplyScalar(width)), depth * (0.8 + 0.2 * random()), soften));
  };
  const rib = 0.028;
  // Worn spirals lose their delicate inner turns first.
  const turns = (full: number) => full * (1 - 0.45 * wear * (0.6 + 0.4 * random()));

  for (const side of [-1, 1] as const) {
    const dir = side < 0 ? 1 : -1; // curl outward, then down and back in
    // Stem branch rising from the apex into the large spiral (r20: spirals at ±0.17 W).
    add(ribbonContour(scrollPath(v(0, 0.02), v(side * 0.03, 0.17), v(side * 0.17, 0.115), 0.058, turns(1.3), dir), rib), 0.15);
    // Outer tendril from above the knot to a small curl at the panel edge.
    add(ribbonContour(scrollPath(v(side * 0.03, 0.15), v(side * 0.28, 0.24), v(side * 0.43, 0.15), 0.028, turns(1.1), dir), rib * 0.85), 0.55);
    // Leaf pendant hanging below the spiral (r20: ±0.26 W).
    add(leafContour(side * 0.265, 0.07, 0.055, 0.1, side * 0.45), 0.6);
  }
  add(lozenge(0.13, 0.03), 0.3);
  add(flaredCross(0.26, 0.085), 0.35);

  const merged = parts.length ? mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)), false) : new THREE.BufferGeometry();
  for (const g of parts) g.dispose();
  if (!merged) throw new Error("window ornament: merge failed");
  return merged;
}
