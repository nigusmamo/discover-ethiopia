import * as THREE from "three";
import {
  axisPlane,
  blockGeometry,
  contourPlaneGeometry,
  offsetContour,
  reliefGeometry,
  roundArchContour,
  type Contour,
} from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { APSES, INTERIOR, LEVEL, OPENINGS, SANCTUARY_PIER, SUPPORTS_X, type Face } from "./dimensions";
import { openingHoles } from "./ornament";

/**
 * The interior (REFERENCE_ANALYSIS §4): a three-aisled basilica with five square piers
 * a side and two in the sanctuary, round arches, rolled-bracket capitals, flat painted
 * ceilings, a painted meander frieze over the nave arcade, false openings from the
 * galleries into the nave, a raised sanctuary behind a transverse arcade, and three
 * apses cut into the flat east wall. Proportions estimated; see dimensions.ts.
 */
export interface InteriorMaterials {
  stone: THREE.Material;
  floor: THREE.Material;
  dark: THREE.Material;
  cloth: THREE.Material;
  meander: THREE.Material;
  roundels: THREE.Material;
  ceilingA: THREE.Material;
  ceilingB: THREE.Material;
  capital: THREE.Material;
}

const I = INTERIOR;
const halfPier = I.pier / 2;
/** Offset of painted skins off the stone they cover, so they never flicker into it. */
const SKIN = 0.004;
const v2 = (u: number, v: number) => new THREE.Vector2(u, v);

export const floorAt = (x: number) => (x > I.sanctuaryStepX ? I.sanctuaryFloor : LEVEL.floor);

/** True if (x, y, z) is inside the church's interior volume (for exposure, hotspot placement). */
export function insideChurch(p: THREE.Vector3): boolean {
  return p.x > I.west && p.x < I.east && Math.abs(p.z) < I.halfWidth && p.y < I.naveCeiling && p.y > 0;
}

/**
 * `stone` takes plain carved surfaces (UVs dropped); `paint` keeps UVs for the
 * painted patterns.
 */
export function buildInterior(stone: MeshBatch, paint: MeshBatch, mats: InteriorMaterials): void {
  floors(stone, mats);
  innerWalls(stone, mats);
  for (const a of APSES) stone.add(mats.stone, apseGeometry(I.east, a.z, a.radius, I.sanctuaryFloor, a.jamb));
  piersAndCapitals(stone, paint, mats);
  for (const side of [-1, 1] as const) arcade(stone, paint, mats, side);
  transverseArches(stone, paint, mats);
  ceilings(paint, mats);
  // The permanently veiled sanctuary pier (documented; which pier is estimated).
  stone.add(mats.cloth, veilGeometry(SUPPORTS_X[SANCTUARY_PIER], -I.pierRow));
}

/**
 * Cloth wrapped round a pier from the floor to the capital, in soft vertical folds,
 * with the darker woven band running its full height (m38–m43, m54).
 */
function veilGeometry(x: number, z: number): THREE.BufferGeometry {
  const y0 = I.sanctuaryFloor, y1 = I.spring - I.capital.height - 0.02;
  const g = new THREE.CylinderGeometry(1, 1, y1 - y0, 48, 6, true);
  const p = g.getAttribute("position");
  const colour: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    // A rounded square just outside the pier, rippled into folds that loosen towards the floor.
    const square = halfPier * 1.08 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.85;
    const t = (p.getY(i) + (y1 - y0) / 2) / (y1 - y0);
    const r = square + 0.025 * Math.sin(a * 11) * (1.3 - t) + 0.015;
    p.setXYZ(i, Math.cos(a) * r, p.getY(i), Math.sin(a) * r);
    const band = Math.abs(a - Math.PI / 2) < 0.22 ? 0.55 : 1;
    colour.push(band, band * 0.97, band * 0.9);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
  g.computeVertexNormals();
  return g.translate(x, (y0 + y1) / 2, z);
}

function floors(batch: MeshBatch, mats: InteriorMaterials) {
  batch.add(mats.floor, blockGeometry(I.west, 0, -I.halfWidth, I.sanctuaryStepX, LEVEL.floor, I.halfWidth));
  batch.add(mats.floor, blockGeometry(I.sanctuaryStepX, 0, -I.halfWidth, I.east, I.sanctuaryFloor, I.halfWidth));
}

/** Plane facing into the church on each wall's inner side. */
const INNER = {
  S: axisPlane("z", I.halfWidth, -1),
  N: axisPlane("z", -I.halfWidth, 1),
  W: axisPlane("x", I.west, 1),
  E: axisPlane("x", I.east, -1),
};

