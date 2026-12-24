/**
 * Bete Maryam (Biete Maryam): every dimension and layout decision, in one place.
 *
 * Units: metres. Origin: centre of the church's plan at courtyard-floor level.
 * Axes: +X east (the church's long axis, apses at +X), −Z north, +Y up.
 *
 * Confidence (see REFERENCE_ANALYSIS.md for the reasoning):
 *   documented — written source;  observed — reference photographs;
 *   estimated  — measured or inferred from photographs.
 */

export const PLAN = {
  /**
   * 15.0 × 10.6 m. Length documented (15 m, Popovich 1971 via fr-wiki; 15.6 m, Kassaye 1995).
   * Width from the length-to-width ratio measured on the Zamani laser scan (≈ 1.40–1.51 in
   * top-down views), between the published 11 m and 9.2 m. Revised 2026-12-22.
   */
  length: 15.0,
  width: 10.6,
} as const;

/** Wall thickness. estimated; the east wall is thicker because the apses are cut into it (documented). */
export const WALL = { side: 1.0, west: 1.0, east: 1.4 } as const;

/**
 * Heights above the courtyard floor, from proportions measured on the Zamani scan
 * (eave ≈ 0.87 × width; string courses at ≈ 53 % and 76 % of the eave; gable rise
 * ≈ 1.3 m). estimated; "over 10 m" high is also published.
 */
export const LEVEL = {
  plinth: 0.3,
  /** Interior floor and door sills: one step above the courtyard. */
  floor: 0.4,
  /** The three horizontal cornices (documented: "three horizontal cornices"): two courses and the eave. */
  course1: 4.9,
  course2: 7.0,
  eave: 9.2,
  ridge: 10.5,
} as const;

export const CORNICE = {
  /** String courses: height and projection. estimated */
  course: { height: 0.16, proud: 0.07 },
  /** Eave cornice under the roof. estimated */
  eave: { height: 0.24, proud: 0.16 },
  /** Roof slab thickness and overhang beyond the cornice. estimated */
  roof: { thickness: 0.2, overhang: 0.05 },
  /** Raised lip round the roof's edge and the rib across its middle (observed on the scan). */
  roofLip: { width: 0.28, height: 0.09 },
} as const;

const half = { x: PLAN.length / 2, z: PLAN.width / 2 };
/** Outer faces of the walls. */
export const OUTER = { west: -half.x, east: half.x, north: -half.z, south: half.z } as const;

/**
 * Interior (documented: three aisles; five rectangular piers each side and two in the
 * sanctuary; round arches; flat painted ceilings; galleries over the aisles).
 * Widths and heights estimated.
 */
export const INTERIOR = {
  west: OUTER.west + WALL.west,
  east: OUTER.east - WALL.east,
  halfWidth: half.z - WALL.side,
  /** Half-width of the nave between the arcade faces. */
  naveHalf: 2.0,
  /** Arcade line (pier centres) and square pier size. */
  pierRow: 2.3,
  pier: 0.6,
  /** Springing of all arches = top of the capitals. */
  spring: 3.6,
  capital: { height: 0.34, overhang: 0.06, roll: 0.14 },
  /** Aisle ceilings (gallery floors above) and the nave ceiling. */
  aisleCeiling: 4.6,
  naveCeiling: 7.8,
  /** The sanctuary: raised one step behind the transverse arcade. */
  sanctuaryStepX: 3.4,
  sanctuaryFloor: 0.75,
  /** Painted meander frieze above the nave arcade (documented). */
  frieze: { bottom: 4.55, height: 0.42 },
  /** False "clerestory" openings from the galleries into the nave (documented). */
  galleryOpening: { sill: 5.25, width: 0.75, height: 1.25 },
} as const;

/**
 * Support positions along the arcade: the west respond, five piers, the sanctuary pier
 * and the east respond, evenly spaced (spacing estimated).
 */
