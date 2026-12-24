import * as THREE from "three";
import {
  blockGeometry,
  contourPlaneGeometry,
  crossContour,
  offsetContour,
  rectContour,
  reliefGeometry,
  revealGeometry,
  ribbonContour,
  roundArchContour,
  type Contour,
} from "@/engine/geometry/facade";
import { DOOR, type Opening } from "./dimensions";

/**
 * The carved vocabulary of Medhane Alem's walls (REFERENCE_ANALYSIS §3.2), in face
 * space: u along the wall, v height, w out of the wall (w = 0 is its surface).
 */

const v2 = (u: number, v: number) => new THREE.Vector2(u, v);
/** Depth of blind recesses. */
const RECESS = 0.2;

/**
 * Round-headed doorway whose head is wider than its shaft, stepping out at the
 * shoulders (a22, a29): bottom edge first, so a door's reveal can leave its threshold open.
 */
export function keyholeContour(cx: number, sill: number, w: number): Contour {
  const R = DOOR.headRadius, hs = sill + DOOR.shaft, spring = hs + DOOR.step;
  const pts: Contour = [v2(cx - w / 2, sill), v2(cx + w / 2, sill), v2(cx + w / 2, hs), v2(cx + R, hs)];
  const n = 20;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI;
    pts.push(v2(cx + R * Math.cos(a), spring + R * Math.sin(a)));
  }
  pts.push(v2(cx - R, hs), v2(cx - w / 2, hs));
  return pts;
}

/** Twin lights: two round-headed openings on a mullion, over a fretted panel. */
function twinParts(o: Opening, cx: number) {
  const mullion = 0.15, panel = 0.45;
  const w = (o.width - mullion) / 2, off = (w + mullion) / 2;
  const sill = o.sill + panel + 0.08;
  const lights = [-1, 1].map((s) => roundArchContour(cx + s * off, sill, w, o.sill + o.height - sill - w / 2));
  return { lights, panel: rectContour(cx, o.sill, o.width, panel) };
}

/** The hole(s) an opening cuts in the wall surface. */
export function openingHoles(o: Opening, cx: number): Contour[] {
  switch (o.kind) {
    case "keyhole":
      return [keyholeContour(cx, o.sill, o.width)];
    case "lattice":
    case "blindSquare":
      return [rectContour(cx, o.sill, o.width, o.height)];
    case "arched":
      return [roundArchContour(cx, o.sill, o.width, o.height - o.width / 2)];
    case "twin": {
      const t = twinParts(o, cx);
      return [...t.lights, t.panel];
    }
  }
}

export interface OpeningParts {
  stone: THREE.BufferGeometry[];
  dark: THREE.BufferGeometry[];
}

/** Everything an opening adds besides its hole, for a wall `thickness` thick. */
export function openingParts(o: Opening, cx: number, thickness: number): OpeningParts {
  const stone: THREE.BufferGeometry[] = [];
  const dark: THREE.BufferGeometry[] = [];
  if (o.kind === "twin") {
    const t = twinParts(o, cx);
    for (const l of t.lights) stone.push(revealGeometry(l, thickness));
    // The panel under the lights is a shallow sunk panel with a fret carved in it (Simon pl. VI).
    stone.push(revealGeometry(t.panel, 0.08), contourPlaneGeometry(t.panel, -0.08));
    stone.push(...fret(cx, o.sill + 0.225, o.width - 0.12, 0.33, -0.08));
  } else {
    for (const h of openingHoles(o, cx)) {
      stone.push(revealGeometry(h, o.through ? thickness : RECESS, o.kind === "keyhole"));
      if (!o.through) dark.push(contourPlaneGeometry(h, -RECESS));
    }
  }
  if (o.kind === "lattice") stone.push(grille(cx, o.sill, o.width, o.height, -thickness / 2));
  if (o.framed) stone.push(...frame(o, cx));
  return { stone, dark };
}

/**
 * Stone grille filling a square window, pierced by a cross with a longer lower arm
 * and four small square lights between its arms (a21, a33).
 */
function grille(cx: number, sill: number, w: number, h: number, wAt: number): THREE.BufferGeometry {
  const cy = sill + h * 0.55;
  const arm = w * 0.2;
  const cross: Contour = [
    [-arm / 2, sill + h * 0.1], [arm / 2, sill + h * 0.1], [arm / 2, cy - arm / 2], [w * 0.36, cy - arm / 2], [w * 0.36, cy + arm / 2],
    [arm / 2, cy + arm / 2], [arm / 2, sill + h * 0.9], [-arm / 2, sill + h * 0.9], [-arm / 2, cy + arm / 2], [-w * 0.36, cy + arm / 2],
    [-w * 0.36, cy - arm / 2], [-arm / 2, cy - arm / 2],
  ].map(([u, v]) => v2(cx + u, v));
  const s = w * 0.14;
  const lights = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => rectContour(cx + a * w * 0.27, cy + b * (h * 0.22) - s / 2, s, s));
  return reliefGeometry(rectContour(cx, sill, w, h), [cross, ...lights], 0.16, wAt - 0.08);
}

