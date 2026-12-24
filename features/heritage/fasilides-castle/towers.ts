import * as THREE from "three";
import { axisPlane, blockGeometry, contourPlaneGeometry, roundArchContour, type AxisPlane, type Contour } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { CHAMBER, INNER, INNER_DOOR, INNER_DOORS, LEVEL, ROOF_STAIR, ROUND_TOWERS, TALL_TOWER, type RoundTower } from "./dimensions";
import type { KeepMaterials } from "./keep";
import { slab } from "./keep";
import { archDressing, merlonRow } from "./ornament";

/**
 * The towers and roof structures (REFERENCE_ANALYSIS §3.2–§3.4): the four domed round
 * towers; the tall square tower with its stone stair, its two upper rooms, its
 * crenellated terrace and the timber stair up its flank; the barrel-vaulted rooftop
 * chamber; and the masonry stair that climbs over the roof to the tower's upper room.
 */
const v2 = (u: number, v: number) => new THREE.Vector2(u, v);
const T = TALL_TOWER;
const rect = (u0: number, v0: number, u1: number, v1: number): Contour => [v2(u0, v0), v2(u1, v0), v2(u1, v1), v2(u0, v1)];

export function buildTowers(batch: MeshBatch, mats: KeepMaterials): void {
  ROUND_TOWERS.forEach((t, k) => roundTower(batch, mats, t, k));
  tallTower(batch, mats);
  for (const s of towerStairSteps()) batch.add(mats.floor, blockGeometry(s.x0, s.bottom, s.z0, s.x1, s.top, s.z1));
  // The stair's central newel, plastered.
  const c = STAIR_CORE;
  batch.add(mats.plaster, blockGeometry(c.x0, 0, c.z0, c.x1, T.level1, c.z1));
  chamber(batch, mats);
  roofStair(batch, mats);
}

/* --------------------------------------------------------------- round towers */

/** Window slits of a round tower: angle (radians, measured like atan2(z, x)) and sill height. */
function towerWindows(t: RoundTower, k: number): { angle: number; sill: number; height: number }[] {
  const out = Math.atan2(Math.sign(t.z), Math.sign(t.x));
  const list: { angle: number; sill: number; height: number }[] = [];
  const levels = [3.2, 9.2, 12.0, 15.4];
  levels.forEach((sill, i) => {
    for (const d of [-0.75, 0.75]) {
      if ((i + k) % 2 === 0 && d < 0) continue;
      list.push({ angle: out + d + 0.1 * Math.sin(k * 3 + i), sill: sill + 0.3 * ((k + i) % 2), height: i === 3 ? 0.9 : 1.15 });
    }
  });
  return list;
}

/**
 * A round tower: a cylinder of rubble with deep window slits (cut as real openings in
 * the wall), string courses continuing those of the block, a moulded cornice, a short
 * drum and a stilted dome (lathe profile).
 */
