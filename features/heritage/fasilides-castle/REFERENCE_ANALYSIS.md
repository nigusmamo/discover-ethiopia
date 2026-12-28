# Fasilides Castle — reference analysis and implementation plan

Stage 1 of the procedural reconstruction of the castle. The standalone route
`/explore/fasilides-castle` has since been removed; the castle is now explored only within
the enclosure at `/explore/fasil-ghebbi`, which reuses these modules. Every statement is
tagged:

- **[D] documented**: a written source or a measured drawing says so.
- **[O] observed**: seen in photographs or in the Zamani 3D model (ids from
  `references/fasilides-castle/SOURCES.md`).
- **[E] estimated**: a number derived by us, for example by scaling a drawing.
- **[U] unknown**: not established; the model makes a stated, reversible choice.

## 1. Sources actually consulted

| Source | Status |
|---|---|
| **Zamani Project measured drawings (2018)**, 5 m grid: Ground Plan, Upper Floor Plan, Top View, Elevations E1–E4, Sections S1–S2 | Viewed in the browser and measured on screen. **Primary metric source.** |
| **Zamani 3D model (Sketchfab)** | Viewed live: all four sides and the roof from above. The interior was not walked through in the viewer; the sections and plans stand in for it. |
| **UMN College of Design, *Gondar Heritage Conservation*** (2014 fieldwork), p. 4 "Fasil Castle" | Read in the browser: text, ground floor plan, transversal section, captioned interior photos. **Source of the room names.** |
| Wikipedia: en "Fasil Ghebbi", de "Fasil Ghebbi", fr "Fasil Ghebbi" | Read |
| Zamani site page (text) | Read |
| UNESCO WHC page 19 | Blocked (HTTP 403); not consulted |
| 59 Wikimedia Commons images (f01–f60): every side, towers, balconies, windows, doors, interior, 1876 and 1884 engravings | Reviewed as contact sheets |
| `references/fasilides-castle/` subfolders named in the brief | **Not supplied** |

The Sketchfab geometry was viewed only: nothing was downloaded, extracted or reused.

## 2. Documented facts

- **Builder and date:** built for Emperor Fasilides (r. 1632–1667), who made Gondar the
  permanent capital in 1636 **[D Zamani, de]**. The en infobox gives "Built 1645" **[D en]**.
- **Architect:** the Yemeni envoy al-Haymi (1648) names "an Indian named Abdal Kerim"
  **[D en]**.
- **Influences:** the sources cite Hindu and Arab influences, with Baroque elements via the
  Jesuits **[D Zamani, UMN, de]**; en also names Portuguese influence.
- **Materials:** brown basalt with ornament of wine-coloured tuff **[D en]**; rubble masonry
  with lime mortar **[D de]**; "stone and timber materials" **[D UMN]**; a "red volcanic
  stone arch" over doors **[D UMN drawing]**.
- **Use:** a private residence of the Emperor, now a museum, with public access only to the
  main floor **[D UMN]**.
- **Rooms** **[D UMN]**:
  - **Main floor:** "the first room was the court room, followed by the men's dining room
    and the women's dining room adjacent to it". The court room is the "first room entered
    into from the entrance staircase". A photo caption shows the "women's banquet hall and
    shared fireplace".
  - **Second floor:** the Emperor's "entertainment area as well as his dressing room". The
    "dressing room shows remains of fresco designs".
  - **Third floor:** "the Emperor's bedroom", which "provided the best views of the
    compound".
- **Restoration** **[D]**:
  - The ceilings and wood floors on the main level have been reconstructed; details in the
    walls remain **[D UMN]**.
  - Cement and reinforced-concrete repairs were made in 1930–36, then replaced with lime
    mortar by UNESCO in the 1970s **[D de]**.
  - Italian renovation in the late 1930s **[D en]**.
  - British bombing of the enclosure in November 1941 **[D fr]**.
  - Restoration in 2024–25 **[D de]**.
