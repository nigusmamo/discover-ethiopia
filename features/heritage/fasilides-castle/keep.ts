import * as THREE from "three";
import { axisPlane, blockGeometry, contourPlaneGeometry, offsetContour, revealGeometry, roundArchContour, type AxisPlane, type Contour } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import {
  BAYS,
  BLOCK,
  CHAMBER,
  CREST,
  FIREPLACE,
  INNER,
  INNER_DOOR,
  INNER_DOORS,
  LEVEL,
  OPENINGS,
  PARTITION,
  ROUND_TOWERS,
  TALL_TOWER,
  WALL,
  type Face,
  type Opening,
} from "./dimensions";
import { archDressing, merlonRow, openingContour } from "./ornament";

/**
 * The main block (REFERENCE_ANALYSIS §3.1, §3.5, §3.8): thick rubble walls with their
 * round-headed doors and windows dressed in red tuff, string courses, the crenellated
 * parapet round the roof terrace, the two interior partitions that divide each floor
 * into three bays (with their doors and the dining rooms' shared fireplace), the floors,
 * and the timber-beamed ceilings. The towers, the rooftop chamber and the stairs are
 * built in towers.ts and stairs.ts.
 */
export interface KeepMaterials {
  rubble: THREE.Material;
  tuff: THREE.Material;
  plaster: THREE.Material;
  floor: THREE.Material;
  deck: THREE.Material;
  timber: THREE.Material;
  dark: THREE.Material;
  /** Rendered domes and vaults. */
  dome: THREE.Material;
  /** Faint painted bands of the fresco remains. */
  fresco: THREE.Material;
  /** Pale dressed stone: pilasters of the tall openings, string courses, copings. */
  dressing: THREE.Material;
  /** Door and shutter leaves: warm brown planks (Zamani model, f10, f60). */
  doors: THREE.Material;
}

const v2 = (u: number, v: number) => new THREE.Vector2(u, v);

export const OUTER_PLANES: Record<Face, AxisPlane> = {
  N: axisPlane("z", -BLOCK.halfZ, -1),
  S: axisPlane("z", BLOCK.halfZ, 1),
  W: axisPlane("x", -BLOCK.halfX, -1),
  E: axisPlane("x", BLOCK.halfX, 1),
};
const INNER_PLANES: Record<Face, AxisPlane> = {
  N: axisPlane("z", -INNER.halfZ, 1),
  S: axisPlane("z", INNER.halfZ, -1),
  W: axisPlane("x", -INNER.halfX, 1),
  E: axisPlane("x", INNER.halfX, -1),
};
const along = (face: Face) => face === "N" || face === "S";
export const uOn = (plane: AxisPlane, face: Face, at: number) => (along(face) ? plane.u(at, 0) : plane.u(0, at));
const halfOf = (face: Face) => (along(face) ? BLOCK.halfX : BLOCK.halfZ);

/** A wall slab in face space: outline with holes, extruded `thickness` back from the face. */
export function slab(outline: Contour, holes: Contour[], thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(outline);
  for (const h of holes) shape.holes.push(new THREE.Path(h));
  return new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -thickness);
}

const rect = (u0: number, v0: number, u1: number, v1: number): Contour => [v2(u0, v0), v2(u1, v0), v2(u1, v1), v2(u0, v1)];

export function buildKeep(batch: MeshBatch, mats: KeepMaterials): void {
  for (const face of ["N", "S", "E", "W"] as Face[]) outerWall(batch, mats, face);
  partitions(batch, mats);
  floorsAndCeilings(batch, mats);
}

/**
 * Parts of each face's parapet: where the tall tower or the rooftop chamber rises, the
 * wall continues as their wall instead (towers.ts).
 */
function parapetRuns(face: Face): [number, number][] {
  const h = halfOf(face);
  // Leave the merlons clear of the round towers' cylinders.
  const r = Math.max(...ROUND_TOWERS.map((t) => t.radius)) + 0.15;
  const runs: Record<Face, [number, number][]> = {
    // u runs along each plane's own direction: N u = −x, S u = x, W u = z, E u = −z.
    N: [[-h + r, h - r]],
    S: [[TALL_TOWER.x1, h - r]],
    W: [[-h + r, CREST.z - CREST.halfWidth], [CREST.z + CREST.halfWidth, TALL_TOWER.z0]],
    E: [[-h + r, -CHAMBER.z1], [-CHAMBER.z0, h - r]],
  };
  return runs[face].map(([a, b]) => [Math.max(a, -h + r), Math.min(b, h - r)] as [number, number]).filter(([a, b]) => b > a);
}