function innerWalls(batch: MeshBatch, mats: InteriorMaterials) {
  const throughHoles = (face: Face) =>
    OPENINGS.filter((o) => o.face === face && o.through).flatMap((o) => {
      const plane = INNER[face];
      const u = face === "N" || face === "S" ? plane.u(o.at, 0) : plane.u(0, o.at);
      return openingHoles(o, u);
    });
  // Long walls: floor to the aisle ceilings (the galleries above are closed).
  for (const face of ["N", "S"] as const) {
    const p = INNER[face];
    const [u0, u1] = [p.u(I.west, 0), p.u(I.east, 0)].sort((a, b) => a - b);
    const shape = new THREE.Shape([v2(u0, 0), v2(u1, 0), v2(u1, I.aisleCeiling), v2(u0, I.aisleCeiling)]);
    for (const h of throughHoles(face)) shape.holes.push(new THREE.Path(h));
    batch.add(mats.stone, new THREE.ShapeGeometry(shape, 1), p.matrix);
  }
  // End walls: to the aisle ceilings at the sides, to the nave ceiling in the middle.
  const outline = (p: (typeof INNER)["W"]): Contour => {
    const pts = [[-I.halfWidth, 0], [I.halfWidth, 0], [I.halfWidth, I.aisleCeiling], [I.pierRow + halfPier, I.aisleCeiling],
      [I.pierRow + halfPier, I.naveCeiling], [-I.pierRow - halfPier, I.naveCeiling], [-I.pierRow - halfPier, I.aisleCeiling], [-I.halfWidth, I.aisleCeiling]];
    return pts.map(([z, y]) => v2(p.u(0, z), y));
  };
  const west = new THREE.Shape(outline(INNER.W));
  for (const h of throughHoles("W")) west.holes.push(new THREE.Path(h));
  batch.add(mats.stone, new THREE.ShapeGeometry(west, 1), INNER.W.matrix);
  const east = new THREE.Shape(outline(INNER.E));
  for (const a of APSES) east.holes.push(new THREE.Path(roundArchContour(INNER.E.u(0, a.z), I.sanctuaryFloor, a.radius * 2, a.jamb)));
  batch.add(mats.stone, new THREE.ShapeGeometry(east, 1), INNER.E.matrix);
}

/**
 * An apse cut into a flat wall at x = `face` (opening towards −X): a half-cylinder
 * from the floor to the springing, a quarter-sphere above it, and its floor.
 */