- **Ruin before restoration:** the 1876 and 1884 engravings (f02, f03) show the castle
  partly ruined, with roofs gone **[D]**. The reconstruction shows the castle as it stands
  today, restored, which is what the scan records.

## 3. Architecture derived from the drawings, model and photographs

**Plan orientation.** The Zamani north arrow points about 30° clockwise from the sheet's
"up" **[D drawing; E angle ±10°]**. Faces are named by the Zamani elevation that shows them:

| Elevation | Faces | Shows |
|---|---|---|
| E3 | ≈ NNW | Entrance stair; three arched windows with small balconies |
| E2 | ≈ WSW | The long timber balcony across the main floor |
| E1 | ≈ SSE | Lower annex wing in front |
| E4 | ≈ ENE | Ground-floor doors on a terrace |

### 3.1 Main block

| Item | Value | Tag |
|---|---|---|
| Plan, between tower centres | about 20.1 m (E3/E1 faces) × 21.6 m (E2/E4 faces) | E, Top View and Plan |
| Overall across the towers | 25.4–27.3 m | E, all four elevations agree |
| Ground floor | 0 → about 7.4 m (S1, S2) | E |
| Main floor | 7.4 → about 14.2 m | E |
| Roof terrace | about 14.2 m | E |
| Parapet merlons, tops | about 16.1–17.2 m | E, E2, E3, S2 |

- **Main floor halls:** timber-beamed ceilings **[O f17–f19, f40–f44; D UMN]**. The halls are
  tall: about 6.8 m clear in S1 and S2 **[E]**.
- **Ground floor:** three parallel bays separated by thick walls with arched doorways and
  free-standing wall piers. Several double doors open in the long faces **[D UMN plan]**. Some
  ground-floor rooms have an intermediate timber floor (mezzanine) **[O S1]**.
- **String courses** at the main-floor level and below the parapet **[O E1–E4, f04]**.

### 3.2 Corner towers

- **Four round towers**, one centred on each corner of the main block **[D plans; O]**.
- **Diameter:** about 4.8–5.4 m **[E]**. The towers are not identical: diameters differ by a
  few decimetres, and window patterns differ **[O E1–E4]**.
- **Heights:** a cylinder up to about 17.5 m with a small cornice, then a **slightly stilted
  dome** whose top is at about 20.3–21.6 m **[E E2, E3, S2]**.
- **Openings:** narrow slit and round-headed windows at several levels **[O f05, f08]**.
- **Stairs:** at least two towers hold spiral stairs **[D UMN plan]**.
- **Small domed turret:** an additional small one stands on the annex wall off one corner
  **[D plans; O E1, E2]**. It is context, not one of the four.

### 3.3 Tall square tower

- **Footprint:** about 6.5 × 7 m, rising from inside the main block at the corner between the
  E2 and E1 faces **[E Top View; consistent in E1–E4]**.
- **Height:** top of its merlons at about 27–29.6 m **[E]**.
- **Levels:** rooms at about 14.2–19.5 m and 19.5–24.8 m, then a crenellated terrace **[E S1,
  S2]**.
- **Inside:** it contains the stone stair, rising in flights from the ground floor **[O S2]**.
- **Outside:** timber balconies on two faces at two levels **[O E1, E2, f07]**, and a timber
  stair climbing its flank from the roof to the top **[O E3, E4, S1, model]**.
- **Merlons:** tall and narrow **[O f07, f11]**.

### 3.4 Roof and upper structures

- **Main roof:** a flat terrace behind the crenellated parapet. A raised strip crosses it, and
  a sunk strip with louvres runs along one side **[O Top View, model]**.
- **Raking wall:** a large sloping masonry plane rises from the roof towards the tall tower
  **[O E1, E3, S1, model]**. Its function is **[U]**; it is modelled as a lean-to masonry
  roof.
