# Bete Giyorgis — Reference Analysis (Stage 1)

Status: pre-implementation analysis, written from the 15 photographs in
`references/bete-giyorgis/` (moved out of `public/`; see `SOURCES.md` there). No measured plans, sections or survey
data are available in the project yet. Every dimension below is an
**estimate** unless marked otherwise.

Confidence scale:

- **Documented** — stated consistently by UNESCO / scholarly sources.
- **Observed** — clearly visible in several reference photos.
- **Estimated** — derived from photo proportions; must be validated.
- **Unknown** — not determinable from current references.

Coordinate convention for the reconstruction: 1 unit = 1 metre, +Y up,
origin at the centre of the church plan at courtyard-floor level.

---

## 1. Reference inventory

| # | File | View | Primary use |
|---|------|------|-------------|
| r1 | `31072063367_…jpg` | Oblique aerial, NE-ish | Roof relief, pit walls, lichen |
| r2 | `32139762008_…jpg` | Oblique aerial | Roof nested crosses (best roof detail) |
| r3 | `800px-Bet_Giyorgis…webp` | Elevated, near-frontal elevation | Register / band proportions, upper windows, porch door |
| r4 | `…DSC03963.webp` | Elevated oblique | Plinth tiers, porch door, side door |
| r5 | `…DSC03970.webp` | Eye level, upper storey | Upper windows, top frieze grooves, cornice |
| r6 | `aerial-view…R3E8RX.jpg` | Near-orthographic top-down | **Plan proportions**, pit size, roof pattern |
| r7 | `…DSC03967.webp` | Close-up | Ogival window, impost blocks, frame |
| r8 | `e5f015d…jpg` | Low-angle worm's-eye | Doors, Axumite frames, roof spouts |
| r9 | `images (1).jpeg` | Close-up | Window with scroll ornament |
| r10 | `images (2).jpeg` | Close-up | Scroll ornament with small cross, rock texture |
| r11 | `images (3).jpeg` | Elevated oblique (watermarked) | Stair flight, plinth, lower openings |
| r12 | `images.jpeg` | High aerial | **Site context: pit, access trench**, vegetation |
| r13 | `istockphoto-1305435687…jpg` | Elevated oblique | Full height, plinth, stair, porch door |
| r14 | `istockphoto-622061282…jpg` | From rim, low | Roof vs. ground level, landscape |
| r15 | `Lalibela,_san_giorgio…jpg` | Elevated panorama | **Best overall view**: pit, plinth, stair, niches |

**Licensing note:** r6 (Alamy), r11 (Shutterstock), r13/r14 (iStock) and
probably others are watermarked or stock images. They are fine as visual
references, but **must not be used as textures** or shipped. They have been moved
out of `public/` into `references/bete-giyorgis/`, which also records their
attribution in `SOURCES.md`.

---

## 2. Historical facts (documented)

- Part of the **Rock-Hewn Churches, Lalibela** World Heritage property
  (UNESCO, inscribed 1978).
- Traditionally attributed to King **Gebre Meskel Lalibela** of the Zagwe
  dynasty, late 12th – early 13th century. Tradition holds it was the last
  church carved, at St George's request. (Dating and phasing of the
  Lalibela churches are debated by scholars; present this as tradition.)
- Stands apart from the northern and eastern church groups.
- **Monolithic**: carved downward out of the living rock (reddish volcanic
  tuff/scoria). It is not built from masonry.
- Still a consecrated, active church.

Commonly cited dimensions (verify against a measured survey before calling
them "accurate"):

- Plan approx. **12 × 12 m** (Greek cross)
- Height approx. **12 m** (some sources give up to 15 m)
- Courtyard pit approx. **22–25 m** square and **~12 m** deep

---

## 3. Architectural observations

### 3.1 Plan (r6 primary, r1/r2/r12 cross-checked)

- **Greek cross, equal arms** (observed, high confidence).
- Measured on r6 (near-orthographic):
  - total span ≈ 278 px → arm width ≈ 123 px → **arm width ≈ 0.44 × span**
  - With span = 12 m: arm width **≈ 5.3 m**, arm projection beyond the
    central square **≈ 3.35 m** (estimated, medium confidence).
- Arms end square. Re-entrant (inner) corners are sharp 90° corners.
  r6 hints at small steps near the arm ends, but r2/r1 do not confirm this
  → **unknown**, default to a plain cross.
- 12 vertical wall faces: 4 arm end faces + 8 arm side faces.

### 3.2 Vertical structure (r3, r5, r13, r15)

From bottom to top:

1. **Podium**: vertical rock-cut sides rising from the courtyard floor.
   Small square openings or sockets are visible in its face (r13, r15).
2. **Stepped plinth**: about **3 tiers** on top of the podium. Each tier
   follows the cross outline, offset outward, so the re-entrant corners step
   as well (r4, r8, r13: observed, high confidence).
   Podium + plinth ≈ **1.8–2.2 m** (estimated).
