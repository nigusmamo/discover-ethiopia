# Biete Maryam — Reference Analysis (Stage 1)

Biete Maryam (Bete Maryam, Beta Maryam, "House of Mary"), northern group of the
rock-hewn churches of Lalibela. This document is the basis for the procedural
reconstruction: every geometric decision should trace back to a line here.

Image ids refer to `references/bete-maryam/SOURCES.md` (b1–b3 supplied by the
developer, m01–m59 from Wikimedia Commons). Confidence labels used throughout:

| Label | Meaning |
|-------|---------|
| **documented** | Stated by a written source (named). |
| **observed** | Visible in the reference photographs (ids given). |
| **estimated** | Our measurement or inference from photographs; may be wrong. |
| **unknown** | No usable source; any geometry is a placeholder decision, flagged in the code. |

---

## 1. Sources

- **UNESCO** (whc.unesco.org/en/list/18): eleven monolithic churches; Biete Mariam (House
  of Mary) is in the group north of the Jordan; "Sculptures and bas-reliefs (such as at the
  entrance of Biet Mariam) have also been severely damaged, and their original features are
  hardly recognisable"; temporary shelters installed over some churches.
- **Wikipédia (fr), *Bete Maryam*** — the most detailed source read. It summarises
  Popovich 1971 (Expedition Magazine) and Kassaye 1995 (UNESCO Courier). Key statements are
  quoted in §3–§6.
- **Wikipedia (en)**: painted ceiling with "geometrical designs and biblical scenes"; dating
  disputed (7th–13th c.); four shelters erected in 2008 over five churches.
- **Simon (1885)**, plates 7–11: drawings of four painted arches and one ceiling panel of
  Biet-Mariam (m55, m57–m59). Public domain. The best evidence for the painted ornament.
- **Not reached**: Popovich 1971 (original), the CSIC PDF, the Zamani Project models and
  video. Points that only those could settle are marked *unknown*.

### Disagreements between sources

| Item | Values found | Decision |
|------|--------------|----------|
| Plan size | 15.6 × 9.2 m (Kassaye 1995, via fr-wiki); 15 × 11 m (Popovich, via fr-wiki); 12 × 10 m, 16 × 10 m (travel guides) | **15.6 × 9.2 m**: the photographs show a long-to-short ratio of ≈1.7 (m01, m10, m31), which fits 15.6/9.2 = 1.70 and not 15/11 = 1.36 |
| Height | 9 m (Kassaye); "over 10 m", 8 m (guides) | **≈9 m to the ridge**, to be checked against figures in photos (Stage 2) |
| Pillars | 12 supporting the ceiling (fr-wiki); 5 rectangular piers each side + 2 in the sanctuary (Popovich via fr-wiki) | Consistent: **5 + 5 + 2 = 12** |
| Nave roof | "barrel-vaulted main aisle" (one guide); flat ceiling painted to imitate coffers (Popovich via fr-wiki) | **Flat painted ceilings** (also observed: m44, m46, m47, m50) |
| Courtyard shape | trapezoidal (developer brief, citing the CSIC description) | Accepted as stated, **outline estimated**; the photos never show the full plan |

---

## 2. Orientation and setting

- **documented**: main façade and principal porch to the **west**; the east (apse) end is
  flat (fr-wiki). Church axis taken as west–east (+X = east in the scene, as for Bete Giyorgis).
- **observed**: the church stands in a deep rock-cut courtyard that it fills closely along its
  long sides (m02, m10, m33); the courtyard is wider in front of the west and east ends.
- **observed**: the north courtyard wall carries the carved façade of **Bete Meskel**: a row of
  blind arches above doorways (m14 right, m34). It is part of the courtyard wall, not a
  free-standing church; it will be modelled as relief on that wall, not as a building.
- **observed**: a rectangular **pool** cut into the courtyard floor, with stepped edges
  (m24, m14 foreground). Captions call it a pool used by women hoping to conceive
  (tradition, m24/Adam Jones and Katie Hunt captions; to be presented as tradition).