- **Rooftop chamber:** a barrel-vaulted chamber on the roof, its arched gable end facing E2,
  with a small dome nearby **[O E2, E4, Top View, model]**.
- **Battlements:** rectangular merlons with slightly rounded caps, about 0.6 m wide at about
  1.2 m pitch **[E E3, f16]**. Corner and tower merlons differ **[O]**.

### 3.5 Openings

- **Doors:** round-headed, set in dressings of the red/wine-coloured tuff **[D en; O f10,
  f60]**. Timber leaves **[O]**.
- **Arch dressings:** arches have voussoirs in alternating red tuff, with projecting **corbel
  blocks** at the springing **[O f10, f45, f59; D UMN drawing]**.
- **Main-floor windows:** tall round-headed openings, some with shutters **[O f04, f08, f09]**.
- **Small windows:** small arched windows in the walls and towers **[O]**.
- **Interior wall features:** plaster alcoves of keyhole outline **[D UMN drawing]**, and
  window recesses **[O f40–f45]**.

### 3.6 Balconies

All balcony timber is dark and weathered: plank floors on projecting beams, with plain
balustrades of posts and rails. There is no elaborate carving **[O f04, f08]**.

- **E2:** one long timber balcony across the main floor between the towers **[O f04, f15,
  E2]**.
- **E3:** small balconies under the three arched main-floor windows **[O E3, f16]**.
- **E1 and E2:** a few single-window balconies **[O]**.
- **Tall tower:** balconies at two levels **[O]**.

### 3.7 Entrance and stairs

- **Entrance stair:** a walled exterior stone stair on the E3 face. It rises about 7.4 m over
  about 13 m to a landing, passing through an arched gateway, then to the main-floor door
  **[O E3, S2, f16, f29, f52]**. This is the documented "entrance staircase" leading to the
  court room **[D UMN]**.
- **Inside:** the stone stair in the tall tower and spiral stairs in the corner towers
  **[D, O]**.
- **Ground floor:** doors on the E2 and E4 sides **[O]**.

### 3.8 Interior

| Floor (UMN naming) | Rooms (documented) | Placement in the model |
|---|---|---|
| Ground floor (0–7.4 m) | Not described; closed to the public | Three bays after the UMN plan **[D]**, plain plaster, stone floors, timber ceilings **[E]** |
| **Main floor** (7.4–14.2 m) | Court room → men's dining room, women's dining room with shared fireplace | Court room at the head of the entrance stair (E3 side) **[D sequence]**. The two dining rooms beyond it, as the halls of the plan **[E which hall is which]** |
| **Second floor** | Entertainment area, dressing room (fresco remains) | Tall tower level 1 (14.2–19.5 m) as the dressing room, and the rooftop chamber with the terrace as the entertainment area **[E mapping]** |
| **Third floor** | Bedroom, best views | Tall tower level 2 (19.5–24.8 m) **[E mapping; consistent with "best views"]** |

- **Main-floor finishes:** plastered walls, stone-flag floors (seen in the photos, although
  UMN mentions wood floors), and timber beam ceilings with close-set joists. Arched
  doorways have red tuff voussoirs and corbels **[O f17–f19, f40–f47, f58–f60]**.
- **Frescoes:** fresco remnants are shown only as faint painted bands in the dressing room.
  No figurative paintings are invented.

### 3.9 Setting (context only)

- **Ground:** open lawn of the Fasil Ghebbi, with cobbled paths **[O f14, f34]**.
- **Ruins round the castle:** the walled court of the entrance stair, low ruined annex walls
  and the lower annex wing on the E1 side, the small domed turret, the walled corridor
  leaving towards the SW, and the rectangular ruined structure on the E4 side **[D plans; O
  model]**. All are simplified.
- **Further off:** trees (Araucaria and conifers are prominent in the photos) and a stretch of
  enclosure wall.
