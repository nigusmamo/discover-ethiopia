import * as THREE from "three";
import {
  blockGeometry,
  contourPlaneGeometry,
  facesOf,
  offsetContour,
  pointedArchContour,
  rectContour,
  reliefGeometry,
  revealGeometry,
  uFrameContour,
  wallPanelGeometry,
  type Contour,
  type Face,
  type Notch,
} from "@/engine/geometry/facade";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { crossOutline, offsetOutline, orient, prismGeometry, type Outline } from "@/engine/geometry/outline";
import { buildWindowOrnament } from "./ornament";
import {
  DEFAULT_LOWER_ELEMENT,
  LOWER_ELEMENTS,
  ORNAMENT_WEAR,
  SPOUT_ARMS,
  levels, type Arm, type Dims, type LowerElement } from "./dimensions";

export interface ChurchMaterials {
  walls: THREE.Material;
  roof: THREE.Material;
  interior: THREE.Material;
  wood: THREE.Material;
  curtain: THREE.Material;
}

type Levels = ReturnType<typeof levels>;

/** Monolithic church: podium, stepped plinth, wall shaft, bands, cornice, roof, stair. */
export function buildChurch(d: Dims, mats: ChurchMaterials): THREE.Mesh[] {
  const lv = levels(d);
  const outline = crossOutline(d.plan.span, d.plan.armWidth);
  const batch = new MeshBatch();

  buildBase(batch, d, outline, mats);
  for (const face of facesOf(outline)) buildFace(batch, d, lv, face, mats);
  buildBandsAndCornice(batch, d, lv, outline, mats);
  buildRoof(batch, d, lv, outline, mats);
  buildStair(batch, d, lv, mats);

  return batch.build("bete-giyorgis");
}

function buildBase(batch: MeshBatch, d: Dims, outline: Outline, mats: ChurchMaterials) {
  const b = d.base;
  const podium = offsetOutline(outline, b.podiumOffset);
  const capH = 0.08;
  batch.add(mats.walls, prismGeometry(podium, b.podiumHeight - capH, b.podiumHeight, 0.02));
  // Podium faces with small square sockets (r13, r15), kept clear of the stair.
  const ps = d.podiumSockets;
  const stairFace = -(d.plan.span / 2 + b.podiumOffset);
  for (const face of facesOf(podium)) {
    const holes: Contour[] = [];
    const M = face.matrix(0);
    const count = Math.floor(face.length / ps.spacing);
    const dir = face.end.clone().sub(face.start).normalize();
    const westFacing = -dir.y < -0.9; // outward normal (−t.y, t.x)
    const onStairFace = westFacing && Math.abs(face.start.x - stairFace) < 0.01;
    for (let i = 0; i < count; i++) {
      const u = (face.length * (i + 0.5)) / count;
      const at = face.start.clone().lerp(face.end, u / face.length);
      if (onStairFace && Math.abs(at.y) < d.stair.width / 2 + ps.size) continue;
      // Zamani panoramas: an arched niche in the podium below each side door, and round
      // holes either side of the stair. Shapes observed; sizes estimated.
      const c = westFacing && !onStairFace
        ? archContour(u, 0.12, 0.42, 0.6)
        : onStairFace
          ? circleContour(u, b.podiumHeight * 0.45, ps.size / 2)
          : rectContour(u, b.podiumHeight * 0.45 - ps.size / 2, ps.size, ps.size);
      holes.push(c);
      batch.add(mats.walls, revealGeometry(c, ps.depth), M);
      batch.add(mats.interior, contourPlaneGeometry(c, -ps.depth), M);
    }
    batch.add(mats.walls, wallPanelGeometry(face.length, b.podiumHeight - capH, holes), M);
  }
  for (let k = 1; k <= b.tierCount; k++) {
    const y0 = b.podiumHeight + (k - 1) * b.tierRise;
    batch.add(mats.walls, prismGeometry(offsetOutline(outline, b.podiumOffset - k * b.tierTread), y0, y0 + b.tierRise, 0.03));
  }
}

