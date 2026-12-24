/**
 * Bete Giyorgis — every reconstruction dimension in one place.
 *
 * Units: metres. Origin: centre of the cross plan at courtyard-floor level.
 * Axes: +X east, -Z north, +Y up. True north is NOT verified (see `orientation`).
 *
 * Confidence:
 *   verified   — taken from a measured survey/drawing (none yet)
 *   documented — stated by published sources (still unsurveyed)
 *   observed   — clearly visible in several reference photos; size estimated
 *   estimated  — derived from photo proportions; replace when drawings arrive
 *   assumed    — not determinable from current references; a working choice
 *
 * To update from better references, change values here only. Geometry builders
 * read the resolved numbers (`DIMS`) and never hard-code measurements.
 * Photo ids (r1…r15) refer to REFERENCE_ANALYSIS.md.
 */

export type Confidence = "verified" | "documented" | "observed" | "estimated" | "assumed";

export interface Measure {
  value: number;
  confidence: Confidence;
  source: string;
}

const m = (value: number, confidence: Confidence, source: string): Measure => ({ value, confidence, source });

export const SPEC = {
  plan: {
    span: m(12.0, "documented", "12 m cruciform plan (Hidden Architecture; Wikipedia)"),
    armWidth: m(5.3, "estimated", "r6 near-orthographic aerial: arm width = 0.44 × span"),
  },
  base: {
    podiumHeight: m(0.95, "estimated", "r13, r15: vertical rock-cut podium ≈ height of the three tiers"),
    podiumOffset: m(1.75, "estimated", "r6, r15: podium edge beyond the wall face"),
    tierCount: m(3, "observed", "r4, r8, r13: three stepped tiers following the cross outline"),
    tierRise: m(0.35, "estimated", "r15 tier lines vs. podium"),
    tierTread: m(0.45, "estimated", "r4, r13"),
  },
  walls: {
    height: m(11.0, "estimated", "r13/r15 photo ratios gave 10.4–13.6 m; sources say ~12 m (excl. base) to 15 m"),
    // Register heights as fractions of wall height (plinth top → roof top), averaged over r4, r13, r15.
    lowerFraction: m(0.39, "estimated", "doors / Axumite frames register"),
    middleFraction: m(0.2, "estimated", "plain register"),
    upperFraction: m(0.2, "estimated", "ogival window register"),
    // Top register takes the remainder (~0.21) and contains the frieze and cornice.
  },
  bands: {
    height: m(0.22, "estimated", "r5, r9: projecting string courses"),
    projection: m(0.1, "estimated", "r5 shadow lines"),
  },
  frieze: {
    // Two thin parallel mouldings in the top register (r3, r5).
    fillet: m(0.05, "estimated", "r5"),
    projection: m(0.03, "estimated", "r5"),
    lowerAt: m(0.4, "estimated", "fraction of top register (below cornice)"),
    upperAt: m(0.55, "estimated", "fraction of top register (below cornice)"),
  },
  cornice: {
    height: m(0.45, "estimated", "r5, r8: roof slab edge"),
    /** Top of the cornice weathered like the roof surface (grey crust, r2, r6). */
    roofSkin: m(0.2, "assumed", "material split only; must exceed roof.grooveDepth"),
    projection: m(0.1, "estimated", "r5: slight overhang"),
  },
  roof: {
    // Layered relief read from the near-orthographic r22 top view (65 px/m), cross-checked
    // with r1, r2, r6. Insets are from the wall line; levels are below the roof top.
    borderInset: m(0.75, "observed", "r22: outer border band"),
    channelInset: m(1.1, "observed", "r22: recessed channel inside the border"),
    channelDepth: m(0.14, "estimated", "r2 shadow widths"),
    bandInset: m(1.85, "observed", "r22: second cross band, slightly lower than the border"),
    bandDrop: m(0.02, "estimated", ""),
    grooveWidth: m(0.1, "observed", "r22: narrow groove around the inner cross"),
    innerDrop: m(0.06, "estimated", "inner cross field sits just below the band"),
    // Small raised cross at the centre: long arms on the stair (W–E) axis (r22).
    centreBarWidth: m(0.65, "observed", "r22"),
    centreLongArm: m(2.1, "observed", "r22: half-length along W–E"),
    centreShortArm: m(1.6, "observed", "r22: half-length along N–S"),
    // Drain slots at the centre of the spouted arm ends: from the inner cross field
    // through the second band and the border to the roof edge (r23, r25, r26).
    drainSlot: m(0.12, "observed", "r23: narrow cut; width estimated"),
  },
  upperWindow: {
    // One real window per face (12 documented). Proportions from the r20/r21 close-ups.
    width: m(0.5, "observed", "r20: panel ≈ 3.1 × opening"),
    sillAbove: m(0.45, "estimated", "above upper-register base"),
    jambHeight: m(0.76, "observed", "r20: jamb ≈ 1.5 × opening width"),
    archRise: m(0.3, "observed", "r20: rise ≈ 0.77 × arch span (span = opening − imposts)"),
    keel: m(0.05, "observed", "r20, r21: slight reverse curve at the pointed tip"),
    revealDepth: m(0.7, "estimated", "wall thickness not documented"),
    // Double roll moulding round arch and jambs (r20, r21).
    mouldingWidth: m(0.045, "estimated", "r20"),
    mouldingGap: m(0.035, "estimated", "r20"),
    mouldingProud: m(0.04, "estimated", "r20"),
    panelWidth: m(1.55, "observed", "r20, r21: sunken panel ≈ 3 × opening"),
    panelRecess: m(0.035, "estimated", "r20: shallow incised panel"),
    subPanelRecess: m(0.025, "observed", "r20, r21: two sunken panels below the imposts"),
    imposts: m(0.09, "observed", "r20, r21: impost blocks project into the opening"),
    ornamentWidth: m(1.5, "observed", "r20, r21: scrollwork spans the panel"),
    ornamentProud: m(0.045, "estimated", "r20: crisp low relief"),
  },
  blindWindow: {
    // 9 false windows at door level (documented). Near-square double frame with
    // beam ends at the four corners (r16, r19).
    width: m(1.07, "observed", "r16, r19; inner opening, size estimated"),
    height: m(1.22, "observed", "r16, r19"),
    centreFraction: m(0.58, "estimated", "r16, r19: centre height within the lower register"),
    recess: m(0.08, "estimated", ""),
    frameWidth: m(0.14, "estimated", "r16"),
    frameProud: m(0.08, "estimated", "r16"),
    innerFrame: m(0.08, "observed", "r16, r19: second frame inside the recess"),
    beamEnd: m(0.26, "observed", "r16, r19: corner beam ends ('monkey heads')"),
  },
  door: {
    // Side doors on the west faces of the north and south arms (r17).
    width: m(1.0, "observed", "r16, r17; size estimated"),
    height: m(3.0, "observed", "r17: ≈ 0.7 of the lower register"),
    frameWidth: m(0.28, "observed", "r16: thick jambs"),
    frameProud: m(0.1, "estimated", ""),
    depth: m(0.9, "estimated", "reveal into the interior"),
    beamEnd: m(0.34, "observed", "r16: large corner blocks at top and bottom"),
  },
  porch: {
    // West porch, read from the frontal r17 view (arm face = 5.3 m → 98 px/m).
    width: m(3.5, "observed", "r17: ≈ 0.66 × arm-end width"),
    proud: m(0.6, "observed", "r16, r18, r19; depth estimated"),
    border: m(0.5, "observed", "r17: outer frame thickness"),
    pilasterWidth: m(0.34, "observed", "r17"),
    capitalWidth: m(0.48, "observed", "r17"),
    capitalHeight: m(0.38, "observed", "r17"),
    doorWidth: m(0.9, "observed", "r17"),
    doorHeight: m(3.1, "observed", "r17"),
    doorFrame: m(0.22, "observed", "r17"),
    // Stepped inner fascia inside the outer frame, and base blocks under the pilasters (r34, r35).
    fascia: m(0.12, "observed", "r34"),
    baseHeight: m(0.3, "observed", "r34, r35"),
    // Door stands open by day with a hanging curtain (r34; r35 dark interior).
    curtainDepth: m(0.45, "estimated", "behind the door frame"),
  },
  spouts: {
    // Open U-shaped stone troughs under the cornice overhang, below the drain notch (r24, r25).
    length: m(0.45, "observed", "r25; length estimated"),
    width: m(0.16, "observed", "r25"),
    height: m(0.13, "observed", "r25"),
    wall: m(0.035, "estimated", "r25: thin trough sides"),
    floor: m(0.045, "estimated", ""),
    tilt: m(8, "observed", "r25: slight downward slope, degrees"),
    // Vertical notch cut into the cornice and roof edge above each spout (r23, r25).
    notchDepth: m(0.16, "observed", "r23; depth estimated"),
  },
  podiumSockets: {
    // Small square openings in the podium face (r13, r15). Count and spacing estimated.
    size: m(0.24, "observed", "r13, r15; size estimated"),
    depth: m(0.25, "estimated", ""),
    spacing: m(2.6, "assumed", "regular spacing; actual positions unknown"),
  },
  /** Side-face doors and blind windows sit off-centre, toward the crossing (r8, r15). */
  sideFaceOffsetFraction: m(0.32, "estimated", "r8: element centre from the inner corner"),
  stair: {
    // Flight in front of the porch descending to the courtyard (r11, r15). Number of flights unknown.
    risers: m(7, "observed", "r15: ~7 steps"),
    tread: m(0.36, "estimated", "r15"),
    width: m(3.6, "observed", "r34, r35: stair about as wide as the porch frame"),
  },
  courtyard: {
    // Pit floor extents from the church centre, read from the r26 top view (≈47 px/m at
    // roof level) and the Sketchfab model. Sources give 22–25 m square, 11–12 m deep.
    west: m(11.6, "observed", "r26 (≈12.8) and r34/r35: only ≈1.7 m of floor between the tunnel exit and the stair foot"),
    east: m(10.0, "observed", "r26"),
    north: m(10.0, "observed", "r26: church close to the north wall"),
    south: m(11.5, "observed", "r26: grass bed side"),
    skew: m(0.6, "estimated", "r6, r26: slightly rhomboidal"),
    cornerRadius: m(1.4, "estimated", "r6, r26: rounded corners"),
    rimHeight: m(13.6, "estimated", "r14: roof just below the surrounding rock; mean ground level at the rim"),
    batter: m(0.5, "estimated", "near-vertical walls lean back slightly toward the top"),
    rimRounding: m(1.1, "observed", "r37–r39, Zamani panoramas: rounded in places, crisp in others; amount estimated"),
  },
  trench: {
    // Access by trench and tunnel (sources; r28–r31). See ENVIRONMENT_LAYOUT for the route.
    width: m(1.8, "estimated", "r12: narrow, single file"),
    tunnelWidth: m(1.2, "observed", "r34, r35: narrow passage, about one person wide"),
    tunnelHeight: m(3.0, "observed", "r34, r35: tall flat-topped exit (≈2.5× the width); the whole porch shows through it"),
    tunnelRoughness: m(0.4, "observed", "r34, r35: walls bulge strongly; amplitude estimated"),
    riser: m(0.2, "estimated", "carved steps"),
    // The first trench has steps only at its entrance, then slopes smoothly (developer, r36).
    entranceSteps: m(10, "estimated", "a short flight"),
    entranceTread: m(0.4, "estimated", ""),
  },
};