- **Other palaces:** shown at most as distant simple masses, or omitted. They are future
  projects.

## 4. Implementation plan

The files follow the project pattern in `features/heritage/fasilides-castle/`, reusing the
engine: `Experience`, `WalkMap`, `MeshBatch`, the facade helpers, terrain, vegetation and
the hotspot UI.

1. **`dimensions.ts`**: every measurement in §3, in one place. The local frame has x along
   the E3/E1 faces and z along the E2/E4 faces; the site's sun is rotated to the real north.
2. **Materials** (engine additions, shared):
   - a **rubble-masonry** option for `createStoneMaterial`: irregular brown basalt stones in
     lime mortar, with weathering;
   - a red-tuff dressing material;
   - lime **plaster** with stains;
   - dark timber (the existing wood material).
3. **`keep.ts`**: the main block's walls as real-depth shells.
   - Openings with reveals; round-headed doors and windows with red voussoirs and corbels.
   - String courses; parapets with merlons from a merlon generator.
   - The main-floor and ground-floor slabs.
4. **`towers.ts`**: four corner towers, each with its own measured diameter and window set.
   - Lathe-profiled cornice and stilted dome; spiral stair cores.
   - The tall square tower with its floors, merlons, stone stair, timber balconies and
     flank stair.
5. **`roof.ts`**: the roof terrace, the raised strip and louvred strip, the raking wall and
   the barrel-vaulted rooftop chamber.
6. **`balconies.ts`**: beams, joists, planks, posts and rails for every balcony in §3.6, from
   one parametric generator.
7. **`stairs.ts`**: the walled entrance stair with its arched gateway and landing, and the
   interior stone stair, all walkable.
8. **`interior.ts`**:
   - **Main floor:** court room, men's dining room, women's dining room with fireplace.
   - **Second floor:** dressing room with faint fresco bands; the rooftop chamber and terrace
     as the entertainment area.
   - **Third floor:** the bedroom.
   - **Ground floor:** the bays.
   - **Finishes throughout:** timber ceilings, alcoves, window recesses.
   - `floorAt` and `insideAt`, for exposure.
9. **`environment.ts`**: lawn terrain, paths, ruined walls and annex, turret, trees, and a
   distant enclosure wall.
10. **`walk.ts`**: collision for all floors, walls with door gaps, stairs (exterior and
    interior), balconies (walkable where reachable) and parapets. The spawn is on the lawn
    before the entrance stair.
11. **`hotspots.ts`**: entries for:
    - entrance stair, facade, each tower, the tall tower, domes, battlements, balconies;
    - arched windows and tuff dressings, stonework;
    - court room, men's and women's dining rooms, entertainment area, dressing room and
      frescoes, bedroom, timber ceilings;
    - restoration history.

    Each entry carries [D]/[O]/[E] notes.
12. **`site.ts`** and the route `/explore/fasilides-castle`, with the views requested in the
    brief. The catalogue entry links to it.
13. **Validation:**
    - compare the model's screenshots with the Zamani elevations (same views, same scale)
      and correct;
    - run a scripted walk through every floor;
    - check the three church routes for regressions, and run the build.

## 5. Open points

1. **Which hall is which:** court room, men's and women's dining rooms are documented only in
   sequence. Their placement in the plan is estimated.
2. **Second and third floors:** the mapping of "second" and "third" floors onto the tall
   tower and rooftop chamber is an interpretation.
3. **Sloping wall:** the function of the raking masonry plane by the tall tower is unknown.
4. **Interiors not seen:** the corner towers' interiors and the ground-floor rooms are
   documented only by plan.

## 6. Build log (2026-12-23)

**Files**

- In `features/heritage/fasilides-castle/`: `dimensions.ts`, `ornament.ts` (arched openings
  with red-tuff voussoirs and corbels, merlons), `keep.ts`, `towers.ts`, `stairs.ts`,
  `balconies.ts`, `environment.ts`, `walk.ts`, `hotspots.ts` (17) and `site.ts` (17 views).
