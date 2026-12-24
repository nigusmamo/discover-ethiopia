import type { Spawn } from "@/engine/controls/FirstPersonControls";
import { boxColumn, circleColumn, WalkMap, type SolidColumn } from "@/engine/controls/WalkMap";
import { balconyFootprints } from "./balconies";
import { BAYS, BLOCK, CHAMBER, CREST, ENTRANCE_STAIR, INNER, INNER_DOOR, INNER_DOORS, LEVEL, OPENINGS, ROUND_TOWERS, TALL_TOWER, type Face } from "./dimensions";
import type { EnvironmentWalkData } from "./environment";
import { bayRects, raisedDoorSteps } from "./keep";
import { ANNEX_BOX, entranceStairSteps, entranceStairWalls, GATE, STAIR_X } from "./stairs";
import { DRESSING_FLOOR_X0, roofStairSteps, roofStairWalls, STAIR_CORE, TOWER_OPENINGS, TOWER_ROOM, towerStairSteps } from "./towers";

/**
 * Collision for walking at Fasilides Castle, built from the same dimensions as the
 * geometry: the lawn; the block's walls with every door and balcony opening; the
 * partitions with their doors; the main floor, the roof terrace and the tall tower's
 * floors; the entrance stair, the tower's newel stair and the roof stair; balconies;
 * the towers, chamber, parapets; the ruins and trees round the castle. The tall tower's
 * top terrace (reached by the timber stair) is not walkable.
 */
interface Gap { at: number; width: number; sill: number; height: number }
const HIGH = 40;

/**
 * Columns of a straight wall running along `axis` from a0 to a1, across c0..c1, from
 * `bottom` to `top`, with openings cut out between their sill and head. The wall is
 * sliced at every opening's edge, so openings on different floors may overlap in plan.
 */
function wallColumns(axis: "x" | "z", a0: number, a1: number, c0: number, c1: number, top: number, gaps: Gap[], bottom = -Infinity): SolidColumn[] {
  const box = (p0: number, p1: number, t: number, b: number) =>
    axis === "x" ? boxColumn(p0, p1, c0, c1, t, b) : boxColumn(c0, c1, p0, p1, t, b);
  const spans = gaps.map((g) => ({ ...g, a: g.at - g.width / 2 + 0.05, b: g.at + g.width / 2 - 0.05 }));
  const cuts = [...new Set([a0, a1, ...spans.flatMap((g) => [g.a, g.b])])].filter((v) => v >= a0 && v <= a1).sort((p, q) => p - q);
  const out: SolidColumn[] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const p0 = cuts[i], p1 = cuts[i + 1], mid = (p0 + p1) / 2;
    // Solid from the bottom up, interrupted by each opening covering this slice.
    let from = bottom;
    for (const g of spans.filter((g) => g.a <= mid && g.b >= mid).sort((p, q) => p.sill - q.sill)) {
      if (g.sill > from + 0.01) out.push(box(p0, p1, g.sill, from));
      from = Math.max(from, g.sill + g.height - 0.2);
    }
    if (top > from) out.push(box(p0, p1, top, from));
  }
  return out;
}

const passable = (face: Face) =>
  OPENINGS.filter((o) => o.face === face && (o.passage ?? o.kind === "tall")).map((o) => ({ at: o.at, width: o.width, sill: o.sill, height: o.height }));