function outerWall(batch: MeshBatch, mats: KeepMaterials, face: Face) {
  const plane = OUTER_PLANES[face];
  const m = plane.matrix;
  const h = halfOf(face);
  const openings = OPENINGS.filter((o) => o.face === face);
  const holes = openings.map((o) => openingContour(o, uOn(plane, face, o.at)));
  // The thick wall up to the roof terrace.
  batch.add(mats.rubble, slab(rect(-h, -0.3, h, LEVEL.roof), holes, WALL), m);
  for (const o of openings) {
    const u = uOn(plane, face, o.at);
    const spring = o.sill + o.height - o.width / 2;
    if (o.dressed) for (const g of archDressing(u, spring, o.width / 2)) batch.add(mats.tuff, g, m);
    if (o.kind === "tall") for (const g of pilasters(u, o.sill, spring, o.width)) batch.add(mats.dressing, g, m);
    for (const [mat, g] of leaves(o, u)) batch.add(mat === "doors" ? mats.doors : mats.dressing, g, m);
    if (o.steps) for (const g of doorSteps(o, u)) batch.add(mats.dressing, g, m);
  }
  // Plaster inside, on the interior face, with the same holes.
  const inner = INNER_PLANES[face];
  const ih = along(face) ? INNER.halfX : INNER.halfZ;
  const innerHoles = openings.map((o) => openingContour(o, uOn(inner, face, o.at)));
  batch.add(mats.plaster, contourPlaneGeometry(rect(-ih, 0, ih, LEVEL.ceiling), 0.005, innerHoles), inner.matrix);
  // Plastered reveals on the inner half of each opening's depth (f40–f45).
  innerHoles.forEach((h, k) => {
    const doorLike = openings[k].kind === "door" || openings[k].kind === "tall";
    batch.add(mats.plaster, revealGeometry(offsetContour(h, -0.006), WALL * 0.55, doorLike), inner.matrix);
  });

  // String courses and the parapet with its merlons.
  for (const level of LEVEL.courses) batch.add(mats.dressing, blockGeometry(-h - 0.08, level, 0, h + 0.08, level + 0.15, 0.08), m);
  for (const [u0, u1] of parapetRuns(face)) {
    batch.add(mats.rubble, blockGeometry(u0, LEVEL.roof, -0.6, u1, LEVEL.parapet, 0), m);
    batch.add(mats.rubble, blockGeometry(u0, LEVEL.parapet - 0.12, -0.62, u1, LEVEL.parapet, 0.04), m);
    for (const g of merlonRow(u0, u1, 1.2, LEVEL.parapet, 0.62, LEVEL.merlon - LEVEL.parapet, -0.6, 0)) batch.add(mats.rubble, g, m);
  }
  if (face === "W") crest(batch, mats, plane);
}

/** Leaf thickness and how far inside the outer face the leaves hang. */
const LEAF = { thickness: 0.07, setBack: 0.25 };

/**
 * Timber leaves of an arched opening (Zamani model u00–u03, f10, f60): two plank leaves
 * shaped to the arch. Open ones stand folded back against the reveals, shut ones fill the
 * opening a little inside the face, with a dressed sill.
 */
