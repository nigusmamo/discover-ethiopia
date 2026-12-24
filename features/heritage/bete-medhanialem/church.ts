import * as THREE from "three";
import { axisPlane, blockGeometry, reliefGeometry, ribbonContour, type AxisPlane, type Contour } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { fbm3 } from "@/engine/utils/noise";
import {
  BODY,
  COLONNADE,
  DOOR,
  INNER,
  LEVEL,
  OPENINGS,
  OUTER,
  PODIUM,
  SIDE_DOOR_X,
  SOUTH_REBUILT_WEST_OF,
  TIE_BEAM,
  WALL,
  type Face,
} from "./dimensions";
import { blindArch, crossPanel, openingHoles, openingParts, panelFrame } from "./ornament";

/**
 * The monolith from outside (REFERENCE_ANALYSIS §3.1–§3.3): the podium, the church's
 * walls with their two tiers of openings and two string courses, the 34-pillar
 * colonnade with its corner tie-beams, the entablature it carries with the frieze of
 * blind arches, and the low two-slope roof. The interior is built in interior.ts.
 */
export interface ExteriorMaterials {
  walls: THREE.Material;
  roof: THREE.Material;
  /** Rebuilt pillars: coursed blocks. */
  masonry: THREE.Material;
  podium: THREE.Material;
  dark: THREE.Material;
}

const v2 = (u: number, v: number) => new THREE.Vector2(u, v);

/** Outer wall planes; w points out of the church. */
export const OUTER_PLANES: Record<Face, AxisPlane> = {
  S: axisPlane("z", BODY.halfWidth, 1),
  N: axisPlane("z", -BODY.halfWidth, -1),
  W: axisPlane("x", -BODY.halfLength, -1),
  E: axisPlane("x", BODY.halfLength, 1),
};
/** Inner wall planes; w points into the church. */
export const INNER_PLANES: Record<Face, AxisPlane> = {
  S: axisPlane("z", INNER.halfWidth, -1),
  N: axisPlane("z", -INNER.halfWidth, 1),
  W: axisPlane("x", -INNER.halfLength, 1),
  E: axisPlane("x", INNER.halfLength, -1),
};

const long = (face: Face) => face === "N" || face === "S";
/** u of a position `at` along a face (world x on N/S, world z on E/W). */
export const uOn = (plane: AxisPlane, face: Face, at: number) => (long(face) ? plane.u(at, 0) : plane.u(0, at));

/**
 * The frieze's courses (a15, a36; heights estimated): a plain architrave over the pillars,
 * the field of blind arches with an impost band at their springing, and a cornice in
 * two steps on which the roof's edge lies.
 */
const FRIEZE = { architrave: LEVEL.frieze + 0.3, impost: LEVEL.frieze + 0.46, cornice: 10.02, top: 10.25 };
/** Raised dressed kerb along the gable ends of the roof (a15). */
const KERB = { width: 0.42, height: 0.12 };
/** The roof's gable line: from the eaves up to the ridge on the axis (Miquel's 11 m). */
export const roofTop = (z: number) => FRIEZE.top + (LEVEL.ridge - FRIEZE.top) * (1 - Math.min(1, Math.abs(z) / OUTER.halfWidth));

export function buildExterior(batch: MeshBatch, mats: ExteriorMaterials): void {
  podium(batch, mats);
  for (const face of ["N", "S", "E", "W"] as Face[]) wallFace(batch, mats, face);
  colonnade(batch, mats);
  entablature(batch, mats);
  roof(batch, mats);
}

/** The rock podium (Simon's 33.50 × 23.50 frame), open over the church's floor, with steps to the three doors. */
function podium(batch: MeshBatch, mats: ExteriorMaterials) {
  const { halfLength: L, halfWidth: W, height } = PODIUM;
  const shape = new THREE.Shape([v2(-L, -W), v2(L, -W), v2(L, W), v2(-L, W)]);
  shape.holes.push(new THREE.Path([v2(-INNER.halfLength, -INNER.halfWidth), v2(-INNER.halfLength, INNER.halfWidth), v2(INNER.halfLength, INNER.halfWidth), v2(INNER.halfLength, -INNER.halfWidth)]));
  const g = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 1 });
  batch.add(mats.podium, g.rotateX(-Math.PI / 2));
  for (const s of podiumSteps()) batch.add(mats.podium, blockGeometry(s.x0, 0, s.z0, s.x1, s.top, s.z1));
}

