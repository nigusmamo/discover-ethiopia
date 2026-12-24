import { boxColumn, circleColumn, WalkMap, type SolidColumn } from "@/engine/controls/WalkMap";
import type { Spawn } from "@/engine/controls/FirstPersonControls";
import { crossOutline, offsetOutline, type Outline } from "@/engine/geometry/outline";
import { polygonSignedDistance } from "@/engine/geometry/terrain";
import { ENVIRONMENT_LAYOUT, levels, type Dims } from "./dimensions";
import type { EnvironmentWalkData } from "./environment";

/**
 * Collision for walking around Bete Giyorgis, built from the same dimensions and
 * layout as the geometry:
 * - bedrock everywhere, its top being the ground, an excavation floor, or the tunnel floor;
 * - rock overhanging the tunnel (solid only above the tunnel ceiling);
 * - the church: podium, plinth tiers, wall mass, porch frame and pilasters, stair and landing;
 * - the water tank with its grass, which walkers stop at;
 * - tree trunks and boulders;
 * - the edge of the walkable land, a ring at `walkRadius` from the church.
 * The church interior is not modelled, so the doorways are closed to walkers.
 */
const inside = (poly: Outline) => {
  const sd = polygonSignedDistance(poly, 5);
  return (x: number, z: number) => sd(x, z) <= 0;
};

/** The surface underfoot: ground, an excavation floor, or the tunnel floor. */
export function floorHeight(env: EnvironmentWalkData): (x: number, z: number) => number {
  const inTunnel = inside(env.tunnel.polygon);
  const floors = env.floors.map((f) => ({ inside: inside(f.polygon), height: f.height }));
  return (x, z) => {
    if (inTunnel(x, z)) return 0;
    for (const f of floors) if (f.inside(x, z)) return f.height(x, z);
    return env.ground(x, z);
  };
}

export function buildWalkMap(d: Dims, env: EnvironmentWalkData): WalkMap {
  const inTunnel = inside(env.tunnel.polygon);
  const bedrock: SolidColumn = { contains: () => true, top: floorHeight(env) };
  const tunnelRoof: SolidColumn = {
    contains: inTunnel,
    top: (x, z) => env.ground(x, z),
    bottom: () => env.tunnel.ceiling,
  };

  // The water tank and its grass can't be walked over: a walker stops at its edge.
  const pool = ENVIRONMENT_LAYOUT.pool;
  const tank = boxColumn(pool.minX, pool.maxX, pool.minZ, pool.maxZ, 1.0);

  // Beyond the walkable ring the land carries on, but a walker turns back at it.
  const edge: SolidColumn = {
    contains: (x, z) => x * x + z * z > env.walkRadius * env.walkRadius,
    top: () => Infinity,
  };

  return new WalkMap([
    bedrock, tunnelRoof, tank, edge, ...churchColumns(d),
    ...env.obstacles.map((o) => circleColumn(o.x, o.z, o.radius, env.ground(o.x, o.z) + o.height)),
  ]);
}

function churchColumns(d: Dims): SolidColumn[] {
  const lv = levels(d);
  const outline = crossOutline(d.plan.span, d.plan.armWidth);
  const b = d.base;
  const columns: SolidColumn[] = [];
  const prism = (o: Outline, top: number): SolidColumn => {
    const sd = polygonSignedDistance(o, 3);
    return { contains: (x, z) => sd(x, z) <= 0, top: () => top, bottom: () => 0 };
  };

  columns.push(prism(offsetOutline(outline, b.podiumOffset), b.podiumHeight));
  for (let k = 1; k <= b.tierCount; k++) {
    columns.push(prism(offsetOutline(outline, b.podiumOffset - k * b.tierTread), b.podiumHeight + k * b.tierRise));
  }
  columns.push(prism(outline, lv.wallTop));

  // West stair: each step solid from the floor to its tread, then the landing at the porch.
  const s = d.stair;
  const n = Math.round(s.risers);
  const rise = lv.wallBase / n;
  const half = s.width / 2;
  const podiumFace = -(d.plan.span / 2 + b.podiumOffset);
  for (let k = 1; k < n; k++) {
    const x0 = podiumFace - (n - k) * s.tread;
    columns.push(boxColumn(x0, x0 + s.tread, -half, half, k * rise, 0));
  }
  columns.push(boxColumn(podiumFace, -d.plan.span / 2, -half, half, lv.wallBase, 0));

  // Porch frame posts, inner fascia and pilasters standing on the landing.
  const p = d.porch;
  const face = -d.plan.span / 2;
  const wi = p.width - 2 * p.border;
  const inner = wi / 2 - p.fascia;
  const pu = inner - 0.08 - p.pilasterWidth / 2;
  for (const sign of [-1, 1]) {
    const band = (a: number, c: number) => (sign > 0 ? [a, c] : [-c, -a]) as [number, number];
    const [p0, p1] = band(wi / 2, p.width / 2);
    columns.push(boxColumn(face - p.proud, face, p0, p1, lv.wallTop, 0));
    const [f0, f1] = band(inner, wi / 2);
    columns.push(boxColumn(face - p.proud + 0.12, face, f0, f1, lv.wallTop, 0));
    const [q0, q1] = band(pu - p.pilasterWidth / 2, pu + p.pilasterWidth / 2);
    columns.push(boxColumn(face - 0.32, face, q0, q1, lv.wallTop, 0));
  }
  return columns;
}

/**
 * Where a walker starts: on the rock south-east of the pit, looking across it
 * at the church, near where the first trench comes up to ground level.
 */
export function walkSpawn(): Spawn {
  const x = 7, z = 17.5;
  return { x, z, yaw: Math.atan2(-(0 - x), -(0 - z)), pitch: -0.18 };
}