function roundTower(batch: MeshBatch, mats: KeepMaterials, t: RoundTower, k: number) {
  const segs = 56, rowH = 0.25;
  const y0 = -0.3;
  const rows = Math.round((t.top - y0) / rowH);
  const windows = towerWindows(t, k);
  const holeAt = (i: number, j: number) => {
    const a = ((i + 0.5) / segs) * Math.PI * 2;
    const y = y0 + (j + 0.5) * rowH;
    return windows.find((w) => Math.abs(Math.atan2(Math.sin(a - w.angle), Math.cos(a - w.angle))) < Math.PI / segs + 1e-6 && y > w.sill && y < w.sill + w.height);
  };
  const pos: number[] = [];
  const dark: number[] = [];
  const reveals: number[] = [];
  const P = (i: number, y: number, r = t.radius) => {
    const a = (i / segs) * Math.PI * 2;
    return [t.x + r * Math.cos(a), y, t.z + r * Math.sin(a)];
  };
  const quad = (out: number[], a: number[], b: number[], c: number[], d: number[]) => out.push(...a, ...b, ...c, ...a, ...c, ...d);
  const depth = 0.55;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < rows; j++) {
      const ya = y0 + j * rowH, yb = ya + rowH;
      if (holeAt(i, j)) {
        // Reveal sides into the wall where the hole's edge is.
        if (!holeAt((i + segs - 1) % segs, j)) quad(reveals, P(i, ya), P(i, ya, t.radius - depth), P(i, yb, t.radius - depth), P(i, yb));
        if (!holeAt((i + 1) % segs, j)) quad(reveals, P(i + 1, ya), P(i + 1, yb), P(i + 1, yb, t.radius - depth), P(i + 1, ya, t.radius - depth));
        if (!holeAt(i, j - 1)) quad(reveals, P(i, ya), P(i + 1, ya), P(i + 1, ya, t.radius - depth), P(i, ya, t.radius - depth));
        if (!holeAt(i, j + 1)) quad(reveals, P(i, yb), P(i, yb, t.radius - depth), P(i + 1, yb, t.radius - depth), P(i + 1, yb));
        quad(dark, P(i, ya, t.radius - depth), P(i + 1, ya, t.radius - depth), P(i + 1, yb, t.radius - depth), P(i, yb, t.radius - depth));
        continue;
      }
      quad(pos, P(i, ya), P(i + 1, ya), P(i + 1, yb), P(i, yb));
    }
  }
  const toGeometry = (arr: number[], outward: boolean) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
    // Orient every triangle to face away from (or towards) the tower's axis.
    const p = g.getAttribute("position");
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let q = 0; q < p.count; q += 3) {
      a.fromBufferAttribute(p, q); b.fromBufferAttribute(p, q + 1); c.fromBufferAttribute(p, q + 2);
      const n = b.clone().sub(a).cross(c.clone().sub(a));
      const m = a.clone().add(b).add(c).divideScalar(3);
      const radial = new THREE.Vector3(m.x - t.x, 0, m.z - t.z);
      if ((n.dot(radial) < 0) === outward) {
        p.setXYZ(q + 1, c.x, c.y, c.z);
        p.setXYZ(q + 2, b.x, b.y, b.z);
      }
    }
    g.computeVertexNormals();
    return g;
  };
  batch.add(mats.rubble, toGeometry(pos, true));
  batch.add(mats.dark, toGeometry(dark, true));
  // Each reveal triangle faces the middle of the slit it lines.
  const angleTo = (x: number, z: number) => Math.atan2(z - t.z, x - t.x);
  const gap = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const A = new THREE.Vector3(), B = new THREE.Vector3(), Cv = new THREE.Vector3();
  for (let q = 0; q < reveals.length; q += 9) {
    A.fromArray(reveals, q); B.fromArray(reveals, q + 3); Cv.fromArray(reveals, q + 6);
    const m = A.clone().add(B).add(Cv).divideScalar(3);
    const a = angleTo(m.x, m.z);
    const w = windows.reduce((best, x) =>
      gap(a, x.angle) + 0.2 * Math.abs(m.y - x.sill - x.height / 2) < gap(a, best.angle) + 0.2 * Math.abs(m.y - best.sill - best.height / 2) ? x : best);
    const centre = new THREE.Vector3(t.x + (t.radius - depth / 2) * Math.cos(w.angle), w.sill + w.height / 2, t.z + (t.radius - depth / 2) * Math.sin(w.angle));
    const n = B.clone().sub(A).cross(Cv.clone().sub(A));
    if (n.dot(centre.sub(m)) < 0) {
      B.toArray(reveals, q + 6);
      Cv.toArray(reveals, q + 3);
    }
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute("position", new THREE.Float32BufferAttribute(reveals, 3));
  rg.computeVertexNormals();
  batch.add(mats.rubble, rg);

  for (const level of LEVEL.courses) {
    batch.add(mats.rubble, new THREE.CylinderGeometry(t.radius + 0.08, t.radius + 0.08, 0.15, segs, 1, true).translate(t.x, level + 0.075, t.z));
  }
  // Cornice, drum and dome.
  const r = t.radius, y = t.top, rd = r - 0.12;
  const domeH = t.domeRise;
  const profile: THREE.Vector2[] = [v2(r, y - 0.02), v2(r + 0.12, y + 0.04), v2(r + 0.16, y + 0.2), v2(r + 0.06, y + 0.3), v2(rd, y + 0.32), v2(rd, y + 0.62)];
  for (let i = 1; i <= 14; i++) {
    const a = (i / 14) * (Math.PI / 2);
    // A slightly stilted, pointed-leaning profile: taller than a hemisphere.
    profile.push(v2(Math.max(0.0001, rd * Math.cos(a)), y + 0.62 + domeH * Math.sin(a) ** 0.9));
  }
  profile.push(v2(0, y + 0.62 + domeH));
  batch.add(mats.dome, new THREE.LatheGeometry(profile, segs).translate(t.x, 0, t.z));
}