export function buildWalkMap(env: EnvironmentWalkData, extra: SolidColumn[] = []): WalkMap {
  const columns: SolidColumn[] = [];
  const B = BLOCK, I = INNER;
  const bedrock: SolidColumn = { contains: () => true, top: env.ground };
  const edge: SolidColumn = { contains: (x, z) => x * x + z * z > env.walkRadius ** 2, top: () => Infinity };

  // Outer walls up to the roof terrace, and the parapets above it.
  columns.push(
    ...wallColumns("x", -B.halfX, B.halfX, -B.halfZ, -I.halfZ, LEVEL.roof, passable("N")),
    ...wallColumns("x", -B.halfX, B.halfX, I.halfZ, B.halfZ, LEVEL.roof, passable("S")),
    ...wallColumns("z", -B.halfZ, B.halfZ, -B.halfX, -I.halfX, LEVEL.roof, passable("W")),
    ...wallColumns("z", -B.halfZ, B.halfZ, I.halfX, B.halfX, LEVEL.roof, passable("E")),
    boxColumn(-B.halfX, B.halfX, -B.halfZ, -B.halfZ + 0.6, LEVEL.merlon, LEVEL.roof),
    boxColumn(-B.halfX, B.halfX, B.halfZ - 0.6, B.halfZ, LEVEL.merlon, LEVEL.roof),
    ...wallColumns("z", -B.halfZ, B.halfZ, -B.halfX, -B.halfX + 0.6, LEVEL.merlon, [{ at: CREST.z, width: CREST.opening.width, sill: LEVEL.roof, height: CREST.opening.height }], LEVEL.roof),
    boxColumn(B.halfX - 0.6, B.halfX, -B.halfZ, B.halfZ, LEVEL.merlon, LEVEL.roof),
  );
  // Partitions, with doors on both floors (the fireplace is not a passage).
  const doors = (xs: number[]): Gap[] => xs.flatMap((x) => [0, LEVEL.main].map((sill) => ({ at: x, width: INNER_DOOR.width, sill, height: INNER_DOOR.height })));
  columns.push(...wallColumns("x", -I.halfX, I.halfX, BAYS.north[1], BAYS.middle[0], LEVEL.roof, doors(INNER_DOORS.northMiddle)));
  columns.push(...wallColumns("x", -I.halfX, I.halfX, BAYS.middle[1], BAYS.south[0], LEVEL.roof, doors([...INNER_DOORS.middleSouth, INNER_DOORS.tower])));
  // Main floor and roof terrace over each bay.
  for (const b of bayRects()) {
    columns.push(boxColumn(b.x0, b.x1, b.z0, b.z1, LEVEL.main, LEVEL.main - 0.42));
    columns.push(boxColumn(b.x0, b.x1, b.z0, b.z1, LEVEL.roof, LEVEL.ceiling));
  }

  // The tall tower: its walls below the roof (with the stair doors), its walls above with
  // their doors, the stair and newel, and the floors of its rooms.
  const T = TALL_TOWER;
  columns.push(...wallColumns("x", -I.halfX, T.x1, T.z0, T.z0 + T.wall, LEVEL.roof, doors([INNER_DOORS.tower])));
  columns.push(boxColumn(T.x1 - T.wall, T.x1, T.z0 + T.wall, I.halfZ, LEVEL.roof));
  const tGaps = (f: string): Gap[] => TOWER_OPENINGS.filter((o) => o.face === f && o.passage).map((o) => ({ at: o.at, width: o.width, sill: o.sill, height: o.height }));
  const top = T.terrace + 1.3;
  columns.push(
    ...wallColumns("x", T.x0, T.x1, T.z0, T.z0 + T.wall, top, tGaps("N"), LEVEL.roof),
    ...wallColumns("x", T.x0, T.x1, T.z1 - T.wall, T.z1, top, tGaps("S"), LEVEL.roof),
    ...wallColumns("z", T.z0, T.z1, T.x0, T.x0 + T.wall, top, tGaps("W"), LEVEL.roof),
    ...wallColumns("z", T.z0, T.z1, T.x1 - T.wall, T.x1, top, tGaps("E"), LEVEL.roof),
  );
  for (const s of towerStairSteps()) columns.push(boxColumn(s.x0, s.x1, s.z0, s.z1, s.top, s.bottom));
  columns.push(boxColumn(STAIR_CORE.x0, STAIR_CORE.x1, STAIR_CORE.z0, STAIR_CORE.z1, T.level1));
  const R = TOWER_ROOM;
  columns.push(boxColumn(DRESSING_FLOOR_X0, R.x1, R.z0, R.z1, T.level1, T.level1 - 0.15));
  columns.push(boxColumn(R.x0, R.x1, R.z0, R.z1, T.level2, T.level2 - 0.45));
  columns.push(boxColumn(R.x0, R.x1, R.z0, R.z1, T.terrace, T.terrace - 0.45));

  // Roof stair and its raking walls; the chamber's walls with the door from the terrace.
  for (const s of roofStairSteps()) columns.push(boxColumn(s.x0, s.x1, s.z0, s.z1, s.top, s.bottom));
  for (const w of roofStairWalls()) columns.push({ contains: (x, z) => x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1, top: (x) => w.top(x), bottom: () => LEVEL.roof });
  const C = CHAMBER;
  columns.push(
    ...wallColumns("x", C.x0, C.x1, C.z1 - C.wall, C.z1, C.crown, [{ at: 6.6, width: 1.1, sill: LEVEL.roof, height: 2.6 }], LEVEL.roof),
    boxColumn(C.x0, C.x1, C.z0, C.z0 + C.wall, C.crown, LEVEL.roof),
    boxColumn(C.x0, C.x0 + C.wall, C.z0, C.z1, C.crown, LEVEL.roof),
    boxColumn(C.x1 - C.wall, C.x1, C.z0, C.z1, C.crown, LEVEL.roof),
  );

  // Entrance stair, its stepped walls, the gate block over the passage, and the annex.
  for (const s of entranceStairSteps()) columns.push(boxColumn(s.x0, s.x1, s.z0, s.z1, s.top, s.bottom));
  for (const w of entranceStairWalls()) columns.push(boxColumn(w.x0, w.x1, w.z0, w.z1, w.top));
  const S = ENTRANCE_STAIR, pass = S.width - 0.1;
  columns.push(
    boxColumn(GATE.x0, STAIR_X.x0, GATE.z0, GATE.z1, GATE.top),
    boxColumn(STAIR_X.x1, GATE.x1, GATE.z0, GATE.z1, GATE.top),
    boxColumn(S.x - pass / 2, S.x + pass / 2, GATE.z0, GATE.z1, GATE.top, S.gateLevel + GATE.passage - 0.6),
    boxColumn(ANNEX_BOX.x0, ANNEX_BOX.x1, ANNEX_BOX.z0, ANNEX_BOX.z1, ANNEX_BOX.top),
  );
  // Steps of the raised doors on the north-east front, outside and in.
  for (const o of OPENINGS.filter((o) => o.steps)) {
    for (const st of raisedDoorSteps(o)) columns.push(boxColumn(B.halfX + st.w0, B.halfX + st.w1, o.at - st.half, o.at + st.half, st.top));
  }

  // Balconies: plank floors and their balustrades.
  for (const b of balconyFootprints()) {
    columns.push(boxColumn(b.x0, b.x1, b.z0, b.z1, b.level, b.level - 0.3));
    for (const r of b.rails) columns.push(boxColumn(r.x0, r.x1, r.z0, r.z1, b.level + 1.0, b.level));
  }

  // Round towers, ruins and trees.
  // Round towers: solid only outside the block, whose corners they overlap.
  for (const t of ROUND_TOWERS) {
    const c = circleColumn(t.x, t.z, t.radius, HIGH);
    columns.push({ ...c, contains: (x, z) => c.contains(x, z) && (Math.abs(x) > B.halfX - 0.01 || Math.abs(z) > B.halfZ - 0.01) });
  }
  for (const s of env.solids) columns.push(boxColumn(s.x0, s.x1, s.z0, s.z1, s.top));
  return new WalkMap([
    bedrock, edge, ...columns, ...extra,
    ...env.obstacles.map((o) => circleColumn(o.x, o.z, o.radius, env.ground(o.x, o.z) + o.height)),
  ]);
}

/** True if a camera at p is inside the castle's rooms (for exposure). */
export function insideCastle(p: { x: number; y: number; z: number }): boolean {
  const T = TALL_TOWER, R = TOWER_ROOM, C = CHAMBER;
  if (Math.abs(p.x) < INNER.halfX && Math.abs(p.z) < INNER.halfZ && p.y > 0 && p.y < LEVEL.ceiling) return true;
  if (p.x > R.x0 && p.x < R.x1 && p.z > R.z0 && p.z < R.z1 && p.y > T.level1 && p.y < T.terrace - 0.4) return true;
  return p.x > C.x0 + C.wall && p.x < C.x1 - C.wall && p.z > C.z0 + C.wall && p.z < C.z1 - C.wall && p.y > LEVEL.roof && p.y < C.crown;
}

/** Start on the lawn before the entrance stair, facing the entrance front. */
export function walkSpawn(): Spawn {
  return { x: ENTRANCE_STAIR.x + 1.2, z: ENTRANCE_STAIR.foot - 7, yaw: Math.PI, pitch: 0.12 };
}