3. **Wall shaft**, divided into registers by projecting horizontal bands.

| Register (from plinth top) | Share of wall height | Content | Confidence |
|---|---|---|---|
| Lower | ~33% | Doors, Axumite-style windows | Medium |
| Band | — | Projecting string course | High |
| Middle | ~20% | Plain | Medium |
| Band | — | Projecting string course | High |
| Upper | ~25% | Ogival windows | Medium |
| Band | — | Projecting string course | High |
| Top frieze | ~22% | Two thin parallel incised mouldings | Medium |
| Cornice/parapet | — | Roof edge, slight projection | High |

- Bands are flat rectangular projections, ≈ **15–25 cm tall**, projecting
  ≈ **5–10 cm** (estimated). Lichen collects on them heavily.
- The wall planes appear vertical. Low-angle shots (r8) only appear to taper
  because of perspective. Any set-back between registers is ≤ a few cm
  (estimated).
- Small projecting **rainwater spouts** near the roof edge (r8, r5;
  observed, medium confidence on count and positions).
- Total height: photo ratios give roughly 11–13 m including the plinth. Use
  **12 m** as the working value (estimated; consistent with sources).

### 3.3 Roof (r2, r6, r1, r14)

- The roof is nearly **flush with the surrounding rock surface** (r14).
- **Three nested Greek crosses** in relief (documented + observed):
  - outer raised border following the cross outline (≈ 0.5–0.7 m wide)
  - recessed channel
  - a second raised cross outline
  - recessed channel
  - an innermost cross with a small square or raised element at the centre
- Relief depth: shallow, ≈ 10–20 cm (estimated).
- The surface is heavily weathered, with grey/white lichen and darkening.
  The edges are rounded and chipped.
- The exact widths of the inner crosses need a higher-resolution orthophoto
  (estimated from r6 for now).

### 3.4 Upper windows (r5, r7, r9, r10, r13, r15)

- **Ogival/ogee pointed arch** openings (observed, high confidence).
- Carved **impost blocks** project at the springing line on both jambs (r7, r9).
- Recessed frame. Several windows sit in a rectangular sunken panel that
  continues below the arch ("double frame").
- **Scroll/foliate ornament** with a small cross above *some* windows
  (r9, r10). Not all windows have it.
- Count: one per face is visible on every face in r3/r5/r13, which gives
  **12 upper windows** (observed on visible faces; the unseen faces are
  inferred).
- These are real openings: the interior is visible through them (r7).

### 3.5 Lower openings and doors (r4, r8, r11, r13, r15)

- **Axumite-style frames**: rectangular frames with projecting square beam
  ends ("monkey heads") at the corners (observed, high confidence).
- Some lower frames appear **blind** (stacked recessed panels with no
  opening, e.g. r11, r13). Others are real openings. Which faces have which
  → **unknown**.
- **Projecting porch-door frame** on at least one arm *end* face. It is a
  deep, tall frame standing proud of the wall, with a recessed doorway
  (r3, r4, r13, r15).
- **Side-face door** near a re-entrant corner, set in an Axumite frame
  (r8, r15).
- **Documented counts** (Biblical Archaeology Society): **3 doors, 12 windows,
  and 9 false windows at door level**. 3 + 9 = 12, which gives one lower element
  per wall face. This agrees with the photos.
- Sources commonly cite **three doorways**. Their exact orientation is
  **unknown**. Working assumption: main porch door on the west arm end, and
  side doors on the north and south faces. This assumption is flagged in the
  hotspot text.

### 3.6 Stairs

- At least one external **stair flight of ~6–7 steps** descends from the
  plinth to the courtyard floor. It runs alongside an arm (r13, r15). r11
  may show a second flight. Number and positions are **unknown**; model one
  documented-looking flight and flag the rest.

### 3.7 Courtyard pit and surroundings (r6, r12, r14, r15, r1)

- Roughly **square/rectangular pit**. Pit width ≈ **2.0–2.1 × church span**
  (r6) → ~24–25 m (estimated, consistent with sources).
- The church is **not centred**: the courtyard is wide on one side and as
  narrow as ~2–3 m on another (r6, r15).
- Pit walls are near-vertical with irregular tool and erosion surfaces, dark
  staining, and orange/yellow lichen near the rim. The rim is rounded and
  eroded.
- **Cave niches/cells** cut into the pit walls at floor level and higher
  (r3, r14, r15). These are historically hermit cells and burial niches;
  treat the attribution as interpretive.
- **Access trench**: a long narrow rock-cut trench approaches the pit,
  with a dog-leg (r12). Sources describe entry via a trench and tunnel. The
  exact route and tunnel length are **unknown**. Model an open sloping trench
  with carved steps and flag the simplification.
- Surface: bare reddish rock sheets with exfoliation, patches of red soil,
  dry grass, shrubs, and scattered trees around the rim (olive/juniper-like
  canopies, possibly eucalyptus). A small green planted/moss patch sits on
  the courtyard floor (r11, r1).