/* ----------------------------------------------------------------- tall tower */

/** Inside faces of the tall tower's walls above the roof (1.1 m walls), and below it. */
export const TOWER_ROOM = { x0: T.x0 + T.wall, x1: T.x1 - T.wall, z0: T.z0 + T.wall, z1: T.z1 - T.wall };
const WELL = { x0: -INNER.halfX, x1: T.x1 - T.wall, z0: T.z0 + T.wall, z1: INNER.halfZ };
/** West edge of the dressing room's floor: the stair arrives through the opening west of it. */
export const DRESSING_FLOOR_X0 = -INNER.halfX + 1.3;
/** The stair's newel: the well minus a 1 m flight all round. */
export const STAIR_CORE = { x0: WELL.x0 + 1.0, x1: WELL.x1 - 1.0, z0: WELL.z0 + 1.0, z1: WELL.z1 - 1.0 };

export interface StairStep {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  top: number;
  bottom: number;
}

/**
 * The tall tower's stone stair (S2 shows its flights rising inside the tower from the
 * ground floor): a square newel stair round a central pier, one turn per storey, landing
 * at the main floor and arriving at the dressing room's floor. Each turn runs east along
 * the north side, south, west, then north, with a landing in each corner.
 */
export function towerStairSteps(): StairStep[] {
  const w = WELL, c = STAIR_CORE;
  const tread = 0.3;
  const cells: { x0: number; x1: number; z0: number; z1: number }[] = [];
  const along = (from: number, to: number, cell: (a: number, b: number) => { x0: number; x1: number; z0: number; z1: number }) => {
    const n = Math.max(1, Math.round(Math.abs(to - from) / tread));
    for (let k = 0; k < n; k++) {
      const a = from + ((to - from) * k) / n, b = from + ((to - from) * (k + 1)) / n;
      cells.push(cell(Math.min(a, b), Math.max(a, b)));
    }
  };
  // Each turn starts on a landing in the north-west corner, at the floor it leaves from.
  cells.push({ x0: w.x0, x1: c.x0, z0: w.z0, z1: c.z0 });
  along(c.x0, c.x1, (a, b) => ({ x0: a, x1: b, z0: w.z0, z1: c.z0 }));
  cells.push({ x0: c.x1, x1: w.x1, z0: w.z0, z1: c.z0 });
  along(c.z0, c.z1, (a, b) => ({ x0: c.x1, x1: w.x1, z0: a, z1: b }));
  cells.push({ x0: c.x1, x1: w.x1, z0: c.z1, z1: w.z1 });
  along(c.x1, c.x0, (a, b) => ({ x0: a, x1: b, z0: c.z1, z1: w.z1 }));
  cells.push({ x0: w.x0, x1: c.x0, z0: c.z1, z1: w.z1 });
  along(c.z1, c.z0, (a, b) => ({ x0: w.x0, x1: c.x0, z0: a, z1: b }));
  const steps: StairStep[] = [];
  for (const [base, top] of [[0, LEVEL.main], [LEVEL.main, T.level1]]) {
    const rise = (top - base) / (cells.length - 1);
    cells.forEach((cell, k) => {
      const y = base + rise * k;
      steps.push({ ...cell, top: Math.max(y, 0.02), bottom: base === 0 ? 0 : y - 0.32 });
    });
  }
  // Arrival landing at the dressing room's floor.
  steps.push({ ...cells[0], top: T.level1, bottom: T.level1 - 0.32 });
  return steps;
}