export const SUPPORTS_X: number[] = Array.from({ length: 8 }, (_, k) => INTERIOR.west + (k * (INTERIOR.east - INTERIOR.west)) / 7);
/** Index of the sanctuary pier in SUPPORTS_X. */
export const SANCTUARY_PIER = 6;

/**
 * The three apses (documented: semicircular inside, cut into the thickness of the flat
 * east wall; main apse and two lateral). Sizes estimated.
 */
export const APSES = [
  { z: 0, radius: 1.2, jamb: 2.3 },
  { z: -3.45, radius: 0.62, jamb: 1.6 },
  { z: 3.45, radius: 0.62, jamb: 1.6 },
] as const;

/** Doors: one per porch (documented: porches to the south, west and north). Size estimated (m18). */
export const DOOR = { width: 1.1, height: 2.5 } as const;
/**
 * North and south doors, behind their porches: about a third of the way from the west end
 * (Zamani scan, top-down: 0.32 and 0.35 of the length), here the third bay of the aisles.
 */
export const SIDE_DOOR_X = (SUPPORTS_X[2] + SUPPORTS_X[3]) / 2;

export type Face = "N" | "S" | "E" | "W";

/**
 * Porches (documented: projecting south, west and north; the west one more developed).
 * Built of dressed blocks, i.e. restored (observed m03, m19). From the Zamani scan: two tall
 * round arches on a square pier in front, two small arched windows high in each side wall,
 * a thick roof slab with a raised lip, the top near the lower string course; the west porch
 * ≈ 4 m wide, the side porches ≈ 3 m. Sizes estimated.
 */
export interface Porch {
  face: Face;
  at: number;
  width: number;
  depth: number;
  height: number;
}
export const PORCHES: Porch[] = [
  { face: "W", at: 0, width: 4.0, depth: 2.6, height: 4.6 },
  { face: "N", at: SIDE_DOOR_X, width: 3.0, depth: 2.6, height: 4.7 },
  { face: "S", at: SIDE_DOOR_X, width: 3.0, depth: 2.6, height: 4.7 },
];

export type OpeningKind = "door" | "lattice" | "cross" | "fretCross" | "square" | "arched" | "twinArch" | "quatrefoil";
export type Lattice = "fylfot" | "saltire" | "cross";

/**
 * Every opening in the outer walls. `at` is the centre along the face (world x on
 * N/S, world z on E/W); `sill` and sizes in metres. `through` openings pierce the wall
 * into the aisles; the others end in a shallow dark recess (the galleries and upper
 * rooms behind them are not modelled).
 */
export interface Opening {
  face: Face;
  at: number;
  sill: number;
  kind: OpeningKind;
  width: number;
  height: number;
  lattice?: Lattice;
  through?: boolean;
  /** Frame with projecting corner blocks ("monkey heads", documented for the lower zone). */
  framed?: boolean;
  /** Cuts the string course at this height (documented for two later east windows). */
  cutsCourse?: number;
}

/** Lower-register sill: windows centred ≈ 3 m up (Zamani scan). */
const L = 2.65;
/** Gallery-level windows, between the upper string course and the eave. */
const G = 7.6;
/** Middle register, between the two string courses. */
const M = 5.6;
const lattice = (face: Face, at: number, kind: Lattice, through = face !== "E"): Opening => ({
  face, at, sill: L, kind: "lattice", lattice: kind, through, framed: true,
  width: kind === "saltire" ? 0.56 : 0.62, height: kind === "saltire" ? 0.78 : 0.62,
});
const square = (face: Face, at: number): Opening => ({ face, at, sill: G, kind: "square", width: 0.5, height: 0.64 });

/**
 * Window positions on the long sides are read from the Zamani scan as fractions of the
 * length from the west end (x = −7.5 + 15 f); kinds from photographs (m05, m06, m22, m31).
 */
