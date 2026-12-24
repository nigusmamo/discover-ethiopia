/**
 * Dimensions of Fasilides Castle (REFERENCE_ANALYSIS §3), in metres.
 *
 * Local frame: +X and +Z follow the Zamani ground plan's sheet (x to the right, z down
 * the sheet); the sheet's "up" (−Z) points about 30° west of true north, so the castle's
 * faces are: −Z the entrance front (Zamani elevation E3, ≈ NNW), −X the balcony front
 * (E2, ≈ WSW), +Z the south-east front (E1), +X the north-east front (E4). Y is up; the
 * ground at the castle's foot is y = 0.
 *
 * Plan sizes are measured on the Zamani Top View and Ground Plan (5 m grid), heights on
 * Sections S1–S2 and Elevations E1–E4; all are estimated to a few decimetres.
 */

/** True-north offset: world bearing of the frame's −Z axis, degrees clockwise from north. */
export const FRAME_BEARING = -30;

/** Main block: outer faces of its walls (the corner towers stand centred on its corners). */
export const BLOCK = { halfX: 10.05, halfZ: 10.8 };
/** Thickness of the outer walls (UMN plan; estimated). */
export const WALL = 1.3;
export const INNER = { halfX: BLOCK.halfX - WALL, halfZ: BLOCK.halfZ - WALL };
/** Interior partitions. */
export const PARTITION = 1.1;

export const LEVEL = {
  ground: 0,
  /** Ground-floor ceiling / main-floor floor (S1, S2). */
  main: 7.4,
  /** Main-floor ceiling, under the roof terrace. */
  ceiling: 13.75,
  /** Roof terrace. */
  roof: 14.2,
  /** Top of the parapet wall between merlons, and top of the merlons (E2, E3, S2). */
  parapet: 15.75,
  merlon: 16.9,
  /** String courses on the outer walls (E1–E4, f04). */
  courses: [7.25, 14.05],
};

/**
 * The three bays of each floor, as strips across the block (Zamani ground plan: three
 * long rooms stacked from the entrance front to the back). z ranges, inside faces.
 */
export const BAYS = {
  north: [-INNER.halfZ, -4.4] as [number, number],
  middle: [-3.3, 2.4] as [number, number],
  south: [3.5, INNER.halfZ] as [number, number],
};

/* -------------------------------------------------------------------- towers */

export interface RoundTower {
  x: number;
  z: number;
  radius: number;
  /** Top of the cylinder, under the cornice. */
  top: number;
  /** Dome: springing above the cornice and its height. */
  domeRise: number;
}

/**
 * The four round corner towers, centred on the block's corners. Their diameters differ
 * slightly (E1–E4); their domes stand on a short drum above a cornice (f04, f05).
 */
export const ROUND_TOWERS: RoundTower[] = [
  { x: -BLOCK.halfX, z: -BLOCK.halfZ, radius: 2.7, top: 17.6, domeRise: 2.9 },
  { x: BLOCK.halfX, z: -BLOCK.halfZ, radius: 2.55, top: 17.3, domeRise: 2.75 },
  { x: BLOCK.halfX, z: BLOCK.halfZ, radius: 2.5, top: 17.4, domeRise: 2.8 },
  { x: -BLOCK.halfX, z: BLOCK.halfZ, radius: 2.45, top: 17.0, domeRise: 2.7 },
];

/**
 * The tall square tower, rising from inside the block's corner between the balcony
 * front and the south-east front (Top View; E1–E4). Its outer faces are flush with the
 * block's on those two sides.
 */
export const TALL_TOWER = {
  x0: -BLOCK.halfX,
  x1: -BLOCK.halfX + 6.2,
  z0: BLOCK.halfZ - 7.3,
  z1: BLOCK.halfZ,
  wall: 1.1,
  /** Floors of its two upper rooms and of its crenellated terrace (S1, S2). */
  level1: LEVEL.roof,
  level2: 19.7,
  terrace: 25.4,
  merlonTop: 28.2,
};

