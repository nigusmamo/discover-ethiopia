import type { Spawn } from "@/engine/controls/FirstPersonControls";
import { boxColumn, circleColumn, WalkMap, type SolidColumn } from "@/engine/controls/WalkMap";
import { polygonSignedDistance } from "@/engine/geometry/terrain";
import { pillarFootprints, podiumSteps, tieBeams } from "./church";
import { BODY, DOOR, INNER, INTERIOR, LEVEL, PODIUM, SIDE_DOOR_X, TIE_BEAM } from "./dimensions";
import type { EnvironmentWalkData } from "./environment";
import { graveFootprints } from "./interior";

/**
 * Collision for walking at Medhane Alem, built from the same dimensions as the geometry:
 * the ground and courtyard floor, the podium and its steps, the 34 pillars and
 * their tie-beams, the walls with their three doors, the 28 piers, the screens and the
 * sacristy walls with their doors, the graves (kept clear of), boulders and trees, and the
 * edge of the walkable land. The roof is not reachable.
 */
export function floorHeight(env: EnvironmentWalkData): (x: number, z: number) => number {
  const sd = polygonSignedDistance(env.courtyard.polygon, 5);
  return (x, z) => (sd(x, z) <= 0 ? env.courtyard.height(x, z) : env.ground(x, z));
}

export function buildWalkMap(env: EnvironmentWalkData): WalkMap {
  const I = INTERIOR;
  const top = LEVEL.ridge;
  const bedrock: SolidColumn = { contains: () => true, top: floorHeight(env) };
  const edge: SolidColumn = { contains: (x, z) => x * x + z * z > env.walkRadius ** 2, top: () => Infinity };

  const dw = DOOR.width / 2;
  const B = BODY, N = INNER;
  const columns: SolidColumn[] = [
    // The podium (the church's floor is its top) and the steps up to it.
    boxColumn(-PODIUM.halfLength, PODIUM.halfLength, -PODIUM.halfWidth, PODIUM.halfWidth, PODIUM.height),
    ...podiumSteps().map((p) => boxColumn(p.x0, p.x1, p.z0, p.z1, p.top)),
    // Long walls, each broken by its door; the west wall round the main door; the solid east wall.
    boxColumn(-B.halfLength, SIDE_DOOR_X - dw, -B.halfWidth, -N.halfWidth, top),
    boxColumn(SIDE_DOOR_X + dw, B.halfLength, -B.halfWidth, -N.halfWidth, top),
    boxColumn(-B.halfLength, SIDE_DOOR_X - dw, N.halfWidth, B.halfWidth, top),
    boxColumn(SIDE_DOOR_X + dw, B.halfLength, N.halfWidth, B.halfWidth, top),
    boxColumn(-B.halfLength, -N.halfLength, -N.halfWidth, -dw, top),
    boxColumn(-B.halfLength, -N.halfLength, dw, N.halfWidth, top),
    boxColumn(N.halfLength, B.halfLength, -N.halfWidth, N.halfWidth, top),
    ...pillarFootprints().map((p) => boxColumn(p.x0, p.x1, p.z0, p.z1, LEVEL.frieze)),
    ...tieBeams().map((b) => boxColumn(b.x0, b.x1, b.z0, b.z1, TIE_BEAM.top, TIE_BEAM.bottom)),
  ];
  const h = I.pier / 2;
  for (const x of I.rowsX) for (const z of I.colsZ) columns.push(boxColumn(x - h, x + h, z - h, z + h, top));
  // Pilasters along the walls.
  for (const x of I.rowsX) for (const z of [-N.halfWidth, N.halfWidth - I.respondDepth]) columns.push(boxColumn(x - h, x + h, z, z + I.respondDepth, top));
  for (const z of I.colsZ) for (const x of [-N.halfLength, N.halfLength - I.respondDepth]) columns.push(boxColumn(x, x + I.respondDepth, z - h, z + h, top));
  // Screens across the church, each with its middle door, and the sacristy walls with theirs.
  const t = I.screen.thickness / 2, sd = I.screen.door / 2;
  for (const x of [I.narthexX, I.sanctuaryX]) {
    columns.push(boxColumn(x - t, x + t, -N.halfWidth, -sd, top), boxColumn(x - t, x + t, sd, N.halfWidth, top));
  }
  for (const z of [I.colsZ[0], I.colsZ[3]]) {
    columns.push(boxColumn(I.sanctuaryX, I.sacristyDoor.x0, z - t, z + t, top), boxColumn(I.sacristyDoor.x1, N.halfLength, z - t, z + t, top));
  }
  // The graves are kept clear of rather than stepped into.
  for (const g of graveFootprints()) columns.push(boxColumn(g.x0 - 0.05, g.x1 + 0.05, g.z0 - 0.05, g.z1 + 0.05, LEVEL.floor + 1.2));

  return new WalkMap([
    bedrock, edge, ...columns,
    ...env.obstacles.map((o) => circleColumn(o.x, o.z, o.radius, env.ground(o.x, o.z) + o.height)),
  ]);
}

/** Start in the courtyard's north-east corner, looking across to the church's north-east corner. */
export function walkSpawn(): Spawn {
  return { x: 19.5, z: -14.5, yaw: Math.PI * 0.66, pitch: 0.05 };
}
