# Biete Medhane Alem — reference analysis and implementation plan

Stage 1 of the procedural reconstruction at `/explore/bete-medhanialem`. Every statement is
tagged:

- **[D] documented**: a written source or a measured drawing says so.
- **[O] observed**: seen in reference photographs (ids from `references/bete-medhanialem/SOURCES.md`).
- **[E] estimated**: a number derived by us, for example by scaling a drawing or a photo.
- **[U] unknown**: not established; the model makes a stated, reversible choice.

## 1. Sources actually consulted

| Source | Status |
|---|---|
| A. Simon (1885), plates II–VI (a01–a07), public domain: plan with dimensions, piers and arches, east and south façades, windows | Read. **Primary metric source.** |
| fr.wikipedia "Bete Medhane Alem", citing A. Miquel, *Annales d'Éthiopie* 3 (1959) p. 136 | Read |
| en.wikipedia "Biete Medhane Alem" (stub) | Read |
| de.wikipedia | 404, does not exist |
| 41 Commons photographs (a08–a49): exterior, colonnade, windows, doors, roof, interior | Reviewed as contact sheets |
| Zamani Sketchfab model 8c7b3124… | **Not inspected.** The page loaded, but the browser extension disconnected before any view could be captured. To be done during validation (§6). No geometry will be taken from it. |
| `references/bete-medhanialem/sketchfab-reference/` | **Not present.** The folder was not supplied. |
| CSIC PDF, Penn Museum | Unreachable earlier in this project; not consulted. |

## 2. Documented facts

- The church is monolithic and fully detached from the rock **[D fr]**. The en stub calls it
  "underground"; the photographs show it free-standing in an open trench, and the fr text is
  followed.
- It is the largest of the Lalibela churches. Miquel gives **34 m × 24 m × 11 m** **[D fr]**.
  Simon's plan gives **33.50 × 23.50 m** overall, measured across the colonnade **[D a01]**.
- Rectangular pillars surround it: **34** according to fr **[D]**. Simon's plan draws the
  same **34**: a small square pillar at each corner, 6 more on each short side and 9 on each
  long side **[D a01]** (§3.1). (A first count of 32 came from a crop that cut off one corner.)
- Inside, the church has **five aisles, eight bays and 28 pillars**, with a basilican plan
  oriented east–west **[D fr]**. Simon's plan shows exactly 4 rows × 7 free piers = 28 **[D a01]**.
- Round arches rise from the pillars **[D fr, a02]**.
- The roof has two sculpted slopes **[D fr]**. There are no paintings inside **[D fr]**.
- There are three doors, **west, north and south** **[D fr, a01]**. The brief's "main north"
  entrance is therefore not followed: the main door is in the centre of the **west** end, and
  the side doors are near the west end of each long side **[D a01]**.
- Simon's plan gives the interior as 26.00 × 16.70 m, with walls 1.20 m thick and doors
  1.20 m wide. The piers are 1.10 m square, with 2.20 m between them **[D a01]**.
- Low walls "à hauteur des chapiteaux" (up to capital height) close off a **west narthex** (one
  bay) and an **east sanctuary**, each with a central door 1.20 m wide. The sanctuary holds
  "le Maître Autel" with a **sacristy 2.70 × 6.00 m** on each side **[D a01]**.
- Material removed: 15,000 m³ from the courtyard and 10,000 m³ from the interior **[D fr]**.
- A modern suspended roof protects the church now **[D fr]**. Its date was not found and is
  not stated.
- The church holds the Lalibela Cross **[D en]**. Its location inside is not shown.
- The church is held to reproduce St Mary of Zion at Aksum **[D fr]**. This is mentioned in a
  hotspot as a tradition, not as fact.

## 3. Architecture derived from the references

### 3.1 Colonnade

- On Simon's plan the outer ring stands about 0.9–1.0 m clear of the wall **[E a01, 45.7 px/m]**.
  The pillars are oblong, about 1.3 m along the face and 0.65 m deep **[E]**. Each corner
  holds a small square pillar **[E a01]**, and on the short sides the next pillar stands close
  to it **[O a03, a26]**.
- The pillars stand on the church's podium and run full height to the frieze under the eave
  **[O a03, a12, a25]**. Horizontal stone beams tie the corner pillars back to the wall at
  about mid-height **[O a03, a14, a26]**.
- **Restoration is visible [O/D]:** Simon's 1885 south façade (a04) shows the south colonnade
  almost entirely gone, with only the eastern pillars standing. Today the pillars are complete
  and show coursed masonry joints (a12, a26, a33): many of them are rebuilds. This is presented
  as a hotspot. The rebuilt pillars get the jointed masonry material, the original ones plain
  rock **[U which exactly: estimated from a04]**.
- Count: 34, as both Simon and fr give it **[D]**. Most pillars stand in line with the interior
  pier rows (Simon); their positions are evened out to that grid **[E]**.

### 3.2 Walls and openings

- The outer walls have shallow pilasters that set the bays, with windows recessed between
  them **[O a12, a31, a33; D a01 hatched recesses]**.