/**
 * Rooftop chamber: a long, narrow barrel vault on low walls, running in from the north-east
 * parapet, its arched gable end standing in that parapet (Zamani model: u08–u10; E2, E4).
 */
export const CHAMBER = { x0: 0.8, x1: BLOCK.halfX, z0: -8.3, z1: -4.4, wall: 0.6, wallTop: 15.9, crown: 17.9 };

/**
 * Curved gable crest at the middle of the balcony front's parapet, with an arched opening
 * onto a small balcony at roof level (Zamani model u05, u08; E2).
 */
export const CREST = { z: -1.0, halfWidth: 2.3, shoulder: 16.6, top: 19.0, opening: { width: 1.1, height: 2.9 } };

/**
 * Masonry stair over the roof, rising westwards along the tall tower's north side from
 * the terrace to its upper room (Top View's ribbed strip; the raking wall of E1, E3, S1).
 */
export const ROOF_STAIR = { x0: 7.0, x1: -3.6, z0: 1.9, z1: 3.5, landingX: -6.8 };

/* --------------------------------------------------------------------- stairs */

/**
 * The walled entrance stair before the entrance front (E3, S2, f16, f29): it climbs
 * straight towards the castle to a landing and an arched gateway before the main-floor
 * door (the "entrance staircase" to the court room, UMN).
 */
export const ENTRANCE_STAIR = {
  x: -5.4, width: 2.1, wall: 0.6,
  /** Lower flight from the ground to the gate, level passage through it, upper flight to the landing. */
  foot: -25.6, gateFront: -19.0, gateBack: -17.6, landing: -12.6,
  /** Height of the passage under the gate. */
  gateLevel: 3.7,
};

/**
 * The flat-roofed annex beside the entrance stair, against the entrance front, with a door
 * at ground level and a narrow side flight up to its roof (u02, u03, u09; sizes estimated).
 */
export const STAIR_ANNEX = { x0: -3.75, x1: -0.3, z0: -15.2, top: 6.3, flight: { x0: -3.75, x1: -2.65, foot: -22.0 } };

/* ------------------------------------------------------------------- openings */

export type Face = "N" | "S" | "E" | "W";
export type OpeningKind = "door" | "window" | "slit" | "tall";
/** How the timber leaves of an opening are shown: folded open against the reveals, or shut. */
export type Leaves = "open" | "shut" | "none";

export interface Opening {
  face: Face;
  /** x on N/S faces, z on E/W faces. */
  at: number;
  sill: number;
  width: number;
  /** Total height to the crown of the round head. */
  height: number;
  kind: OpeningKind;
  /** A door you can walk through. */
  passage?: boolean;
  /** Red tuff voussoirs and corbels at the springing (f10, f45, f59). */
  dressed?: boolean;
  /** Timber leaves (default: open for passages, shut for tall windows, none for small ones). */
  leaves?: Leaves;
  /** Outside steps up to a raised door: their number and how far they come out. */
  steps?: { count: number; run: number };
}

const tall = (face: Face, at: number): Opening => ({ face, at, sill: LEVEL.main, width: 1.25, height: 3.4, kind: "tall", dressed: true });
const small = (face: Face, at: number, sill: number): Opening => ({ face, at, sill, width: 0.55, height: 1.0, kind: "window" });

