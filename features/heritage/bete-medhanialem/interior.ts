import * as THREE from "three";
import { blockGeometry, contourPlaneGeometry, rectContour, revealGeometry } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { INNER_PLANES, uOn } from "./church";
import { GRAVES, INNER, INTERIOR, LEVEL, OPENINGS, type Face } from "./dimensions";
import { openingHoles } from "./ornament";

/**
 * The interior (REFERENCE_ANALYSIS §3.4): five aisles of eight bays on 28 square piers
 * (documented), round arches springing from the capitals both along and across the
 * church (a02), flat aisle ceilings and a round vault over the middle aisle (a43, a47),
 * low screens closing the west narthex and the east sanctuary with its two sacristies
 * (documented, a01), and three graves cut in the floor (a45). There are no paintings
 * (documented). Heights are estimated; see dimensions.ts.
 */
export interface InteriorMaterials {
  stone: THREE.Material;
  floor: THREE.Material;
  dark: THREE.Material;
  curtain: THREE.Material;
}

const I = INTERIOR;
const half = I.pier / 2;
const t2 = I.archThickness / 2;
const floorY = LEVEL.floor;
const shaftTop = I.spring - I.capital.height;
/** Half-width of the middle aisle between the faces of its arcades, and the vault's radius. */
export const NAVE_HALF = I.colsZ[2] - t2;
const v2 = (u: number, v: number) => new THREE.Vector2(u, v);

export const floorAt = () => floorY;

/** True if (x, y, z) is inside the church (for exposure). */
export function insideChurch(p: THREE.Vector3): boolean {
  return Math.abs(p.x) < INNER.halfLength && Math.abs(p.z) < INNER.halfWidth && p.y > 0.5 && p.y < I.vaultSpring + NAVE_HALF;
}

export function buildInterior(batch: MeshBatch, mats: InteriorMaterials): void {
  floor(batch, mats);
  innerWalls(batch, mats);
  piers(batch, mats);
  for (const z of I.colsZ) batch.add(mats.stone, arcadeAlong(z));
  for (const x of I.rowsX) arcadeAcross(batch, mats, x);
  ceilings(batch, mats);
  screens(batch, mats);
  curtain(batch, mats);
}

/** Plan rectangles of the three graves. */
export const graveFootprints = () =>
  GRAVES.xs.map((x) => ({ x0: x - GRAVES.width / 2, x1: x + GRAVES.width / 2, z0: GRAVES.z - GRAVES.length / 2, z1: GRAVES.z + GRAVES.length / 2 }));

/** The floor, with the graves sunk into it. Face space here: u = x, v = −z, w = up. */
function floor(batch: MeshBatch, mats: InteriorMaterials) {
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)).setPosition(0, floorY, 0);
  const pits = graveFootprints().map((g) => rectContour((g.x0 + g.x1) / 2, -g.z1, g.x1 - g.x0, g.z1 - g.z0));
  const outline = rectContour(0, -INNER.halfWidth, 2 * INNER.halfLength, 2 * INNER.halfWidth);
  batch.add(mats.floor, contourPlaneGeometry(outline, 0, pits), m);
  for (const p of pits) {
    batch.add(mats.floor, revealGeometry(p, GRAVES.depth), m);
    batch.add(mats.dark, contourPlaneGeometry(p, -GRAVES.depth), m);
  }
}