### 3.8 Materials (all photos)

- Base rock: **reddish-brown to pink-mauve tuff**. Darker, browner in shade.
  Coarse, pitted, vesicular texture (r10).
- **Lichen is a defining visual signature**:
  - bright yellow-green and orange crusts on bands, upper registers and pit
    rims (upward-facing and upper surfaces)
  - grey/white crusts on the roof
- Dark vertical water-staining streaks below bands and spouts.
- Lower walls are smoother and pinker. Upper walls are more lichen-covered.

---

## 4. Geometry strategy

- **Cross outline** = parametric 12-vertex orthogonal polygon
  `(span, armWidth)`. All bands, plinth tiers and roof crosses are generated
  by **orthogonal polygon offsetting** from this one outline. This keeps
  every level geometrically consistent.
- **Wall registers** = per-face façade panels built from a `Shape` with
  holes. Each opening is defined in face-local (u, v) coordinates and gets:
  - a reveal: the opening contour extruded inward by its depth
  - a back plane or dark interior volume behind real openings
  - a back panel for blind openings, flush with a shallow recess
  - frames, impost blocks and monkey-heads as extruded profiles and shared,
    instanced/merged small geometries

  This gives real depth without needing a CSG library.
- **Bands and cornice** = `ExtrudeGeometry` of an offset-outline ring
  (outer offset outline with the wall outline as a hole).
- **Roof** = layered extrusions of nested cross outlines (raised borders)
  over a base slab, with edge bevel and noise jitter on edge vertices.
- **Weathering** = subdivided faces + low-amplitude noise displacement of
  edge-adjacent vertices (rounded, chipped arrises), plus shader-side detail.
- **Pit/trench** = a generic *excavation* generator: an irregular outline
  polyline → vertical wall strips with noise displacement and inward "dent"
  regions for niches, plus a floor grid. The terrain is a heightfield grid
  that excludes excavation polygons and snaps its rim vertices to them.
- Static meshes are **merged per material** to keep draw calls in the tens.

## 5. Material strategy

- `MeshStandardMaterial` extended through `onBeforeCompile`:
  - world-space triplanar FBM noise for colour variation (no UV seams)
  - procedural lichen mask driven by surface normal (up-facing), height and
    noise, in two colours (yellow-green, orange) plus grey for the roof
  - perturbed normals for the pitted tuff texture
  - streak mask below bands
- Baked **vertex-colour AO** in re-entrant corners, reveals and pit base.
- No photographic textures. If textures are needed later, use CC0 sources
  only.

## 6. Lighting strategy

- Lalibela: ~12°N, ~2,500 m altitude → strong, clear highland sun.
- `Sky` (three/addons) + PMREM environment for image-based lighting.
- One `DirectionalLight` sun at mid-morning elevation, so the pit shows the
  characteristic half-shadow (r1, r2, r15). The shadow camera is tightly
  fitted to the pit and church (~45 m), with a 2048–4096 shadow map.
- `HemisphereLight` with a red-earth ground colour for bounce.
- AgX/ACES tone mapping, sRGB output. Optional GTAO pass (three/addons, no
  new dependency) in Stage 5 if performance allows.

## 7. Missing references (needed for accuracy)

1. **Measured plan and sections.** The Zamani Project (University of Cape
   Town) laser-scanned the Lalibela churches. Their drawings would replace
   most estimates here. D. W. Phillipson, *Ancient Churches of Ethiopia*
   (2009), also contains plans.
2. **Orthographic elevations of all four arms**, to place doors and
   distinguish blind from real lower windows.
3. **High-resolution roof orthophoto**, for the widths of the nested crosses.
4. **North arrow / orientation**, to place the main entrance and set the
   sun direction.
5. **Stair layout**: number of flights and their positions.
6. **Access trench and tunnel route**, plus the positions of pit-wall
   niches.
7. **Licensed or CC images** if any reference ever ships in the product.

---

## 8. Stage 2 verification log (blockout vs. references)

All values live in `dimensions.ts`, each tagged with its confidence and source.

| Check | Reference | Result |
|---|---|---|
| Plan: arm width / span | r6 (0.44) | Matches (5.3 / 12 m) |
| Church position in pit | r6, r15 | Plausible; wider courtyard on the stair (west) side |
| Roof: three nested crosses | r1, r2, r6 | Rebuilt as narrow incised grooves between flat bands after the first version (raised ridges) did not match |
| Register rhythm: lower / middle / upper / top | r4, r13, r15 | 0.39 / 0.20 / 0.20 / 0.21 of wall height |
| Wall height ÷ porch height | r4 ≈ 2.5 | 2.63 |
| Porch height ÷ width | r4 ≈ 1.9 | 1.74 |
| Upper window height ÷ width | r4 ≈ 2.4 | 2.1 |
| Porch width ÷ host face width | r3, r4, r13 ≈ 0.67–0.74 | **0.45 — unresolved** (see below) |
| Lower elements: porch on arm end, side door near the crossing, stacked blind frames | r8 worm's-eye | Arrangement matches |
| Plinth tiers stepping around re-entrant corners | r4, r13, r15 | Matches |

