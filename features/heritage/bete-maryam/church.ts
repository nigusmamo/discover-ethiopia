import * as THREE from "three";
import {
  axisPlane,
  blockGeometry,
  contourPlaneGeometry,
  rectContour,
  reliefGeometry,
  revealGeometry,
  ribbonContour,
  type AxisPlane,
  type Contour,
} from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { CORNICE, LEVEL, OPENINGS, OUTER, PLAN, RELIEF, WALL, type Face, type Opening } from "./dimensions";
import { horsemenRelief, openingHoles, openingParts } from "./ornament";

/**
 * The monolith seen from outside (REFERENCE_ANALYSIS §3): a rectangular block with
 * gable ends, a plinth, three horizontal cornices, a shallow two-slope roof, its
 * windows and doors, and the damaged relief over the west porch. The porches are
 * built separately (porches.ts) and the interior in interior.ts.
 */
export interface ExteriorMaterials {
  walls: THREE.Material;
  roof: THREE.Material;
  /** Shadowed backs of blind openings. */
  dark: THREE.Material;
}

/** Outer wall planes; w points out of the church. */
export const OUTER_PLANES: Record<Face, AxisPlane> = {
  S: axisPlane("z", OUTER.south, 1),
  N: axisPlane("z", OUTER.north, -1),
  W: axisPlane("x", OUTER.west, -1),
  E: axisPlane("x", OUTER.east, 1),
};

export const THICKNESS: Record<Face, number> = { N: WALL.side, S: WALL.side, W: WALL.west, E: WALL.east };

/** u of a position `at` along a face (world x on N/S, world z on E/W) in that face's plane. */
export function uOn(plane: AxisPlane, face: Face, at: number): number {
  return face === "N" || face === "S" ? plane.u(at, 0) : plane.u(0, at);
}

const halfLen = (face: Face) => (face === "N" || face === "S" ? PLAN.length / 2 : PLAN.width / 2);
const gable = (face: Face) => face === "W" || face === "E";
const v2 = (u: number, v: number) => new THREE.Vector2(u, v);

/** Roof pitch: from the eave line at the wall face up to the ridge on the axis. */
const PITCH = (LEVEL.ridge - LEVEL.eave) / (PLAN.width / 2);

export function buildExterior(batch: MeshBatch, mats: ExteriorMaterials): void {
  for (const face of ["N", "S", "E", "W"] as Face[]) buildFace(batch, mats, face);
  buildRoof(batch, mats);
}

function buildFace(batch: MeshBatch, mats: ExteriorMaterials, face: Face) {
  const plane = OUTER_PLANES[face];
  const m = plane.matrix;
  const h = halfLen(face);
  const openings = OPENINGS.filter((o) => o.face === face);

  // Wall surface: rectangle, or a pentagon on the gable ends, with every hole cut.
  const outline: Contour = gable(face)
    ? [v2(-h, 0), v2(h, 0), v2(h, LEVEL.eave), v2(0, LEVEL.ridge), v2(-h, LEVEL.eave)]
    : [v2(-h, 0), v2(h, 0), v2(h, LEVEL.eave), v2(-h, LEVEL.eave)];
  const holes: Contour[] = openings.flatMap((o) => openingHoles(o, uOn(plane, face, o.at)));
  const relief = face === "W" ? rectContour(uOn(plane, face, RELIEF.centre), RELIEF.bottom, RELIEF.width, RELIEF.height) : null;
  if (relief) holes.push(relief);
  const shape = new THREE.Shape(outline);
  for (const c of holes) shape.holes.push(new THREE.Path(c));
  batch.add(mats.walls, new THREE.ShapeGeometry(shape, 1), m);

  for (const o of openings) {
    const parts = openingParts(o, uOn(plane, face, o.at), THICKNESS[face]);
    for (const g of parts.stone) batch.add(mats.walls, g, m);
    for (const g of parts.dark) batch.add(mats.dark, g, m);
  }

  if (relief) {
    // Shallow sunk panel with the horsemen carved in it, below the wall surface.
    batch.add(mats.walls, revealGeometry(relief, RELIEF.depth), m);
    batch.add(mats.walls, contourPlaneGeometry(relief, -RELIEF.depth), m);
    const u0 = uOn(plane, face, RELIEF.centre) - RELIEF.width / 2;
    const place = new THREE.Matrix4().makeTranslation(u0, RELIEF.bottom, -RELIEF.depth);
    for (const g of horsemenRelief(RELIEF.width, RELIEF.height)) batch.add(mats.walls, g, m.clone().multiply(place));
  }

  // Plinth, the two string courses and the eave cornice; courses run round the corners.
  const c = CORNICE.course;
  batch.add(mats.walls, blockGeometry(-h - 0.06, 0, 0, h + 0.06, LEVEL.plinth, 0.06), m);
  for (const level of [LEVEL.course1, LEVEL.course2]) {
    for (const [u0, u1] of courseSpans(face, plane, openings, level, h + c.proud)) {
      batch.add(mats.walls, blockGeometry(u0, level, 0, u1, level + c.height, c.proud), m);
    }
  }
  const e = CORNICE.eave;
  batch.add(mats.walls, blockGeometry(-h - e.proud, LEVEL.eave - e.height, 0, h + e.proud, LEVEL.eave, e.proud), m);
  if (gable(face)) {
    // Raking cornices along the gable's slopes, under the roof edge.
    const reach = h + e.proud;
    const rise = reach * PITCH;
    const line = [v2(-reach, LEVEL.ridge - rise - 0.06), v2(0, LEVEL.ridge - 0.06), v2(reach, LEVEL.ridge - rise - 0.06)];
    batch.add(mats.walls, reliefGeometry(ribbonContour(line, e.height), [], e.proud), m);
  }
}