function apseGeometry(face: number, zc: number, r: number, floor: number, jamb: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const spring = floor + jamb;
  const around = 18, rows = 6, dome = 8;
  const at = (theta: number, y: number, k = 1) => new THREE.Vector3(face + r * k * Math.cos(theta), y, zc + r * k * Math.sin(theta));
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, centre: THREE.Vector3) => {
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const toward = centre.clone().sub(a.clone().add(b).add(c).divideScalar(3));
    for (const p of n.dot(toward) >= 0 ? [a, b, c] : [a, c, b]) pos.push(p.x, p.y, p.z);
  };
  for (let i = 0; i < around; i++) {
    const t0 = -Math.PI / 2 + (i / around) * Math.PI, t1 = -Math.PI / 2 + ((i + 1) / around) * Math.PI;
    for (let j = 0; j < rows; j++) {
      const y0 = floor + (jamb * j) / rows, y1 = floor + (jamb * (j + 1)) / rows;
      const c = new THREE.Vector3(face, (y0 + y1) / 2, zc);
      tri(at(t0, y0), at(t1, y0), at(t1, y1), c);
      tri(at(t0, y0), at(t1, y1), at(t0, y1), c);
    }
    const centre = new THREE.Vector3(face, spring, zc);
    for (let j = 0; j < dome; j++) {
      const p0 = (j / dome) * (Math.PI / 2), p1 = ((j + 1) / dome) * (Math.PI / 2);
      const q = (t: number, p: number) => at(t, spring + r * Math.sin(p), Math.cos(p));
      tri(q(t0, p0), q(t1, p0), q(t1, p1), centre);
      if (j < dome - 1) tri(q(t0, p0), q(t1, p1), q(t0, p1), centre);
    }
    tri(new THREE.Vector3(face, floor, zc), at(t0, floor), at(t1, floor), new THREE.Vector3(face, floor + 1, zc));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function piersAndCapitals(stone: MeshBatch, paint: MeshBatch, mats: InteriorMaterials) {
  const c = I.capital;
  const shaftTop = I.spring - c.height;
  SUPPORTS_X.forEach((x, k) => {
    const respond = k === 0 || k === SUPPORTS_X.length - 1;
    // Responds are half-piers engaged in the end walls.
    const x0 = k === 0 ? x : x - halfPier;
    const x1 = k === SUPPORTS_X.length - 1 ? x : x + halfPier;
    for (const side of [-1, 1]) {
      const z = side * I.pierRow;
      stone.add(mats.stone, blockGeometry(x0, 0, z - halfPier, x1, shaftTop, z + halfPier));
      // Capital: a block with rolled brackets projecting towards the arches (m48, m49).
      const o = c.overhang;
      paint.add(mats.capital, blockGeometry(x0 - (k === 0 ? 0 : o), shaftTop, z - halfPier - o, x1 + (respond && k > 0 ? 0 : o), I.spring, z + halfPier + o));
      for (const dir of [-1, 1]) {
        if ((k === 0 && dir < 0) || (k === SUPPORTS_X.length - 1 && dir > 0)) continue;
        const roll = new THREE.CylinderGeometry(c.roll, c.roll, I.pier + 2 * o, 14, 1);
        roll.rotateX(Math.PI / 2);
        roll.translate(x + dir * (halfPier + o * 0.5), I.spring - c.roll, z);
        paint.add(mats.capital, roll);
      }
    }
  });
}

/** Openings between consecutive supports: [west face, east face] of each arch. */
function bays(): [number, number][] {
  return SUPPORTS_X.slice(0, -1).map((x, k) => [x + halfPier, SUPPORTS_X[k + 1] - halfPier]);
}

/** Semicircle from a to b at height `spring`, `n` segments (points run a → b over the top). */
function arc(a: number, b: number, spring: number, n = 16): THREE.Vector2[] {
  const r = (b - a) / 2, c = (a + b) / 2;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI - (i / n) * Math.PI;
    return v2(c + r * Math.cos(t), spring + r * Math.sin(t));
  });
}

/**
 * Painted skin on the underside of an arch: the arch line (in the wall's own 2D
 * plane) swept across the wall's thickness, facing down into the opening.
 */
function soffitSkin(curve: THREE.Vector2[], depth: number, toWorld: THREE.Matrix4): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [];
  let s = 0;
  for (let i = 0; i + 1 < curve.length; i++) {
    const a = curve[i], b = curve[i + 1];
    const len = a.distanceTo(b);
    // Pull the skin towards the arch's centre line, below the stone.
    const inward = (p: THREE.Vector2) => p.clone().addScaledVector(p.clone().sub(v2((curve[0].x + curve[curve.length - 1].x) / 2, curve[0].y)).normalize(), -SKIN);
    const pa = inward(a), pb = inward(b);
    const u0 = s / depth, u1 = (s + len) / depth;
    // (a,0) (b,0) (b,d) / (a,0) (b,d) (a,d): with the curve running a → b over the top,
    // this winding faces the arch's centre, i.e. down into the opening.
    pos.push(pa.x, pa.y, 0, pb.x, pb.y, 0, pb.x, pb.y, depth, pa.x, pa.y, 0, pb.x, pb.y, depth, pa.x, pa.y, depth);
    uv.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
    s += len;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g.applyMatrix4(toWorld);
}

/** Flat quad with UVs 0..1, built in the XY plane facing +Z, then placed. */
function panel(w: number, h: number, uRepeat = 1): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * uRepeat);
  return g;
}

/** One longitudinal arcade (north side = −1), with its frieze and false gallery openings. */
function arcade(stone: MeshBatch, paint: MeshBatch, mats: InteriorMaterials, side: -1 | 1) {
  const z0 = side * I.pierRow - halfPier;
  const pts: THREE.Vector2[] = [v2(I.west, I.spring)];
  for (const [a, b] of bays()) pts.push(...arc(a, b, I.spring));
  pts.push(v2(I.east, I.spring), v2(I.east, I.naveCeiling), v2(I.west, I.naveCeiling));
  const wall = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: I.pier, bevelEnabled: false, curveSegments: 1 });
  stone.add(mats.stone, wall.translate(0, 0, z0));

  // Painted soffits: meander and roundels alternating bay by bay (m44, m50, m52; Simon pl. 7–10).
  bays().forEach(([a, b], k) => {
    const g = soffitSkin(arc(a, b, I.spring), I.pier, new THREE.Matrix4().makeTranslation(0, 0, z0));
    paint.add(k % 2 ? mats.roundels : mats.meander, g);
  });

  // Nave face: the meander frieze above the arcade (documented) and the false openings.
  const naveFace = side * (I.pierRow - halfPier);
  const plane = axisPlane("z", naveFace, side > 0 ? -1 : 1);
  const length = I.east - I.west;
  const band = panel(length, I.frieze.height, length / (I.frieze.height * 4));
  band.translate(plane.u((I.west + I.east) / 2, 0), I.frieze.bottom + I.frieze.height / 2, SKIN);
  paint.add(mats.meander, band, plane.matrix);
  for (const [a, b] of bays()) {
    const g = I.galleryOpening;
    const hole: Contour = roundArchContour(plane.u((a + b) / 2, 0), g.sill, g.width, g.height - g.width / 2);
    stone.add(mats.dark, contourPlaneGeometry(hole, SKIN), plane.matrix);
    stone.add(mats.stone, reliefGeometry(offsetContour(hole, 0.07), [hole], 0.035), plane.matrix);
  }
}