function buildBandsAndCornice(batch: MeshBatch, d: Dims, lv: Levels, outline: Outline, mats: ChurchMaterials) {
  const bandOutline = offsetOutline(outline, d.bands.projection);
  for (const y of [lv.lowerTop, lv.middleTop, lv.upperTop]) {
    batch.add(mats.walls, prismGeometry(bandOutline, y - d.bands.height / 2, y + d.bands.height / 2, 0.02));
  }
  const friezeStart = lv.upperTop + d.bands.height / 2;
  const friezeSpan = lv.corniceBase - friezeStart;
  const filletOutline = offsetOutline(outline, d.frieze.projection);
  for (const at of [d.frieze.lowerAt, d.frieze.upperAt]) {
    const y = friezeStart + friezeSpan * at;
    batch.add(mats.walls, prismGeometry(filletOutline, y, y + d.frieze.fillet));
  }
  addNotchedSlab(batch, mats.walls, d, outline, lv.corniceBase, lv.wallTop - d.cornice.roofSkin);
}

/** Arm ends that carry a spout; their roof edge and cornice are notched above it. */
const hasSpout = (arm: Arm) => SPOUT_ARMS.arms.includes(arm);

/**
 * Slab following the cornice outline, with a vertical drain notch cut into its
 * outer edge above each spout (r23, r25): a recessed core plus a slotted rim.
 */
function addNotchedSlab(batch: MeshBatch, mat: THREE.Material, d: Dims, outline: Outline, y0: number, y1: number) {
  const outer = d.cornice.projection;
  const back = outer - d.spouts.notchDepth;
  batch.add(mat, prismGeometry(offsetOutline(outline, back), y0, y1));
  for (const piece of slottedRing(offsetOutline(outline, outer), offsetOutline(outline, back), d.roof.drainSlot, hasSpout)) {
    batch.add(mat, prismGeometry(piece, y0, y1));
  }
}

/**
 * Roof relief as read from the r22 top view (outside → in):
 * outer border → recessed channel →
 * second cross band → narrow groove → inner cross field → small raised cross
 * with its long arms on the stair (W–E) axis. On the three spouted arms a
 * drain slot cuts through the band and the border to the roof edge (r23, r26).
 */
function buildRoof(batch: MeshBatch, d: Dims, lv: Levels, outline: Outline, mats: ChurchMaterials) {
  const r = d.roof;
  const top = lv.wallTop;
  const channel = top - r.channelDepth;
  const edge = offsetOutline(outline, d.cornice.projection);
  const slotted = (outer: Outline, inner: Outline, y1: number) => {
    for (const piece of slottedRing(outer, inner, r.drainSlot, hasSpout)) batch.add(mats.roof, prismGeometry(piece, channel, y1));
  };

  addNotchedSlab(batch, mats.roof, d, outline, top - d.cornice.roofSkin, channel);
  // Drain path: inner field → slot through the second band → channel → slot through the border.
  slotted(edge, offsetOutline(outline, -r.borderInset), top);
  slotted(offsetOutline(outline, -r.channelInset), offsetOutline(outline, -r.bandInset), top - r.bandDrop);
  batch.add(mats.roof, prismGeometry(offsetOutline(outline, -(r.bandInset + r.grooveWidth)), channel, top - r.innerDrop));
  batch.add(mats.roof, prismGeometry(barCross(r.centreLongArm, r.centreShortArm, r.centreBarWidth / 2), top - r.innerDrop, top - 0.005));
}

/** Cross of two bars: half-lengths along x and z, half bar width. */
function barCross(lx: number, lz: number, b: number): Outline {
  const v = (x: number, z: number) => new THREE.Vector2(x, z);
  return orient([
    v(-b, -lz), v(b, -lz), v(b, -b), v(lx, -b), v(lx, b), v(b, b),
    v(b, lz), v(-b, lz), v(-b, b), v(-lx, b), v(-lx, -b), v(-b, -b),
  ]);
}

/**
 * The ring between two offsets of the cross outline, cut by a slot of width
 * `slot` at the middle of each arm-end edge whose arm passes `cut`. Returns the
 * remaining pieces (or the whole ring as one piece if nothing is cut).
 * Both outlines must be offsets of the same cross (same vertex indexing).
 */