### Open questions (need measured drawings or new photos)

1. **Porch width.** Oblique photos give 0.67–0.74 of the face width, which would mean
   ~3.6 m if the porch is on an arm end (5.3 m). Alternatively the porch face is
   narrower than assumed. Kept at 2.4 m.
2. **Total height** (13 m including the 2 m base). Photo estimates span 10.4–13.6 m
   for the wall; published figures range from 11 to 15 m.
3. **Door orientation.** All three doors face west in the model (assumed from
   r8/r15 and convention). This needs a plan with a north arrow.
4. **Centre of the roof.** r6 shows a line and a small square inside the innermost
   cross. Not modelled.
5. **Window ornament.** The ogee tip and the scroll/cross carving above some upper
   windows (r9, r10) are deferred to Stage 3. Which windows carry ornament is unknown.
6. **Stair flights.** One flight in front of the west porch. r11 may show a second.

## 9. Stage 3 detailing log

| Detail | Reference | Implementation | Confidence |
|---|---|---|---|
| Sunken panel framing each upper window (band to band) | r3, r7, r9 | Real 3.5 cm recess; window, frame and ornament sit on its surface | Observed; width estimated (r9/r10 ≈ 3×, r7 ≈ 2.3× the opening) |
| Impost band at the arch springing, projecting into the opening | r7, r9 | Continuous band across the panel | Observed |
| Scroll ornament with a small flared cross above each arch | r3, r5, r9, r10 | Shared relief geometry (`ornament.ts`) on all 12 windows | Composition observed; curves are an interpretation. Visible on most windows in photos, some heavily weathered |
| Porch: inner stepped jamb and closed wooden plank doors | r3 | U-frame inside the doorway; two leaves with battens | Observed; leaf design simplified |
| Rainwater spouts at the outer top corners of each arm end | r3, r8 | 8 spouts | Observed; exact positions estimated |
| Square sockets in the podium face | r13, r15 | Real recesses at regular spacing, kept clear of the stair | Presence observed; count and spacing assumed |

Deferred or not modelled:
- the ogee tip of the arch (kept as a two-centred pointed arch)
- inner panel divisions of the blind windows
- the roof-centre marking
- chipped and irregular arrises: edges are bevelled, and further weathering is left to shader work in Stage 5

## 10. Revision from the r16–r22 references and the Sketchfab model

New references: r16–r22 (see SOURCES.md), plus Ben Kreimer's photogrammetry model on
Sketchfab, which was viewed only. The changes below supersede §3.3–3.5 and §9 where
they differ.

| Element | Before | Evidence | Now |
|---|---|---|---|
| Door orientation | assumed | r17: side doors on the porch-facing faces of both adjacent arms | **observed** (true north still unknown) |
| Porch | 2.4 m U-frame | r17 frontal: 0.66 × arm width | 3.5 m deep outer frame; recess with 2 pilasters + capitals; framed 0.9 × 3.1 m doorway with leaves |
| Side doors | 1.1 × 2.7 m | r16, r17 | 1.0 × 3.0 m, 0.28 m jambs, large corner blocks, wooden leaves |
| Blind windows | tall, with transom | r16, r19 | near-square double frame (1.07 × 1.22 m opening), corner beam ends |
| Upper windows | pointed arch, single frame | r20, r21 | arch springs from impost ledges (rise ≈ 0.77 × span), keel tip, double roll moulding, sunken panel with two sub-panels |
| Scroll ornament | all 12 windows | r20, r21 (layout); developer observation: every window carries the same design, and those that look plain (r5, r17–r19 arm ends) are weathered | All 12 windows: stem, two large spirals, outer tendrils with end curls, leaf pendants, knot, flared cross. Per-window `wear` makes the relief shallower and softer, drops inner spiral turns and breaks off fragments. Arm ends wear 0.7–0.9, side faces 0–0.45 (estimated) |
| Roof | 3 grooves | r22 (65 px/m), Sketchfab | border → channel → second cross band → groove → inner cross field → small raised cross (long arms on the stair axis) |
| Drainage | 2 spouts per arm end at the corners | r17, r19, r22 | 1 spout at each arm-end centre, fed by a slot through the roof border |

Resolved open questions: porch width (§8 item 1) and door orientation (item 3, apart
from true north).

Still open:
- total height
- true north
- the roof-centre seam pattern (r22 shows a pinwheel-like joint)
- exact ornament curves
- per-window weathering, which r21 shows is significant

## 11. Roof drainage and spouts (r23–r27)