- **observed**: steps cut into the courtyard edge (b1, m01, m30); a deep drainage trench
  beside the church (m25).
- **observed, modern**: a large steel shelter on tree-like galvanised columns (m02, m10, m33,
  m37). **Excluded by default**; optional toggle later (§9).

---

## 3. Exterior

### 3.1 Mass and roof

- **documented**: monolithic; rectangular "small basilica"; roof with **two slopes**
  ("toit à deux pentes"); under it, on the third level, seven rooms used for the church's
  treasures, accessible only to priests (fr-wiki).
- **observed**: a shallow gable, ridge along the long (E–W) axis; on the gable ends the roof
  line reads as a low pediment over a projecting cornice (b1, m01, m07, m14, m16, m26).
  No ornament on the roof (m33).
- **estimated**: gable rise ≈ 1.2 m over 9.2 m width (≈15°); eave cornice projection ≈ 0.2 m.
- The roof is cut free of the surrounding rock on all sides (monolith).

### 3.2 Wall registers

- **documented**: "three horizontal cornices" enliven the outer walls (fr-wiki/Popovich).
- **observed** (m10, m14, m31, m32): long sides divided into three registers by projecting
  string courses: a top band of small square windows (gallery level) under the eave cornice,
  a middle register with few openings, a lower register with the decorated windows.
- **estimated**: string courses at ≈ 3.2 m and ≈ 5.6 m, eave at ≈ 7.8 m above the courtyard
  floor, each ≈ 0.18 m tall, projecting ≈ 0.08 m. Walls very slightly battered.

### 3.3 Windows

- **documented** (fr-wiki/Popovich): lower-zone windows have simulated projecting beam ends
  ("monkey heads", Aksumite tradition); openings filled with lattices on a cross pattern;
  **above the west porch, at gallery level, a double-arched window topped by a quatrefoil
  opening**; **three windows on the north and three on the south light the galleries**.
- **documented** (east end): originally seven windows: **three elaborate ones in the lower
  zone, three simple rectangles in the upper zone, and one in the middle zone with a carved
  cross**, forming a vertical line with the upper and lower centre windows. Two further
  openings were cut later, as they break the original cornice line.
- **observed** window vocabulary (m05, m06, m21, m22, m23, m31):
  1. **hooked-cross (fylfot) lattice** in a square frame with four corner blocks (m05);
  2. **X lattice** (saltire) in a tall frame with corner blocks (m06, m23);
  3. **cross-shaped openings** cut straight through (m06, m21, m22);
  4. **cross within a stepped fret** (meander hook around a cross) (m22, m23);
  5. small **square** openings, plain (gallery level);
  6. **round-headed (horseshoe) arched** openings in pairs (west gable, m28; porches);
  7. a **quatrefoil** above the west double window (m28).
- **observed**: the lower register on the long sides carries a loose row of 4–5 decorated
  windows, *not* evenly spaced (m31, m32). Arbitrary symmetry must be avoided: positions will
  be read per photograph.

### 3.4 Porches — three entrances

- **documented**: three **low porches projecting to the south, west and north**; the
  **west porch is more developed** and decorated with bas-reliefs (fr-wiki).
- **observed**: the north and south porches stand **near the west end** of the long sides
  (m01, m10, m31, m33).
- **observed**: porches are square in plan with a flat slab roof that overhangs slightly. The
  front has **two round arches on a central pier** with a simple capital (m03, m19). The sides
  have one or two arched openings (m01, m11, m31). Inside, pillars are carved with a cross in
  relief and a framed panel above (m20, m29).
- **observed**: the porch walls are built of dressed blocks with visible joints (m03, m19),
  unlike the monolithic church. They have been **rebuilt or restored**; the date and the
  extent of the original are *unknown*. They will be modelled as built masonry, with block
  joints, distinguishing them from the carved monolith.
- **observed**: behind each porch, a rectangular doorway with a heavy frame and corner
  blocks ("monkey heads") (m18); timber door leaves.