/** Openings of the main block's outer walls (positions measured on E1–E4). */
export const OPENINGS: Opening[] = [
  // Entrance front: the entrance door at the head of the stair, two tall windows on balconies.
  { face: "N", at: ENTRANCE_STAIR.x, sill: LEVEL.main, width: 1.35, height: 3.3, kind: "door", passage: true, dressed: true },
  tall("N", 0.1), tall("N", 5.6),
  { face: "N", at: 0.6, sill: 0, width: 1.3, height: 2.7, kind: "door", passage: true, dressed: true },
  small("N", 5.6, 3.4),
  small("N", 2.8, 11.2), small("N", -2.6, 11.2),
  // Balcony front: three tall openings onto the long balcony (the third, at the foot of the
  // tall tower, opens onto its stair well and is not a way in), two ground doors.
  { ...tall("W", -6.9), passage: true }, { ...tall("W", -0.8), passage: true }, { ...tall("W", 5.3), passage: false },
  { face: "W", at: -6.9, sill: 0, width: 1.3, height: 2.8, kind: "door", passage: true, dressed: true },
  { face: "W", at: 0.05, sill: 0, width: 1.3, height: 2.8, kind: "door", passage: true, dressed: true },
  small("W", -3.9, 11.4),
  // South-east front: two tall openings with small balconies, a ground door and windows.
  tall("S", 0.0), tall("S", 5.6),
  { face: "S", at: 0.8, sill: 0, width: 1.3, height: 2.7, kind: "door", passage: true, dressed: true },
  small("S", 5.2, 3.6), small("S", -2.0, 4.8), small("S", 3.0, 11.3),
  // North-east front: three tall doors at ground level, the outer two raised on steps that come
  // straight out from the wall (E4; Zamani model u01, u08).
  { face: "E", at: 7.6, sill: 1.2, width: 1.3, height: 3.6, kind: "door", passage: true, dressed: true, steps: { count: 6, run: 1.9 } },
  { face: "E", at: 1.6, sill: 0.4, width: 1.4, height: 3.8, kind: "door", passage: true, dressed: true, steps: { count: 2, run: 0.7 } },
  { face: "E", at: -6.9, sill: 1.2, width: 1.3, height: 3.6, kind: "door", passage: true, dressed: true, steps: { count: 6, run: 1.9 } },
  small("E", 4.6, 9.6), small("E", -2.6, 9.6), small("E", -3.6, 11.3),
];

/** Doors between the bays and into the tall tower, as gaps in the partitions (x of each). */
export const INNER_DOORS = {
  /** Partition between the north and middle bays (z = BAYS.north[1]..BAYS.middle[0]). */
  northMiddle: [-1.6, 5.6],
  /** Partition between the middle and south bays, east of the tall tower. */
  middleSouth: [5.4],
  /** Through both the partition and the tower's north wall into the tower stair, at its corner landing. */
  tower: -8.1,
};
export const INNER_DOOR = { width: 1.2, height: 2.9 };

/** The fireplace shared by the two dining rooms, in the partition between them (UMN caption). */
export const FIREPLACE = { x: 1.6, width: 1.3, height: 1.25 };

/** Timber balconies: face, from–to along it, floor level and depth (§3.6). */
export const BALCONIES: { face: Face | "TW" | "TS"; from: number; to: number; level: number; depth: number }[] = [
  { face: "W", from: -8.1, to: 8.1, level: LEVEL.main, depth: 1.15 },
  { face: "N", from: -0.75, to: 0.95, level: LEVEL.main, depth: 0.8 },
  { face: "N", from: 4.75, to: 6.45, level: LEVEL.main, depth: 0.8 },
  { face: "S", from: -0.85, to: 0.85, level: LEVEL.main, depth: 0.8 },
  { face: "S", from: 4.75, to: 6.45, level: LEVEL.main, depth: 0.8 },
  // Before the crest's opening on the balcony front, at roof level (u05).
  { face: "W", from: -2.3, to: 0.3, level: LEVEL.roof, depth: 0.85 },
  // Tall tower: west face at the bedroom floor and both outer faces at the terrace.
  { face: "TW", from: 5.4, to: 8.0, level: TALL_TOWER.level2, depth: 0.9 },
  { face: "TW", from: 4.2, to: 9.6, level: TALL_TOWER.terrace, depth: 0.8 },
  { face: "TS", from: -9.0, to: -5.2, level: TALL_TOWER.terrace, depth: 0.8 },
];

/* -------------------------------------------------------------------- setting */

/** Lower annex wing before the south-east front, and the small domed turret beyond (plans, E1, E2). */
export const ANNEX = { x0: -12.4, x1: -2.2, z0: BLOCK.halfZ, z1: 17.6, top: 8.6 };
export const TURRET = { x: -15.6, z: 16.8, radius: 1.35, top: 9.2, domeRise: 1.5 };

export const WALK_RADIUS = 90;
