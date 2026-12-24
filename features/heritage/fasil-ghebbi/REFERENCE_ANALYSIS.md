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