### 3.5 Bas-relief over the west entrance

- **documented**: above the main door, **two horsemen slaying a dragon**; exceptional
  because animated sculpture is rare in Ethiopian churches (fr-wiki). UNESCO: severely
  damaged, "original features hardly recognisable".
- **observed** (m26, m27, m28, m36): a long shallow panel under the double-arched window,
  with two riders on horses in line-relief, lances down towards a serpentine creature
  at the right. Heavily eroded.
- **interpretation**: Commons author Sailko titles it *Saints George and Mercurius*. This is
  presented as an identification, not as a documented fact.
- **Approach**: low relief (≈ 1–2 cm) generated from hand-traced 2D contour paths following
  m27/m28, extruded and then eroded by noise, so that it stays as hard to read as the original.
  Nothing will be sharpened or "restored".

---

## 4. Interior

### 4.1 Plan

- **documented**: three-aisled basilica; aisles separated from the nave by **five rectangular
  piers on each side, plus two in the sanctuary**; the ceiling rests on twelve supports;
  **nine supports** (free and engaged) carry highly stylised capitals recalling Ionic volutes;
  piers joined by **round arches** forming an arcade; **flat roof/ceiling** (fr-wiki/Popovich).
- **documented**: interior described as a "Latin cross" (basilical) plan (fr-wiki); taken
  to mean a slightly wider bay at the sanctuary. Exact form *unknown*.
- **estimated**: walls ≈ 0.9–1.1 m thick; nave ≈ 3.6 m wide, aisles ≈ 1.9 m; six bays of
  ≈ 2.0 m; floor at door-sill height (≈ 0.4 m above the courtyard).

### 4.2 Apses and sanctuary

- **documented**: east end flat outside; **main apse and two lateral apses semicircular in
  plan inside, cut into the thickness of the wall** so as not to project (fr-wiki/Popovich).
- **developer brief**: apses at a higher level, separated from the main interior by an arcade;
  raised sanctuary. Consistent with the two extra sanctuary piers (an arcade across the east
  bay). Step height *estimated* (≈ 0.3–0.4 m).
- **observed** (m43): looking east down the nave, a tall round-headed recess at the end,
  with the veiled pillar in front of it.
- **Approach**: three apses as half-cylinders with quarter-sphere heads, recessed into the east
  wall. Main apse wider and taller. The sanctuary floor is raised one step, behind an arcade of
  three arches on the two sanctuary piers and the engaged responds.

### 4.3 Piers, capitals, arches

- **observed** (m38–m42, m48, m49, m51): square-section piers; capitals as a rectangular
  block with **rolled scroll-brackets** (bolster-like corbels) projecting along the arch
  direction, carved with leaf and scroll ornament, and painted in ochre, red and green (m48,
  m49). Some capitals are undecorated, with an eye-shaped crescent and a hooked cross in relief
  (m51).
- **observed**: arch soffits and faces carved in shallow relief and painted (m44, m52); a
  **meander frieze** runs above the nave arcade (documented, fr-wiki).
- **documented**: one sanctuary pier permanently **veiled** (one pier shows humanity's past, the
  veiled one the future, known only to God; fr-wiki). **observed**: a white cloth hangs full
  height in front of the sanctuary (m38–m43, m54). Another (or the same) pier is described as
  representing **Jacob's Ladder**, carved on four sides with symbols and texts (fr-wiki); it is
  *unclear* which pier this is and whether it is the veiled one.

### 4.4 Painted decoration

- **documented** (fr-wiki/Popovich): interior covered "from floor to ceiling" in painted
  relief and murals. Red, yellow and green predominate. Motifs: Star of David, Greek
  meander/labyrinth in variations, "cloud" motif, crosses, swastikas, stars, rosettes; sun and
  moon as faces; animals (doves, phoenix, peacocks, zebu, camels); figural scenes
  (Annunciation to Zacharias, Visitation, Supper in the House of Simon). Paintings possibly
  from the reign of Zara Yaqob (15th c.).