/** Faces of the tall tower above the roof; w out of the tower. */
const TOWER_PLANES = {
  N: axisPlane("z", T.z0, -1),
  S: axisPlane("z", T.z1, 1),
  W: axisPlane("x", T.x0, -1),
  E: axisPlane("x", T.x1, 1),
};
type TF = keyof typeof TOWER_PLANES;

interface TowerOpening { face: TF; at: number; sill: number; width: number; height: number; passage?: boolean }

/** Openings of the tall tower above the roof (E1–E4, f07, f11). */
export const TOWER_OPENINGS: TowerOpening[] = [
  { face: "E", at: 7.0, sill: T.level1, width: 1.1, height: 2.5, passage: true },
  { face: "N", at: -5.4, sill: T.level2, width: 1.1, height: 2.5, passage: true },
  { face: "W", at: 6.7, sill: T.level2, width: 1.1, height: 2.6, passage: true },
  { face: "W", at: 7.2, sill: T.level1 + 1.2, width: 0.75, height: 1.7 },
  { face: "S", at: -7.0, sill: T.level1 + 1.2, width: 0.75, height: 1.7 },
  { face: "S", at: -7.0, sill: T.level2 + 1.1, width: 0.8, height: 1.9 },
  { face: "N", at: -8.0, sill: T.level1 + 1.4, width: 0.6, height: 1.4 },
  { face: "E", at: 5.8, sill: T.level2 + 1.2, width: 0.75, height: 1.7 },
];

const tAlong = (f: TF) => f === "N" || f === "S";
const tU = (f: TF, at: number) => (tAlong(f) ? TOWER_PLANES[f].u(at, 0) : TOWER_PLANES[f].u(0, at));