function leaves(o: Opening, u: number): ["doors" | "dressing", THREE.BufferGeometry][] {
  const mode = o.leaves ?? (o.passage || o.kind === "door" ? "open" : o.kind === "tall" ? "shut" : "none");
  if (mode === "none") return [];
  const spring = o.sill + o.height - o.width / 2;
  if (mode === "shut") {
    const hole = openingContour(o, u);
    const slabG = new THREE.ExtrudeGeometry(new THREE.Shape(hole), { depth: LEAF.thickness, bevelEnabled: false, curveSegments: 1 });
    return [
      ["doors", slabG.translate(0, 0, -LEAF.setBack - LEAF.thickness)],
      ["doors", blockGeometry(u - 0.025, o.sill, -LEAF.setBack + 0.005, u + 0.025, spring + o.width / 2 - 0.02, -LEAF.setBack + 0.035)],
      ["dressing", blockGeometry(u - o.width / 2 - 0.05, o.sill - 0.06, -LEAF.setBack, u + o.width / 2 + 0.05, o.sill + 0.02, 0.06)],
    ];
  }
  const out: ["doors" | "dressing", THREE.BufferGeometry][] = [];
  for (const s of [-1, 1]) {
    const e = u + s * (o.width / 2 - 0.01);
    const u0 = Math.min(e, e - s * LEAF.thickness), u1 = Math.max(e, e - s * LEAF.thickness);
    out.push(["doors", blockGeometry(u0, o.sill + 0.01, -WALL + 0.1, u1, spring + 0.15, -WALL + 0.1 + o.width / 2 - 0.03)]);
  }
  return out;
}

/** Pale stone pilasters with capitals and bases framing a tall arched opening (u03, u05, f08). */
function pilasters(u: number, sill: number, spring: number, width: number): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const c = u + s * (width / 2 + 0.1);
    parts.push(blockGeometry(c - 0.09, sill, 0, c + 0.09, spring - 0.12, 0.09));
    parts.push(blockGeometry(c - 0.14, spring - 0.14, 0, c + 0.14, spring, 0.14));
    parts.push(blockGeometry(c - 0.13, sill, 0, c + 0.13, sill + 0.14, 0.12));
  }
  return parts;
}

/** Outside steps up to a raised door, coming straight out from the wall (u01, u08), and steps down inside. */
function doorSteps(o: Opening, u: number): THREE.BufferGeometry[] {
  return raisedDoorSteps(o).map((s) => blockGeometry(u - s.half, -0.3, s.w0, u + s.half, s.top, s.w1));
}

/** Steps of a raised door in face space: w > 0 outside, w < −WALL inside. */
export function raisedDoorSteps(o: Opening): { w0: number; w1: number; top: number; half: number }[] {
  const st = o.steps!;
  const rise = o.sill / st.count, tread = st.run / st.count;
  const out = Array.from({ length: st.count }, (_, k) => ({ w0: 0, w1: st.run - tread * k, top: rise * (k + 1), half: o.width / 2 + 0.35 }));
  // Inside, a narrower flight down to the floor along the same axis.
  const inner = Math.max(1, st.count - 1), ir = o.sill / (inner + 1);
  for (let k = 0; k < inner; k++) out.push({ w0: -WALL - 0.3 * (inner - k), w1: -WALL, top: ir * (k + 1), half: o.width / 2 });
  return out;
}

/**
 * The curved gable crest over the middle of the balcony front (u05, u08; E2): it rises
 * from the parapet in two shoulders to a segmental top, pierced by an arched opening onto
 * a small balcony at roof level, with three small pinnacles.
 */
function crest(batch: MeshBatch, mats: KeepMaterials, plane: AxisPlane) {
  const c = plane.u(0, CREST.z), hw = CREST.halfWidth, y0 = LEVEL.roof;
  const pts: Contour = [v2(c - hw, y0), v2(c + hw, y0), v2(c + hw, CREST.shoulder), v2(c + hw * 0.62, CREST.shoulder)];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI;
    pts.push(v2(c + hw * 0.62 * Math.cos(a), CREST.shoulder + (CREST.top - CREST.shoulder) * Math.sin(a)));
  }
  pts.push(v2(c - hw * 0.62, CREST.shoulder), v2(c - hw, CREST.shoulder));
  const o = CREST.opening;
  const hole = roundArchContour(c, y0, o.width, o.height - o.width / 2, 16);
  // The opening reaches the roof: cut it as a notch in the outline.
  const outline: Contour = [pts[0], v2(c - o.width / 2, y0), ...hole.slice(2).reverse(), v2(c + o.width / 2, y0), ...pts.slice(1)];
  batch.add(mats.rubble, slab(outline, [], 0.6), plane.matrix);
  for (const g of archDressing(c, y0 + o.height - o.width / 2, o.width / 2)) batch.add(mats.tuff, g, plane.matrix);
  batch.add(mats.dressing, blockGeometry(c - hw - 0.06, CREST.shoulder - 0.1, -0.62, c + hw + 0.06, CREST.shoulder + 0.02, 0.05), plane.matrix);
  for (const du of [-hw * 0.85, 0, hw * 0.85]) {
    const v = du === 0 ? CREST.top : CREST.shoulder;
    batch.add(mats.rubble, blockGeometry(c + du - 0.18, v - 0.05, -0.45, c + du + 0.18, v + 0.55, -0.1), plane.matrix);
    batch.add(mats.dressing, blockGeometry(c + du - 0.22, v + 0.55, -0.48, c + du + 0.22, v + 0.65, -0.07), plane.matrix);
  }
}