| Item | Evidence | Implementation |
|---|---|---|
| Number and position | r26, r27, developer: spouts on the porch arm and the two side arms; **none on the arm opposite the main door** | `SPOUT_ARMS = W, N, S` (observed) |
| Drain path | r23, r26: a narrow slot from the inner cross field through the second band, across the channel, and through the border to the edge | 0.12 m slots cut into both rings on the three arms |
| Edge notch | r23, r25: the slot continues as a vertical notch down the roof edge and cornice | Cornice and roof skin built as a recessed core plus a slotted rim (0.16 m deep notch) |
| Spout | r24, r25: open U-section trough under the cornice overhang, sloping slightly down, worn rounded lip | Extruded U profile, 0.45 × 0.16 × 0.13 m, 8° tilt, bevelled; rooted 0.12 m in the wall |

Estimated: slot and notch widths and depths, the spout's exact length and tilt.
Not modelled: water-stain streaks below each spout (planned for the material pass in Stage 5).

## 12. Stage 4: environment

| Element | Evidence | Implementation | Confidence |
|---|---|---|---|
| Pit size and church position | r26 (≈47 px/m), Sketchfab, sources (22–25 m) | Floor 22.8 × 21.5 m: W 12.8, E 10.0, N 10.0, S 11.5 m from the church centre; slight rhomboid, rounded corners | Observed (scaled from photos) |
| Pit walls | r1, r2, r15, r26, r27 | `RockWall`: noise-displaced, battered, rounded rim; real holes for openings | Estimated displacement |
| Cells in the pit walls | r3, r14, r15, r26 (west wall, floor level) | 8 carved cavities (real holes plus a tapered cell behind each) | Presence observed; positions approximate |
| Access | Sources: trench and tunnel; r12 dog-leg trench; r26 way in at NE | Stepped trench north, then east to ground level (≈32 m), with landings; a 1.8 × 2.5 m tunnel through a 3 m rock bridge into the north wall | **Route estimated** |
| Grass bed | r22, r26, r27 | 2.5 × 1.8 m bed SW of the church, 1,800 instanced blades | Observed; size estimated |
| Surroundings | r12, r14, r15 | Height-field terrain: bare red rock near the rim, then soil with dry-grass and green zones; valley falling south, rising north; tree groves, shrubs, dry grass; distant hills in haze | Plausible setting, not a survey |

Engineering notes:
- Terrain is clipped along the exact rock-wall rims (marching squares on a signed-distance field), so the ground meets the excavation edge without gaps.
- The tunnel tube is stitched between the two wall openings (`bridgeLoops`), so the trench and pit walls never intersect.
- The trench and pit are combined for terrain cutting through min(signed distances).
- Lighting gained a warm bounce light opposite the sun, standing in for light reflected from sunlit rock into shaded excavations (r15).

Not modelled: town buildings, footpaths, fences and modern features visible in the photos (r12, r14, r26).

## 13. Access route corrected (r28–r31)

The Stage 4 north trench was wrong. The new references and the developer's description
show the following, now modelled:

- **Tunnel** enters the courtyard through the **west wall just south of the porch stair**
  (z ≈ 3.6, one of the r26 floor-level openings), so visitors arrive in front of the main
  door. It is about 8 m long, 1.8 × 2.5 m, running under the rock bridge.
- **Trench B** runs west from the tunnel's outer end. It stays at courtyard level past
  the junction, then climbs steeply to ground level (r29, r31).
- **Trench A** branches off B's south side near the tunnel, bends, and climbs
  east-south-east about 3 m south of the pit rim up to ground level (r29, r31).
- The rock bridge between the trenches and the pit is bare walkable rock (r28, r31).

Distances are scaled from r29 at roughly 19 px/m; the oblique view makes them uncertain.
The layout is observed; lengths, angles and step counts are estimated.

Fixes found while verifying:
- `polygonSignedDistance` returned the bounding-box distance only 2 m outside the
  box, producing a sharp rectangular colour patch. It is now exact within 25 m.
- Rock walls gained a hidden lip under the ground, closing hairline gaps at sharp rim
  corners (seen at the trench junction).

## 14. Tunnel and arrival view (r32–r35)

r34 and r35 are taken from inside the tunnel. The exit frames the porch **dead centre**,
with the stair rising straight ahead, so the tunnel runs exactly along the west axis.
Changes:

| Item | Before | Now | Evidence |
|---|---|---|---|
| Tunnel exit | West wall, 3.6 m south of the axis | On the axis (z = 0) | r34, r35 |
| Tunnel section | Smooth 1.8 × 2.5 m box | 1.2 × 3.0 m rough-hewn tube; rings bulge by noise (±0.4 m, fading to zero at both openings); floor kept nearly level | r34, r35 |
| Tunnel material | Dark cell rock | Tuff, so the rough walls catch daylight near the exit | r35 |
| West courtyard | 12.8 m from the centre | 11.6 m: ≈1.7 m of floor between the exit and the stair foot | r34, r35 (r26 suggested ≈12.8) |
| Stair | 2.6 m wide | 3.6 m, about the porch's width; 7 risers confirmed | r34, r35 |
| Porch | Frame, pilasters, capitals; closed doors | + stepped inner fascia; + base blocks under the pilasters; door standing open with leaves swung in and a hanging curtain | r34, r35 (r3 shows the doors closed at another time) |
| Trench B / A | B started off-axis | B starts at the tunnel on the axis and continues west; A branches near B's head, runs south, then east, keeping the rock bridge south of the pit | r29, r32, r33 |