/** Spans of a string course on one face, interrupted where a later window was cut through it. */
function courseSpans(face: Face, plane: AxisPlane, openings: Opening[], level: number, half: number): [number, number][] {
  const cuts = openings
    .filter((o) => o.cutsCourse === level)
    .map((o) => {
      const u = uOn(plane, face, o.at);
      return [u - o.width / 2 - 0.02, u + o.width / 2 + 0.02] as [number, number];
    })
    .sort((a, b) => a[0] - b[0]);
  const spans: [number, number][] = [];
  let start = -half;
  for (const [a, b] of cuts) {
    spans.push([start, a]);
    start = b;
  }
  spans.push([start, half]);
  return spans;
}

/** Two plain slopes meeting at the ridge (documented: two-slope roof; no ornament, m33). */
function buildRoof(batch: MeshBatch, mats: ExteriorMaterials) {
  const r = CORNICE.roof, e = CORNICE.eave;
  const angle = Math.atan(PITCH);
  const edge = PLAN.width / 2 + e.proud + r.overhang;
  const length = PLAN.length + 2 * (e.proud + r.overhang);
  // Each slope runs from just past the ridge to the eave edge, its underside on the gable's top edge.
  const run = edge + 0.12;
  const slope = run / Math.cos(angle);
  for (const side of [1, -1]) {
    const normal = new THREE.Vector3(0, Math.cos(angle), side * Math.sin(angle));
    /**
     * A box lying on this slope: `x0..x1` along the church, `s0..s1` up the slope from
     * the eave edge, `h0..h1` above the slope's underside.
     */
    const onSlope = (x0: number, x1: number, s0: number, s1: number, h0: number, h1: number) => {
      const g = new THREE.BoxGeometry(x1 - x0, h1 - h0, s1 - s0);
      g.rotateX(side * angle);
      const midS = (s0 + s1) / 2;
      const z = side * (edge - midS * Math.cos(angle));
      const underside = LEVEL.eave + (PLAN.width / 2 - Math.abs(z)) * PITCH;
      const centre = new THREE.Vector3((x0 + x1) / 2, underside, z).addScaledVector(normal, (h0 + h1) / 2);
      return g.translate(centre.x, centre.y, centre.z);
    };
    batch.add(mats.roof, onSlope(-length / 2, length / 2, 0, slope, 0, r.thickness));
    // Raised lip along the eave and up both gable edges, and a rib across the middle (Zamani scan).
    const L = CORNICE.roofLip, top = r.thickness, x = length / 2;
    batch.add(mats.roof, onSlope(-x, x, 0, L.width, top, top + L.height));
    batch.add(mats.roof, onSlope(-x, -x + L.width, L.width, slope - 0.12, top, top + L.height));
    batch.add(mats.roof, onSlope(x - L.width, x, L.width, slope - 0.12, top, top + L.height));
    batch.add(mats.roof, onSlope(-L.width / 2, L.width / 2, L.width, slope - 0.12, top, top + L.height * 0.7));
  }
}