- `keep.ts` holds the main block: walls, parapets, partitions with doors and the shared
  fireplace, floors, and the timber-beamed ceilings.
- `towers.ts` holds the four round towers (with real window slits, lathe cornices and
  stilted domes), the tall tower (with its newel stair, dressing room, bedroom, terrace and
  timber flank stair), the barrel-vaulted rooftop chamber and the roof stair.
- The route `/explore/fasilides-castle` and `FasilidesCastleExplorer.tsx`. On the landing
  page, the Gondar section now links to the castle, and the footer lists it under
  "Available now".

**Engine**

- A `rubble` option for `createStoneMaterial`: irregular stones as cells of a 3D Voronoi
  pattern, in mortar. It works on walls, curved towers and domes; other materials are
  unaffected.

**Validation**

- **Browser:** compared with the Zamani drawings and model.
  - The balcony front (E2), the entrance front (E3), the north-east front (E4) and the
    aerial view (Top View) match in arrangement: the tall tower in the south-west, the
    vaulted chamber in the north-east, and the roof stair seen as the raking wall.
  - The long balcony was extended across the foot of the tall tower to match E2 and f04.
  - Interiors checked: the court room, the dining rooms with the shared fireplace, the
    staircase and the dressing room. No console errors.
- **Scripted walk** (the walker's collision rules run in Node). It reaches the entrance
  stair, gateway and court room, both dining rooms, the long balcony, the ground floor,
  both turns of the tower stair, the dressing room, the roof terrace, the roof stair, the
  bedroom and its balcony, and the rooftop chamber. 0 failures.
- **Problems found and fixed by the walk:**
  - stacked doors on two floors had sealed each other's gaps;
  - the stair door opened onto a 0.66 m step, so each turn now starts on a corner landing;
  - head clearance under the dressing-room floor;
  - the corner towers' collision intruded into the block;
  - a 10 cm gap between the tower and the partition.
- **Regression:** the three church routes render as before. `next build` passes with 6
  static routes. The castle's JavaScript build takes about 1.7 s.

**Not reconstructed**

- the tall tower's top terrace is shown but not walkable;
- the corner towers' interiors;
- the ground floor's mezzanines (S1);
- the louvred strip on the roof;
- other palaces of the compound.

## 7. Revision after the developer's review (2026-12-23)

**Sources:** the developer's screenshots of the Zamani 3D model (u00–u10, in
`references/fasilides-castle/`), compared with the reconstruction.

**Corrections**

- **Entrance stair:** rebuilt as the model shows it (u02, u03, u09).
  - A lower flight rises to an arched gate block with a rounded top.
  - A level passage runs through the gate, then an upper flight continues to the landing.
  - The side walls step up in stages and carry half-round copings.
  - A small flat-roofed annex with a door stands beside the upper flight, with a narrow side
    flight up to its roof.
- **North-east front (E4):** it has no tall windows high up. It has three tall doors at
  ground level, the outer two raised, with steps coming straight out from the wall
  (u01, u08). Steps inside lead down to the floor.
- **Rooftop chamber:** a long, narrow barrel vault on low walls, running in from the
  north-east parapet (u08–u10).
- **Balcony front (E2):** a curved gable crest at the middle of the parapet, with an arched
  opening onto a small roof-level balcony (u05, u08).
- **Tall tower:** an arched crown on its west parapet (u04, u05).
- **Doors and windows:**
  - shut timber leaves of warm brown planks in the tall windows;
  - open leaves in the doors;
  - pale stone pilaster frames with capitals round the tall openings (u03, u05).
- **Colour:**
  - the stone is warmer and lighter;
  - the mortar is quieter;
  - the string courses and copings are pale dressed stone.

**Verification**

- The scripted walk passes, including the gate passage, the annex roof, the raised doors
  and the crest balcony.