Engineering: `tunnelBetweenLoops` joins two openings of any shape. It re-samples both
loops to one count while keeping every original vertex, so there are no gaps at the
corners, then inserts rough intermediate rings.

Still estimated: tunnel length (≈6.8 m), exact width and height, floor slabs (r35
shows broken slabs; the model has gentle unevenness only), and the trench lengths.

## 15. Three passages: floor profiles (r36, developer)

The approach has three passages:

1. **First trench (A)**, from the visitor entrance in the east. Steps only at the
   entrance (10 risers of 0.2 m, 0.4 m treads; count estimated), then a **smooth ramp**
   down to the middle trench. The ramp is ≈18°, with a flat landing at the bend.
2. **Middle trench (B)**, **level with the courtyard, no stairs**. It is the space
   people cross to get in and out and to reach the third passage. Its far west end
   is a closed rock face here, because it leaves every reference frame; its length is
   estimated.
3. **Third passage**: the hand-cut tunnel on the porch axis (§14).

Engineering: `rampThenStairsProfile` (smooth ramp plus a short end flight, with flat
corners). `stairGeometry` now samples the profile, so gentle changes become sloped
surfaces and jumps become risers.

## 16. Stage 5: visual polish

| Item | Implementation | Notes |
|---|---|---|
| Ambient occlusion | `EffectComposer`: RenderPass → GTAO (three addons) → OutputPass (tone mapping, sRGB); 4× MSAA target | GTAO runs at **half resolution** (a quarter of the pixels). On the test GPU its cost was then within measurement noise. It switches off automatically if fps stays < 20 at the lowest pixel ratio |
| Water stains below the spouts | Stone shader: up to 4 stain sources (the 3 spouts); a ragged, narrowing dark streak fading ≈6 m down, with lichen suppressed inside it | r24 |
| Lichen | Patches stretched vertically into drips, plus speckled edges | r5, r13, r19, r20, r21 |
| Pit and trench rock | Less lichen; it starts higher | r31, r33 |
| Camera presets | Moved out of the narrowed west wall; added "From the tunnel" (the r34/r35 view) | |

Not done:
- Chipped or worn arrises: edges are bevelled only, since screen-space edge wear needs geometry data we don't carry.
- Floor puddles (r30).
- Per-face lichen differences between sunny and shaded sides.

## 17. Stage 6: first-person exploration

- **Controls** (`engine/controls/FirstPersonControls.ts`):
  - pointer-lock mouse-look
  - WASD or arrows to walk (1.6 m/s), Shift to run (3.6 m/s)
  - eye height 1.6 m, body radius 0.25 m
  - steps up to 0.45 m; drops deeper than 1.0 m are refused, so you can't fall into the pit
  - steps are smoothed
  - slides along walls at any angle (the move is rotated up to ±69°)
  - an overlap you are leaving never traps you ("never increase overlap")
- **Collision** (`engine/controls/WalkMap.ts`, `features/.../walk.ts`): analytic solid
  columns built from the same functions as the geometry, with no raycasting:
  - bedrock, whose top is the ground, an excavation floor, or the tunnel floor
  - rock overhanging the tunnel (solid only above its 3 m ceiling)
  - podium, tiers, wall mass, stair and landing, porch frame, fascia and pilasters
  - tree trunks
- **Modes**: `Experience.setMode("orbit" | "walk")`. Events "modechange" and "lockchange"
  drive the React UI (Walk / Exit walk buttons, instruction card, crosshair).
- **Spawn**: on the rock south-east of the pit, looking across at the church, near the
  head of the first trench.

Verified by scripted walks (pointer lock itself needs a real click):
- In: rim → first trench (steps, then slope 13.4 → 0 m) → junction → middle trench →
  tunnel → courtyard → stair → porch landing (2.0 m), and the same route back out.
- Blocked as intended: pit rim, courtyard, trench and tunnel walls, the podium (except
  by the stair), the church door, the closed west end of the middle trench.
- Allowed as intended: stepping down the tiers off the landing; walking right round
  the church.

Also fixed: the distant hill ring was wound facing downward, so it showed only as a
floating band with sky beneath. It now rises from under the terrain edge.

## 18. Stage 7: hotspots and their research

The content lives in `hotspots.ts`. Each entry is tagged **documented**, **tradition** or
**interpretation** and lists its sources. The engine side (`engine/interactions/HotspotManager.ts`)
knows only the anchors. It shows procedural sprite markers, picks under the mouse
(orbit view) or under the crosshair (walking), and emits "focus" and "open" events.
Opening a hotspot while walking releases the mouse so the panel can be read.

