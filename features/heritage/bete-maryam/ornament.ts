import * as THREE from "three";
import {
  blockGeometry,
  contourPlaneGeometry,
  crossContour,
  offsetContour,
  quatrefoilContour,
  rectContour,
  reliefGeometry,
  revealGeometry,
  ribbonContour,
  roundArchContour,
  type Contour,
} from "@/engine/geometry/facade";
import { fbm3 } from "@/engine/utils/noise";
import type { Opening } from "./dimensions";

/**
 * The carved vocabulary of Bete Maryam's exterior (REFERENCE_ANALYSIS §3.3, §3.5), in
 * face space: u along the wall, v height, w out of the wall (w = 0 is its surface).
 */

const v2 = (u: number, v: number) => new THREE.Vector2(u, v);

/** Depth of the dark recess behind openings that do not pierce into the aisles. */
const RECESS = 0.32;
/** Lattice bars sit this far inside the opening (m05, m06). */
const LATTICE_W = -0.3;
const LATTICE_DEPTH = 0.12;

/** The hole(s) an opening cuts in the wall surface. */
export function openingHoles(o: Opening, cx: number): Contour[] {
  switch (o.kind) {
    case "door":
    case "lattice":
    case "square":
      return [rectContour(cx, o.sill, o.width, o.height)];
    case "cross":
    case "fretCross":
      return [crossContour(cx, o.sill + o.height / 2, o.width, o.height, o.width * 0.36)];
    case "arched":
      return [roundArchContour(cx, o.sill, o.width, o.height - o.width / 2)];
    case "twinArch": {
      // Two round-headed lights on a central mullion (m28).
      const mullion = 0.22, w = (o.width - mullion) / 2, off = (w + mullion) / 2;
      return [-1, 1].map((s) => roundArchContour(cx + s * off, o.sill, w, o.height - w / 2));
    }
    case "quatrefoil":
      return [quatrefoilContour(cx, o.sill + o.height / 2, o.width / 2)];
  }
}

export interface OpeningParts {
  /** Carved stone: reveals, frames, corner blocks, lattices, fret. */
  stone: THREE.BufferGeometry[];
  /** Dark backs of blind openings. */
  dark: THREE.BufferGeometry[];
}

/** Everything an opening adds besides its hole, for a wall `thickness` thick. */
export function openingParts(o: Opening, cx: number, thickness: number): OpeningParts {
  const holes = openingHoles(o, cx);
  const depth = o.through ? thickness : RECESS;
  const stone: THREE.BufferGeometry[] = [];
  const dark: THREE.BufferGeometry[] = [];
  for (const h of holes) {
    stone.push(revealGeometry(h, depth));
    if (!o.through) dark.push(contourPlaneGeometry(h, -depth));
  }
  const cv = o.sill + o.height / 2;
  if (o.framed) stone.push(...frame(cx, o.sill, o.width, o.height, o.kind === "door" ? 0.16 : 0.1));
  if (o.kind === "lattice" && o.lattice) stone.push(...lattice(o.lattice, cx, cv, o.width, o.height));
  if (o.kind === "fretCross") stone.push(fret(cx, cv, o.width));
  return { stone, dark };
}

/**
 * Raised frame round a rectangular opening, with square blocks projecting at its
 * corners: the "monkey heads" that imitate the beam ends of Aksumite timber framing.
 */
function frame(cx: number, sill: number, w: number, h: number, band: number): THREE.BufferGeometry[] {
  const inner = rectContour(cx, sill, w, h);
  const outer = offsetContour(inner, band);
  const parts = [reliefGeometry(outer, [inner], 0.045)];
  const block = band * 1.75;
  for (const [u, v] of [[cx - w / 2 - band / 2, sill - band / 2], [cx + w / 2 + band / 2, sill - band / 2], [cx - w / 2 - band / 2, sill + h + band / 2], [cx + w / 2 + band / 2, sill + h + band / 2]]) {
    parts.push(blockGeometry(u - block / 2, v - block / 2, 0, u + block / 2, v + block / 2, 0.095));
  }
  return parts;
}

/** Stone bar from (u0, v0) to (u1, v1) inside the opening. */
const bar = (u0: number, v0: number, u1: number, v1: number) => blockGeometry(u0, v0, LATTICE_W, u1, v1, LATTICE_W + LATTICE_DEPTH);

/** The lattice that fills an opening (documented: "lattices on a cross pattern"; kinds observed m05, m06). */
function lattice(kind: "fylfot" | "saltire" | "cross", cu: number, cv: number, w: number, h: number): THREE.BufferGeometry[] {
  if (kind === "saltire") {
    // Two diagonal bars corner to corner, in a narrow inner border (m06).
    const b = Math.min(w, h) * 0.2, len = Math.hypot(w, h);
    const parts = [-1, 1].map((s) => {
      const g = blockGeometry(-len / 2, -b / 2, LATTICE_W, len / 2, b / 2, LATTICE_W + LATTICE_DEPTH);
      g.rotateZ(s * Math.atan2(h, w));
      return g.translate(cu, cv, 0);
    });
    const e = b * 0.45;
    parts.push(bar(cu - w / 2, cv - h / 2, cu + w / 2, cv - h / 2 + e), bar(cu - w / 2, cv + h / 2 - e, cu + w / 2, cv + h / 2));
    return parts;
  }
  const s = Math.min(w, h), b = s * 0.18, r = s / 2;
  const cross = [bar(cu - b / 2, cv - r, cu + b / 2, cv + r), bar(cu - r, cv - b / 2, cu + r, cv + b / 2)];
  if (kind === "cross") return cross;
  // Hooked cross: each arm turns at its end, all the same way round (m05).
  return [
    ...cross,
    bar(cu, cv + r - b, cu + r, cv + r),
    bar(cu + r - b, cv - r, cu + r, cv),
    bar(cu - r, cv - r, cu, cv - r + b),
    bar(cu - r, cv, cu - r + b, cv + r),
  ];
}