function tallTower(batch: MeshBatch, mats: KeepMaterials) {
  // Below the roof: its north and east walls stand inside the block, plastered both sides,
  // with doors from the middle bay into the stair on both floors.
  const north = axisPlane("z", T.z0, -1);
  const doorHole = (floor: number): Contour => roundArchContour(north.u(INNER_DOORS.tower, 0), floor, INNER_DOOR.width, INNER_DOOR.height - INNER_DOOR.width / 2, 16);
  const u0 = north.u(T.x1, 0), u1 = north.u(-INNER.halfX, 0);
  const ground = doorHole(0);
  const lower: Contour = [v2(u0, 0), v2(north.u(INNER_DOORS.tower, 0) - INNER_DOOR.width / 2, 0), ...ground.slice(2).reverse(),
    v2(north.u(INNER_DOORS.tower, 0) + INNER_DOOR.width / 2, 0), v2(u1, 0), v2(u1, T.level1), v2(u0, T.level1)];
  batch.add(mats.plaster, slab(lower, [doorHole(LEVEL.main)], T.wall), north.matrix);
  const east = axisPlane("x", T.x1, 1);
  batch.add(mats.plaster, slab(rect(east.u(0, INNER.halfZ), 0, east.u(0, T.z0 + T.wall), T.level1), [], T.wall), east.matrix);

  // Above the roof: four rubble walls with windows and doors, up to the terrace parapet.
  const top = T.terrace + 1.3;
  for (const f of Object.keys(TOWER_PLANES) as TF[]) {
    const p = TOWER_PLANES[f];
    const span = tAlong(f) ? [p.u(T.x0, 0), p.u(T.x1, 0)] : [p.u(0, T.z0), p.u(0, T.z1)];
    const [a, b] = [Math.min(...span), Math.max(...span)];
    const openings = TOWER_OPENINGS.filter((o) => o.face === f);
    const holes = openings.map((o) => roundArchContour(tU(f, o.at), o.sill, o.width, o.height - o.width / 2, 16));
    batch.add(mats.rubble, slab(rect(a, T.level1 - 0.02, b, top), holes, T.wall), p.matrix);
    for (const o of openings) for (const g of archDressing(tU(f, o.at), o.sill + o.height - o.width / 2, o.width / 2)) batch.add(mats.tuff, g, p.matrix);
    batch.add(mats.rubble, blockGeometry(a - 0.06, T.terrace - 0.15, 0, b + 0.06, T.terrace, 0.07), p.matrix);
    batch.add(mats.rubble, blockGeometry(a - 0.06, T.level2 - 0.15, 0, b + 0.06, T.level2, 0.07), p.matrix);
    // Tall narrow merlons (f07), and on the west face an arched crown over the top balcony (u04, u05).
    if (f === "W") {
      const c = (a + b) / 2, hw = 0.95;
      for (const g of merlonRow(a, c - hw - 0.1, 0.95, top, 0.48, T.merlonTop - top, -0.55, 0)) batch.add(mats.rubble, g, p.matrix);
      for (const g of merlonRow(c + hw + 0.1, b, 0.95, top, 0.48, T.merlonTop - top, -0.55, 0)) batch.add(mats.rubble, g, p.matrix);
      const arch = roundArchContour(c, top, 1.1, 0.9, 16);
      const outline: Contour = [v2(c - hw, top), v2(c - 0.55, top), ...arch.slice(2).reverse(), v2(c + 0.55, top), v2(c + hw, top)];
      for (let i = 0; i <= 12; i++) {
        const t = (i / 12) * Math.PI;
        outline.push(v2(c + hw * Math.cos(t), top + 0.9 + hw * Math.sin(t)));
      }
      batch.add(mats.rubble, slab(outline, [], 0.5), p.matrix);
      continue;
    }
    for (const g of merlonRow(a, b, 0.95, top, 0.48, T.merlonTop - top, -0.55, 0)) batch.add(mats.rubble, g, p.matrix);
  }
  // Upper rooms: plaster inside, floors and timber ceilings.
  const R = TOWER_ROOM;
  // Inside faces: plane, the face it lines, and its extent along the wall.
  const insides: { p: AxisPlane; f: TF; at: (a: number) => number; lo: number; hi: number }[] = [
    { p: axisPlane("z", R.z0, 1), f: "N", at: (a) => a, lo: R.x0, hi: R.x1 },
    { p: axisPlane("z", R.z1, -1), f: "S", at: (a) => a, lo: R.x0, hi: R.x1 },
    { p: axisPlane("x", R.x0, 1), f: "W", at: (a) => a, lo: R.z0, hi: R.z1 },
    { p: axisPlane("x", R.x1, -1), f: "E", at: (a) => a, lo: R.z0, hi: R.z1 },
  ];
  const insideU = (i: (typeof insides)[number], a: number) => (i.f === "N" || i.f === "S" ? i.p.u(a, 0) : i.p.u(0, a));
  for (const i of insides) {
    const [u0, u1] = [insideU(i, i.lo), insideU(i, i.hi)].sort((a, b) => a - b);
    const holes = TOWER_OPENINGS.filter((o) => o.face === i.f).map((o) => roundArchContour(insideU(i, o.at), o.sill, o.width, o.height - o.width / 2, 16));
    batch.add(mats.plaster, contourPlaneGeometry(rect(u0, T.level1, u1, T.terrace - 0.4), 0.005, holes), i.p.matrix);
  }
  // Dressing-room floor (with the stair's arrival left open on the west), bedroom floor, terrace.
  batch.add(mats.floor, blockGeometry(DRESSING_FLOOR_X0, T.level1 - 0.15, R.z0, R.x1, T.level1, R.z1));
  batch.add(mats.timber, blockGeometry(R.x0, T.level2 - 0.45, R.z0, R.x1, T.level2 - 0.3, R.z1));
  batch.add(mats.floor, blockGeometry(R.x0, T.level2 - 0.3, R.z0, R.x1, T.level2, R.z1));
  batch.add(mats.timber, blockGeometry(R.x0, T.terrace - 0.45, R.z0, R.x1, T.terrace - 0.3, R.z1));
  batch.add(mats.deck, blockGeometry(R.x0, T.terrace - 0.3, R.z0, R.x1, T.terrace, R.z1));
  for (const y of [T.level2 - 0.45, T.terrace - 0.45]) {
    for (let x = R.x0 + 0.5; x < R.x1; x += 0.8) batch.add(mats.timber, blockGeometry(x - 0.1, y - 0.24, R.z0, x + 0.1, y, R.z1));
  }
  // Faint painted bands on the dressing room's walls: the fresco remains (UMN), not restored into figures.
  for (const i of insides) {
    const [u0, u1] = [insideU(i, i.lo), insideU(i, i.hi)].sort((a, b) => a - b);
    for (const [v0, v1] of [[T.level1 + 2.6, T.level1 + 2.8], [T.level1 + 3.05, T.level1 + 3.15]]) {
      batch.add(mats.fresco, contourPlaneGeometry(rect(u0 + 0.15, v0, u1 - 0.15, v1), 0.012), i.p.matrix);
    }
  }
  flankStair(batch, mats);
}