function slottedRing(outer: Outline, inner: Outline, slot: number, cut: (arm: Arm) => boolean): Outline[] {
  const n = outer.length;
  const mid = (o: Outline, i: number) => o[i].clone().add(o[(i + 1) % n]).multiplyScalar(0.5);
  // Arm-end edges are the ones whose midpoint lies on an axis.
  const ends = outer
    .map((_, i) => i)
    .filter((i) => {
      const m = mid(outer, i);
      return Math.min(Math.abs(m.x), Math.abs(m.y)) < 1e-6 && cut(facingOf(m));
    });
  if (ends.length === 0) return [outer]; // unreachable for Bete Giyorgis; kept for safety
  const cutPoint = (o: Outline, e: number, side: 1 | -1) => {
    const t = o[(e + 1) % n].clone().sub(o[e]).normalize();
    return mid(o, e).addScaledVector(t, (side * slot) / 2);
  };
  return ends.map((e1, k) => {
    const e2 = ends[(k + 1) % ends.length];
    const outerRun: Outline = [cutPoint(outer, e1, 1)];
    const innerRun: Outline = [cutPoint(inner, e1, 1)];
    for (let i = (e1 + 1) % n; ; i = (i + 1) % n) {
      outerRun.push(outer[i].clone());
      innerRun.push(inner[i].clone());
      if (i === e2) break;
    }
    outerRun.push(cutPoint(outer, e2, -1));
    innerRun.push(cutPoint(inner, e2, -1));
    return [...outerRun, ...innerRun.reverse()];
  });
}

