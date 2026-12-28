import * as THREE from "three";
import { blockGeometry, rectContour, roundArchContour, type Contour } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { fbm3 } from "@/engine/utils/noise";
import { archDressing, merlonRow } from "../fasilides-castle/ornament";

/**
 * A kit of Gondarine building parts for the enclosure's other buildings: rubble walls
 * pierced by round-headed openings with red tuff dressings, crenellated or pierced
 * parapets, round and square towers with domes or merlons, round churches with conical
 * roofs, ruined wall tops. Each building is built in its own frame (x along its length,
 * z across, y up, centred on the origin) and placed with a matrix; each part also returns
 * the plan boxes a visitor walks round.
 */
export interface KitMaterials {
  rubble: THREE.Material;
  ruin: THREE.Material;
  /** Limewashed or rendered walls (the library; restored walls of Bakaffa's hall). */
  render: THREE.Material;
  tuff: THREE.Material;
  dressing: THREE.Material;
  dome: THREE.Material;
  doors: THREE.Material;
  dark: THREE.Material;
  thatch: THREE.Material;
  deck: THREE.Material;
}

/** An axis-aligned box in a building's own frame (for walking), with its top. */
export interface LocalBox { x0: number; x1: number; z0: number; z1: number; top: number }

export interface Placed { matrix: THREE.Matrix4; boxes: LocalBox[] }

const v2 = (u: number, v: number) => new THREE.Vector2(u, v);

export type Face = "front" | "back" | "left" | "right";
export interface KitOpening { face: Face; at: number; sill: number; width: number; height: number; kind: "door" | "window" | "arch" | "slit"; shut?: boolean }

/** Plane matrix of a wall face of a rectangular block, w out of the wall, u running left to right seen from outside. */
export function faceMatrix(face: Face, halfL: number, halfW: number): THREE.Matrix4 {
  const m = new THREE.Matrix4();
  switch (face) {
    case "front": return m.makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)).setPosition(0, 0, halfW);
    case "back": return m.makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1)).setPosition(0, 0, -halfW);
    case "left": return m.makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)).setPosition(-halfL, 0, 0);
    case "right": return m.makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(halfL, 0, 0);
  }
}

/** Wall slab in face space, extruded back from w = 0, with holes. */
export function slab(outline: Contour, holes: Contour[], thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(outline);
  for (const h of holes) shape.holes.push(new THREE.Path(h));
  return new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -thickness);
}

const openingShape = (o: KitOpening): Contour =>
  o.kind === "slit" ? rectContour(o.at, o.sill, o.width, o.height) : roundArchContour(o.at, o.sill, o.width, Math.max(0.05, o.height - o.width / 2), 16);

/** A wall top with a ragged, broken outline (ruins): points along u at heights around `top`. */
function raggedTop(u0: number, u1: number, top: number, loss: number, seed: number): THREE.Vector2[] {
  const n = Math.max(2, Math.ceil((u1 - u0) / 0.6));
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = u0 + ((u1 - u0) * i) / n;
    const d = loss * Math.max(0, fbm3(u * 0.35, seed, 2.7) * 1.6 - 0.45);
    return v2(u, top - d);
  }).reverse();
}

export interface BlockOptions {
  length: number;
  width: number;
  /** Wall height to the parapet's walkway (or to the broken top of a ruin). */
  height: number;
  thickness?: number;
  openings: KitOpening[];
  /** "round": rounded-top merlons (Fasilides, Iyasu); "stepped"; "pierced": the library's lattice parapet; "none". */
  parapet: "round" | "pierced" | "none";
  merlon?: { width: number; height: number; pitch: number };
  /** Material of the walls. */
  wall: "rubble" | "ruin" | "render";
  /** A limewashed band at the foot of the walls (restored buildings, g12–g15). */
  limeBase?: number;
  /** Roofless shells show their inside and a broken top by this much. */
  ruined?: number;
  /** Flat roof deck at the parapet's foot. */
  roof?: boolean;
  /** String courses. */
  courses?: number[];
  seed?: number;
}

/**
 * A rectangular block: four walls with their openings (dressed in red tuff), shut timber
 * leaves in doors, optional courses, a parapet with merlons, a roof deck or a ruined top.
 */