/** Two steps up to the podium before each door (estimated: the photos do not show them clearly). */
export function podiumSteps(): { x0: number; x1: number; z0: number; z1: number; top: number }[] {
  const tread = 0.35, half = 1.1, rise = PODIUM.height / 3;
  const out = [];
  for (let k = 0; k < 2; k++) {
    const d0 = (2 - k) * tread, d1 = (1 - k) * tread, top = rise * (k + 1);
    out.push({ x0: -PODIUM.halfLength - d0, x1: -PODIUM.halfLength - d1, z0: -half, z1: half, top });
    for (const s of [-1, 1]) {
      const [z0, z1] = [s * (PODIUM.halfWidth + d0), s * (PODIUM.halfWidth + d1)].sort((a, b) => a - b);
      out.push({ x0: SIDE_DOOR_X - half, x1: SIDE_DOOR_X + half, z0, z1, top });
    }
  }
  return out;
}

function wallFace(batch: MeshBatch, mats: ExteriorMaterials, face: Face) {
  const plane = OUTER_PLANES[face];
  const h = long(face) ? BODY.halfLength : BODY.halfWidth;
  const openings = OPENINGS.filter((o) => o.face === face);
  // Outer surface, from inside the podium up to the entablature's underside.
  const shape = new THREE.Shape([v2(-h, LEVEL.floor - 0.4), v2(h, LEVEL.floor - 0.4), v2(h, LEVEL.frieze), v2(-h, LEVEL.frieze)]);
  for (const o of openings) for (const c of openingHoles(o, uOn(plane, face, o.at))) shape.holes.push(new THREE.Path(c));
  batch.add(mats.walls, new THREE.ShapeGeometry(shape, 1), plane.matrix);
  for (const o of openings) {
    const parts = openingParts(o, uOn(plane, face, o.at), WALL);
    for (const g of parts.stone) batch.add(mats.walls, g, plane.matrix);
    for (const g of parts.dark) batch.add(mats.dark, g, plane.matrix);
  }
  // Plinth band (broken at the doors) and the two string courses, which run round the corners.
  const p = 0.06;
  const doors = openings.filter((o) => o.kind === "keyhole").map((o) => uOn(plane, face, o.at)).sort((a, b) => a - b);
  let start = -h - p;
  for (const u of [...doors, Infinity]) {
    const end = Math.min(h + p, u - DOOR.width / 2 - 0.15);
    batch.add(mats.walls, blockGeometry(start, LEVEL.floor, 0, end, LEVEL.floor + 0.2, p), plane.matrix);
    start = u + DOOR.width / 2 + 0.15;
  }
  for (const level of [LEVEL.course1, LEVEL.course2]) {
    batch.add(mats.walls, blockGeometry(-h - p, level, 0, h + p, level + LEVEL.courseHeight, p), plane.matrix);
  }
}

/** True for a pillar shown as rebuilt (see SOUTH_REBUILT_WEST_OF). */
const rebuilt = (x: number, z: number) => z > 0 && x < SOUTH_REBUILT_WEST_OF;

/** Plan rectangles of the 34 pillars. */
export function pillarFootprints(): { x0: number; x1: number; z0: number; z1: number; rebuilt: boolean }[] {
  const C = COLONNADE;
  const out = [];
  const box = (x: number, z: number, dx: number, dz: number) => ({ x0: x - dx / 2, x1: x + dx / 2, z0: z - dz / 2, z1: z + dz / 2, rebuilt: rebuilt(x, z) });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push(box(sx * C.endX, sz * C.sideZ, C.corner, C.corner));
  for (const sz of [-1, 1]) for (const x of C.longX) out.push(box(x, sz * C.sideZ, C.along, C.deep));
  for (const sx of [-1, 1]) for (const z of C.endZ) out.push(box(sx * C.endX, z, C.deep, C.along));
  return out;
}

/** Beams from the pillars next to each corner back to the wall (a03, a14, a26). */
export function tieBeams(): { x0: number; x1: number; z0: number; z1: number }[] {
  const C = COLONNADE, w = TIE_BEAM.width / 2;
  const out = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = sx * C.longX[C.longX.length - 1];
      const [z0, z1] = [sz * BODY.halfWidth, sz * (C.sideZ - C.deep / 2)].sort((a, b) => a - b);
      out.push({ x0: x - w, x1: x + w, z0, z1 });
      const z = sz * C.endZ[C.endZ.length - 1];
      const [x0, x1] = [sx * BODY.halfLength, sx * (C.endX - C.deep / 2)].sort((a, b) => a - b);
      out.push({ x0, x1, z0: z - w, z1: z + w });
    }
  }
  return out;
}