/**
 * The timber stair up the tall tower's north face, from the roof stair's landing to the
 * terrace (E3, E4, S1, Zamani model). Shown as built; not walkable in this reconstruction.
 */
function flankStair(batch: MeshBatch, mats: KeepMaterials) {
  const x0 = ROOF_STAIR.landingX, x1 = T.x0 + 0.3;
  const y0 = T.level2, y1 = T.terrace;
  const z0 = T.z0 - 1.0, z1 = T.z0 - 0.05;
  const n = 20;
  for (let k = 0; k < n; k++) {
    const t = (k + 1) / n;
    const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    batch.add(mats.timber, blockGeometry(x - 0.06, y - 0.05, z0, x + 0.12, y, z1));
  }
  const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
  for (const z of [z0 + 0.04, z1 - 0.04]) {
    const g = new THREE.BoxGeometry(len, 0.22, 0.07).rotateZ(ang).translate((x0 + x1) / 2, (y0 + y1) / 2 - 0.12, z);
    batch.add(mats.timber, g);
  }
  const rail = new THREE.BoxGeometry(len, 0.06, 0.06).rotateZ(ang).translate((x0 + x1) / 2, (y0 + y1) / 2 + 0.95, z0 + 0.03);
  batch.add(mats.timber, rail);
  for (let k = 0; k <= 4; k++) {
    const t = k / 4, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    batch.add(mats.timber, blockGeometry(x - 0.04, y, z0, x + 0.04, y + 0.95, z0 + 0.08));
  }
  // Platform at the top, against the terrace parapet.
  batch.add(mats.timber, blockGeometry(T.x0 - 0.2, y1 - 0.12, z0 - 0.2, T.x0 + 1.4, y1, z1));
}

/* -------------------------------------------------------------- rooftop chamber */

/** Barrel vault cross-section: segmental, springing at the walls' top (estimated from E2, E3). */
function vaultArc(n: number, inset: number): THREE.Vector2[] {
  const C = CHAMBER;
  const half = (C.z1 - C.z0) / 2 - inset, mid = (C.z0 + C.z1) / 2;
  const rise = C.crown - C.wallTop - inset * 0.5;
  const R = (half * half + rise * rise) / (2 * rise);
  const cy = C.wallTop + rise - R;
  return Array.from({ length: n + 1 }, (_, i) => {
    const z = mid - half + (2 * half * i) / n;
    return v2(z, cy + Math.sqrt(Math.max(0, R * R - (z - mid) ** 2)));
  });
}