- **observed**:
  - ceiling bays: a **red cross band** dividing each bay into quarters, with **concentric
    roundel rosettes** (white, ochre, green rings) in the fields, and white/red chevron borders
    (m44, m46, m47);
  - arch soffits: **roundels on a green ground** (m50); **meander/fret** in red, ochre, green
    and white (m44, m52, Simon pl. 7, 9, 10);
  - six-pointed star medallion at an arch crown (m44, m52).
- **Simon pl. 11** (m59): a ceiling panel drawn as a cross of **chevron bands** with chequer
  squares and **rosettes** in the corners.
- **Approach**: geometric ornament only, generated procedurally (canvas textures and relief
  geometry): meanders, chevrons, roundels and rosettes, stars, crosses. **Figural paintings are
  not reproduced**: their areas are left as faded, unreadable pigment, and the hotspot text
  names what is documented there. Colours are taken from the photographs and dulled with age
  and soot.

### 4.5 Galleries

- **documented**: small galleries above the aisles; the nave does not rise above them;
  **false "clerestory" windows** open from the galleries into the nave but admit no direct
  light; three windows on each of the north and south sides light the galleries (fr-wiki).
- **developer brief**: a women's gallery reached through an Aksumite-style doorway on the left
  of the atrium. *Not confirmed by any source read.* The access stair and doorway position
  are **unknown**.
- **observed**: m53 (caption: "the upstairs of the church is only accessible to the monks")
  shows a wall with framed panels and a square opening above.
- **Approach**: build the gallery openings into the nave (seen from below) and the external
  gallery windows. The gallery is not walkable in the first iteration. Its doorway is shown
  as a closed Aksumite frame with a hotspot saying the details are unconfirmed.

---

## 5. Courtyard and surroundings

- **developer brief / CSIC (not read)**: trapezoidal courtyard. **Outline estimated** from
  m02, m10, m14, m33. Narrow along the long sides (≈ 2.5–4 m), wider before the west front
  (≈ 7 m) and the east end (≈ 6 m). The north side is held by Bete Meskel's carved wall.
- **estimated**: courtyard depth ≈ 10–11 m (rim above the floor; the roof ridge sits close to
  rim level, m33).
- Access: a passage from the west (towards Medhane Alem) and steps at the south-west
  (b1, m01, m30). Exact routes *unknown*; modelled as a trench with steps.
- Reuse: terrain rings, rock walls, footpaths and vegetation from the Bete Giyorgis
  environment engine, **configured separately** (own layout, seed, heights).

---

## 6. Materials

- Exterior tuff: **lighter, pinker and less lichen-covered** than Bete Giyorgis
  (m01, m10, m31). Grey-buff weathering at the base, pale efflorescence patches (m22, m23).
- Porches: dressed blocks with joints (restoration).
- Interior stone: dark, sooty, red-brown where unpainted (m42, m53).
- Painted surfaces: a separate material (procedural pigment textures on carved relief) with
  dulled reds, ochres, greens, white and black, plus soot and wear.

---

## 7. Uncertainties to settle (or to leave flagged)

1. Exact plan dimensions (15.6 × 9.2 m adopted; 15 × 11 m also published).
2. Heights of the registers, eave and ridge (from photos only).
3. Courtyard outline and access routes (trapezoid stated, not seen).
4. Number and spacing of windows on each façade beyond what the photos show.
5. Porch interiors and the original (pre-restoration) porch form.
6. Which pier is the veiled one and which is "Jacob's Ladder".
7. Women's gallery access (doorway and stair).
8. Detailed apse dimensions and the sanctuary step height.
9. All figural paintings: not reproduced.

Reading the Zamani Project laser-scan sections, or Popovich 1971 in full, would settle
items 1–3 and 8. These sources could not be reached from this environment.

---

## 8. Build log (2026-12-22)

Built in `features/heritage/bete-maryam/` and reviewed in the browser against m01, m10–m16,
m28, m31, m33, m43–m52 and the Zamani section model (viewed only):