/**
 * Lower-register element on each of the 12 faces (3 doors + 9 blind windows,
 * documented counts). r17 (frontal view of the porch arm) shows the porch on the
 * arm end and a door on the west face of each adjacent arm, so all three doors
 * face the same way. That this side is west is still unverified (no north arrow).
 */
export type Arm = "N" | "E" | "S" | "W";
export type LowerElement = "porch-door" | "door" | "blind-window";

export const LOWER_ELEMENTS: { arm: Arm; facing: Arm; element: LowerElement; confidence: Confidence }[] = [
  { arm: "W", facing: "W", element: "porch-door", confidence: "observed" },
  { arm: "N", facing: "W", element: "door", confidence: "observed" },
  { arm: "S", facing: "W", element: "door", confidence: "observed" },
];

/**
 * Rainwater spouts: three, on the porch arm and the two side arms. The arm end
 * opposite the main door has none (r26 top view, r27; developer observation).
 */
export const SPOUT_ARMS: { arms: Arm[]; confidence: Confidence } = { arms: ["W", "N", "S"], confidence: "observed" };

/**
 * All 12 upper windows share one frame and scroll design; they differ in how much
 * weathering has erased it (developer observation, consistent with r5, r17–r21).
 * Arm-end windows read almost plain in r5/r17/r18/r19, so they get the heaviest
 * wear. Per-window values are estimated, not measured.
 */
