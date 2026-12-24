import * as THREE from "three";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { block, curtain, type KitMaterials, type LocalBox } from "./kit";
import { CURTAIN, fromPlan, GATES } from "./layout";

/**
 * The curtain wall round the enclosure (en: "900-metre-long curtain wall which is pierced
 * by twelve gates"), traced from the plan: a rubble wall with a crenellated top, broken at
 * each gate by an arched gateway. Its height (5 m) and the gateways' form are estimated
 * from photographs of the walls (f14, f34, f56); Bakaffa's hall forms the wall along part of
 * the north side and is built in buildings.ts.
 */
export const WALL = { height: 5, thickness: 1.4, gate: 4.2 };

export interface WallSegment { a: THREE.Vector2; b: THREE.Vector2 }
export interface Gateway { matrix: THREE.Matrix4; boxes: LocalBox[] }

/** The wall's outline in the scene, as segments, with the gates' gaps cut out. */
export function curtainSegments(): WallSegment[] {
  const pts = CURTAIN.map(([px, py]) => new THREE.Vector2(...fromPlan(px, py)));
  const gates = GATES.map((g) => new THREE.Vector2(...fromPlan(...g.plan)));
  const out: WallSegment[] = [];
  // The last point joins the first along Bakaffa's hall, which stands in for the wall there.
  for (let i = 0; i + 1 < pts.length; i++) {
    let pieces: WallSegment[] = [{ a: pts[i], b: pts[i + 1] }];
    for (const g of gates) {
      pieces = pieces.flatMap((s) => {
        const ab = s.b.clone().sub(s.a), len = ab.length();
        const t = THREE.MathUtils.clamp(g.clone().sub(s.a).dot(ab) / (len * len), 0, 1);
        const near = s.a.clone().addScaledVector(ab, t);
        if (near.distanceTo(g) > 4 || t * len < 1 || (1 - t) * len < 1) return [s];
        const dir = ab.clone().normalize();
        return [{ a: s.a, b: near.clone().addScaledVector(dir, -WALL.gate / 2) }, { a: near.clone().addScaledVector(dir, WALL.gate / 2), b: s.b }];
      });
    }
    out.push(...pieces.filter((s) => s.a.distanceTo(s.b) > 0.3));
  }
  return out;
}

/** Each gate: an arched gateway block standing in the wall's line, oriented along it. */
export function gateways(): THREE.Matrix4[] {
  const pts = CURTAIN.map(([px, py]) => new THREE.Vector2(...fromPlan(px, py)));
  return GATES.map((g) => {
    const p = new THREE.Vector2(...fromPlan(...g.plan));
    let best = 0, bestD = Infinity;
    for (let i = 0; i + 1 < pts.length; i++) {
      const ab = pts[i + 1].clone().sub(pts[i]);
      const t = THREE.MathUtils.clamp(p.clone().sub(pts[i]).dot(ab) / ab.lengthSq(), 0, 1);
      const d = pts[i].clone().addScaledVector(ab, t).distanceTo(p);
      if (d < bestD) { bestD = d; best = i; }
    }
    const dir = pts[best + 1].clone().sub(pts[best]);
    return new THREE.Matrix4().makeTranslation(p.x, 0, p.y).multiply(new THREE.Matrix4().makeRotationY(-Math.atan2(dir.y, dir.x)));
  });
}

export function buildWalls(batch: MeshBatch, mats: KitMaterials): { segments: WallSegment[]; gates: Gateway[] } {
  const segments = curtainSegments();
  for (const s of segments) curtain(batch, mats.ruin, [s.a, s.b], WALL.height, WALL.thickness, true);
  const gates = gateways().map((matrix) => ({
    matrix,
    boxes: block(batch, mats, matrix, {
      length: WALL.gate + 2.4, width: WALL.thickness + 1.2, height: WALL.height + 2.2, thickness: 1.2, wall: "rubble", parapet: "round", roof: true,
      merlon: { width: 0.55, height: 0.85, pitch: 1.1 },
      openings: [{ face: "front", at: 0, sill: 0, width: 3.0, height: 4.4, kind: "arch" }, { face: "back", at: 0, sill: 0, width: 3.0, height: 4.4, kind: "arch" }],
    }).filter(() => false),
  }));
  // The gateways are walked through: only their piers block.
  for (const g of gates) {
    const hl = (WALL.gate + 2.4) / 2, hw = (WALL.thickness + 1.2) / 2;
    g.boxes.push({ x0: -hl, x1: -1.5, z0: -hw, z1: hw, top: 10 }, { x0: 1.5, x1: hl, z0: -hw, z1: hw, top: 10 });
  }
  return { segments, gates };
}