| Part | Module | Status |
|------|--------|--------|
| Mass, gables, plinth, three cornices, two-slope roof | `church.ts` | built |
| Openings: doors, hooked-cross / saltire lattices with "monkey heads", crosses, fret-cross, gallery squares, twin arch + quatrefoil, east-end set | `ornament.ts`, `dimensions.ts` (`OPENINGS`) | built; positions estimated |
| West relief (two riders, dragon), eroded | `ornament.ts` | built, deliberately worn |
| Three porches in jointed masonry | `porches.ts` | built; sizes estimated |
| Interior: floor, raised sanctuary, 5 + 5 piers + 2 sanctuary piers, responds, rolled-bracket capitals, arcades, aisle arches, sanctuary arch, three apses | `interior.ts` | built |
| Painting: meander and roundel soffits, meander frieze, ceiling bays (two patterns), capitals; aged | `engine/materials/painted.ts` | built; geometric only |
| Galleries: false openings into the nave; outer gallery windows | `interior.ts`, `dimensions.ts` | shown, not walkable |
| Veiled sanctuary pier | `interior.ts` | built (which pier: estimated) |
| Courtyard, Bete Meskel façade (simplified), pool, stair trench, terrain, mountains, vegetation | `environment.ts` | built; outline estimated |
| Walking, collision (three doors, sanctuary step), 13 viewpoints, 15 hotspots | `walk.ts`, `site.ts`, `hotspots.ts` | built |

### Known gaps and next steps

1. **East windows do not light the apses.** They end in dark recesses; the apses are solid
   half-cylinders. Piercing them needs openings through curved geometry.
2. **The galleries are closed.** The women's gallery and its Aksumite doorway remain
   unconfirmed (§4.5).
3. **No door leaves.** The three doorways are open.
4. **The interior is lit only by sun through openings**, with exposure adapting indoors. There is
   no bounced light; deep corners are darker than in photographs taken with flash or lamps.
5. **The courtyard outline, access route and pool** are estimated (§5).
6. **Modern shelter** not modelled (excluded by decision).
7. Sources still wanted: Popovich 1971 (original), the CSIC PDF, Zamani plans/sections.

---

## 9. Comparison with the Zamani laser scan (2026-12-22)

The Zamani Project's scan of Bet Mariam was inspected in the Sketchfab viewer (viewed only; see
SOURCES.md). Measurements are ratios read from perspective views, accurate to perhaps ±5–10 %.
Not inspected: the side porches at close range and the interior.

| Feature | Before | Scan | Change made |
|---|---|---|---|
| Plan | 15.6 × 9.2 m (1.70) | length : width ≈ 1.40–1.51 (top-down) | **15.0 × 10.6 m** (length documented, width from the scan ratio) |
| Height | eave 7.8, ridge 9.0 | eave ≈ 0.87 × width; gable rise ≈ 1.3 m | eave 9.2, ridge 10.5 |
| String courses | 3.2 / 5.6 m | ≈ 53 % / 76 % of the eave | 4.9 / 7.0 m |
| Roof | two plain slopes | very low gable, raised lip round the edge, rib across the middle | lip and rib added |
| Lower windows | sill 1.15 m | centred ≈ 3 m up | sill 2.65 m; positions per side from the scan |
| West front | no windows beside the porch | framed lattices flank the porch; relief between the courses; twin arch above the upper course; quatrefoil under the eave | all four moved/added; relief panel deepened so its outline reads |
| Side porches | at the west end | ≈ ⅓ of the length from the west (0.32, 0.35) | moved to the third bay (x = −2.0); doors follow |
| Porches | 2.9–3.2 m high; one side opening | ≈ 4.6–4.9 m; two tall arches on a square pier with imposts and an archivolt; two small arched windows high in each side; slab with a raised lip; timber leaves in the arches | rebuilt to that design (masonry, still marked as restored) |
| Carved tank | flat sunken pool south of the axis | raised rock block ≈ 1 m, stepped outline, Γ-shaped basin, before the north half of the east end and past the NE corner | **new** `waterworks.ts`: raised block, worn chamfered edges, rim, stepped basin with walls and floor |
| Drainage | none | channel in the floor along the east wall towards the tank | added |
| Font | none | deep notched shaft beyond the tank (photo m24: water, "baptismal font") | added, with water |
| NE stair | none | ≈ 10 steps up to a ledge at the north-east | added |
| Courtyard | narrow | trimmed off the scan | widened (trapezoid kept) to fit the larger church and porches |
| Materials | strong orange/yellow lichen on rim and roof | photos: pink-buff tuff, little orange in the courtyard | lichen reduced and greyed |