/** Deterministic 0..1 value from an integer, for stable per-window variation. */
function hash01(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const facingOf = (n: THREE.Vector2): Arm =>
  Math.abs(n.x) > Math.abs(n.y) ? (n.x > 0 ? "E" : "W") : n.y > 0 ? "S" : "N";

function armOf(face: Face, halfArm: number): Arm {
  const mid = face.start.clone().add(face.end).multiplyScalar(0.5);
  if (Math.abs(mid.x) > halfArm + 1e-6) return mid.x > 0 ? "E" : "W";
  return mid.y > 0 ? "S" : "N";
}

function lowerElementOf(arm: Arm, facing: Arm): LowerElement {
  return LOWER_ELEMENTS.find((e) => e.arm === arm && e.facing === facing)?.element ?? DEFAULT_LOWER_ELEMENT;
}

/** One of the 12 wall faces with its upper window and its lower door or blind window. */
function buildFace(batch: MeshBatch, d: Dims, lv: Levels, face: Face, mats: ChurchMaterials) {
  const M = face.matrix(lv.wallBase);
  const add = (mat: THREE.Material, g: THREE.BufferGeometry) => batch.add(mat, g, M);
  const holes: Contour[] = [];
  const notches: Notch[] = [];

  const arm = armOf(face, d.plan.armWidth / 2);
  const facing = facingOf(face.normal);
  const isEnd = arm === facing;
  const cu = face.length / 2;

  // Same carved design on every window; only the degree of weathering differs.
  const range = isEnd ? ORNAMENT_WEAR.armEnd : ORNAMENT_WEAR.sideFace;
  const wear = range.min + (range.max - range.min) * hash01(face.index * 7919 + 17);
  const ornament = buildWindowOrnament({
    width: d.upperWindow.ornamentWidth,
    proud: d.upperWindow.ornamentProud,
    wear,
    seed: face.index * 2654435761,
  });
  buildUpperWindow(add, holes, d, lv, cu, mats, ornament);

  // Rainwater spout under the cornice notch, on three of the four arm ends (r24–r26).
  if (isEnd && hasSpout(arm)) {
    add(mats.walls, spoutGeometry(d).translate(cu, lv.corniceBase - lv.wallBase - d.spouts.height - 0.03, 0));
  }

  // Lower register: one element per face (3 doors + 9 blind windows).
  const element = lowerElementOf(arm, facing);
  const innerAtStart = face.start.length() < face.end.length();
  const f = d.sideFaceOffsetFraction;
  const lu = isEnd ? cu : innerAtStart ? f * face.length : (1 - f) * face.length;
  const lowerH = lv.lowerTop - lv.wallBase;

  if (element === "blind-window") {
    // Near-square double frame with beam ends at the corners (r16, r19).
    const bw = d.blindWindow;
    const cv = lowerH * bw.centreFraction;
    const rect = rectContour(lu, cv - bw.height / 2, bw.width, bw.height);
    holes.push(rect);
    add(mats.walls, revealGeometry(rect, bw.recess));
    add(mats.walls, contourPlaneGeometry(rect, -bw.recess));
    add(mats.walls, reliefGeometry(offsetContour(rect, -0.1), [offsetContour(rect, -0.1 - bw.innerFrame)], 0.04, -bw.recess));
    add(mats.walls, reliefGeometry(offsetContour(rect, bw.frameWidth), [rect], bw.frameProud));
    const du = bw.width / 2 + bw.frameWidth / 2 + 0.04;
    const dv = bw.height / 2 + bw.frameWidth / 2 + 0.04;
    addBeamEnds(add, mats.walls, lu, du, [cv - dv, cv + dv], bw.beamEnd, bw.frameProud + 0.1);
  } else if (element === "door") {
    // Side door: thick jambs and large corner blocks, wooden leaves (r16, r17).
    const dr = d.door;
    const door = rectContour(lu, 0, dr.width, dr.height);
    notches.push({ u0: lu - dr.width / 2, u1: lu + dr.width / 2, height: dr.height });
    add(mats.walls, revealGeometry(door, dr.depth, true));
    add(mats.walls, reliefGeometry(uFrameContour(lu, dr.width + 2 * dr.frameWidth, dr.height + dr.frameWidth, dr.width, dr.height), [], dr.frameProud));
    const du = dr.width / 2 + dr.frameWidth / 2 + 0.05;
    addBeamEnds(add, mats.walls, lu, du, [dr.beamEnd / 2, dr.height + dr.frameWidth / 2 + 0.05], dr.beamEnd, dr.frameProud + 0.12);
    addDoorLeaves(add, mats.wood, lu, dr.width, dr.height, -0.2);
  } else {
    // West porch (r17, r34, r35): deep outer frame with a stepped inner fascia; a recess
    // holding two pilasters with capital and base blocks; a framed doorway standing open
    // with a hanging curtain.
    const p = d.porch;
    const porchH = lowerH - d.bands.height / 2;
    const wi = p.width - 2 * p.border;
    const hi = porchH - p.border;
    add(mats.walls, reliefGeometry(uFrameContour(lu, p.width, porchH, wi, hi), [], p.proud));
    add(mats.walls, reliefGeometry(uFrameContour(lu, wi, hi, wi - 2 * p.fascia, hi - p.fascia), [], p.proud - 0.12));
    const inner = wi / 2 - p.fascia;
    const capitalBottom = hi - p.fascia - p.capitalHeight;
    for (const s of [-1, 1]) {
      const pu = lu + s * (inner - 0.08 - p.pilasterWidth / 2);
      add(mats.walls, blockGeometry(pu - p.pilasterWidth / 2, 0, 0, pu + p.pilasterWidth / 2, capitalBottom, 0.32));
      add(mats.walls, blockGeometry(pu - p.capitalWidth / 2, capitalBottom, 0, pu + p.capitalWidth / 2, hi - p.fascia, 0.42));
      add(mats.walls, blockGeometry(pu - p.capitalWidth / 2, 0, 0, pu + p.capitalWidth / 2, p.baseHeight, 0.42));
    }
    const door = rectContour(lu, 0, p.doorWidth, p.doorHeight);
    notches.push({ u0: lu - p.doorWidth / 2, u1: lu + p.doorWidth / 2, height: p.doorHeight });
    add(mats.walls, revealGeometry(door, d.door.depth, true));
    add(mats.interior, contourPlaneGeometry(door, -d.door.depth));
    add(mats.walls, reliefGeometry(uFrameContour(lu, p.doorWidth + 2 * p.doorFrame, p.doorHeight + p.doorFrame, p.doorWidth, p.doorHeight), [], 0.1));
    // Leaves swung inward against the reveals, and the curtain hanging in the doorway.
    for (const s of [-1, 1]) {
      const u = lu + s * (p.doorWidth / 2 - 0.04);
      add(mats.wood, blockGeometry(u - 0.035, 0, -0.12 - p.doorWidth / 2, u + 0.035, p.doorHeight - 0.02, -0.12));
    }
    add(mats.curtain, curtainGeometry(lu, p.doorWidth - 0.12, p.doorHeight - 0.15, -p.curtainDepth));
  }

  add(mats.walls, wallPanelGeometry(face.length, lv.corniceBase - lv.wallBase, holes, notches));
}

/**
 * Upper window (r20, r21): a pointed arch with a slight keel tip and a double
 * roll moulding, set in a sunken panel spanning the register. An impost band
 * crosses the panel at the springing, two small sunken panels sit below it, and
 * the (weathered) scrollwork with a cross fills the space above the arch.
 */
function buildUpperWindow(
  add: (m: THREE.Material, g: THREE.BufferGeometry) => void,
  holes: Contour[],
  d: Dims,
  lv: Levels,
  cu: number,
  mats: ChurchMaterials,
  ornament: THREE.BufferGeometry,
) {
  const uw = d.upperWindow;
  const panelBottom = lv.middleTop - lv.wallBase + d.bands.height / 2;
  const panelTop = lv.upperTop - lv.wallBase - d.bands.height / 2;
  const panel = rectContour(cu, panelBottom, uw.panelWidth, panelTop - panelBottom);
  holes.push(panel);
  add(mats.walls, revealGeometry(panel, uw.panelRecess));
  const inPanel = (mat: THREE.Material, g: THREE.BufferGeometry) => add(mat, g.translate(0, 0, -uw.panelRecess));

  const sill = lv.middleTop - lv.wallBase + uw.sillAbove;
  const spring = sill + uw.jambHeight;
  // The arch springs from the impost tips, so it is narrower than the jambs (r20).
  const win = pointedArchContour(cu, sill, uw.width, uw.jambHeight, uw.archRise, 12, uw.keel, uw.width - 2 * uw.imposts);
  const mouldOuter = 0.02 + 2 * uw.mouldingWidth + uw.mouldingGap;
  const subU0 = uw.panelWidth / 2 - 0.07;
  const subU1 = uw.width / 2 + mouldOuter + 0.05;
  const subs = [-1, 1].map((s) => {
    const c = cu + (s * (subU0 + subU1)) / 2;
    return rectContour(c, sill, subU0 - subU1, spring - 0.07 - sill);
  });

  inPanel(mats.walls, contourPlaneGeometry(panel, 0, [win, ...subs]));
  for (const sub of subs) {
    inPanel(mats.walls, revealGeometry(sub, uw.subPanelRecess));
    inPanel(mats.walls, contourPlaneGeometry(sub, -uw.subPanelRecess));
  }
  inPanel(mats.walls, revealGeometry(win, uw.revealDepth));
  inPanel(mats.interior, contourPlaneGeometry(win, -uw.revealDepth));
  // Double roll moulding following the arch and jambs.
  for (const o of [0.02, 0.02 + uw.mouldingWidth + uw.mouldingGap]) {
    inPanel(mats.walls, reliefGeometry(offsetContour(win, o + uw.mouldingWidth), [offsetContour(win, o)], uw.mouldingProud));
  }
  // Impost band across the panel, projecting into the opening at the springing.
  const bandFront = uw.mouldingProud + 0.06;
  inPanel(mats.walls, blockGeometry(cu - uw.panelWidth / 2, spring - 0.08, -0.2, cu - uw.width / 2 + uw.imposts, spring + 0.08, bandFront));
  inPanel(mats.walls, blockGeometry(cu + uw.width / 2 - uw.imposts, spring - 0.08, -0.2, cu + uw.panelWidth / 2, spring + 0.08, bandFront));
  if (ornament.getAttribute("position")) inPanel(mats.walls, ornament.translate(cu, spring + uw.archRise + 0.02, 0));
}

/**
 * Open U-section stone trough (r25), rooted in the wall and sloping slightly
 * down; bevelled so the worn lip reads rounded. Face-local, centred on u = 0.
 */
function spoutGeometry(d: Dims): THREE.BufferGeometry {
  const sp = d.spouts;
  const hw = sp.width / 2;
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  const section = new THREE.Shape([
    v(-hw, 0), v(hw, 0), v(hw, sp.height), v(hw - sp.wall, sp.height),
    v(hw - sp.wall, sp.floor), v(-hw + sp.wall, sp.floor), v(-hw + sp.wall, sp.height), v(-hw, sp.height),
  ]);
  const root = 0.12;
  const g = new THREE.ExtrudeGeometry(section, {
    depth: sp.length + root,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.007,
    bevelSegments: 2,
    curveSegments: 1,
  });
  g.translate(0, 0, -root);
  g.rotateX(THREE.MathUtils.degToRad(sp.tilt));
  return g;
}

/** Gathered cloth hanging from the lintel: vertical folds deepening towards the hem. */
function curtainGeometry(cu: number, width: number, height: number, w0: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(width, height, 24, 6);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const t = 0.5 - y / height; // 0 at the top, 1 at the hem
    p.setZ(i, Math.sin((x / width) * Math.PI * 9) * 0.035 * (0.4 + 0.6 * t));
  }
  g.computeVertexNormals();
  g.translate(cu, height / 2 + 0.05, w0);
  return g;
}