/** Door shapes cut in the partitions: round-headed, from a floor level. */
const innerDoor = (u: number, floor: number): Contour => roundArchContour(u, floor, INNER_DOOR.width, INNER_DOOR.height - INNER_DOOR.width / 2, 16);

/**
 * The two partitions, full height through both floors, each pierced by doors on both
 * floors; the southern one also carries the dining rooms' shared fireplace on the main
 * floor and the doors into the tall tower's stair.
 */
function partitions(batch: MeshBatch, mats: KeepMaterials) {
  const L = INNER.halfX;
  // Plane facing −z at the partition's north face; u = −x.
  const make = (zNorth: number, doors: number[], extra: Contour[]) => {
    const plane = axisPlane("z", zNorth, -1);
    const holes: Contour[] = [...extra];
    // Ground-floor doors reach the bottom edge: cut them as notches in the outline.
    const ground = [...doors].map((x) => plane.u(x, 0)).sort((a, b) => a - b);
    const outline: Contour = [v2(-L, 0)];
    for (const u of ground) {
      const d = innerDoor(u, 0);
      // Up the left jamb, over the head from left to right, down the right jamb.
      outline.push(v2(u - INNER_DOOR.width / 2, 0), ...d.slice(2).reverse(), v2(u + INNER_DOOR.width / 2, 0));
    }
    outline.push(v2(L, 0), v2(L, LEVEL.ceiling), v2(-L, LEVEL.ceiling));
    for (const x of doors) holes.push(innerDoor(plane.u(x, 0), LEVEL.main));
    batch.add(mats.plaster, slab(outline, holes, PARTITION), plane.matrix);
    for (const x of doors) {
      const u = plane.u(x, 0);
      for (const floor of [0, LEVEL.main]) {
        const spring = floor + INNER_DOOR.height - INNER_DOOR.width / 2;
        for (const g of archDressing(u, spring, INNER_DOOR.width / 2)) batch.add(mats.tuff, g, plane.matrix);
        // Same dressing on the far face.
        const back = new THREE.Matrix4().makeTranslation(0, 0, -PARTITION).multiply(new THREE.Matrix4().makeScale(1, 1, -1));
        for (const g of archDressing(u, spring, INNER_DOOR.width / 2)) {
          g.applyMatrix4(back);
          flipWinding(g);
          batch.add(mats.tuff, g, plane.matrix);
        }
      }
    }
    return plane;
  };
  make(BAYS.north[1], INNER_DOORS.northMiddle, []);
  const fp = axisPlane("z", BAYS.middle[1], -1);
  const fireplace = roundArchContour(fp.u(FIREPLACE.x, 0), LEVEL.main + 0.15, FIREPLACE.width, FIREPLACE.height - FIREPLACE.width / 2, 16);
  const plane = make(BAYS.middle[1], [...INNER_DOORS.middleSouth, INNER_DOORS.tower], [fireplace]);
  // The shared hearth: a raised stone sill and soot-blackened sides through the wall.
  batch.add(mats.dark, revealGeometry(fireplace, PARTITION), plane.matrix);
  batch.add(mats.floor, blockGeometry(FIREPLACE.x - FIREPLACE.width / 2 - 0.1, LEVEL.main, BAYS.middle[1] - 0.15, FIREPLACE.x + FIREPLACE.width / 2 + 0.1, LEVEL.main + 0.15, BAYS.south[0] + 0.15));
}