### Validation (matching views, environment hidden to compare like with like)

- **West front**: porch height and arches, flanking lattices, courses, twin arch, quatrefoil,
  side-porch wings: match. The relief reads as a recessed panel with worn figures, as on the scan.
- **South side**: porch at ≈ ⅓, gallery squares, middle cross, lower lattices, roof lip and rib: match.
- **Top-down**: proportions, porch positions, tank, font and stair cluster at the NE: match.
- **Tank close-up**: block, basin shape, notch and channel: match in kind; dimensions estimated.

### Remaining differences

1. **Absolute scale is not fixed by the scan.** Only ratios were measured; the 15 m length comes
   from the published figure.
2. **Window frames.** The scan's lattice frames are slightly larger and more irregular than ours.
3. **West wall.** A long diagonal raised strip left of the relief is not modelled: it may be part of
   the relief or a later addition.
4. **Porch interiors and the inner door frames** were not inspected on the scan.
5. **Stair.** The NE stair's top (where it leads) is outside the scanned area.
6. **The interior was rescaled, not re-surveyed.** The plan (5 + 5 + 2 piers, three apses) is
   unchanged; its new proportions follow the larger box.

---

## 10. Entrance tunnel and the two pools (2026-12-22, from the developer's photographs)

- **Access corrected.** The long stair trench from the west (my invention) is removed. The courtyard
  is entered from Bete Medhane Alem through a **short, low tunnel** (documented: Lonely Planet,
  Brilliant Ethiopia; "arched passage through the rock wall", Rough Guides). Photo m60 shows its
  mouth: a narrow round-headed opening (≈ 0.85 × 2.1 m, estimated) in a dressed, damp, mossy rock
  face, with a blind round-headed niche above it, and a straight passage with daylight at the end.
  Built in `tunnel.ts`: portals with the opening and niche, a hand-cut round-headed passage
  (6.8 m, rising 0.3 m), and a short trench beyond, at courtyard level, where the walk begins. The
  route on to Bete Medhane Alem is **not modelled**; tunnel length and position in the west wall
  are estimated.
- **Two water features** (developer: "there are 2 water tanks"; The Met mentions three pools):
  1. **The raised carved tank** before the east end: now with its basin sunk below the courtyard
     (−0.5 m), three steps down inside at the north end, and a deeper cistern in the southern leg
     (photos 3.39.36, 3.41.35; scan).
  2. **The deep green pool** off the north-east corner (photos 3.38.20, 3.38.36, 3.39.51; m24): a
     large rectangular shaft with a stepped corner cut into a low rounded rise of rock, water about
     1.25 m below the rim under a green skin. Depth 4.5 m, **estimated** ("very deep" in visitors'
     accounts; no measurement found). The separate "font" of §9 was this pool and has been merged.
- **North-east stair** kept (visible in photo 3.38.36 and the scan) but moved east of the pool.
- **Realism**: uneven courtyard floor with dusty and damp patches and the pool's raised lip; moss on
  damp rock low on the courtyard walls and round the tunnel (m60).
- **Height.** The developer mentioned 20 m. The sources found give ≈ 9–10 m for the church
  (10 m: Brilliant Ethiopia; 9 m: Kassaye 1995; "over 10 m": Exploring-Africa), and the scan's
  proportions agree. The reconstruction keeps ridge 10.5 m and a courtyard ≈ 11.4 m deep.
