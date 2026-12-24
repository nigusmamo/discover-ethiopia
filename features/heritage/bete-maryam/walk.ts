import type { Spawn } from "@/engine/controls/FirstPersonControls";
import { boxColumn, circleColumn, WalkMap, type SolidColumn } from "@/engine/controls/WalkMap";
import type { Outline } from "@/engine/geometry/outline";
import { polygonSignedDistance } from "@/engine/geometry/terrain";
import { DOOR, INTERIOR, LEVEL, OUTER, SIDE_DOOR_X, SUPPORTS_X, TUNNEL, WEST_TRENCH } from "./dimensions";
import { tunnelEnds } from "./tunnel";
import type { EnvironmentWalkData } from "./environment";
import { porchFootprints } from "./porches";

/**
 * Collision for walking at Bete Maryam, built from the same dimensions as the geometry:
 * the ground, courtyard and trench floors; the church's walls with their three doorways;
 * the interior floor and the raised sanctuary; the piers; the porches and their open gate
 * leaves; the carved tank, the deep font and the north-east stair; trees;
 * and the edge of the walkable land. The apses, the galleries and the roof are not
 * reachable.
 */
const inside = (poly: Outline) => {
  const sd = polygonSignedDistance(poly, 5);
  return (x: number, z: number) => sd(x, z) <= 0;
};

/** The surface underfoot outside the church: ground, courtyard floor or trench steps. */
export function floorHeight(env: EnvironmentWalkData): (x: number, z: number) => number {
  const floors = env.floors.map((f) => ({ inside: inside(f.polygon), height: f.height }));
  return (x, z) => {
    for (const f of floors) if (f.inside(x, z)) return f.height(x, z);
    return env.ground(x, z);
  };
}

export function buildWalkMap(env: EnvironmentWalkData): WalkMap {
  const I = INTERIOR;
  const top = LEVEL.ridge;
  const bedrock: SolidColumn = { contains: () => true, top: floorHeight(env) };
  const edge: SolidColumn = { contains: (x, z) => x * x + z * z > env.walkRadius ** 2, top: () => Infinity };
  // Rock over the tunnel: solid only above its ceiling.
  const inTunnel = inside(env.tunnel.polygon);
  const tunnelRoof: SolidColumn = { contains: inTunnel, top: (x, z) => env.ground(x, z), bottom: (x) => env.tunnel.ceiling(x) };

  const dw = DOOR.width / 2;
  const columns: SolidColumn[] = [
    // Long walls, each broken by its doorway near the west end.
    boxColumn(OUTER.west, SIDE_DOOR_X - dw, OUTER.north, -I.halfWidth, top),
    boxColumn(SIDE_DOOR_X + dw, OUTER.east, OUTER.north, -I.halfWidth, top),
    boxColumn(OUTER.west, SIDE_DOOR_X - dw, I.halfWidth, OUTER.south, top),
    boxColumn(SIDE_DOOR_X + dw, OUTER.east, I.halfWidth, OUTER.south, top),
    // West wall around the main door; the solid east wall holding the apses.
    boxColumn(OUTER.west, I.west, -I.halfWidth, -dw, top),
    boxColumn(OUTER.west, I.west, dw, I.halfWidth, top),
    boxColumn(I.east, OUTER.east, OUTER.north, OUTER.south, top),
    // Thresholds and floors: one step up from the porches, one more into the sanctuary.
    boxColumn(SIDE_DOOR_X - dw, SIDE_DOOR_X + dw, OUTER.north, -I.halfWidth, LEVEL.floor),
    boxColumn(SIDE_DOOR_X - dw, SIDE_DOOR_X + dw, I.halfWidth, OUTER.south, LEVEL.floor),
    boxColumn(OUTER.west, I.west, -dw, dw, LEVEL.floor),
    boxColumn(I.west, I.sanctuaryStepX, -I.halfWidth, I.halfWidth, LEVEL.floor),
    boxColumn(I.sanctuaryStepX, I.east, -I.halfWidth, I.halfWidth, I.sanctuaryFloor),
  ];
  // Piers and the engaged responds.
  const h = I.pier / 2;
  SUPPORTS_X.forEach((x, k) => {
    const x0 = k === 0 ? x : x - h, x1 = k === SUPPORTS_X.length - 1 ? x : x + h;
    for (const z of [-I.pierRow, I.pierRow]) columns.push(boxColumn(x0, x1, z - h, z + h, I.naveCeiling));
  });
  for (const p of porchFootprints()) {
    columns.push(boxColumn(p.floor.x0, p.floor.x1, p.floor.z0, p.floor.z1, p.floorTop));
    for (const s of p.solids) columns.push(boxColumn(s.x0, s.x1, s.z0, s.z1, p.top));
  }
  // The carved tank stands on the floor: a walker stops at it.
  for (const s of env.solids) {
    const inBlock = inside(s.polygon);
    columns.push({ contains: inBlock, top: () => s.top });
  }
  return new WalkMap([
    bedrock, edge, tunnelRoof, ...columns,
    ...env.obstacles.map((o) => circleColumn(o.x, o.z, o.radius, env.ground(o.x, o.z) + o.height)),
  ]);
}

/** Start in the trench beyond the tunnel, looking through it towards the courtyard. */
export function walkSpawn(): Spawn {
  return { x: tunnelEnds.outer - WEST_TRENCH.length + 1.8, z: TUNNEL.z, yaw: -Math.PI / 2, pitch: 0 };
}
