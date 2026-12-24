import * as THREE from "three";
import { blockGeometry, offsetContour, reliefGeometry, roundArchContour } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { OUTER, PORCHES, type Face, type Porch } from "./dimensions";

/**
 * The three porches (documented: projecting south, west and north; the west one more
 * developed), after the Zamani scan: two tall round arches on a square pier in front,
 * with impost blocks and a raised band following each arch; two small arched windows
 * high in each side wall; a thick roof slab with a raised lip; timber gate leaves in
 * the front arches. They are built of dressed blocks with joints (observed m03, m19), so
 * they use the masonry material rather than the monolith's: a visible record of their
 * restoration. Sizes estimated.
 *
 * Each porch is drawn in a local frame: s across the porch, y up, d outward from the
 * church wall (d = 0 on the wall face).
 */
const WALL = 0.42;
const FLOOR = 0.2;
const ROOF = { thickness: 0.32, overhang: 0.1, band: 0.16, lip: 0.2, lipHeight: 0.1 };
/** Corner piers, central pier, and the solid zone between the arch crowns and the roof. */
const CORNER = 0.45;
const PIER = 0.5;
const LINTEL = 0.85;
/** Side-wall windows: width, sill below the wall top, jamb height. */
const SIDE_WINDOW = { width: 0.42, below: 1.75, jamb: 0.55 };
const LEAF = 0.07;

export interface PorchMaterials {
  masonry: THREE.Material;
  timber: THREE.Material;
}

const OUTWARD: Record<Face, THREE.Vector3> = {
  W: new THREE.Vector3(-1, 0, 0),
  E: new THREE.Vector3(1, 0, 0),
  N: new THREE.Vector3(0, 0, -1),
  S: new THREE.Vector3(0, 0, 1),
};

/** Porch-local (s, y, d) → world. */
export function porchFrame(face: Face, at: number): THREE.Matrix4 {
  const d = OUTWARD[face];
  const up = new THREE.Vector3(0, 1, 0);
  const s = up.clone().cross(d);
  const origin =
    face === "W" ? new THREE.Vector3(OUTER.west, 0, at)
    : face === "E" ? new THREE.Vector3(OUTER.east, 0, at)
    : new THREE.Vector3(at, 0, face === "N" ? OUTER.north : OUTER.south);
  return new THREE.Matrix4().makeBasis(s, up, d).setPosition(origin);
}

/** The two front openings [a, b] across the porch and their springing height. */
function frontArches(p: Porch) {
  const span = (p.width - 2 * CORNER - PIER) / 2;
  const spring = p.height - LINTEL - span / 2;
  const a0 = -p.width / 2 + CORNER;
  return { span, spring, openings: [[a0, a0 + span], [a0 + span + PIER, a0 + 2 * span + PIER]] as [number, number][] };
}

export function buildPorches(batch: MeshBatch, mats: PorchMaterials): void {
  for (const p of PORCHES) {
    const m = porchFrame(p.face, p.at);
    const W = p.width, D = p.depth, H = p.height;
    const { span, spring, openings } = frontArches(p);

    // Front wall with its two arches, each framed by a raised band springing from impost blocks.
    batch.add(mats.masonry, arcadedWall(W, H, openings, spring).translate(0, 0, D - WALL), m);
    for (const [a, b] of openings) {
      const arch = roundArchContour((a + b) / 2, FLOOR, span, spring - FLOOR);
      const band = archBand(arch, spring);
      batch.add(mats.masonry, reliefGeometry(band, [], 0.05, D), m);
      for (const s of [a, b]) batch.add(mats.masonry, blockGeometry(s - 0.09, spring - 0.18, D - WALL - 0.05, s + 0.09, spring, D + 0.06), m);
    }

    // Side walls, each with two small arched windows high up.
    for (const side of [-1, 1]) {
      const w = SIDE_WINDOW;
      const centres = [D * 0.3, D * 0.68].map((c) => c - D / 2);
      const wall = windowWall(D, H, centres, w.width, H - w.below, w.jamb);
      // Built along s, then turned to run outward along d, its thickness inside the porch's edge.
      wall.rotateY(-Math.PI / 2).translate(side > 0 ? W / 2 : -W / 2 + WALL, 0, D / 2);
      batch.add(mats.masonry, wall, m);
    }

    // Floor slab; roof slab with a cornice band and a raised lip round its top.
    batch.add(mats.masonry, blockGeometry(-W / 2, 0, 0, W / 2, FLOOR, D), m);
    const o = ROOF.overhang, t = ROOF.thickness, l = ROOF.lip, lh = ROOF.lipHeight;
    batch.add(mats.masonry, blockGeometry(-W / 2 - 0.05, H - ROOF.band, 0, W / 2 + 0.05, H, D + 0.05), m);
    batch.add(mats.masonry, blockGeometry(-W / 2 - o, H, 0, W / 2 + o, H + t, D + o), m);
    const y0 = H + t, y1 = y0 + lh;
    batch.add(mats.masonry, blockGeometry(-W / 2 - o, y0, D + o - l, W / 2 + o, y1, D + o), m);
    batch.add(mats.masonry, blockGeometry(-W / 2 - o, y0, 0, -W / 2 - o + l, y1, D + o - l), m);
    batch.add(mats.masonry, blockGeometry(W / 2 + o - l, y0, 0, W / 2 + o, y1, D + o - l), m);

    // Timber gate leaves, one per arch, swung open into the porch against the outer jambs.
    for (const [k, [a, b]] of openings.entries()) {
      const hinge = k === 0 ? a : b;
      const sign = k === 0 ? 1 : -1;
      const leaf = blockGeometry(0, FLOOR + 0.02, 0, LEAF, spring - 0.05, span - 0.04);
      leaf.translate(hinge + (sign > 0 ? 0.01 : -LEAF - 0.01), 0, D - WALL - (span - 0.04));
      batch.add(mats.timber, leaf, m);
    }
  }
}