/** Shape in (z, y), extruded across x by the pier width and centred on `x`. */
function acrossAt(shape: THREE.Shape, x: number): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: I.pier, bevelEnabled: false, curveSegments: 1 });
  // Shape x → world z, extrusion → world x (a rotation, so faces keep their winding).
  return g.rotateY(-Math.PI / 2).translate(x + halfPier, 0, 0);
}

/** Same placement for painted skins built in (z, y) with depth along local z. */
const acrossMatrix = (x: number) => new THREE.Matrix4().makeTranslation(x + halfPier, 0, 0).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2));

/**
 * Arches across the aisles from every pier to the side walls, and the wide arch over
 * the nave in front of the sanctuary (the arcade that separates it, developer brief).
 */
function transverseArches(stone: MeshBatch, paint: MeshBatch, mats: InteriorMaterials) {
  const aisle = (zIn: number, zOut: number) => {
    const [a, b] = [zIn, zOut].sort((p, q) => p - q);
    return { a, b, curve: arc(a, b, I.spring) };
  };
  SUPPORTS_X.slice(1, -1).forEach((x) => {
    for (const side of [-1, 1]) {
      const { a, b, curve } = aisle(side * (I.pierRow + halfPier), side * I.halfWidth);
      // Spandrel: from the springing up to the aisle ceiling, minus the arch.
      stone.add(mats.stone, acrossAt(new THREE.Shape([v2(a, I.spring), v2(a, I.aisleCeiling), v2(b, I.aisleCeiling), v2(b, I.spring), ...curve.slice(1, -1).reverse()]), x));
      paint.add(mats.roundels, soffitSkin(curve, I.pier, acrossMatrix(x)));
    }
  });
  // Sanctuary arch over the nave, with the wall above it up to the ceiling.
  const x = SUPPORTS_X[SANCTUARY_PIER];
  const a = -(I.pierRow - halfPier), b = I.pierRow - halfPier;
  const curve = arc(a, b, I.spring, 24);
  stone.add(mats.stone, acrossAt(new THREE.Shape([v2(a, I.spring), v2(a, I.naveCeiling), v2(b, I.naveCeiling), v2(b, I.spring), ...curve.slice(1, -1).reverse()]), x));
  paint.add(mats.meander, soffitSkin(curve, I.pier, acrossMatrix(x)));
}

/** Painted ceilings: nave bays at the nave ceiling, aisle bays at the gallery floor (m44, m46, m47; Simon pl. 11). */
function ceilings(paint: MeshBatch, mats: InteriorMaterials) {
  const nave = I.pierRow - halfPier;
  for (let k = 0; k + 1 < SUPPORTS_X.length; k++) {
    const x0 = SUPPORTS_X[k], x1 = SUPPORTS_X[k + 1];
    for (const [z0, z1] of [[-nave, 0], [0, nave]]) {
      const g = panel(x1 - x0, z1 - z0).rotateX(Math.PI / 2).translate((x0 + x1) / 2, I.naveCeiling - SKIN, (z0 + z1) / 2);
      paint.add(k % 2 ? mats.ceilingB : mats.ceilingA, g);
    }
    for (const side of [-1, 1]) {
      const za = side * (I.pierRow + halfPier), zb = side * I.halfWidth;
      const g = panel(x1 - x0, Math.abs(zb - za)).rotateX(Math.PI / 2).translate((x0 + x1) / 2, I.aisleCeiling - SKIN, (za + zb) / 2);
      paint.add(mats.ceilingA, g);
    }
  }
}
