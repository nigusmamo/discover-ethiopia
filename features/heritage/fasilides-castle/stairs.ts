import * as THREE from "three";
import { axisPlane, blockGeometry, contourPlaneGeometry, roundArchContour, type Contour } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { BLOCK, ENTRANCE_STAIR, LEVEL, STAIR_ANNEX } from "./dimensions";
import type { KeepMaterials } from "./keep";
import { slab } from "./keep";
import { archDressing } from "./ornament";
import type { StairStep } from "./towers";

/**
 * The entrance stair (REFERENCE_ANALYSIS §3.7; Zamani model u02, u03, u09; E3, S2; f16,
 * f29, f52): a lower flight between walls climbs to an arched gate block with a rounded
 * top, a level passage runs through it, and an upper flight continues to the landing
 * before the main-floor door. The side walls step down with the flights in stages and
 * carry half-round copings. Beside the upper flight, against the front, stands a small
 * flat-roofed annex with a door at ground level, reached on its roof by a narrow side flight.
 * Sizes are estimated from the model and elevation.
 */
const S = ENTRANCE_STAIR, A = STAIR_ANNEX;
const v2 = (u: number, v: number) => new THREE.Vector2(u, v);
export const STAIR_X = { x0: S.x - S.width / 2, x1: S.x + S.width / 2 };

export interface Box { x0: number; x1: number; z0: number; z1: number; top: number; bottom?: number }

function flight(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, count: number): StairStep[] {
  const rise = (y1 - y0) / count, tread = (z1 - z0) / count;
  return Array.from({ length: count }, (_, k) => ({ x0, x1, z0: z0 + tread * k, z1: z0 + tread * (k + 1), top: y0 + rise * (k + 1), bottom: 0 }));
}

/** All the steps: lower flight, gate passage, upper flight, landing; and the side flight to the annex roof. */
export function entranceStairSteps(): StairStep[] {
  const { x0, x1 } = STAIR_X;
  return [
    ...flight(x0, x1, S.foot, S.gateFront, 0, S.gateLevel, 20),
    { x0, x1, z0: S.gateFront, z1: S.gateBack, top: S.gateLevel, bottom: 0 },
    ...flight(x0, x1, S.gateBack, S.landing, S.gateLevel, LEVEL.main, 20),
    { x0, x1, z0: S.landing, z1: -BLOCK.halfZ, top: LEVEL.main, bottom: 0 },
    ...flight(A.flight.x0, A.flight.x1, A.flight.foot, A.z0, 0, A.top, 34),
  ];
}

/** Surface of the main stair at z (for the walls that follow it). */
function surface(z: number): number {
  if (z <= S.foot) return 0;
  if (z < S.gateFront) return ((z - S.foot) / (S.gateFront - S.foot)) * S.gateLevel;
  if (z < S.gateBack) return S.gateLevel;
  if (z < S.landing) return S.gateLevel + ((z - S.gateBack) / (S.landing - S.gateBack)) * (LEVEL.main - S.gateLevel);
  return LEVEL.main;
}

/** Wall stages: z ranges along which a wall keeps one height, stepping up between them. */
function stages(from: number, to: number, size: number, top: (z0: number, z1: number) => number): { z0: number; z1: number; top: number }[] {
  const n = Math.max(1, Math.round((to - from) / size));
  return Array.from({ length: n }, (_, k) => {
    const z0 = from + ((to - from) * k) / n, z1 = from + ((to - from) * (k + 1)) / n;
    return { z0, z1, top: top(z0, z1) };
  });
}

/** The side walls of the main stair and the outer wall of the side flight, in stepped stages. */
export function entranceStairWalls(): Box[] {
  const { x0, x1 } = STAIR_X;
  const high = (z0: number, z1: number) => Math.max(surface(z0), surface(z1)) + 1.05;
  const walls: Box[] = [];
  const run = (wx0: number, wx1: number, from: number, to: number) => {
    for (const s of [...stages(from, S.gateFront, 1.7, high), ...stages(S.gateBack, to, 1.7, high)]) walls.push({ x0: wx0, x1: wx1, ...s });
  };
  run(x0 - S.wall, x0, S.foot - 0.4, -BLOCK.halfZ);
  run(x1, x1 + S.wall, S.foot - 0.4, A.z0);
  // Beside the annex the east wall rises to the annex's roof.
  walls.push({ x0: x1, x1: x1 + S.wall, z0: A.z0, z1: -BLOCK.halfZ, top: Math.max(A.top + 0.9, LEVEL.main + 1.05) });
  const side = (z0: number, z1: number) => Math.max(0, ((Math.max(z0, z1) - A.flight.foot) / (A.z0 - A.flight.foot)) * A.top) + 1.0;
  for (const s of stages(A.flight.foot - 0.3, A.z0, 1.6, side)) walls.push({ x0: A.flight.x1, x1: A.flight.x1 + 0.45, ...s });
  return walls;
}