export function block(batch: MeshBatch, mats: KitMaterials, place: THREE.Matrix4, o: BlockOptions): LocalBox[] {
  const t = o.thickness ?? 1.0;
  const hl = o.length / 2, hw = o.width / 2;
  const wallMat = mats[o.wall];
  const boxes: LocalBox[] = [];
  for (const face of ["front", "back", "left", "right"] as Face[]) {
    const half = face === "front" || face === "back" ? hl : hw;
    const m = place.clone().multiply(faceMatrix(face, hl, hw));
    const ops = o.openings.filter((p) => p.face === face);
    const top = o.ruined
      ? raggedTop(-half, half, o.height, o.ruined, (o.seed ?? 1) + ["front", "back", "left", "right"].indexOf(face))
      : [v2(half, o.height), v2(-half, o.height)];
    const outline: Contour = [v2(-half, -0.3), v2(half, -0.3), ...top];
    batch.add(wallMat, slab(outline, ops.map(openingShape), t), m);
    for (const p of ops) {
      if (p.kind !== "slit") for (const g of archDressing(p.at, p.sill + p.height - p.width / 2, p.width / 2)) batch.add(mats.tuff, g, m);
      if (p.kind === "door" && p.shut !== false) {
        const leaf = new THREE.ExtrudeGeometry(new THREE.Shape(openingShape(p)), { depth: 0.07, bevelEnabled: false, curveSegments: 1 });
        batch.add(mats.doors, leaf.translate(0, 0, -0.3), m);
      }
    }
    if (o.limeBase) batch.add(mats.render, blockGeometry(-half - 0.02, -0.2, 0, half + 0.02, o.limeBase, 0.02), m);
    for (const c of o.courses ?? []) batch.add(mats.dressing, blockGeometry(-half - 0.06, c, 0, half + 0.06, c + 0.14, 0.07), m);
    if (o.parapet !== "none" && !o.ruined) parapet(batch, mats, m, -half, half, o);
  }
  if (o.roof && !o.ruined) batch.add(mats.deck, blockGeometry(-hl + t * 0.5, o.height - 0.3, -hw + t * 0.5, hl - t * 0.5, o.height, hw - t * 0.5), place);
  // Walking: shut or roofed blocks are solid; ruins keep their walls only.
  if (o.ruined || !o.roof) {
    const top = o.height + 1.5;
    boxes.push({ x0: -hl, x1: hl, z0: hw - t, z1: hw, top }, { x0: -hl, x1: hl, z0: -hw, z1: -hw + t, top });
    boxes.push({ x0: -hl, x1: -hl + t, z0: -hw, z1: hw, top }, { x0: hl - t, x1: hl, z0: -hw, z1: hw, top });
  } else {
    boxes.push({ x0: -hl, x1: hl, z0: -hw, z1: hw, top: o.height + 2 });
  }
  return boxes;
}

function parapet(batch: MeshBatch, mats: KitMaterials, m: THREE.Matrix4, u0: number, u1: number, o: BlockOptions) {
  const mer = o.merlon ?? { width: 0.6, height: 1.0, pitch: 1.15 };
  const wallMat = mats[o.wall];
  const y = o.height;
  if (o.parapet === "pierced") {
    // The library's parapet: a band of red tuff pierced by a lattice of crosses, round-topped
    // merlons above (g18–g21; restored, references/fasiledes-detail images (11)).
    const band = 0.75;
    const holes: Contour[] = [];
    for (let u = u0 + 0.45; u < u1 - 0.35; u += 0.42) holes.push(rectContour(u, y + 0.18, 0.2, 0.38));
    batch.add(mats.tuff, slab([v2(u0, y), v2(u1, y), v2(u1, y + band), v2(u0, y + band)], holes, 0.35), m);
    batch.add(mats.dressing, blockGeometry(u0 - 0.05, y - 0.08, 0, u1 + 0.05, y + 0.05, 0.1), m);
    batch.add(mats.dressing, blockGeometry(u0 - 0.05, y + band, -0.4, u1 + 0.05, y + band + 0.1, 0.06), m);
    for (const g of merlonRow(u0, u1, mer.pitch * 1.4, y + band + 0.1, mer.width, mer.height, -0.4, 0)) batch.add(wallMat, g, m);
    return;
  }
  batch.add(wallMat, blockGeometry(u0, y, -0.55, u1, y + 0.6, 0), m);
  for (const g of merlonRow(u0, u1, mer.pitch, y + 0.6, mer.width, mer.height, -0.55, 0)) batch.add(wallMat, g, m);
}

