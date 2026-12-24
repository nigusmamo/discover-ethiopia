/**
 * Dimensions of Biete Medhane Alem (REFERENCE_ANALYSIS §2–§4), in metres.
 *
 * World axes: +X east, +Z south, +Y up; the courtyard floor is y = 0. The church's long
 * axis runs east–west. Plan dimensions are Simon's (1885, plate II, "a01"): written
 * figures where he gives them, otherwise scaled from the drawing at about 45.7 px/m
 * (estimated). Heights are not in the plan: the overall 11 m is Miquel's (1959, via fr
 * Wikipedia); every other height is estimated from Simon's façades (a03, a04) and photos.
 */

/** Outside faces of the church body: 26.00 + 2 × 1.20 by 16.70 + 2 × 1.20 (documented). */
export const BODY = { halfLength: 14.2, halfWidth: 9.55 };
export const WALL = 1.2;
/** Inside faces of the outer walls. */
export const INNER = { halfLength: BODY.halfLength - WALL, halfWidth: BODY.halfWidth - WALL };

/** The podium the church and its colonnade stand on: Simon's 33.50 × 23.50 frame (documented); height estimated. */
export const PODIUM = { halfLength: 16.75, halfWidth: 11.75, height: 0.9 };

export const LEVEL = {
  /** Church floor, the podium's top. */
  floor: PODIUM.height,
  /** String courses round the body (a04, a16; heights estimated from a04). */
  course1: 4.9,
  course2: 7.0,
  courseHeight: 0.15,
  /** Underside of the entablature the colonnade carries: the ambulatory's ceiling. */
  frieze: 8.9,
  /** Top of the frieze at the eaves. */
  eave: 10.1,
  /** Ridge, 11 m above the courtyard floor (Miquel, documented; datum estimated). */
  ridge: 11.0,
};

/* ----------------------------------------------------------------- colonnade */

/**
 * The 34 exterior pillars (documented, fr Wikipedia; Simon's plan draws the same 34):
 * a small square pillar at each corner, six more on each short side, nine on each long
 * side. Positions scaled from Simon's plan and evened out to the interior grid that
 * most of them stand on (estimated).
 */
export const COLONNADE = {
  /** Centre line of the long sides (z) and of the short sides (x). */
  sideZ: 10.7,
  endX: 15.45,
  /** Pillar section: along the face × deep. */
  along: 1.15,
  deep: 0.55,
  corner: 0.55,
  /** x of the pillars on each long side (corners excluded). */
  longX: [-13.65, -9.9, -6.6, -3.3, 0, 3.3, 6.6, 9.9, 13.65],
  /** z of the pillars on each short side (corners excluded). */
  endZ: [-8.8, -5.025, -1.675, 1.675, 5.025, 8.8],
};
/** Outer faces of the colonnade, where the frieze is carved. */
export const OUTER = {
  halfLength: COLONNADE.endX + COLONNADE.deep / 2,
  halfWidth: COLONNADE.sideZ + COLONNADE.deep / 2,
};

/**
 * Simon's 1885 south façade (a04) shows the south colonnade fallen except at its east end;
 * today it is complete and its pillars show masonry joints (a12, a26, a33). Pillars west
 * of this x on the south side are shown as rebuilt (estimated from a04). Which of the
 * other pillars are rebuilt is not known; they are shown as cut rock.
 */
export const SOUTH_REBUILT_WEST_OF = 7.5;

/** Horizontal beams tying the near-corner pillars back to the wall (a03, a14, a26; height estimated). */
export const TIE_BEAM = { bottom: 4.85, top: 5.3, width: 0.5 };

/* ------------------------------------------------------------------ interior */

export const INTERIOR = {
  /** Free piers: 1.10 m square with 2.20 m between them (documented). */
  pier: 1.1,
  /** x of the seven transverse rows (8 bays) and z of the four longitudinal rows (5 aisles). */
  rowsX: [-9.9, -6.6, -3.3, 0, 3.3, 6.6, 9.9],
  colsZ: [-5.025, -1.675, 1.675, 5.025],
  /** Pilasters engaged in the outer walls opposite each row. */
  respondDepth: 0.3,
  capital: { height: 0.35, overhang: 0.12 },
  /** Top of the capitals: where the arches spring (estimated). */
  spring: 5.55,
  /** Arches are narrower than the piers (a02). */
  archThickness: 0.8,
  /** Flat aisle ceilings (a02, a41) and the springing of the nave vault (a43, a47); estimated. */
  aisleCeiling: 7.1,
  vaultSpring: 7.4,
  /** Low walls "à hauteur des chapiteaux" (documented) closing the narthex and the sanctuary. */
  screen: { thickness: 0.45, door: 1.2, doorHeight: 2.4 },
  /** x of the narthex screen and of the sanctuary screen (on the 7th and 3rd pier rows, a01). */
  narthexX: -9.9,
  sanctuaryX: 6.6,
  /** Openings from the sanctuary into each sacristy, near the screen (a01, size estimated). */
  sacristyDoor: { x0: 7.4, x1: 8.4 },
};