/**
 * The rooftop chamber (the "entertainment area" in this reconstruction's reading, §3.8):
 * four walls rising from the roof terrace, a barrel vault along its length, an arched
 * window in each gable end (E2, E4) and a door from the terrace.
 */
function chamber(batch: MeshBatch, mats: KeepMaterials) {
  const C = CHAMBER, y0 = LEVEL.roof;
  const door = { x: 6.6, width: 1.1, height: 2.6 };
  // Long walls: the north one continues the block's face; the south one has the door.
  const south = axisPlane("z", C.z1, 1);
  const doorC = roundArchContour(south.u(door.x, 0), y0, door.width, door.height - door.width / 2, 16);
  const su0 = south.u(C.x0, 0), su1 = south.u(C.x1, 0);
  const southOutline: Contour = [v2(su0, y0), v2(south.u(door.x, 0) - door.width / 2, y0), ...doorC.slice(2).reverse(), v2(south.u(door.x, 0) + door.width / 2, y0), v2(su1, y0), v2(su1, C.wallTop), v2(su0, C.wallTop)];
  batch.add(mats.rubble, slab(southOutline, [], C.wall), south.matrix);
  for (const g of archDressing(south.u(door.x, 0), y0 + door.height - door.width / 2, door.width / 2)) batch.add(mats.tuff, g, south.matrix);
  const north = axisPlane("z", C.z0, -1);
  const nWin = roundArchContour(north.u(6.6, 0), y0 + 1.2, 0.7, 1.2, 12);
  batch.add(mats.rubble, slab(rect(north.u(C.x1, 0), y0, north.u(C.x0, 0), C.wallTop), [nWin], C.wall), north.matrix);
  // Gable ends, up under the vault, each with an arched window.
  for (const [x, dir] of [[C.x0, -1], [C.x1, 1]] as [number, 1 | -1][]) {
    const p = axisPlane("x", x, dir);
    // Along the bottom from z0 to z1, then back over the vault's curve.
    const outline: Contour = [v2(p.u(0, C.z0), y0), v2(p.u(0, C.z1), y0), ...vaultArc(16, 0).reverse().map((q) => v2(p.u(0, q.x), q.y + 0.35))];
    const win = roundArchContour(p.u(0, (C.z0 + C.z1) / 2), y0 + 1.9, 1.0, 1.9, 16);
    batch.add(mats.rubble, slab(outline, [win], C.wall), p.matrix);
    for (const g of archDressing(p.u(0, (C.z0 + C.z1) / 2), y0 + 1.9 + 1.4, 0.5)) batch.add(mats.tuff, g, p.matrix);
    // Small merlons on the gable's crest (E2).
    for (const du of [-0.9, 0, 0.9]) {
      const u = p.u(0, (C.z0 + C.z1) / 2) + du;
      batch.add(mats.rubble, blockGeometry(u - 0.22, C.crown + 0.1 - Math.abs(du) * 0.35, -0.45, u + 0.22, C.crown + 0.75 - Math.abs(du) * 0.35, 0), p.matrix);
    }
  }
  // The vault: an arched shell extruded along the chamber.
  const outer = vaultArc(24, -0.02).map((q) => v2(q.x, q.y + 0.38));
  const inner = vaultArc(24, C.wall - 0.05);
  const shape = new THREE.Shape([...outer, ...inner.reverse()]);
  const length = C.x1 - C.x0;
  const g = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, curveSegments: 1 });
  // Section x → world z, extrusion → world −x.
  batch.add(mats.dome, g.rotateY(-Math.PI / 2).translate(C.x1, 0, 0));
  // Plaster inside.
  const inside = vaultArc(24, C.wall);
  const pos: number[] = [];
  for (let i = 0; i + 1 < inside.length; i++) {
    const a = inside[i], b = inside[i + 1];
    const xa = C.x0 + C.wall, xb = C.x1 - C.wall;
    pos.push(xa, a.y, a.x, xb, b.y, b.x, xb, a.y, a.x, xa, a.y, a.x, xa, b.y, b.x, xb, b.y, b.x);
  }
  const skin = new THREE.BufferGeometry();
  skin.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  orientTowards(skin, new THREE.Vector3((C.x0 + C.x1) / 2, y0 + 1, (C.z0 + C.z1) / 2));
  batch.add(mats.plaster, skin);
}

