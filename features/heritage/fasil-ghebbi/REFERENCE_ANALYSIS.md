# Fasil Ghebbi — the royal enclosure at Gondar

Reconstruction of the whole enclosure at `/explore/fasil-ghebbi`. Fasilides' castle is the
detailed reconstruction of `features/heritage/fasilides-castle/`, reused unchanged; the
other buildings are new, and less detailed.

## 1. Sources

- **Plan:** the plan of the enclosure on Hebrew Wikipedia ("פאסיל גמב"; image
  "FasilGibiPlan-HE.jpg", 700 × 887 px). It has a 100 m scale bar (2.4 px/m) and a north
  arrow. Its numbering matches the bird's-eye drawing after Monti della Corte, *I Castelli
  di Gondar* (1938), on Commons as "FasilGibiMetNu.jpg" (CC0); the key comes from the Hebrew
  article.
  - **Check of scale and direction:** on the plan, Fasilides' castle measures about 21–24 m
    a side, and its sides run at about −32° and +58° from east. This agrees with the castle's
    Zamani measurements and with its frame, which is turned 30° from north. The walled
    corridor running south from the castle ends at the Awaj Mangaria tower (key 3), as the
    castle model's corridor does.
- **Texts:** English, German and Hebrew Wikipedia (positions, dates, the wall and gates).
- **Photographs:** 38 Commons photographs (g01–g38). See `references/fasil-ghebbi/SOURCES.md`.
- **Not used:**
  - The Zamani GIS layout and panorama tour were not read in detail, because the browser
    extension was unreliable.
  - No drone photographs other than those on Commons were used.

## 2. Placement

`layout.ts` keeps every building's plan coordinates in pixels and converts them to the
scene. Positions are good to a few metres; sizes are scaled from the plan (estimated).

| Key | Building | Source of form |
|---|---|---|
| 2 | Water reservoir | plan; low ruin (estimated) |
| 3 | Awaj Mangaria tower | plan; domed round tower (estimated) |
| 4 | Palace of Iyasu I | g02–g08 |
| 5 | Small castle of Fasilides | plan; ruin (estimated) |
| 6 | Hall of Dawit III | en; g09–g11 |
| 7 | Pool | plan |
| 8 | Chancellery of Yohannes I | g23–g27 |
| 9 | Library of Yohannes I | g18–g22 |
| 10, 15, 16 | Churches | plan; round churches under conical roofs (simplified) |
| 11 | Stables | g15; plan |
| 12 | Banqueting hall of Bakaffa | g12–g17 |
| 13, 14, 17 | House of the Lions, Wedding House, cavalry commander's house | plan (estimated) |
| 18 | Castle of Mentewab | g28–g31 |
| — | Octagonal structure, entrance hall with standing arch | plan; g18, g22 |

The curtain wall follows the plan's outline, with its twelve gates. Its height (5 m) and the
gateways' form are estimated.

## 3. Level of detail

- **The other buildings** are built with a shared kit (`kit.ts`):
  - rubble walls with round-headed openings dressed in red tuff;
  - parapets with merlons, or the library's pierced parapet;
  - round and square towers, domes, round churches.
- **What is estimated:** heights, opening counts and placements are estimated from the
  photographs.
- **Not modelled:** interiors (roofless ruins are open shells).
- **Collision:** visitors walk round the buildings. Only Fasilides' castle can be entered.

## 4. Phase 2: the renewed compound, inside the walls (2026-12-25)

The aim is the enclosure as it is after its restoration: the lawns, the walkways and the
trees inside the curtain wall. The town outside is not part of this work.

### 4.1 Sources

- **Drone footage by Alen Tkalcec on Motion Array.** I studied the public previews
  (426 × 225 px, watermarked) frame by frame in the browser. Nothing was downloaded.
  - **3768946** "Aerial panorama of Fasil Ghebbi fortress":
    - 0:00–0:23, every 2–3 s;
    - an oblique view from the west.
  - **3768944** "Drone over historic Fasil Ghebbi fortress":
    - 0:01, 0:16 and 0:21;
    - at 0:21, a close oblique view from the east over Iyasu's palace.
  - **3768951** "Fasil Ghebbi fortress complex … aerial view":
    - 0:01 and 0:09;
    - nearly top-down over the castles, the library and the terraces.
- **Not reached:** the ENA, Fana, GCS, Beaeka and Zamani pages, and the YouTube video. The
  fetch tool's domain check refused them. No fact about the restoration (date, area,
  materials, lighting) is used from them or stated in a hotspot.
- **Not dated:** the footage has no recording date. Iyasu's palace is still under scaffolding
  and blue sheeting in it.

### 4.2 What the footage shows inside the walls

- **Lawns:** mown, bright green, over almost the whole compound, continuing under the
  trees. There are no bare earth paths in the open.