export const OPENINGS: Opening[] = [
  // Doors behind the three porches.
  { face: "W", at: 0, sill: LEVEL.floor, kind: "door", width: DOOR.width, height: DOOR.height, through: true, framed: true },
  { face: "N", at: SIDE_DOOR_X, sill: LEVEL.floor, kind: "door", width: DOOR.width, height: DOOR.height, through: true, framed: true },
  { face: "S", at: SIDE_DOOR_X, sill: LEVEL.floor, kind: "door", width: DOOR.width, height: DOOR.height, through: true, framed: true },

  // West front (documented + scan): framed lattices either side of the porch; the relief
  // between the string courses; the double-arched window above the upper course and the
  // quatrefoil just under the eave (m28).
  lattice("W", -3.0, "fylfot", false),
  lattice("W", 3.0, "saltire", false),
  { face: "W", at: 0, sill: 7.3, kind: "twinArch", width: 1.6, height: 1.2 },
  { face: "W", at: 0, sill: 8.58, kind: "quatrefoil", width: 0.32, height: 0.32 },

  // South side (scan f ≈ 0.15, 0.51, 0.65, 0.85; cross in the middle register at 0.61;
  // gallery windows at 0.32, 0.48, 0.64 — documented: three).
  lattice("S", -5.25, "saltire"),
  { face: "S", at: -5.25, sill: L - 0.6, kind: "cross", width: 0.3, height: 0.34 },
  lattice("S", 0.15, "fylfot"),
  lattice("S", 2.25, "saltire"),
  lattice("S", 5.25, "fylfot"),
  { face: "S", at: 1.65, sill: M, kind: "cross", width: 0.36, height: 0.42 },
  square("S", -2.7), square("S", -0.3), square("S", 2.1),

  // North side (scan f ≈ 0.2, 0.71, 0.89; fret-framed cross at 0.71 in the middle register;
  // a small square near the west end; gallery windows at 0.39, 0.56, 0.71).
  lattice("N", -4.5, "fylfot"),
  lattice("N", 3.15, "saltire"),
  { face: "N", at: 3.15, sill: L - 0.6, kind: "cross", width: 0.3, height: 0.34 },
  lattice("N", 5.85, "fylfot"),
  { face: "N", at: 3.15, sill: M + 0.1, kind: "fretCross", width: 0.36, height: 0.4 },
  { face: "N", at: -5.4, sill: M + 0.3, kind: "square", width: 0.32, height: 0.36 },
  square("N", -1.65), square("N", 0.9), square("N", 3.15),

  // East end (documented: originally seven windows — three elaborate below, three plain
  // rectangles above, one with a carved cross in the middle zone on the central line;
  // two more cut later through the cornice line). Here the later ones are the small arched
  // window on the centre line, cutting the lower course, and the cross beside the centre.
  lattice("E", -2.6, "fylfot"),
  lattice("E", 0, "saltire"),
  lattice("E", 2.6, "fylfot"),
  { face: "E", at: 0, sill: M, kind: "cross", width: 0.42, height: 0.62 },
  square("E", -2.6), square("E", 0), square("E", 2.6),
  { face: "E", at: 0, sill: 4.65, kind: "arched", width: 0.34, height: 0.55, cutsCourse: LEVEL.course1 },
  { face: "E", at: -1.3, sill: M + 0.2, kind: "cross", width: 0.3, height: 0.36 },
];

/** The bas-relief panel above the west porch (documented: two horsemen slaying a dragon). Size estimated (m26–m28). */
export const RELIEF = { centre: 0, bottom: 5.35, width: 3.6, height: 1.15, depth: 0.1 } as const;

/**
 * Courtyard (developer brief: trapezoidal; outline estimated from m02, m10, m14, m33):
 * wider before the west front than at the east end, narrow along the long sides.
 */