/** Meander of stepped hooks along a band (Simon pl. VI, 4 and 6), as raised ribbons. */
function fret(cx: number, cy: number, w: number, h: number, w0: number): THREE.BufferGeometry[] {
  const n = Math.max(2, Math.round(w / 0.28));
  const cell = w / n;
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < n; k++) {
    const u = cx - w / 2 + cell * (k + 0.15), s = cell * 0.7, t = h * 0.38;
    const flip = k % 2 ? -1 : 1;
    const path = [v2(u, cy - flip * t), v2(u, cy + flip * t), v2(u + s, cy + flip * t), v2(u + s, cy - flip * t * 0.1), v2(u + s * 0.45, cy - flip * t * 0.1)];
    parts.push(reliefGeometry(ribbonContour(path, 0.045), [], 0.04, w0));
  }
  return parts;
}

/**
 * Raised frame round an opening with square blocks projecting at its corners: the
 * "monkey heads" that imitate the beam ends of Aksumite timber framing (a21, a27, a32).
 * Round-headed openings carry the blocks at the springing and at the sill.
 */
function frame(o: Opening, cx: number): THREE.BufferGeometry[] {
  const band = o.kind === "keyhole" ? 0.16 : 0.1;
  const holes = openingHoles(o, cx);
  const parts: THREE.BufferGeometry[] = [];
  if (o.kind === "twin") {
    const outer = rectContour(cx, o.sill, o.width, o.height);
    parts.push(reliefGeometry(offsetContour(outer, band), [outer], 0.045));
  } else {
    for (const h of holes) parts.push(reliefGeometry(offsetContour(h, band), [h], 0.045));
  }
  if (o.kind === "keyhole") return parts;
  const block = band * 1.8;
  const top = o.kind === "arched" ? o.sill + o.height - o.width / 2 : o.sill + o.height;
  for (const u of [cx - o.width / 2 - band / 2, cx + o.width / 2 + band / 2]) {
    for (const v of [o.sill - band / 2, top + (o.kind === "arched" ? 0 : band / 2)]) {
      parts.push(blockGeometry(u - block / 2, v - block / 2, 0, u + block / 2, v + block / 2, 0.1));
    }
  }
  return parts;
}

/**
 * Blind round arch of the eave frieze (a15, a20, a36): a sunk round-headed panel framed
 * by two concentric moulded rims, which start on small square blocks at the springing.
 * In panel space (u centre, v sill), cut from w = 0. Returns the arch's outer half-width.
 */
export function blindArch(cu: number, sill: number, w: number, jamb: number): { hole: Contour; parts: THREE.BufferGeometry[]; reach: number } {
  const hole = roundArchContour(cu, sill, w, jamb, 24);
  const r = w / 2, spring = sill + jamb;
  const rim = (radius: number) => {
    const path = Array.from({ length: 25 }, (_, i) => {
      const a = Math.PI - (i / 24) * Math.PI;
      return v2(cu + radius * Math.cos(a), spring + radius * Math.sin(a));
    });
    // Short straight feet down to the blocks.
    path.unshift(v2(cu - radius, spring - 0.02));
    path.push(v2(cu + radius, spring - 0.02));
    return path;
  };
  const inner = r + 0.045, outer = r + 0.12;
  const block = 0.13;
  const parts = [
    revealGeometry(hole, 0.09),
    contourPlaneGeometry(hole, -0.09),
    reliefGeometry(ribbonContour(rim(inner), 0.05), [], 0.04),
    reliefGeometry(ribbonContour(rim(outer), 0.05), [], 0.03),
  ];
  for (const s of [-1, 1]) {
    const u = cu + s * (r + 0.085);
    parts.push(blockGeometry(u - block / 2, spring - block, 0, u + block / 2, spring + 0.005, 0.065));
  }
  return { hole, parts, reach: outer + 0.025 };
}

/** Thin raised rectangular frame (the panels between the frieze's arches, a15, a36). */
export function panelFrame(u0: number, v0: number, u1: number, v1: number): THREE.BufferGeometry {
  const outer = rectContour((u0 + u1) / 2, v0, u1 - u0, v1 - v0);
  return reliefGeometry(outer, [offsetContour(outer, -0.04)], 0.025);
}

/** Square corner panel of the frieze with a cross in relief (a03, a04). */
export function crossPanel(cu: number, cv: number, size: number): { hole: Contour; parts: THREE.BufferGeometry[] } {
  const hole = rectContour(cu, cv - size / 2, size, size);
  const cross = crossContour(cu, cv, size * 0.72, size * 0.72, size * 0.22);
  return {
    hole,
    parts: [revealGeometry(hole, 0.1), contourPlaneGeometry(hole, -0.1), reliefGeometry(cross, [], 0.07, -0.1)],
  };
}