/** Round-headed opening: straight jambs and a semicircular head, counter-clockwise. */
function archContour(cu: number, v0: number, w: number, h: number, segments = 10): Contour {
  const r = w / 2, spring = v0 + h - r;
  const c: Contour = [new THREE.Vector2(cu - r, v0), new THREE.Vector2(cu + r, v0)];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI;
    c.push(new THREE.Vector2(cu + Math.cos(a) * r, spring + Math.sin(a) * r));
  }
  return c;
}

/** Circular opening, counter-clockwise. */
function circleContour(cu: number, cv: number, r: number, segments = 12): Contour {
  return Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return new THREE.Vector2(cu + Math.cos(a) * r, cv + Math.sin(a) * r);
  });
}

/** Two closed plank leaves with raised battens, front face at w = front. */
function addDoorLeaves(
  add: (m: THREE.Material, g: THREE.BufferGeometry) => void,
  mat: THREE.Material,
  cu: number,
  w: number,
  h: number,
  front: number,
) {
  const leaf = w / 2 - 0.01;
  for (const s of [-1, 1]) {
    const u0 = s < 0 ? cu - w / 2 : cu + 0.01;
    add(mat, blockGeometry(u0, 0, front - 0.07, u0 + leaf, h, front));
    for (let i = 1; i <= 3; i++) {
      const u = u0 + (leaf * i) / 4;
      add(mat, blockGeometry(u - 0.02, 0.05, front, u + 0.02, h - 0.05, front + 0.015));
    }
  }
}