/** Reverses every triangle (after a mirroring transform). */
function flipWinding(g: THREE.BufferGeometry) {
  const idx = g.index;
  if (idx) {
    for (let k = 0; k < idx.count; k += 3) {
      const a = idx.getX(k + 1);
      idx.setX(k + 1, idx.getX(k + 2));
      idx.setX(k + 2, a);
    }
  } else {
    const p = g.getAttribute("position");
    for (let k = 0; k < p.count; k += 3) {
      const t = new THREE.Vector3().fromBufferAttribute(p, k + 1);
      p.setXYZ(k + 1, p.getX(k + 2), p.getY(k + 2), p.getZ(k + 2));
      p.setXYZ(k + 2, t.x, t.y, t.z);
    }
  }
  g.computeVertexNormals();
}

/** Plan rectangles of each bay on a floor (the south bay stops at the tall tower). */
export function bayRects(): { x0: number; x1: number; z0: number; z1: number }[] {
  return [
    { x0: -INNER.halfX, x1: INNER.halfX, z0: BAYS.north[0], z1: BAYS.north[1] },
    { x0: -INNER.halfX, x1: INNER.halfX, z0: BAYS.middle[0], z1: BAYS.middle[1] },
    { x0: TALL_TOWER.x1, x1: INNER.halfX, z0: BAYS.south[0], z1: BAYS.south[1] },
  ];
}

/**
 * Floors and ceilings: a stone-flagged ground floor; the main floor carried on timber
 * beams (seen from below as the ground floor's ceiling); the main floor's timber ceiling
 * of large beams across each bay with close joists over them (f17–f19, f40–f44;
 * reconstructed, UMN); and the roof terrace above.
 */
function floorsAndCeilings(batch: MeshBatch, mats: KeepMaterials) {
  for (const b of bayRects()) {
    batch.add(mats.floor, blockGeometry(b.x0, -0.2, b.z0, b.x1, 0.02, b.z1));
    batch.add(mats.floor, blockGeometry(b.x0, LEVEL.main - 0.12, b.z0, b.x1, LEVEL.main, b.z1));
    batch.add(mats.timber, blockGeometry(b.x0, LEVEL.main - 0.42, b.z0, b.x1, LEVEL.main - 0.12, b.z1));
    beams(batch, mats, b, LEVEL.main - 0.42);
    batch.add(mats.timber, blockGeometry(b.x0, LEVEL.ceiling, b.z0, b.x1, LEVEL.ceiling + 0.12, b.z1));
    beams(batch, mats, b, LEVEL.ceiling);
    batch.add(mats.deck, blockGeometry(b.x0, LEVEL.ceiling + 0.12, b.z0, b.x1, LEVEL.roof, b.z1));
  }
  // The roof deck also covers the walls' tops and the partitions between the parapets.
  for (const [z0, z1] of [[BAYS.north[1], BAYS.middle[0]], [BAYS.middle[1], BAYS.south[0]]]) {
    batch.add(mats.deck, blockGeometry(-INNER.halfX, LEVEL.roof - 0.02, z0, INNER.halfX, LEVEL.roof, z1));
  }
  const ring = new THREE.Shape(rect(-BLOCK.halfX, -BLOCK.halfZ, BLOCK.halfX, BLOCK.halfZ));
  ring.holes.push(new THREE.Path(rect(-INNER.halfX, -INNER.halfZ, INNER.halfX, INNER.halfZ).reverse()));
  // Shape y → world −z after the rotation; the rectangles are symmetric, so this is exact.
  batch.add(mats.deck, new THREE.ShapeGeometry(ring, 1).rotateX(-Math.PI / 2).translate(0, LEVEL.roof + 0.001, 0));
}

/** Large beams across the bay's short span, with close joists along it resting on them. */
function beams(batch: MeshBatch, mats: KeepMaterials, b: { x0: number; x1: number; z0: number; z1: number }, underside: number) {
  const n = Math.max(2, Math.round((b.x1 - b.x0) / 1.15));
  const step = (b.x1 - b.x0) / n;
  for (let k = 1; k < n; k++) {
    const x = b.x0 + k * step;
    batch.add(mats.timber, blockGeometry(x - 0.12, underside - 0.32, b.z0, x + 0.12, underside, b.z1));
  }
  for (let z = b.z0 + 0.2; z < b.z1 - 0.1; z += 0.32) {
    batch.add(mats.timber, blockGeometry(b.x0, underside - 0.1, z - 0.045, b.x1, underside, z + 0.045));
  }
}