- Two string courses run round the walls **[O a04, a16]**.
- On the long sides, per bay **[D a04, O a11, a21, a33]**:
  - lower tier: a square window with a cross lattice, framed by Aksumite "monkey head"
    corner blocks, with two small square holes below;
  - upper tier: a round-headed window.
- The east end has five bays: twin round-headed windows over fret panels (Simon plate VI,
  a05–a07), single round-headed windows above, and a small inscribed panel at the top centre
  **[D a03, a05–a07]**.
- The doors are round-headed, the head wider than the shaft (the "keyhole" profile), set in
  a raised frame **[O a22, a29, a28, a34]**. The leaves are timber.
- Window counts per face are taken from a03 and a04. Exact spacing is fitted to the bay grid
  **[E]**.

### 3.3 Eave frieze and roof

- Under the roof edge, a frieze of **blind round arches** with raised rims runs round all
  four sides, with square cross panels at the corners **[D a03, a04; O a15, a20, a36]**.
- The roof is a very low two-slope roof **[D fr]**. Its ridge runs east–west **[E a03 gable
  outline]**. Seen from the rim **[O a15, a35]**:
  - the surface rises to a rounded crest rather than two flat planes;
  - the rock has flaked away in shallow, layered terraces and is crossed by cracks;
  - it is paler and greyer than the walls, with lichen;
  - a raised, dressed kerb runs along the gable ends.
- The frieze's courses, top to bottom **[O a15, a20, a36]**: a two-step cornice; the field of
  blind arches, each with two concentric moulded rims starting on small square blocks at the
  springing; a band between the arches at the springing line, with framed rectangular panels
  above it; and a plain architrave on the pillars.

### 3.4 Interior

- Plate III (a02) and photos a40–a49 show square piers with moulded capitals carrying round
  arches in both directions.
- The four interior rows give five aisles of equal clear width, 2.20 m **[D a01]**. The nave
  is distinguished in height, not in width **[O a43, a47]**.
- The nave rises higher, to a round vault over a clerestory zone **[O a43, a47]**. The aisles
  have flat ceilings at about arch-crown level **[O a02, a41]**. The heights are estimates:
  capital about 3.9 m, aisle ceiling about 5.6 m, nave crown about 8.2 m **[E]**.
- Screen walls at capital height close the narthex and the sanctuary, with the sacristies on
  either side of the sanctuary **[D a01]**. A curtain hangs at the sanctuary door **[O a42]**.