export const ORNAMENT_WEAR = {
  armEnd: { min: 0.7, max: 0.9 },
  sideFace: { min: 0.0, max: 0.45 },
  confidence: "estimated" as Confidence,
};
export const DEFAULT_LOWER_ELEMENT: LowerElement = "blind-window";

/**
 * Environment layout (plan positions in metres; see `SPEC.courtyard` and `SPEC.trench`).
 * Everything here is ESTIMATED from r3, r12, r14, r15, r22, r26, r27 and the Sketchfab model.
 */
export const ENVIRONMENT_LAYOUT = {
  /**
   * Access (r28–r35, developer). The tunnel runs straight along the church's west
   * axis: from inside it, the exit frames the porch dead centre with the stair rising
   * straight ahead (r34, r35). Three passages (r36, developer): the first trench (A)
   * comes down from the east, with steps only at its entrance and then a smooth slope;
   * it joins the middle trench (B), level with the courtyard and without stairs; from B
   * the third passage, the tunnel, leads to the church. B's far west end is a closed
   * rock face here: it runs out of every reference frame, so its length is estimated. The layout is observed;
   * distances are estimated from r29/r32 (≈19 px/m at rim level).
   */
  tunnelExit: [-11.6, 0.0] as [number, number],
  /** Trench B centreline: deep end at the tunnel → west end at ground level. */
  trenchB: [
    [-19.0, 0.0],
    [-42.5, 4.6],
  ] as [number, number][],
  /** Trench A centreline: junction on B's centreline → bend → east end at ground level. */
  trenchA: [
    [-23.9, 0.95],
    [-19.7, 14.3],
    [11.6, 24.5],
  ] as [number, number][],
  /** Cells cut into the pit walls at floor level and higher (r3, r14, r15, r26, r37–r39). Sizes in metres. */
  cells: [
    { at: [-11.6, 3.6], y: 0, width: 1.1, height: 1.5, depth: 1.5 },
    { at: [-11.6, 6.2], y: 0, width: 1.1, height: 1.5, depth: 1.4 },
    { at: [-11.6, 8.8], y: 0, width: 0.7, height: 1.0, depth: 1.0 },
    { at: [-11.6, -1.5], y: 4.5, width: 0.7, height: 1.0, depth: 0.9 },
    { at: [-4.0, 11.5], y: 0, width: 1.1, height: 1.5, depth: 1.5 },
    { at: [3.0, 11.5], y: 0, width: 0.7, height: 1.0, depth: 1.2 },
    { at: [-6.5, -10.0], y: 6.0, width: 0.7, height: 1.0, depth: 0.8 },
    { at: [10.0, 5.0], y: 0, width: 1.1, height: 1.5, depth: 1.3 },
    { at: [6.0, -10.0], y: 0.2, width: 0.5, height: 0.5, depth: 0.6 },
    { at: [-2.0, -10.0], y: 0.2, width: 0.5, height: 0.5, depth: 0.6 },
    // Zamani panoramas (courtyard, 2008): a cell closed by a wooden plank door with a
    // Z-brace; niches with rounded corners about a metre up; tall narrow doorways; small
    // square holes higher up; rounded erosion hollows. Kinds observed; positions and sizes estimated.
    { at: [-8.6, -10.0], y: 0, width: 0.9, height: 1.6, depth: 1.6, door: true },
    { at: [-4.5, -10.0], y: 1.0, width: 0.7, height: 0.6, depth: 0.6 },
    { at: [2.5, -10.0], y: 1.0, width: 0.7, height: 0.6, depth: 0.6 },
    { at: [0.2, -10.0], y: 3.5, width: 0.35, height: 0.3, depth: 0.4 },
    { at: [8.0, -10.0], y: 1.2, width: 1.4, height: 1.2, depth: 0.9, taper: 0.45 },
    { at: [-11.6, -6.5], y: 0, width: 0.7, height: 1.8, depth: 1.2 },
    { at: [-11.6, -4.2], y: 1.0, width: 0.7, height: 0.6, depth: 0.6 },
    { at: [-11.6, -3.0], y: 3.2, width: 0.35, height: 0.3, depth: 0.4 },
    { at: [-11.6, 1.9], y: 3.4, width: 0.35, height: 0.3, depth: 0.4 },
    { at: [10.0, -3.0], y: 1.5, width: 1.4, height: 1.5, depth: 1.0, taper: 0.45 },
    { at: [10.0, 1.5], y: 1.0, width: 0.7, height: 0.6, depth: 0.6 },
    { at: [10.0, -6.8], y: 4.0, width: 0.35, height: 0.3, depth: 0.4 },
    { at: [7.0, 11.5], y: 0, width: 0.7, height: 1.8, depth: 1.2 },
    { at: [-1.0, 11.5], y: 1.0, width: 0.7, height: 0.6, depth: 0.6 },
    { at: [-9.0, 11.5], y: 1.8, width: 1.2, height: 1.0, depth: 0.8, taper: 0.45 },
  ] as { at: [number, number]; y: number; width: number; height: number; depth: number; door?: boolean; taper?: number }[],
  /**
   * Rounded cave mouths high in the walls of the approach trench (Zamani panorama,
   * trench station). `above` is the sill height over the trench floor. Positions estimated.
   */
  trenchCells: [
    { at: [-12.4, 17.65], above: 1.8, width: 0.9, height: 1.0, depth: 0.9 },
    { at: [-8.8, 17.0], above: 3.0, width: 0.7, height: 1.0, depth: 0.7 },
    { at: [-5.1, 18.1], above: 1.6, width: 1.2, height: 1.2, depth: 1.0 },
    { at: [0.9, 21.95], above: 1.4, width: 0.7, height: 1.0, depth: 0.8 },
  ] as { at: [number, number]; above: number; width: number; height: number; depth: number }[],
  /** Loose slabs of rock lying on the rim (Zamani panorama, south rim). Positions and sizes estimated. */
  rimBoulders: [
    { at: [13.5, 15.5], size: 1.3 },
    { at: [-15.5, -14.0], size: 0.9 },
    { at: [16.0, -6.0], size: 1.0 },
  ] as { at: [number, number]; size: number }[],
  /**
   * Narrow drainage channel cut into the bare rock south of the pit (Zamani panorama,
   * south rim). Observed; course, width and depth estimated.
   */
  rimChannel: {
    points: [[-6, 16.2], [2, 15.8], [10, 16.8], [17, 19.5]] as [number, number][],
    width: 0.5,
    depth: 0.4,
  },
  /** Loose things on the courtyard floor (Zamani panorama, NW corner): a pole ladder and a few stones. */
  props: {
    ladder: { from: [-9.6, -8.0] as [number, number], to: [-6.2, -8.3] as [number, number], width: 0.45 },
    stones: [-10.0, -7.9] as [number, number],
  },
  /**
   * Water tank cut into the courtyard floor south-west of the church: a baptismal
   * pool whose grass grows up out of the water (r22, r26, r27, r30; developer).
   * Size from the photos; depth and water level estimated.
   */
  pool: { minX: -7.4, maxX: -4.9, minZ: 7.9, maxZ: 9.7, depth: 0.7, waterLevel: -0.14 },
  /**
   * Worn earth footpaths across the surrounding land: one leading away from each
   * trench entrance, and one following the rim at a distance, where visitors look
   * down on the church (r3, r12, r14). Plausible routes, not surveyed ones.
   */
  footpaths: [
    { width: 1.6, points: [[11.6, 24.5], [22, 28], [38, 30.5], [60, 36], [92, 33], [130, 41], [190, 58], [260, 70]] },
    { width: 1.4, points: [[-42.5, 4.6], [-54, 8.5], [-74, 6], [-104, 14], [-150, 10], [-230, 22]] },
    { width: 1.1, points: [[22, 28], [24.5, 12], [21, -6], [12, -19], [-6, -22.5], [-21, -15], [-27, -4]] },
  ] as { width: number; points: [number, number][] }[],
  /** How far from the church a visitor may walk; the land continues beyond it. */
  walkRadius: 140,
  confidence: "estimated" as Confidence,
};