/** Inner faces of the outer walls, with the openings that pierce them, and the pilasters opposite each pier row. */
function innerWalls(batch: MeshBatch, mats: InteriorMaterials) {
  for (const face of ["N", "S", "E", "W"] as Face[]) {
    const p = INNER_PLANES[face];
    const longWall = face === "N" || face === "S";
    const h = longWall ? INNER.halfLength : INNER.halfWidth;
    const bottom = floorY - 0.3;
    const pts = longWall
      ? [v2(-h, bottom), v2(h, bottom), v2(h, I.aisleCeiling), v2(-h, I.aisleCeiling)]
      : [v2(-h, bottom), v2(h, bottom), v2(h, I.aisleCeiling), v2(NAVE_HALF, I.aisleCeiling), ...vaultArc(16).map(([z, y]) => v2(z, y)), v2(-NAVE_HALF, I.aisleCeiling), v2(-h, I.aisleCeiling)];
    const shape = new THREE.Shape(pts);
    for (const o of OPENINGS.filter((o) => o.face === face && o.through)) {
      for (const c of openingHoles(o, uOn(p, face, o.at))) shape.holes.push(new THREE.Path(c));
    }
    batch.add(mats.stone, new THREE.ShapeGeometry(shape, 1), p.matrix);
    // Pilasters carrying the arches' outer ends.
    for (const at of longWall ? I.rowsX : I.colsZ) {
      const u = uOn(p, face, at);
      batch.add(mats.stone, blockGeometry(u - half, floorY, 0, u + half, shaftTop, I.respondDepth), p.matrix);
      batch.add(mats.stone, blockGeometry(u - half - I.capital.overhang, shaftTop, 0, u + half + I.capital.overhang, I.spring, I.respondDepth + I.capital.overhang), p.matrix);
    }
  }
}

/** Points (z, y) of the nave vault's semicircle, from +z over the top to −z. */
function vaultArc(n: number): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI;
    return [NAVE_HALF * Math.cos(a), I.vaultSpring + NAVE_HALF * Math.sin(a)] as [number, number];
  });
}

function piers(batch: MeshBatch, mats: InteriorMaterials) {
  const o = I.capital.overhang;
  const mid = shaftTop + I.capital.height * 0.5;
  for (const x of I.rowsX) {
    for (const z of I.colsZ) {
      batch.add(mats.stone, blockGeometry(x - half, floorY - 0.02, z - half, x + half, shaftTop, z + half));
      // Capital in two steps: a moulding, then a wider abacus (a02, a48).
      batch.add(mats.stone, blockGeometry(x - half - o / 2, shaftTop, z - half - o / 2, x + half + o / 2, mid, z + half + o / 2));
      batch.add(mats.stone, blockGeometry(x - half - o, mid, z - half - o, x + half + o, I.spring, z + half + o));
    }
  }
}

/** Semicircle from a to b at height `spring` (points run a → b over the top). */
function arc(a: number, b: number, spring: number, n = 14): THREE.Vector2[] {
  const r = (b - a) / 2, c = (a + b) / 2;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI - (i / n) * Math.PI;
    return v2(c + r * Math.cos(t), spring + r * Math.sin(t));
  });
}

/** Wall pierced by round arches between `supports` (pairs of faces), from `from` to `to`, up to `top`. */
function arcadeShape(from: number, to: number, openings: [number, number][], top: number): THREE.Shape {
  const pts = [v2(from, I.spring)];
  for (const [a, b] of openings) pts.push(...arc(a, b, I.spring));
  pts.push(v2(to, I.spring), v2(to, top), v2(from, top));
  return new THREE.Shape(pts);
}

/** Openings between consecutive supports, each support `halfWidth` either side of its centre. */
function openingsBetween(ends: [number, number], centres: number[]): [number, number][] {
  const faces: [number, number][] = [];
  let prev = ends[0];
  for (const c of centres) {
    faces.push([prev, c - half]);
    prev = c + half;
  }
  faces.push([prev, ends[1]]);
  return faces;
}

/** Arcade along the church on the pier row at z, from wall to wall. */
function arcadeAlong(z: number): THREE.BufferGeometry {
  const end = INNER.halfLength;
  const ends: [number, number] = [-end + I.respondDepth, end - I.respondDepth];
  const top = Math.abs(z) < 3 ? I.vaultSpring : I.aisleCeiling;
  const g = new THREE.ExtrudeGeometry(arcadeShape(-end, end, openingsBetween(ends, I.rowsX), top), { depth: I.archThickness, bevelEnabled: false, curveSegments: 1 });
  return g.translate(0, 0, z - t2);
}

/** Arcade across the church on the pier row at x, and the short wall over its middle arch up to the vault. */
function arcadeAcross(batch: MeshBatch, mats: InteriorMaterials, x: number) {
  const end = INNER.halfWidth;
  const ends: [number, number] = [-end + I.respondDepth, end - I.respondDepth];
  const g = new THREE.ExtrudeGeometry(arcadeShape(-end, end, openingsBetween(ends, I.colsZ), I.aisleCeiling), { depth: I.archThickness, bevelEnabled: false, curveSegments: 1 });
  // Shape x → world z, extrusion → world −x; a rotation, so faces keep their winding.
  batch.add(mats.stone, g.rotateY(-Math.PI / 2).translate(x + t2, 0, 0));
  batch.add(mats.stone, blockGeometry(x - t2, I.aisleCeiling - 0.01, -NAVE_HALF, x + t2, I.vaultSpring, NAVE_HALF));
}