/** Turns every triangle of a non-indexed geometry to face `point`. */
function orientTowards(g: THREE.BufferGeometry, point: THREE.Vector3) {
  const p = g.getAttribute("position");
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let q = 0; q < p.count; q += 3) {
    a.fromBufferAttribute(p, q); b.fromBufferAttribute(p, q + 1); c.fromBufferAttribute(p, q + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    if (n.dot(point.clone().sub(a)) < 0) {
      p.setXYZ(q + 1, c.x, c.y, c.z);
      p.setXYZ(q + 2, b.x, b.y, b.z);
    }
  }
  g.computeVertexNormals();
}

/* ----------------------------------------------------------------- roof stair */

/**
 * The masonry stair over the roof (§3.4): solid steps rising westwards from the terrace
 * to a landing before the tall tower's bedroom door, between raking parapet walls — the
 * sloping wall that the elevations show climbing to the tower.
 */
export function roofStairSteps(): StairStep[] {
  const S = ROOF_STAIR;
  const n = 30;
  const rise = (T.level2 - LEVEL.roof) / n, tread = (S.x0 - S.x1) / n;
  const steps: StairStep[] = [];
  for (let k = 0; k < n; k++) {
    const x1 = S.x0 - k * tread;
    steps.push({ x0: x1 - tread, x1, z0: S.z0, z1: S.z1, top: LEVEL.roof + rise * (k + 1), bottom: LEVEL.roof });
  }
  steps.push({ x0: S.landingX, x1: S.x1, z0: S.z0, z1: S.z1, top: T.level2, bottom: LEVEL.roof });
  return steps;
}

/** Raking parapets along the roof stair: north side all along, south side clear of the tower. */
export function roofStairWalls(): { x0: number; x1: number; z0: number; z1: number; top: (x: number) => number }[] {
  const S = ROOF_STAIR;
  const surface = (x: number) => (x <= S.x1 ? T.level2 : LEVEL.roof + ((S.x0 - x) / (S.x0 - S.x1)) * (T.level2 - LEVEL.roof));
  return [
    { x0: S.landingX - 0.3, x1: S.x0, z0: S.z0 - 0.3, z1: S.z0, top: (x) => surface(x) + 1.0 },
    { x0: T.x1, x1: S.x0, z0: S.z1, z1: S.z1 + 0.25, top: (x) => surface(x) + 1.0 },
    { x0: S.landingX - 0.3, x1: S.landingX, z0: S.z0, z1: T.z0, top: () => T.level2 + 1.0 },
  ];
}

function roofStair(batch: MeshBatch, mats: KeepMaterials) {
  for (const s of roofStairSteps()) batch.add(mats.rubble, blockGeometry(s.x0, s.bottom, s.z0, s.x1, s.top, s.z1));
  for (const w of roofStairWalls()) {
    // A raking wall: a prism whose top follows the stair.
    const xs = [w.x0, ...Array.from({ length: 12 }, (_, i) => w.x0 + ((w.x1 - w.x0) * (i + 1)) / 13), w.x1];
    const pts = [v2(w.x0, LEVEL.roof), v2(w.x1, LEVEL.roof), ...xs.reverse().map((x) => v2(x, w.top(x)))];
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: w.z1 - w.z0, bevelEnabled: false, curveSegments: 1 });
    batch.add(mats.rubble, g.translate(0, 0, w.z0));
  }
}