/** Stepped fret hooked round a cross-shaped opening (m22, m23). */
function fret(cu: number, cv: number, size: number): THREE.BufferGeometry {
  const s = size;
  const path = [v2(-0.75 * s, -0.15 * s), v2(-0.75 * s, 0.8 * s), v2(0.8 * s, 0.8 * s), v2(0.8 * s, 0.35 * s), v2(0.45 * s, 0.35 * s)]
    .map((p) => p.add(v2(cu, cv)));
  return reliefGeometry(ribbonContour(path, 0.075), [], 0.035);
}

/* -------------------------------------------------------- west bas-relief */

/**
 * Two horsemen riding right, lances lowered, and a serpentine dragon at the right
 * (documented: "two horsemen slaying a dragon"; traced from m27, m28, m36), in panel
 * units (0..1 along, 0..1 up). Line-relief, as carved.
 */
const RIDER: [number, number][][] = [
  // Horse: back, neck and head; belly; four legs; tail.
  [[0.02, 0.5], [0.08, 0.56], [0.22, 0.56], [0.27, 0.64], [0.3, 0.74], [0.34, 0.7], [0.3, 0.6]],
  [[0.05, 0.42], [0.24, 0.42], [0.29, 0.5]],
  [[0.07, 0.42], [0.04, 0.2]], [[0.11, 0.42], [0.15, 0.22]], [[0.22, 0.42], [0.2, 0.2]], [[0.26, 0.44], [0.32, 0.26]],
  [[0.02, 0.5], [0.0, 0.34]],
  // Rider: body, head, and the long lance lowered ahead.
  [[0.15, 0.57], [0.16, 0.8]], [[0.14, 0.84], [0.17, 0.88], [0.19, 0.84], [0.16, 0.81]],
  [[0.16, 0.72], [0.47, 0.3]],
];
const DRAGON: [number, number][][] = [
  [[0.7, 0.12], [0.76, 0.28], [0.83, 0.2], [0.88, 0.34], [0.95, 0.26], [0.97, 0.46], [0.92, 0.6], [0.86, 0.58]],
  [[0.92, 0.6], [0.96, 0.7], [0.9, 0.74]],
  [[0.83, 0.2], [0.8, 0.08]], [[0.88, 0.34], [0.86, 0.48], [0.8, 0.5]],
];

/**
 * The relief in panel space (u 0..width, v 0..height, raised from w = 0). Strokes
 * are thinned, broken and roughened by noise: UNESCO describes it as severely
 * damaged and hardly recognisable, and it is left that way, not restored.
 */
export function horsemenRelief(width: number, height: number): THREE.BufferGeometry[] {
  const strokes = [
    ...RIDER,
    ...RIDER.map((line) => line.map(([x, y]) => [x + 0.33, y + 0.03] as [number, number])),
    ...DRAGON,
  ];
  const parts: THREE.BufferGeometry[] = [];
  strokes.forEach((line, k) => {
    // Resample, then drop eroded stretches.
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i + 1 < line.length; i++) {
      const [x0, y0] = line[i], [x1, y1] = line[i + 1];
      const n = Math.max(2, Math.ceil(Math.hypot((x1 - x0) * width, (y1 - y0) * height) / 0.05));
      for (let j = 0; j < n; j++) pts.push(v2((x0 + ((x1 - x0) * j) / n) * width, (y0 + ((y1 - y0) * j) / n) * height));
    }
    const [xe, ye] = line[line.length - 1];
    pts.push(v2(xe * width, ye * height));
    let run: THREE.Vector2[] = [];
    const flush = () => {
      if (run.length >= 2) {
        const g = reliefGeometry(ribbonContour(run, 0.05), [], 0.045);
        erode(g, k);
        parts.push(g);
      }
      run = [];
    };
    for (const p of pts) {
      if (fbm3(p.x * 2.2, p.y * 2.2, k * 1.7) > 0.66) flush();
      else run.push(p);
    }
    flush();
  });
  return parts;
}

/** Wears raised relief down unevenly: the face sinks towards the ground in places. */
function erode(g: THREE.BufferGeometry, seed: number) {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const w = p.getZ(i);
    if (w > 0.001) p.setZ(i, w * (0.35 + 0.75 * fbm3(p.getX(i) * 6 + seed, p.getY(i) * 6, 2.1)));
  }
  g.computeVertexNormals();
}