function addBeamEnds(
  add: (m: THREE.Material, g: THREE.BufferGeometry) => void,
  mat: THREE.Material,
  cu: number,
  halfSpan: number,
  vs: number[],
  size: number,
  proud: number,
) {
  for (const v of vs) {
    for (const s of [-1, 1]) {
      const u = cu + s * halfSpan;
      add(mat, blockGeometry(u - size / 2, v - size / 2, 0, u + size / 2, v + size / 2, proud));
    }
  }
}

/** Single flight in front of the west porch (r11, r15); number of flights unverified. */
function buildStair(batch: MeshBatch, d: Dims, lv: Levels, mats: ChurchMaterials) {
  const s = d.stair;
  const n = Math.round(s.risers);
  const rise = lv.wallBase / n;
  const podiumFace = -(d.plan.span / 2 + d.base.podiumOffset);
  const box = (x0: number, x1: number, y1: number) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1, s.width);
    g.translate((x0 + x1) / 2, y1 / 2, 0);
    return g;
  };
  for (let k = 1; k < n; k++) {
    const x0 = podiumFace - (n - k) * s.tread;
    batch.add(mats.walls, box(x0, x0 + s.tread, k * rise));
  }
  // Landing from the podium edge to the porch, just under the top tier to avoid z-fighting.
  batch.add(mats.walls, box(podiumFace + 0.002, -d.plan.span / 2, lv.wallBase - 0.002));
}