/** Three graves cut in the floor (a45, "tombs of the patriarchs"); their place in the plan is not known. */
export const GRAVES = { z: 6.95, xs: [-4.6, -2.95, -1.3], length: 1.95, width: 0.55, depth: 0.6 };

/* ------------------------------------------------------------------ openings */

export type Face = "N" | "S" | "E" | "W";

export type OpeningKind =
  /** Round-headed door whose head is wider than its shaft (a22, a29). */
  | "keyhole"
  /** Square window filled with a stone grille pierced by a cross (a21, a33). */
  | "lattice"
  /** Round-headed window (a04, a21). */
  | "arched"
  /** Two round-headed lights over a fretted panel (Simon plate VI, a05–a07). */
  | "twin"
  /** Small square blind hole (a04: two under each lower window). */
  | "blindSquare";

export interface Opening {
  face: Face;
  kind: OpeningKind;
  /** World x on N/S faces, world z on E/W faces. */
  at: number;
  sill: number;
  width: number;
  height: number;
  /** Pierces the wall into the church. */
  through: boolean;
  /** Raised frame with Aksumite corner blocks ("monkey heads"). */
  framed?: boolean;
}

/** Centres of the eight bays along the long walls, and of the five aisles across the end walls. */
const supportsX = [-INNER.halfLength, ...INTERIOR.rowsX, INNER.halfLength];
export const BAY_X = supportsX.slice(0, -1).map((x, k) => (x + supportsX[k + 1]) / 2);
const supportsZ = [-INNER.halfWidth, ...INTERIOR.colsZ, INNER.halfWidth];
export const AISLE_Z = supportsZ.slice(0, -1).map((z, k) => (z + supportsZ[k + 1]) / 2);

/** Doors: west centre, and north and south in the bay east of the narthex (documented, a01). */
export const DOOR = { width: 1.2, shaft: 2.3, headRadius: 0.78, step: 0.12 };
export const SIDE_DOOR_X = BAY_X[1];
export const doorHeight = DOOR.shaft + DOOR.step + DOOR.headRadius;

const lower = { sill: 3.5, size: 0.8 };
const upper = { sill: 5.6, width: 0.7, height: 1.2 };

function sideOpenings(face: Face): Opening[] {
  const out: Opening[] = [];
  for (const x of BAY_X) {
    out.push({ face, kind: "arched", at: x, sill: upper.sill, width: upper.width, height: upper.height, through: true, framed: true });
    if (x === SIDE_DOOR_X) {
      out.push({ face, kind: "keyhole", at: x, sill: LEVEL.floor, width: DOOR.width, height: doorHeight, through: true, framed: true });
      continue;
    }
    out.push({ face, kind: "lattice", at: x, sill: lower.sill, width: lower.size, height: lower.size, through: true, framed: true });
    for (const s of [-1, 1]) out.push({ face, kind: "blindSquare", at: x + s * 0.22, sill: 2.85, width: 0.18, height: 0.18, through: false });
  }
  return out;
}

function westOpenings(): Opening[] {
  const out: Opening[] = [];
  for (const z of AISLE_Z) {
    out.push({ face: "W", kind: "arched", at: z, sill: upper.sill, width: upper.width, height: upper.height, through: true, framed: true });
    if (z === 0) out.push({ face: "W", kind: "keyhole", at: 0, sill: LEVEL.floor, width: DOOR.width, height: doorHeight, through: true, framed: true });
    else out.push({ face: "W", kind: "lattice", at: z, sill: lower.sill, width: lower.size, height: lower.size, through: true, framed: true });
  }
  return out;
}

/** East end (Simon plate IV): twin lights over fretted panels below, round-headed windows above (two in the middle). */
function eastOpenings(): Opening[] {
  const out: Opening[] = [];
  for (const z of AISLE_Z) {
    out.push({ face: "E", kind: "twin", at: z, sill: 3.3, width: 0.95, height: 1.45, through: true, framed: true });
    const pair = z === 0 ? [-0.48, 0.48] : [0];
    for (const d of pair) out.push({ face: "E", kind: "arched", at: z + d, sill: upper.sill, width: 0.6, height: 1.1, through: true, framed: d === 0 });
  }
  return out;
}

export const OPENINGS: Opening[] = [...sideOpenings("N"), ...sideOpenings("S"), ...westOpenings(), ...eastOpenings()];

/* --------------------------------------------------------------------- setting */

/**
 * The courtyard: a broad rectangle round the podium (clearances estimated from a12,
 * a24, a37), with a narrow trench leaving it eastwards (a19; its course beyond is not
 * modelled).
 */
export const COURTYARD = {
  corners: [[-22.5, -17.5], [22.5, -17.5], [22.5, -1.2], [31, -1.2], [31, 1.2], [22.5, 1.2], [22.5, 17.5], [-22.5, 17.5]] as [number, number][],
  cornerRadius: 0.9,
  rimHeight: 11.8,
};

/**
 * The modern shelter (documented, fr Wikipedia; observed a09, a30): a wide membrane roof
 * on raking clusters of steel tubes. Shown only on request; sizes estimated.
 */
export const SHELTER = { halfLength: 27, halfWidth: 21, height: 23.5, columnsX: [-17.5, 0, 17.5], columnsZ: 14.6 };

export const WALK_RADIUS = 110;