function colonnade(batch: MeshBatch, mats: ExteriorMaterials) {
  for (const p of pillarFootprints()) {
    batch.add(p.rebuilt ? mats.masonry : mats.walls, blockGeometry(p.x0, LEVEL.floor - 0.05, p.z0, p.x1, LEVEL.frieze + 0.01, p.z1));
  }
  for (const b of tieBeams()) batch.add(mats.walls, blockGeometry(b.x0, TIE_BEAM.bottom, b.z0, b.x1, TIE_BEAM.top, b.z1));
}

/**
 * The entablature over the colonnade: a plain architrave on the pillars; above it the
 * frieze of blind arches with double rims, one between each pair of pillars, with framed
 * panels between them and a square cross panel in each bay next to a corner; and a
 * cornice in two steps. On the end faces the arches step up beneath the gable (a03),
 * which carries a raking cornice and the roof's kerb. Its underside is the ceiling of the
 * walk between the pillars and the wall.
 */
function entablature(batch: MeshBatch, mats: ExteriorMaterials) {
  const C = COLONNADE;
  const faces: { plane: AxisPlane; supports: number[]; half: number; gable: boolean; along: (a: number) => number }[] = [
    { plane: axisPlane("z", OUTER.halfWidth, 1), supports: [-C.endX, ...C.longX, C.endX], half: OUTER.halfLength, gable: false, along: (x) => x },
    { plane: axisPlane("z", -OUTER.halfWidth, -1), supports: [-C.endX, ...C.longX, C.endX], half: OUTER.halfLength, gable: false, along: (x) => -x },
    { plane: axisPlane("x", OUTER.halfLength, 1), supports: [-C.sideZ, ...C.endZ, C.sideZ], half: OUTER.halfWidth, gable: true, along: (z) => -z },
    { plane: axisPlane("x", -OUTER.halfLength, -1), supports: [-C.sideZ, ...C.endZ, C.sideZ], half: OUTER.halfWidth, gable: true, along: (z) => z },
  ];
  const F = FRIEZE;
  for (const f of faces) {
    const m = f.plane.matrix;
    const gableTop = (u: number) => roofTop(u) + KERB.height;
    const outline: Contour = f.gable
      ? [v2(-f.half, LEVEL.frieze), v2(f.half, LEVEL.frieze), v2(f.half, gableTop(f.half)), v2(0, gableTop(0)), v2(-f.half, gableTop(f.half))]
      : [v2(-f.half, LEVEL.frieze), v2(f.half, LEVEL.frieze), v2(f.half, F.cornice + 0.01), v2(-f.half, F.cornice + 0.01)];
    const shape = new THREE.Shape(outline);
    const parts: THREE.BufferGeometry[] = [];
    // Extents of the arches and corner panels along the face, to frame the gaps between them.
    const taken: [number, number][] = [];
    f.supports.slice(0, -1).forEach((a, k) => {
      const b = f.supports[k + 1];
      const c = f.along((a + b) / 2), span = b - a;
      const rise = f.gable ? roofTop(c) - roofTop(f.half) : 0;
      if (k === 0 || k === f.supports.length - 2) {
        const item = crossPanel(c, (F.architrave + F.cornice) / 2 + rise * 0.5, 0.6);
        shape.holes.push(new THREE.Path(item.hole));
        parts.push(...item.parts);
        taken.push([c - 0.36, c + 0.36]);
        return;
      }
      const item = blindArch(c, F.architrave, Math.min(1.2, span * 0.55), F.impost - F.architrave + rise);
      shape.holes.push(new THREE.Path(item.hole));
      parts.push(...item.parts);
      taken.push([c - item.reach, c + item.reach]);
    });
    batch.add(mats.walls, new THREE.ShapeGeometry(shape, 1), m);
    for (const g of parts) batch.add(mats.walls, g, m);
    // Architrave: a plain projecting band over the pillars.
    batch.add(mats.walls, blockGeometry(-f.half - 0.07, LEVEL.frieze, 0, f.half + 0.07, F.architrave, 0.07), m);
    if (f.gable) {
      // Raking cornice under the kerb, following the gable.
      const line = [v2(-f.half - 0.1, roofTop(f.half) + 0.02), v2(0, roofTop(0) + 0.02), v2(f.half + 0.1, roofTop(f.half) + 0.02)];
      batch.add(mats.walls, reliefGeometry(ribbonContour(line, 0.16), [], 0.08), m);
      continue;
    }
    // Impost band and framed panels in the gaps between arches, then the cornice.
    taken.sort((p, q) => p[0] - q[0]);
    for (let k = 0; k + 1 < taken.length; k++) {
      const u0 = taken[k][1], u1 = taken[k + 1][0];
      if (u1 - u0 < 0.12) continue;
      batch.add(mats.walls, blockGeometry(u0, F.impost - 0.05, 0, u1, F.impost, 0.03), m);
      if (u1 - u0 > 0.4) batch.add(mats.walls, panelFrame(u0 + 0.08, F.impost + 0.07, u1 - 0.08, F.cornice - 0.06), m);
    }
    batch.add(mats.walls, blockGeometry(-f.half - 0.06, F.cornice, 0, f.half + 0.06, F.cornice + 0.09, 0.06), m);
    batch.add(mats.walls, blockGeometry(-f.half - 0.1, F.cornice + 0.09, 0, f.half + 0.1, F.top, 0.1), m);
  }
  // Underside, between the colonnade's outer faces and the church's walls (facing down).
  const ring = new THREE.Shape([v2(-OUTER.halfLength, -OUTER.halfWidth), v2(OUTER.halfLength, -OUTER.halfWidth), v2(OUTER.halfLength, OUTER.halfWidth), v2(-OUTER.halfLength, OUTER.halfWidth)]);
  ring.holes.push(new THREE.Path([v2(-BODY.halfLength, -BODY.halfWidth), v2(-BODY.halfLength, BODY.halfWidth), v2(BODY.halfLength, BODY.halfWidth), v2(BODY.halfLength, -BODY.halfWidth)]));
  batch.add(mats.walls, new THREE.ShapeGeometry(ring, 1).rotateX(Math.PI / 2).translate(0, LEVEL.frieze, 0));
}

