import * as THREE from "three";
import { axisPlane, blockGeometry, type AxisPlane } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { BALCONIES, BLOCK, TALL_TOWER } from "./dimensions";

/**
 * The timber balconies (REFERENCE_ANALYSIS §3.6; f04, f08, f15, E1–E3): beams cantilevered
 * from the wall, a plank floor with an edge beam, and a plain balustrade of posts, rails
 * and close square balusters. One generator for all of them; no carving is added.
 */
const planeFor = (face: (typeof BALCONIES)[number]["face"]): { p: AxisPlane; along: "x" | "z" } => {
  switch (face) {
    case "N": return { p: axisPlane("z", -BLOCK.halfZ, -1), along: "x" };
    case "S": return { p: axisPlane("z", BLOCK.halfZ, 1), along: "x" };
    case "W": return { p: axisPlane("x", -BLOCK.halfX, -1), along: "z" };
    case "E": return { p: axisPlane("x", BLOCK.halfX, 1), along: "z" };
    case "TW": return { p: axisPlane("x", TALL_TOWER.x0, -1), along: "z" };
    case "TS": return { p: axisPlane("z", TALL_TOWER.z1, 1), along: "x" };
  }
};

export interface BalconyFootprint {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  level: number;
  /** Railing strips (plan rectangles) round the open sides. */
  rails: { x0: number; x1: number; z0: number; z1: number }[];
}

/** World-space plan of a face-space rectangle (u0..u1 along, w0..w1 out). */
function toPlan(p: AxisPlane, u0: number, u1: number, w0: number, w1: number) {
  const pts = [[u0, w0], [u1, w0], [u0, w1], [u1, w1]].map(([u, w]) => new THREE.Vector3(u, 0, w).applyMatrix4(p.matrix));
  return { x0: Math.min(...pts.map((v) => v.x)), x1: Math.max(...pts.map((v) => v.x)), z0: Math.min(...pts.map((v) => v.z)), z1: Math.max(...pts.map((v) => v.z)) };
}

export function balconyFootprints(): BalconyFootprint[] {
  return BALCONIES.map((b) => {
    const { p, along } = planeFor(b.face);
    const us = along === "x" ? [p.u(b.from, 0), p.u(b.to, 0)] : [p.u(0, b.from), p.u(0, b.to)];
    const [u0, u1] = [Math.min(...us), Math.max(...us)];
    const rail = 0.08;
    return {
      ...toPlan(p, u0, u1, 0, b.depth),
      level: b.level,
      rails: [toPlan(p, u0, u1, b.depth - rail, b.depth), toPlan(p, u0, u0 + rail, 0, b.depth), toPlan(p, u1 - rail, u1, 0, b.depth)],
    };
  });
}

export function buildBalconies(batch: MeshBatch, timber: THREE.Material): void {
  for (const b of BALCONIES) {
    const { p, along } = planeFor(b.face);
    const m = p.matrix;
    const us = along === "x" ? [p.u(b.from, 0), p.u(b.to, 0)] : [p.u(0, b.from), p.u(0, b.to)];
    const [u0, u1] = [Math.min(...us), Math.max(...us)];
    const y = b.level, d = b.depth;
    const add = (g: THREE.BufferGeometry) => batch.add(timber, g, m);
    // Cantilevered beams, built into the wall, and the edge beam they carry.
    const n = Math.max(2, Math.round((u1 - u0) / 0.6));
    for (let k = 0; k <= n; k++) {
      const u = u0 + 0.07 + ((u1 - u0 - 0.14) * k) / n;
      add(blockGeometry(u - 0.07, y - 0.3, -0.35, u + 0.07, y - 0.06, d + 0.06));
    }
    add(blockGeometry(u0, y - 0.24, d - 0.04, u1, y - 0.06, d + 0.08));
    // Plank floor.
    add(blockGeometry(u0, y - 0.06, 0, u1, y, d));
    // Posts, rails and balusters on the front and both ends.
    const H = 1.0;
    const posts = Math.max(1, Math.round((u1 - u0) / 1.2));
    for (let k = 0; k <= posts; k++) {
      const u = u0 + 0.05 + ((u1 - u0 - 0.1) * k) / posts;
      add(blockGeometry(u - 0.05, y, d - 0.1, u + 0.05, y + H + 0.05, d));
    }
    for (const u of [u0 + 0.05, u1 - 0.05]) add(blockGeometry(u - 0.05, y, 0, u + 0.05, y + H + 0.05, 0.1));
    for (const v of [y + 0.12, y + H]) {
      add(blockGeometry(u0, v - 0.04, d - 0.08, u1, v + 0.04, d - 0.01));
      for (const u of [u0 + 0.05, u1 - 0.05]) add(blockGeometry(u - 0.035, v - 0.04, 0, u + 0.035, v + 0.04, d));
    }
    for (let u = u0 + 0.18; u < u1 - 0.12; u += 0.15) add(blockGeometry(u - 0.018, y + 0.16, d - 0.065, u + 0.018, y + H - 0.04, d - 0.03));
    for (const ue of [u0 + 0.05, u1 - 0.05]) {
      for (let w = 0.15; w < d - 0.1; w += 0.15) add(blockGeometry(ue - 0.018, y + 0.16, w - 0.018, ue + 0.018, y + H - 0.04, w + 0.018));
    }
  }
}