export const orientation = {
  confidence: "assumed" as Confidence,
  note: "Main porch placed on the west arm. No north arrow in the references.",
};

type Spec = { [key: string]: Measure | Spec };
export type Values<T> = { [K in keyof T]: T[K] extends Measure ? number : Values<T[K]> };

const isMeasure = (v: Measure | Spec): v is Measure => typeof v.value === "number" && typeof v.confidence === "string";

function resolve<T extends Spec>(spec: T): Values<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(spec)) {
    out[k] = isMeasure(v) ? v.value : resolve(v);
  }
  return out as Values<T>;
}

export type Dims = Values<typeof SPEC>;
export const DIMS: Dims = resolve(SPEC);

/** Derived heights, computed once from DIMS so every builder agrees. */
export function levels(d: Dims) {
  const wallBase = d.base.podiumHeight + d.base.tierCount * d.base.tierRise;
  const wallTop = wallBase + d.walls.height;
  const lowerTop = wallBase + d.walls.height * d.walls.lowerFraction;
  const middleTop = lowerTop + d.walls.height * d.walls.middleFraction;
  const upperTop = middleTop + d.walls.height * d.walls.upperFraction;
  return { wallBase, wallTop, lowerTop, middleTop, upperTop, corniceBase: wallTop - d.cornice.height };
}
