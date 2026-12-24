/**
 * Layout of the Fasil Ghebbi, the walled royal enclosure at Gondar (REFERENCE_ANALYSIS §2).
 *
 * Positions are read off the scaled plan of the enclosure used on Hebrew Wikipedia
 * ("FasilGibiPlan-HE.jpg", 700 × 887 px, 100 m scale bar = 240 px, north up), whose
 * numbering follows the bird's-eye drawing after Monti della Corte, "I Castelli di
 * Gondar" (1938; Commons "FasilGibiMetNu.jpg"). Every entry keeps its plan coordinates
 * in pixels so it can be checked against the plan; the conversion below places them in
 * Fasilides Castle's frame, which is the world frame of the scene. Read-off accuracy is
 * a few metres; building sizes are scaled from the plan and photographs (estimated).
 */

/** Plan pixels per metre (100 m = 240 px), and Fasilides Castle's centre on the plan. */
export const PLAN = { pxPerMetre: 2.4, castle: [403, 646] as [number, number] };

/**
 * The castle frame is turned 30° clockwise from true north (its −Z points to bearing 330°;
 * fasilides-castle/dimensions.ts). True east maps to (cos 30°, sin 30°) in (x, z), true
 * south to (−sin 30°, cos 30°). The castle's sides on the plan run at about −32° and +58°
 * from east, which agrees.
 */
const C = Math.cos(Math.PI / 6), S = Math.sin(Math.PI / 6);

/** Plan pixels → castle-frame metres (x, z). */
export function fromPlan(px: number, py: number): [number, number] {
  const e = (px - PLAN.castle[0]) / PLAN.pxPerMetre, s = (py - PLAN.castle[1]) / PLAN.pxPerMetre;
  return [C * e - S * s, S * e + C * s];
}

/**
 * Yaw (radians, as Object3D.rotation.y) of a building whose long axis runs at `deg`
 * degrees from true east on the plan, measured towards the south (clockwise on the plan).
 */
export function yawFromPlan(deg: number): number {
  return -((deg + 30) * Math.PI) / 180;
}

export type BuildingId =
  | "reservoir" | "awajTower" | "iyasu" | "smallCastle" | "dawit" | "pool" | "chancellery" | "library"
  | "gimjabet" | "stables" | "bakaffa" | "lions" | "wedding" | "elfign" | "asasame" | "cavalry" | "mentewab"
  | "octagon" | "atrium";

export interface PlacedBuilding {
  id: BuildingId;
  /** Number on the plan's key (blue), if it has one. */
  key?: number;
  name: string;
  /** Centre on the plan (px), long-axis angle from east (deg, clockwise), size along/across (m). */
  plan: [number, number];
  angle: number;
  size: [number, number];
}

/** Buildings of the enclosure (plan key, Hebrew Wikipedia caption of the bird's-eye drawing). */
export const BUILDINGS: PlacedBuilding[] = [
  { id: "reservoir", key: 2, name: "Water reservoir", plan: [500, 661], angle: -32, size: [19, 7] },
  { id: "awajTower", key: 3, name: "Awaj Mangaria tower", plan: [381, 800], angle: 0, size: [6, 6] },
  { id: "iyasu", key: 4, name: "Palace of Iyasu I", plan: [471, 562], angle: -54, size: [28, 12] },
  { id: "smallCastle", key: 5, name: "Small castle of Fasilides", plan: [521, 517], angle: -12, size: [10, 9] },
  { id: "dawit", key: 6, name: "Hall of Dawit III", plan: [420, 322], angle: 33, size: [35, 11] },
  { id: "pool", key: 7, name: "Pool", plan: [337, 362], angle: -12, size: [11, 8] },
  { id: "chancellery", key: 8, name: "Chancellery of Yohannes I", plan: [249, 424], angle: -8, size: [16, 11] },
  { id: "library", key: 9, name: "Library of Yohannes I", plan: [328, 495], angle: -33, size: [13, 13] },
  { id: "gimjabet", key: 10, name: "Church of Gimjabet Maryam", plan: [100, 550], angle: 0, size: [15, 15] },
  { id: "stables", key: 11, name: "Stables", plan: [319, 185], angle: -13, size: [46, 6] },
  { id: "bakaffa", key: 12, name: "Banqueting hall of Bakaffa", plan: [302, 146], angle: -24, size: [53, 8] },
  { id: "lions", key: 13, name: "House of the Lions", plan: [430, 152], angle: 30, size: [10, 6] },
  { id: "wedding", key: 14, name: "Wedding House", plan: [567, 333], angle: -8, size: [11, 9] },
  { id: "elfign", key: 15, name: "Church of Elfign Giyorgis", plan: [520, 283], angle: 0, size: [12.5, 12.5] },
  { id: "asasame", key: 16, name: "Church of Asasame Qeddus Mikael", plan: [542, 145], angle: -2, size: [23, 21] },
  { id: "cavalry", key: 17, name: "House of the commander of the cavalry", plan: [552, 38], angle: 30, size: [8, 5] },
  { id: "mentewab", key: 18, name: "Castle of Mentewab", plan: [440, 80], angle: -10, size: [20, 20] },
  // Not on the key, but drawn on the plan.
  { id: "octagon", name: "Octagonal structure east of the castle", plan: [496, 624], angle: 0, size: [13, 13] },
  { id: "atrium", name: "Entrance hall between the castles of Fasilides and Iyasu", plan: [440, 600], angle: -32, size: [18, 12] },
];

/** Outer curtain wall, as a closed outline on the plan (px), with the twelve-odd gates marked. */
export const CURTAIN: [number, number][] = [
  [243, 175], [205, 203], [150, 250], [95, 300], [62, 345], [68, 430], [55, 500], [65, 575], [95, 650], [150, 730], [198, 780],
  [262, 790], [330, 777], [381, 800], [430, 808], [480, 815], [530, 815], [548, 720], [560, 620], [572, 520], [585, 380],
  [598, 300], [608, 255], [640, 170], [648, 110], [625, 45], [600, 30], [575, 28], [490, 42], [420, 58], [270, 78],
  // Gate 10 lies between the end of the north wall and the east end of Bakaffa's hall, which forms the wall onwards.
  [300, 98], [362, 120],
];

/** Gates on the curtain wall (red numbers on the plan), with their names after the Hebrew key. */
export const GATES: { key: number; name: string; plan: [number, number] }[] = [
  { key: 1, name: "Jan Tekel gate", plan: [200, 778] },
  { key: 2, name: "Wember gate", plan: [337, 777] },
  { key: 3, name: "Tazkaro gate", plan: [470, 813] },
  { key: 4, name: "Azaj Tequre gate", plan: [566, 630] },
  { key: 5, name: "Adenager gate", plan: [571, 542] },
  { key: 6, name: "Qwali gate", plan: [607, 258] },
  { key: 7, name: "Imbilta gate", plan: [644, 160] },
  { key: 8, name: "Balderas gate", plan: [587, 28] },
  { key: 9, name: "Ras gate", plan: [495, 41] },
  { key: 10, name: "Ergeb gate", plan: [318, 104] },
  { key: 11, name: "Inqoye gate", plan: [61, 352] },
  { key: 12, name: "Gimjabet Maryam gate", plan: [66, 556] },
];