/** A round tower with slits, a cornice, and a dome or a crenellated top (or a broken top). */
export function roundTower(batch: MeshBatch, mats: KitMaterials, place: THREE.Matrix4, x: number, z: number, r: number, h: number, top: "dome" | "merlons" | "broken", wall: "rubble" | "ruin" = "rubble"): LocalBox[] {
  const segs = 28;
  const g = new THREE.CylinderGeometry(r, r * 1.02, h + 0.3, segs, 1, top === "broken");
  if (top === "broken") {
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) - 1.6 * Math.max(0, fbm3(p.getX(i) + x, p.getZ(i) + z, 3.3) - 0.35));
    g.computeVertexNormals();
  }
  batch.add(mats[wall], g.translate(x, (h + 0.3) / 2 - 0.3, z), place);
  // Dark slits facing outward.
  for (const [a, y] of [[0.3, h * 0.35], [2.2, h * 0.6], [4.1, h * 0.45]]) {
    const s = new THREE.PlaneGeometry(0.18, 0.75).translate(0, 0, r + 0.01).rotateY(-a).translate(x, y, z);
    batch.add(mats.dark, s, place);
  }
  if (top === "dome") {
    batch.add(mats.dressing, new THREE.CylinderGeometry(r + 0.12, r + 0.12, 0.22, segs).translate(x, h + 0.1, z), place);
    const d = new THREE.SphereGeometry(r - 0.08, segs, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.18, 1);
    batch.add(mats.dome, d.translate(x, h + 0.2, z), place);
  } else if (top === "merlons") {
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const mb = new THREE.BoxGeometry(0.5, 0.9, 0.45).translate(0, h + 0.45, r - 0.22).rotateY(a);
      batch.add(mats[wall], mb.translate(x, 0, z), place);
    }
  }
  return [{ x0: x - r, x1: x + r, z0: z - r, z1: z + r, top: h + 3 }];
}

/** A square tower block on a roof or the ground, crenellated, with a window or two. */
export function squareTower(batch: MeshBatch, mats: KitMaterials, place: THREE.Matrix4, x: number, z: number, size: number, y0: number, h: number, wall: "rubble" | "render" = "rubble"): void {
  const m = place.clone().multiply(new THREE.Matrix4().makeTranslation(x, y0, z));
  block(batch, mats, m, {
    length: size, width: size, height: h, thickness: 0.6, parapet: "round", wall, roof: true,
    merlon: { width: 0.45, height: 0.85, pitch: 0.95 },
    openings: [{ face: "front", at: 0, sill: h * 0.45, width: 0.6, height: 1.2, kind: "window" }, { face: "left", at: 0, sill: h * 0.45, width: 0.6, height: 1.2, kind: "window" }],
  });
}

/**
 * A round church: a low circular wall with doors, and a tall conical roof (Ethiopian
 * round church; the present roofs are later than the enclosure's palaces).
 */
export function roundChurch(batch: MeshBatch, mats: KitMaterials, place: THREE.Matrix4, r: number, wallH: number, roofH: number): LocalBox[] {
  batch.add(mats.render, new THREE.CylinderGeometry(r, r, wallH + 0.3, 36, 1, false).translate(0, (wallH + 0.3) / 2 - 0.3, 0), place);
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const door = new THREE.PlaneGeometry(1.1, 2.3).translate(0, 1.15, r + 0.02).rotateY(a);
    batch.add(mats.doors, door, place);
  }
  const roof = new THREE.ConeGeometry(r + 1.2, roofH, 36, 4, true).translate(0, wallH + roofH / 2, 0);
  batch.add(mats.thatch, roof, place);
  batch.add(mats.thatch, new THREE.CircleGeometry(r + 1.2, 36).rotateX(Math.PI / 2).translate(0, wallH, 0), place);
  // A finial of crosses at the apex.
  batch.add(mats.dressing, new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6).translate(0, wallH + roofH + 0.8, 0), place);
  batch.add(mats.dressing, new THREE.BoxGeometry(0.9, 0.08, 0.08).translate(0, wallH + roofH + 1.25, 0), place);
  return [{ x0: -r - 0.2, x1: r + 0.2, z0: -r - 0.2, z1: r + 0.2, top: wallH + roofH }];
}

/**
 * A run of curtain wall along a plan polyline (in world space), `height` tall and
 * `thickness` thick, crenellated on top, its top a little irregular.
 */
export function curtain(batch: MeshBatch, mat: THREE.Material, pts: THREE.Vector2[], height: number, thickness: number, merlons: boolean): void {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    const len = a.distanceTo(b), ang = Math.atan2(b.y - a.y, b.x - a.x);
    const g = new THREE.BoxGeometry(len + thickness * 0.6, height + 0.5, thickness);
    g.rotateY(-ang).translate((a.x + b.x) / 2, (height + 0.5) / 2 - 0.5, (a.y + b.y) / 2);
    batch.add(mat, g);
    if (!merlons) continue;
    const n = Math.floor(len / 1.6);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const p = a.clone().lerp(b, t);
      const mg = new THREE.BoxGeometry(0.7, 0.8, thickness * 0.55).rotateY(-ang).translate(p.x, height + 0.4, p.y);
      batch.add(mat, mg);
    }
  }
}