/**
 * The roof (documented "toit à deux pans", very low): a weathered rock surface that
 * rises from the cornice to a rounded crest along the east–west axis (a15, a35). Its
 * rock has flaked away in shallow terraces and is crossed by cracks; it is smoother
 * near the edges, and a dressed kerb runs along both gable ends (a15). The profile and the
 * erosion are estimated, not measured.
 */
function roof(batch: MeshBatch, mats: ExteriorMaterials) {
  const L = OUTER.halfLength - 0.005, H = OUTER.halfWidth;
  const rise = LEVEL.ridge - FRIEZE.top;
  const cell = 0.2;
  const g = new THREE.PlaneGeometry(2 * L, 2 * H, Math.round((2 * L) / cell), Math.round((2 * H) / cell)).rotateX(-Math.PI / 2);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const toGable = L - Math.abs(x), toEave = H - Math.abs(z);
    // Rounded crest (a35) blending into the straight gable line at the ends.
    const crest = FRIEZE.top + rise * (1 - (Math.abs(z) / H) ** 1.6);
    const base = THREE.MathUtils.lerp(roofTop(z), crest, THREE.MathUtils.smoothstep(toGable, KERB.width, KERB.width + 1.6));
    // Flaking terraces and cracks, fading out towards the dressed edges.
    const n = (fbm3(x * 0.11, 3.7, z * 0.22) + 0.35 * fbm3(x * 0.5, 6.2, z * 0.5)) * 7;
    const terrace = Math.floor(n) + THREE.MathUtils.smoothstep(n - Math.floor(n), 0.82, 1);
    const crack = 1 - THREE.MathUtils.smoothstep(Math.abs(fbm3(x * 0.4, 8.1, z * 0.4) - 0.5), 0, 0.02);
    const swell = fbm3(x * 0.07, 5.5, z * 0.12) - 0.5;
    const grain = fbm3(x * 2.5, 1.9, z * 2.5) - 0.5;
    const wear = THREE.MathUtils.smoothstep(Math.min(toGable - KERB.width, toEave), 0.15, 1.6);
    let y = base + wear * (-0.13 * (terrace - 4.5) + 0.5 * swell - 0.08 * crack + 0.05 * grain);
    if (toGable < KERB.width) y = roofTop(z) + KERB.height;
    p.setY(i, Math.max(y, FRIEZE.top - 0.05));
  }
  g.computeVertexNormals();
  batch.add(mats.roof, g);
}