/** Flat ceilings over the four side aisles, and the barrel vault over the middle one. */
function ceilings(batch: MeshBatch, mats: InteriorMaterials) {
  const L = INNER.halfLength;
  for (const s of [-1, 1]) {
    const z0 = s * NAVE_HALF, z1 = s * INNER.halfWidth;
    const g = new THREE.PlaneGeometry(2 * L, Math.abs(z1 - z0)).rotateX(Math.PI / 2).translate(0, I.aisleCeiling, (z0 + z1) / 2);
    batch.add(mats.stone, g);
  }
  // Inside of a half-cylinder along x, seen from below.
  // Angles 0..π give the upper half once the axis is turned from y to x.
  const vault = new THREE.CylinderGeometry(NAVE_HALF, NAVE_HALF, 2 * L, 24, 1, true, 0, Math.PI);
  vault.rotateZ(Math.PI / 2);
  const idx = vault.index!;
  for (let k = 0; k < idx.count; k += 3) {
    const a = idx.getX(k + 1);
    idx.setX(k + 1, idx.getX(k + 2));
    idx.setX(k + 2, a);
  }
  const n = vault.getAttribute("normal");
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  batch.add(mats.stone, vault.translate(0, I.vaultSpring, 0));
}

/**
 * Screens to capital height (documented, a01): across the church at the narthex and at
 * the sanctuary, each with a door in the middle, and along the outer pier rows inside
 * the sanctuary, closing the two sacristies, each entered from the sanctuary.
 */
function screens(batch: MeshBatch, mats: InteriorMaterials) {
  const S = I.screen;
  const top = shaftTop;
  const across = (x: number) => {
    const w = INNER.halfWidth, d = S.door / 2;
    const shape = new THREE.Shape([v2(-w, floorY), v2(-d, floorY), v2(-d, floorY + S.doorHeight), v2(d, floorY + S.doorHeight), v2(d, floorY), v2(w, floorY), v2(w, top), v2(-w, top)]);
    const g = new THREE.ExtrudeGeometry(shape, { depth: S.thickness, bevelEnabled: false, curveSegments: 1 });
    batch.add(mats.stone, g.rotateY(-Math.PI / 2).translate(x + S.thickness / 2, 0, 0));
  };
  across(I.narthexX);
  across(I.sanctuaryX);
  const { x0, x1 } = I.sacristyDoor;
  for (const z of [I.colsZ[0], I.colsZ[3]]) {
    const shape = new THREE.Shape([v2(I.sanctuaryX, floorY), v2(x0, floorY), v2(x0, floorY + S.doorHeight), v2(x1, floorY + S.doorHeight), v2(x1, floorY), v2(INNER.halfLength, floorY), v2(INNER.halfLength, top), v2(I.sanctuaryX, top)]);
    const g = new THREE.ExtrudeGeometry(shape, { depth: S.thickness, bevelEnabled: false, curveSegments: 1 });
    batch.add(mats.stone, g.translate(0, 0, z - S.thickness / 2));
  }
}

/** The curtain hung in the sanctuary door (a42), drawn to both sides. */
function curtain(batch: MeshBatch, mats: InteriorMaterials) {
  const x = I.sanctuaryX + I.screen.thickness / 2 + 0.08;
  const height = I.screen.doorHeight + 0.15;
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(0.42, height, 14, 4);
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = p.getY(i);
      // Gathered folds, deeper where the cloth is drawn back.
      p.setZ(i, 0.05 * Math.sin(u * 48) * (0.6 + 0.4 * (0.5 - v / height)));
    }
    g.computeVertexNormals();
    g.rotateY(-Math.PI / 2).translate(x, floorY + height / 2, s * (I.screen.door / 2 - 0.2));
    batch.add(mats.curtain, g);
  }
}