- Three graves are cut in the floor (Sailko's caption "tombe dei patriarchi", a45) **[O]**.
  Their location in the plan is **[U]**; they are placed in a south aisle and labelled as
  such.
- The floor is covered with carpets in use **[O]**. The model shows bare rock with a few
  carpet strips.

### 3.5 Courtyard and setting

- The church stands in a broad rectangular court with vertical, rough, lichen-streaked rock
  walls **[O a12, a24, a37]**.
- Steps of dressed blocks appear at the court's edge in a09 and a10. A first version modelled
  them as a long inclined stair down the north wall; the developer reviewed it as incorrect
  and it was removed. How visitors reach the court floor is **[U]** and is not modelled.
- Narrow rock-cut trenches lead off the court **[O a19]**.
- A rough rock podium about 1 m high surrounds the church **[O a16, a25]** **[E height]**.
- Large boulders and rock masses sit at the court edge **[O a09, a24]**.
- Some court edges are capped with modern dry-stone walls **[O a37]**.
- Clearance from the colonnade to the rock walls is estimated at 4–7 m **[E]**, and the rim
  at 11–12 m above the court floor **[E]**.

### 3.6 Modern shelter

- A large suspended membrane roof on raking steel columns stands over the church **[D fr;
  O a09, a30]**.
- It is **modern** and is built **only as an optional toggle, hidden by default**. It is not
  part of the reconstruction.

## 4. Key dimensions (for `dimensions.ts`)

| Item | Value | Tag |
|---|---|---|
| Body (outside walls) | 28.4 × 19.1 m (26.00 + 2 × 1.20; 16.70 + 2 × 1.20) | D |
| Colonnade envelope | 33.5 × 23.5 m | D |
| Overall height | 11 m above the court floor | D (Miquel); datum E |
| Podium | 1.0 m | E |
| Interior pier / clear span | 1.10 / 2.20 m (module 3.30) | D |
| Bays | 8; west narthex = bay 1, sanctuary about 6.0 m deep | D |
| Doors | 1.20 m wide; height 2.6 m | D / E |
| Ext. pillar | 1.15 × 0.55 m; walk 0.88 m (sides), 0.98 m (ends) clear of the wall | E |
| Interior heights | capital 3.9, aisle ceiling 5.6, nave crown 8.2 | E |

## 5. Implementation plan

The work follows the project pattern in `features/heritage/bete-medhanialem/`. Engine
helpers are reused; no geometry is shared with other churches.

1. **`dimensions.ts`**: the numbers in §4, the pier grid, the colonnade (34 pillars; the
   rebuilt ones are flagged), openings per face, doors, screens, and the courtyard outline.
2. **`church.ts`**: the podium, the walls with pilasters, string courses, openings (keyhole
   doors, lattice windows, round-headed windows, twin windows), the blind-arch eave frieze
   with corner cross panels, and the low two-slope roof.
3. **Colonnade** (built in `church.ts`): 34 pillars, the corner tie-beams, and the frieze they carry.
4. **`interior.ts`**:
   - floor, 28 piers with capitals, and round arches both ways;
   - flat aisle ceilings and the raised nave vault;
   - narthex and sanctuary screens with their doors, sacristies, and the curtain;
   - floor graves;
   - `floorAt` and `insideChurch` for exposure.
5. **`environment.ts`**: the courtyard RockWall, one trench, boulders, the
   terrain cut, hills and vegetation (engine helpers), and the optional **shelter** group.
6. **`walk.ts`**: collision for walls with door gaps, piers, screens with their doors,
   pillars, podium steps and edge. Spawn in the courtyard's north-east corner.
7. **`hotspots.ts`**: entries for:
   - the colonnade, with the restoration and the 32/34 count;
   - the eave frieze, the roof, the west door, the side doors, the windows;
   - the five aisles, the pillars and arches, the nave vault, the screens, the sanctuary;
   - the graves, the Lalibela Cross (location not shown), the Aksum tradition;
   - the courtyard and the shelter.

   Each entry carries [D]/[O]/[E] notes.
8. **`site.ts`**: materials (cooler, greyer-pink tuff than Maryam, as observed), the sun,
   and views:
   - overview, west, east, north, south, top, roof, colonnade, corner;
   - entrance, interior, nave, aisles, sanctuary, graves, courtyard.
9. **Route and UI**: `app/explore/bete-medhanialem/page.tsx` and `BeteMedhaneAlemExplorer.tsx`,
   a shelter toggle in the explorer, and a playable catalogue entry.
10. **Validation**:
    - inspect the Zamani viewer (top, elevations, colonnade count);
    - compare screenshots with a03, a04 and a12, then correct;
    - walk test through all three doors, the narthex and the sanctuary screen;
    - regression check of `/explore/bete-giyorgis` and `/explore/bete-maryam`, and the build.

## 6. Open questions to settle in validation

1. The arrangement of the pillars at the corners (resolved count: 34).
2. Whether the roof ridge is visible at all, and its pitch.
3. How the court is reached, and its real extent.
4. The real height of the nave vault, and whether a clerestory window row exists.
5. Which pillars were rebuilt.

## 7. Build log (2026-12-22)

**Files**

- `dimensions.ts`, `ornament.ts`, `church.ts` (podium, walls, colonnade, entablature, roof),
  `interior.ts`, `environment.ts`, `walk.ts`, `hotspots.ts` (18), `site.ts` (17 views).
- The route `app/explore/bete-medhanialem`, `BeteMedhaneAlemExplorer.tsx`, and a playable
  catalogue entry.

**Engine**

- Optional `layers` on `SiteBuildResult`, with `Experience.setLayerVisible`, and a toggle in
  the explorer bar. It is used for the modern shelter, hidden by default.
- `roundedPolygon` and `resampleClosed` moved from Bete Maryam's environment into
  `engine/geometry/outline.ts`, shared and unchanged.

**Validation**

- **Browser:** checked overview, north, east, west, top-down, colonnade, ambulatory, interior,
  five aisles, vault and sanctuary. No console errors. The top-down view matches the plan's
  layout.
- **Scripted walk** (the walker's collision rules run in Node):
  - spawn at the stair foot;
  - in by the north door, along the middle aisle, through the sanctuary door into the north
    sacristy, back through the narthex door, out by the west door and down the podium steps;
  - in by the south door, past the graves, out onto the podium, round the south and east
    ambulatory;
  - into the east trench.

  All passages pass. The only blocks were boulders and waypoints that cut diagonally through
  wall corners.
- **Correction found by the walk:** the ambulatory was 0.73 m wide. The colonnade was moved out
  (side line z 10.55 → 10.7, end line x 15.6 → 15.45) to match the plan's 0.9–1.0 m.
- **Regression:** `/explore/bete-giyorgis` and `/explore/bete-maryam` render as before.
  `next build` passes with 5 static routes.

**Not done yet:** a comparison with the Zamani scan. The browser extension disconnected each
time the viewer was opened, so no claim of scan-level accuracy is made.
- **Revision (developer review):** the inclined stair down the north wall was wrong and was
  removed with its collision, hotspot and viewpoint. The walk now starts in the courtyard's
  north-east corner.
- **Revision (developer review, roof detail):** the frieze was rebuilt with its architrave,
  double-rimmed arches on foot blocks, impost band, framed panels and two-step cornice
  (a15, a36). The smooth roof prism was replaced by a weathered surface with a rounded
  crest, flaking terraces, cracks and gable kerbs (a15, a35). A "Frieze" viewpoint was added
  (17 views).