- **Walkways:**
  - pale beige paving, about 2.5–3.5 m wide, judged against the buildings;
  - gently curving, not straight;
  - joining the buildings:
    - castle → library → chancellery, in an S-bend;
    - library → north-east, across terraced lawns;
    - chancellery → west, past the round church;
    - castle → south, towards the gates;
    - a walk along the inside of the east wall.
- **Trees:**
  - big broad-leaved shade trees, with crowns about 8–14 m across;
  - in a dense band along the inside of the wall, and in groves round an open central lawn;
  - the central lawn (between the castle, the library, the chancellery and Iyasu's
    palace) carries almost no trees;
  - a few jacarandas in purple flower by the east wall;
  - few eucalyptus inside the walls.
- **Terraces:** low, pale retaining walls step the lawns down between the library, Iyasu's
  palace and the northern halls. Not modelled yet (§4.4).

### 4.3 What is built

- **`landscape.ts`: the walkways.**
  - Six walkways, kept in plan pixels like `layout.ts`. Each one lists the frames it was
    read from.
  - They are drawn as a ribbon of pale stone a few centimetres above the lawn, with sunken
    edges so nothing floats.
  - Every walkway was checked against every solid in the scene: the castle, its walled
    court and corridor, the buildings, the curtain wall and the gate piers. None clashes.
  - The two walks that lead to gates stop at the inner threshold. The gateways are walked
    through on the ground.
  - `OPEN_LAWN` is the outline of the open central lawn.
- **`environment.ts`: lawn and trees.**
  - The inside is now even lawn green, with faint wear and a few thin patches. The old
    noise-made earth "paths" are gone.
  - Mown grass tufts cover the lawns but not the paving.
  - Trees:
    - a band along the wall;
    - 26 groves of 3–7 trees, outside the open lawn;
    - kinds: mostly round-crowned shade trees, some spreading trees, a few eucalyptus
      and jacarandas;
    - none on a walkway.
  - Shrubs grow only in the band by the wall.
  - Outside the walls: the ground and a few trees, as before.
- **Engine:** new tree kinds `roundCrownTreeGeometry` and `eucalyptusGeometry` in
  engine/environment/vegetation.ts. Existing kinds are unchanged.
- **Views:**
  - "Drone orbit": the engine's new `orbit` option, so the camera keeps circling.
  - "From the south-west".
  - "Plan view": north at the top.
  - "Gardens from the east": roughly the camera of 3768944 @0:21, for comparison.

### 4.4 Differences and open points

1. **East walk:** the footage seems to show a walk past the round lawn east of the castle.
   As placed here, the castle's walled court and corridor, the entrance hall, the reservoir
   and the round lawn leave no room for it. The east walk therefore runs round the north of
   Iyasu's palace instead.
2. **Routes are approximate:** they are read from oblique, low-resolution frames, so they
   are good to a few metres. Higher-resolution frames, or a site plan of the new
   landscaping, would let them be traced exactly.
3. **Terraces:** the retaining walls and level changes between the library, Iyasu's palace
   and the northern halls are not modelled. The ground here is one gentle slope.
4. **Restored surfaces:** the castle and the library look much paler in the footage
   (lime-rendered or cleaned) than the rubble materials used here. Not changed yet.
5. **Visitor features:** none were clear enough at this resolution to place (lighting,
   signs, benches).

## 5. The restored compound in detail (2026-12-25)

### 5.1 Sources

- **Photographs of the renewed compound:** 23 photographs supplied by the developer in
  `references/fasiledes-detail/` (two more files there are exact duplicates).
  - They are not in the repository; `references/` is ignored.
  - Not all of them are dated or credited. Two older aerials (410dd…, 079be…) show the
    compound before the restoration and help with the old walls and arches.
- **Drone footage:** the clips of §4.

### 5.2 What the photographs show

- **Walks:**
  - crazy paving: irregular flagstones in warm sandy, pink and orange tones, with grey
    joints;
  - 3–4.5 m wide, curving, laid straight into the lawn ((10)–(13));
  - short square black bollard lights along them ((7)–(12)).
- **The approach to the castle** (worqamba-tours, gondar-1, (2), (4), (5), (14), images.jpeg):
  - At the foot of the entrance stair is a court of large pale slabs crossed by darker
    stone bands.
  - The court is walled on its north and east sides by low limewashed walls (worqamba-tours).
    Its north wall has a rectangular gateway under a dark timber lintel, opening onto the
    walk to the library. The slab paving runs on outside the east wall, between that wall
    and the castle.
  - On the court's west side, the following run *across* the stair's axis, out to the
    west-south-west:
    1. a free-standing round arch;
    2. a passage between low limewashed walls with half-round copings;
    3. two square gate piers.
  - Drone views from the west-south-west look straight down the passage, with the
    castle's balcony front beside it. The view from the castle roof (079be95d…) sees the
    arch edge-on.
  - (An earlier reading put arch and passage *along* the axis; the photographs above
    disprove it.)