/** Raised band following an arch: its jambs from the springing up and the semicircle. */
function archBand(arch: THREE.Vector2[], spring: number): THREE.Vector2[] {
  const head = arch.filter((p) => p.y >= spring - 1e-6);
  const outer = offsetContour(arch, 0.12).filter((p) => p.y >= spring - 1e-6);
  return [...head.reverse(), ...outer];
}

/**
 * Wall of length `length` (along local x, centred) and `height`, `WALL` thick along +z,
 * with round-headed openings [a, b] cut from its bottom edge up to `spring` + half-width.
 */
function arcadedWall(length: number, height: number, openings: [number, number][], spring: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [new THREE.Vector2(-length / 2, 0)];
  for (const [a, b] of openings) {
    pts.push(new THREE.Vector2(a, 0), new THREE.Vector2(a, spring));
    const r = (b - a) / 2, c = (a + b) / 2;
    for (let i = 1; i < 16; i++) {
      const t = Math.PI - (i / 16) * Math.PI;
      pts.push(new THREE.Vector2(c + r * Math.cos(t), spring + r * Math.sin(t)));
    }
    pts.push(new THREE.Vector2(b, spring), new THREE.Vector2(b, 0));
  }
  pts.push(new THREE.Vector2(length / 2, 0), new THREE.Vector2(length / 2, height), new THREE.Vector2(-length / 2, height));
  return new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: WALL, bevelEnabled: false, curveSegments: 1 });
}

/** Solid wall with small round-headed windows (centres along the wall, sill, width, jamb height). */
function windowWall(length: number, height: number, centres: number[], width: number, sill: number, jamb: number): THREE.BufferGeometry {
  const shape = new THREE.Shape([
    new THREE.Vector2(-length / 2, 0), new THREE.Vector2(length / 2, 0),
    new THREE.Vector2(length / 2, height), new THREE.Vector2(-length / 2, height),
  ]);
  for (const c of centres) shape.holes.push(new THREE.Path(roundArchContour(c, sill, width, jamb, 12)));
  return new THREE.ExtrudeGeometry(shape, { depth: WALL, bevelEnabled: false, curveSegments: 1 });
}

/** Plan rectangles (world x/z) of the porch walls, floors and gate leaves, for collision. */
export function porchFootprints() {
  return PORCHES.map((p) => {
    const m = porchFrame(p.face, p.at);
    const toWorld = (s: number, d: number) => new THREE.Vector3(s, 0, d).applyMatrix4(m);
    const box = (s0: number, d0: number, s1: number, d1: number) => {
      const a = toWorld(s0, d0), b = toWorld(s1, d1);
      return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) };
    };
    const W = p.width, D = p.depth;
    const { span, openings } = frontArches(p);
    const [[, b0], [a1]] = openings;
    const solids = [
      // Front wall: the two corner piers and the central pier.
      box(-W / 2, D - WALL, -W / 2 + CORNER, D),
      box(W / 2 - CORNER, D - WALL, W / 2, D),
      box(b0, D - WALL, a1, D),
      // Side walls.
      box(-W / 2, 0, -W / 2 + WALL, D),
      box(W / 2 - WALL, 0, W / 2, D),
      // Open gate leaves against the outer jambs.
      box(openings[0][0], D - WALL - span, openings[0][0] + LEAF + 0.02, D - WALL),
      box(openings[1][1] - LEAF - 0.02, D - WALL - span, openings[1][1], D - WALL),
    ];
    return { floor: box(-W / 2, 0, W / 2, D), floorTop: FLOOR, solids, top: p.height + ROOF.thickness };
  });
}