| Hotspot | Kind | Key claim | Verified in |
|---|---|---|---|
| Bete Giyorgis | documented | Monolith; late 12th–early 13th c.; stands apart, linked by trenches; UNESCO 1978 | Wikipedia (church, site) |
| Saint George's visit | tradition | Vision legend; St George on a white horse; "last of the eleven"; hoof prints on the trench walls | Wikipedia, Catbird in Africa, Velvet Rocket, My Ethiopia Tours |
| Open upper windows | interpretation | 12 open windows; Noah's Ark reading (lower closed, upper open and decorated) | My Ethiopia Tours; counts from the BAS sidebar |
| Closed lower windows | interpretation | 9 false windows, Aksumite style; ark reading | BAS sidebar, My Ethiopia Tours |
| Baptismal pool and its grass | tradition | Small baptismal pool, still used; grass used in Palm Sunday (Hosanna) services | Wikipedia (pool), Catbird in Africa (grass, Palm Sunday), Velvet Rocket (baptisms) |
| Main door | documented | Three doors facing one way; 7-step stair; shoes removed before entering | BAS (3 doors); r34/r35 photos |
| Roof crosses | documented | Three nested Greek crosses plus a central raised cross | r22 photo and Sketchfab scan |
| Rainwater spouts | documented | Slot, notch and trough on three arms, none opposite the door | r23–r27 photos and Sketchfab scan |
| The way in | documented | Narrow man-made canyon that becomes a tunnel close to the church | Wikipedia (church), Wikipedia (site) |
| Cells in the courtyard walls | interpretation | Cells cut into the walls; tombs of monks and priests described around the churches | Photos; Brilliant Ethiopia (tour operator) |
| Carved, not built | documented | Made with hammers and chisels by excavating trenches | Wikipedia (site) |

Researched but **left out**, because no readable source confirmed them:
- a tabot (replica of the Ark of the Covenant) inside Bete Giyorgis
- a tradition that Lalibela's widow built it as a memorial
- the history of the drainage ditches (filled with earth for centuries)

UNESCO's own page refused automated access (HTTP 403), so the 1978 date rests on Wikipedia.

## 19. The baptismal pool as a water tank (developer)

The green patch is a **carved water tank** whose grass grows up out of the water and
floats on it.
- **Tank:** a rectangular hole cut into the courtyard floor (`ENVIRONMENT_LAYOUT.pool`,
  2.5 × 1.8 m), 0.7 m deep (estimated), with inward-facing carved sides and a floor.
- **Water:** dark, low-roughness water at −0.14 m that reflects the sky.
- **Grass:** 26 dense dark-green tussocks (~1,950 blades) rooted at the water surface.
  `swayingGrassMaterial` bends each blade by height² with a per-instance phase, driven
  by the new `SiteBuildResult.update(dt)` per-frame hook. The dry grass on the hillside
  sways gently in the same breeze.
- **Walking:** a solid column covers the tank, so a walker stops at its edge (verified
  from the west, x = −7.66, and from the north, z = 7.64; radius 0.25 m).

## 20. Courtyard walls and floor (r37–r39)

The photos show the excavation is not a clean box:
- **Walls:** the outline wanders (±0.5 m), each corner has a different radius, and
  the faces bulge and recede over metres. Horizontal bedding ledges and vertical
  grooves cross them, and rubble and wear round the foot into the floor. The rim
  rolls over in a deep, uneven lip (`rimRounding` 1.5 m). The grid is finer
  (0.35 × 0.3 m) so this relief has vertices to sit on.
- **Rock colour:** porous tuff with small dark vesicles and darker bedding bands
  (stone shader `pits`, `strata`).
- **Floor:** a 0.2 m heightfield instead of a flat plane, gently uneven, with 22
  shallow cups and hollows, darker damp patches, and rain puddles in some
  hollows. It is clipped to the wall foot, with the water tank cut out.
- All amplitudes, positions and the number of hollows are estimates.

## 21. Stage 8 — quality review

Fixed during review:
- Hotspot sprites printed dark false-occlusion squares through GTAO → sprites hidden in the AO pass.
- AO switched itself off for good during the load stutter → 5 s warm-up, then 3 slow seconds in a row.
- ~9,800 `toNonIndexed` warnings on load (ornament fragments) → only de-index indexed parts.
- Sky showing through a crack along the NW rim → rim heights sampled where the displaced top lands.
- Tunnel exit blocked for walkers after the wall rework → corridor extended into the courtyard.
- Puddles mirrored the sky in saturated blue → separate muddy puddle material.

Verified: scripted walk of the full route (rim → trench A → B → tunnel → stair → porch
landing at 2.0 m); blocking at the tank, the pit walls and the church; hotspot click → panel
→ counter; `tsc`, lint and `next build` pass. There are no model files, loaders or R3F/Drei,
and no reference photos in `public/`. The engine does not import React.