- **The walled range by the library** (079be95d…, 410dd664…, worqamba-tours (1), (13),
  images.jpeg):
  - a long, narrow range from beside the library towards the castle's north-east corner,
    with a tower at each end;
  - restored, it is rendered white (worqamba-tours (1), (13)):
    - its top is a dark-paved walkway between parapets, rising towards the castle, with
      steps up to a door in the end tower;
    - the tower against the library has plain round-topped merlons;
  - its name is not identified, and it is not on the plan's key.
- **Lawns:**
  - mown, with faint mower stripes from the air ((16), gondar-1);
  - stepping stones across them ((7), (16));
  - a round crazy-paved terrace before the castle's long-balcony (west) front ((13));
  - a bed of tall ornamental grass with yellow flowers beside a walk ((12)).
- **Buildings, restored:**
  - Rubble walls repointed in pale lime; grey-beige from close, cream from the air.
  - Domes and rendered walls limewashed off-white (gondar-1, (3), (6), (11), (13), (17)).
  - The library: limewashed, with its pierced parapet in red-brown tuff ((11)).
  - The chancellery ((8)–(10)), identified by its two great arches and tower (g23):
    - tall timber doors in the arches;
    - a timber balcony with balusters across the front;
    - a round turret with a dome.
  - Iyasu's palace (worqamba-tours): its end tower capped with a dome, and a domed
    round turret.
  - The curtain wall restored ((2)).

### 5.3 What is built

- **`approach.ts`:** the approach, in the castle frame.
  - The court: x −9.7…1.6, z −33.5…−25.6.
    - Its north wall runs at z −31.45…−30.55, from x −9.7 to −2.0. The lintel gateway is
      at x −6.3…−2.8 and 2.6 m high.
    - Its east wall runs at x −2.9…−2.0, z −30.55…−25.6.
  - The arch: at x −10.4, 6.2 m high, with a 3.4 m opening.
  - The passage, on z = −28.8: x −30.2…−11.1, 4.3 m clear, with 1.1 m walls.
  - The piers: at x −31.0, 3 m high.
  - All of it is solid for walking. A scripted walk (19 waypoints) has no failures: from
    the stair through the court, out through the gateway onto the main walk, and through
    the arch, the passage and the piers.
- **`gallery.ts`:** the walled range along x = 14.2, in the castle frame.
  - The library tower: z −70.4…−64.8, against the library's outside stair, so there is
    no unwalkable slot.
  - The range: 5.0 m walls. Its top is a dark-paved walkway rising from 3.3 to 3.7 m,
    with 6 steps up to 4.6 m and the end tower's upper door.
  - The end tower: z −34.2…−29.0, 7.6 m high. The library tower is 8.2 m high, with
    round merlons.
  - Line, tower sizes and heights are estimated.
  - The low walls joining the end tower to the castle are not modelled.
- **`landscape.ts`:**
  - The walks in crazy paving, from the existing stone shader's rubble pattern laid on
    the ground:
    - the main walk, 4 m wide, from the court's north edge along the stair's axis past
      the library to the chancellery;
    - the library walk, round the north of the library and the range's tower;
    - a walk from the outer gate piers curving round the castle's corner to the round
      terrace;
    - the others 3–3.2 m.
  - The round terrace.
  - Stepping stones by the chancellery (placement estimated).
  - The grass bed (placement estimated).
  - The bollards, in a layer of their own ("path lights") that can be hidden, as modern
    equipment.
- **`environment.ts`:** mower stripes on the lawn, and denser short grass within 7 m of
  the walks.
- **`buildings.ts` and `kit.ts`:**
  - the chancellery's doors, balcony and turret;
  - Iyasu's dome and turret;
  - the library's lattice parapet in tuff.
- **`hotspots.ts`:** two new hotspots, with the same caveats as above:
  - the walled range;
  - the renewed grounds, which are named as modern works.
- **`site.ts`:** the restored materials, for this scene only. The castle's own scene
  (`/explore/fasilides-castle`) keeps its weathered look.
- **Engine:** an opt-in `slabs` pattern for up-facing stone surfaces (engine/materials/
  stone.ts), used by the court and the passage.
- **Collision check:** every walk was checked against every solid. None clashes.

### 5.4 Differences and open points

1. **The east walk** runs round the north of Iyasu's palace, not past the round lawn east
   of the castle (§4.4).
2. **The walled range:** its name and the walls joining it to the castle are open (see
   above).
3. **Level changes are not modelled:**
   - the photographs show the approach passage stepping down, and lawns terraced behind
     low curved retaining walls with rounded tops ((12), worqamba);
   - here the ground is one gentle slope, so there are no steps or retaining walls yet.
4. **Positions estimated:** the stepping-stone trail and the grass bed are placed where
   the photographs suggest, not measured.
5. **Not built yet:**
   - flowering shrubs and the narrow cypresses seen in a few photographs;
   - the low limewashed wall fragments in the lawns (gondar-1, (5));
   - signs.
6. **Iyasu's palace:** in the drone footage it is still under scaffolding, and in one
   photograph it is restored. The scene shows it restored.