export const COURTYARD = {
  corners: [
    [-16.0, -10.6],
    [15.5, -9.9],
    [15.5, 9.7],
    [-16.0, 10.4],
  ] as [number, number][],
  cornerRadius: 1.6,
  /** Ground level at the rim; the roof ridge stays just below it (m33). estimated */
  rimHeight: 11.4,
  /** Bete Meskel's carved façade on the north wall (observed m14, m34). Extent estimated. */
  meskel: { x0: -6.5, x1: 5.5 },
} as const;

type Plan = [number, number][];

/**
 * The carved tank before the east end (Zamani scan; photos m14 and the developer's
 * 2026-12-22 set): a block of rock left standing ≈ 1 m above the courtyard floor, with
 * vertical cut sides and a stepped outline. A stepped (Γ-shaped) basin is cut into it,
 * its floor below the courtyard, with steps down at the north end and a smaller, deeper
 * cistern in its southern leg. Outlines in plan (x, z); sizes estimated.
 */
export const TANK = {
  outline: [[9.0, -6.6], [11.8, -6.6], [11.8, -1.6], [10.2, -1.6], [10.2, -2.4], [9.0, -2.4]] as Plan,
  basin: [[9.45, -6.15], [11.35, -6.15], [11.35, -2.05], [10.65, -2.05], [10.65, -2.85], [9.45, -2.85]] as Plan,
  /** The southern leg of the Γ, cut deeper. */
  cistern: [[9.45, -3.55], [10.65, -3.55], [10.65, -2.85], [9.45, -2.85]] as Plan,
  height: 1.0,
  basinFloor: -0.5,
  cisternFloor: -1.0,
  /** Steps down from the rim at the north end: count and tread. */
  steps: { count: 3, tread: 0.36 },
} as const;

/** Drainage channel cut along the foot of the east wall towards the tank (scan). Course estimated. */
export const CHANNEL = { points: [[8.05, 4.8], [8.05, -1.0], [10.2, -2.0]] as Plan, width: 0.24, depth: 0.15 } as const;

/**
 * The deep green pool off the north-east corner (developer's photos 2026-12-22, m24;
 * Zamani scan): a large rectangular shaft with one stepped corner, cut into a low,
 * rounded rise of rock, its water covered in green. "Very deep" in visitors' accounts;
 * depth and size estimated. The Met notes three pools in this courtyard.
 */
export const POOL = {
  outline: [[7.0, -9.3], [9.7, -9.3], [9.7, -6.9], [7.6, -6.9], [7.6, -7.35], [7.0, -7.35]] as Plan,
  /** Raised rounded lip of rock round the pool: width and height. */
  lip: { width: 0.75, height: 0.32 },
  depth: 4.5,
  waterLevel: -1.25,
} as const;

/** Rock-cut stair against the north wall at the east end, up to a ledge (scan; photo b1). estimated. */
export const NE_STAIR = { x0: 10.3, z0: -10.4, z1: -8.0, steps: 10, riser: 0.28, tread: 0.34, landing: 1.4 } as const;

/**
 * The way in: a short, low tunnel through the west wall of the courtyard, towards Bete
 * Medhane Alem (documented: "short low tunnel"; photo m60: a narrow round-headed opening
 * with a blind niche above it). Beyond it, a narrow trench at courtyard level, where the
 * walk begins; the route on to Medhane Alem is not modelled. Sizes estimated from m60.
 */
export const TUNNEL = {
  /** Mouth on the courtyard's west wall (x) and its centre (z). */
  mouthX: -16.0,
  z: -3.4,
  length: 6.8,
  width: 0.86,
  /** Height of the round-headed opening at its crown. */
  height: 2.15,
  /** Floor rise from the courtyard to the trench beyond. */
  rise: 0.3,
  niche: { sill: 2.75, width: 0.78, height: 1.45, depth: 0.55 },
} as const;
export const WEST_TRENCH = { length: 11, width: 2.2 } as const;

/** How far from the church a visitor may walk. */
export const WALK_RADIUS = 110;