Known limits: frame rate on the test GPU varies between 15 and 27 fps for the same scene
(thermal/power state). Adaptive resolution and the AO fallback handle the low end. The narrow
(mobile) layout was not re-checked, to avoid resizing the user's browser window.

## 22. Exterior details from the Zamani panoramas (2008)

Five panorama stations around Bete Giyorgis (Map II): two in the access trench, one in the
NW courtyard, and the east and south rims. Kinds of feature are observed; positions and sizes
are estimated. Applied:
- **Roof:** a dark grey-brown weathering crust with small orange lichen colonies. It is not
  the pale grey used before (stone shader: grey crust colour and orange specks).
- **Rim rock:** bare pink-mauve rock for 8–26 m around the pit, peeling in thin sheets
  (0.18 m steps in `groundHeight`), with grey crust patches and orange lichen along the pit edge.
- **Rim edge:** rounded in places and nearly crisp in others (`rimRounding` 1.1 × a 0.1–1.7 factor).
- **Lower walls:** a raised rock bench along the foot in places and overhanging rock at
  2–7 m. Both are kept clear of the tunnel mouth.
- **Wall openings** (`ENVIRONMENT_LAYOUT.cells`): a cell closed by a wooden plank door
  with a Z-brace, tall narrow doorways, niches about 1 m up, small square holes at 3–4 m,
  and rounded erosion hollows.
- **Podium:** arched niches in the west-facing side faces below the side doors, and round holes
  beside the stair.
- **Wood:** procedural plank material (grain, dark gaps, weathering) for the church doors,
  and a silver-brown weathered variant for the cell door and the ladder.
- **South rim:** a narrow drainage channel cut into the bare rock (0.5 × 0.4 m).
- **Floor clutter (NW corner):** a pole ladder lying on the floor and a small pile of stones.

Seen but not modelled:
- the stepped passage with a wooden handrail climbing out of a courtyard corner (its position
  relative to our layout is unclear)
- the stepped benches in the access trench
- people, the hanging cloth and the lamp

## 23. Second Zamani review

- **Roof colour (user):** the roof now uses the same red tuff and lichen as the walls. The grey
  crust from §22 has been removed, and lichen on the roof's upward faces is reduced so the
  raised bands do not turn solid yellow.
- **Rim rock:** warmed from mauve to the salmon-orange the rock shows in sunlight (south rim),
  with fewer grey crust patches.
- **Trench caves:** rounded cave mouths 1.4–3 m above the floor in trench A's walls (trench
  station), only where the wall is tall enough (`ENVIRONMENT_LAYOUT.trenchCells`).
- **Rim boulders:** three loose, flattened slabs lying on the rim (south rim)
  (`ENVIRONMENT_LAYOUT.rimBoulders`).
- **Not built:** the three long stepped benches beside the tunnel mouth in the trench station.
  That trench appears wider than our 1.8 m trench B, and the benches' place in our layout is
  uncertain.

## 24. Stage 9 — surrounding landscape and platform (2026-12-21)

The church, courtyard, trenches, tunnel, cells, hotspots and view presets are unchanged.
What changed is everything around them:

- **Terrain in layers** (`environment.ts → groundHeight`): the flaking rock steps around the
  pit are untouched, so every rim stays where it was. Beyond ~40 m, low rocky ridges
  (ridged noise) rise; beyond that, the existing valley/hill relief. The terrain now has
  three detail rings (0.6 m to ±48 m, 3 m to ±150 m, 10 m to ±420 m), so the walkable
  area (140 m radius, `ENVIRONMENT_LAYOUT.walkRadius`) has no coarse cells.
- **Distant highlands** (`hillsGeometry`): start exactly on the terrain's outer edge (same
  vertices, no seam) and rise over ~1.3 km into ridged mountains snapped towards benches,
  i.e. flat-topped ambas with cliff bands, higher to the north. Plausible for the Lalibela
  highlands (r14), not a survey of real peaks.
- **Footpaths** (`ENVIRONMENT_LAYOUT.footpaths`): one from each trench entrance and one
  following the rim at a distance. Routes are plausible, not surveyed.
- **Ground colour**: muted earth, straw grass, grey-brown outcrops, dusty paths; the bare
  rock around the pit thins out raggedly instead of ending in a ring.
- **Vegetation**: olive/juniper-like trees with limbs, in groves; eucalyptus stands further
  out (as planted around highland towns); low shrubs; boulders on ridge crests. All instanced,
  density from noise, nothing on paths or within 13 m of the rim (rim views stay open).
- **Lichen**: shader colours moved from lime-yellow towards ochre/rust and edges softened;
  coverage slightly reduced. Terrain no longer gets the height-based bedding bands (they
  drew contour lines on slopes).
- **Atmosphere**: exponential fog (barely present near the site, strong on the mountains).

Observed, not fixed (pre-existing): at the east end of trench A a short piece of trench wall
stands a little proud of the ground, reading as a dark block from low rim views.