/** The gate block across the stair: two piers and the mass above the passage. */
export const GATE = { x0: STAIR_X.x0 - S.wall, x1: STAIR_X.x1 + S.wall, z0: S.gateFront, z1: S.gateBack, top: S.gateLevel + 3.9, passage: 2.9 };

/** The annex: a solid flat-roofed block (its roof is walkable). */
export const ANNEX_BOX: Box = { x0: A.x0, x1: A.x1, z0: A.z0, z1: -BLOCK.halfZ, top: A.top };

export function buildEntranceStair(batch: MeshBatch, mats: KeepMaterials): void {
  for (const s of entranceStairSteps()) {
    batch.add(mats.rubble, blockGeometry(s.x0, s.bottom, s.z0, s.x1, s.top - 0.06, s.z1));
    batch.add(mats.dressing, blockGeometry(s.x0, s.top - 0.06, s.z0 - 0.03, s.x1, s.top, s.z1));
  }
  for (const w of entranceStairWalls()) {
    batch.add(mats.rubble, blockGeometry(w.x0, 0, w.z0, w.x1, w.top, w.z1));
    // Half-round coping along the top of each stage (u02, u03).
    const r = (w.x1 - w.x0) / 2;
    // Angles π/2..3π/2 give the upper half once the axis is turned from y to z.
    const cap = new THREE.CylinderGeometry(r, r, w.z1 - w.z0, 12, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2);
    batch.add(mats.rubble, cap.translate((w.x0 + w.x1) / 2, w.top, (w.z0 + w.z1) / 2));
  }
  gate(batch, mats);
  annex(batch, mats);
}

/** The gate block: a thick arch across the stair with a rounded top (u03, u09). */
function gate(batch: MeshBatch, mats: KeepMaterials) {
  const G = GATE;
  const p = axisPlane("z", G.z0, -1);
  const u0 = p.u(G.x1, 0), u1 = p.u(G.x0, 0), cu = p.u(S.x, 0);
  const w = S.width - 0.1;
  const hole: Contour = roundArchContour(cu, S.gateLevel, w, G.passage - w / 2, 20);
  // The passage starts at the gate's floor: notch the outline from there.
  const outline: Contour = [v2(u0, 0), v2(u1, 0), v2(u1, G.top), v2(u0, G.top)];
  const depth = G.z1 - G.z0;
  batch.add(mats.rubble, slab(outline, [hole], depth), p.matrix);
  for (const g of archDressing(cu, S.gateLevel + G.passage - w / 2, w / 2)) batch.add(mats.tuff, g, p.matrix);
  const back = axisPlane("z", G.z1, 1);
  for (const g of archDressing(back.u(S.x, 0), S.gateLevel + G.passage - w / 2, w / 2)) batch.add(mats.tuff, g, back.matrix);
  // Rounded top: a half-cylinder lying across the stair.
  const r = depth / 2;
  // Angles 0..π give the upper half once the axis is turned from y to x.
  const top = new THREE.CylinderGeometry(r, r, G.x1 - G.x0, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2);
  batch.add(mats.rubble, top.translate((G.x0 + G.x1) / 2, G.top, (G.z0 + G.z1) / 2));
}

/** The flat-roofed annex beside the stair, with its shut ground-floor door. */
function annex(batch: MeshBatch, mats: KeepMaterials) {
  const b = ANNEX_BOX;
  batch.add(mats.rubble, blockGeometry(b.x0, -0.3, b.z0, b.x1, b.top - 0.12, b.z1));
  batch.add(mats.deck, blockGeometry(b.x0 - 0.05, b.top - 0.12, b.z0 - 0.05, b.x1 + 0.05, b.top, b.z1));
  const p = axisPlane("z", b.z0, -1);
  const cu = p.u((b.x0 + b.x1) / 2 + 0.4, 0);
  const door = roundArchContour(cu, 0, 1.1, 2.4 - 0.55, 16);
  batch.add(mats.doors, contourPlaneGeometry(door, 0.012), p.matrix);
  for (const g of archDressing(cu, 2.4 - 0.55, 0.55)) batch.add(mats.tuff, g, p.matrix);
  batch.add(mats.dressing, blockGeometry(p.u(b.x1, 0) - 0.05, b.top - 0.2, 0, p.u(b.x0, 0) + 0.05, b.top - 0.08, 0.06), p.matrix);
}
