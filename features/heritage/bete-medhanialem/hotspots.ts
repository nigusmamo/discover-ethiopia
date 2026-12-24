import type { HotspotContent, HotspotSource } from "../content";

/**
 * Hotspot content for Biete Medhane Alem ("House of the Saviour of the World").
 *
 * Statements come from the sources listed with each hotspot, or describe the
 * reconstruction itself (and then say what is estimated). The metric source is the plan
 * and façades in G. Simon, L'Éthiopie (1885), plates II–VI, in the public domain on
 * Wikimedia Commons; the overall dimensions are Miquel's (1959), read through the French
 * Wikipedia article.
 */

const FR_WIKI: HotspotSource = {
  label: "Wikipédia (fr) — Bete Medhane Alem (dimensions after A. Miquel, Annales d'Éthiopie 3, 1959)",
  url: "https://fr.wikipedia.org/wiki/Bete_Medhane_Alem",
};
const EN_WIKI: HotspotSource = {
  label: "Wikipedia — Biete Medhane Alem",
  url: "https://en.wikipedia.org/wiki/Biete_Medhane_Alem",
};
const UNESCO: HotspotSource = {
  label: "UNESCO World Heritage Centre — Rock-Hewn Churches, Lalibela",
  url: "https://whc.unesco.org/en/list/18/",
};
const SIMON_PLAN: HotspotSource = {
  label: "G. Simon, L'Éthiopie (1885), pl. II — plan of the church (Wikimedia Commons, public domain)",
  url: "https://commons.wikimedia.org/wiki/File:SIMON(1885)_p405_Plate_2_-_Plan_de_l%27%C3%A9glise_M%C3%A9din%C3%A9_Allem.jpg",
};
const SIMON_PIERS: HotspotSource = {
  label: "G. Simon, L'Éthiopie (1885), pl. III — piers and arches (Wikimedia Commons, public domain)",
  url: "https://commons.wikimedia.org/wiki/File:SIMON(1885)_p407_Plate_3_-_Piliers_et_arcs_de_l%27%C3%A9glise_M%C3%A9din%C3%A9_Allem.jpg",
};
const SIMON_EAST: HotspotSource = {
  label: "G. Simon, L'Éthiopie (1885), pl. IV — east façade (Wikimedia Commons, public domain)",
  url: "https://commons.wikimedia.org/wiki/File:SIMON(1885)_p409_Plate_4_-_Fa%C3%A7ade_est_de_l%27%C3%A9glise_M%C3%A9din%C3%A9_Allem.jpg",
};
const SIMON_SOUTH: HotspotSource = {
  label: "G. Simon, L'Éthiopie (1885), pl. V — south façade (Wikimedia Commons, public domain)",
  url: "https://commons.wikimedia.org/wiki/File:SIMON(1885)_p411_Plate_5_-_Fa%C3%A7ade_sud_de_l%27%C3%A9glise_M%C3%A9din%C3%A9_Allem..jpg",
};
const COMMONS: HotspotSource = {
  label: "Wikimedia Commons — photographs of Biete Medhani Alem",
  url: "https://commons.wikimedia.org/wiki/Category:Biete_Medhani_Alem",
};
const COMMONS_INTERIOR: HotspotSource = {
  label: "Wikimedia Commons — interior of Biete Medhani Alem",
  url: "https://commons.wikimedia.org/wiki/Category:Interior_of_Biete_Medhani_Alem",
};
const GRAVES_PHOTO: HotspotSource = {
  label: "Wikimedia Commons — Sailko, \"interno, tombe dei patriarchi\" (CC BY 3.0)",
  url: "https://commons.wikimedia.org/wiki/File:Lalibela,_chiesa_di_bete_medhane_alem,_interno,_tombe_dei_patriarchi.jpg",
};

export const HOTSPOTS: HotspotContent[] = [
  {
    id: "colonnade",
    title: "A church ringed by pillars",
    position: [1.65, 5.2, 11.2],
    kind: "documented",
    teaser: "34 rectangular pillars carry the roof's edge",
    body: [
      "Biete Medhane Alem is the largest of the Lalibela churches: about 34 by 24 metres and 11 metres high. It is surrounded by a colonnade of 34 rectangular pillars, a feature no other church here shares.",
      "Simon's 1885 plan draws the same 34: a small square pillar at each corner, six more along each end and nine along each side. Most of them stand in line with the rows of piers inside. The pillars rise from the podium to the frieze, which they carry, leaving a covered walk between them and the walls.",
      "Positions are scaled from Simon's plan; pillar sizes and the width of the walk are estimated.",
    ],
    sources: [FR_WIKI, SIMON_PLAN, COMMONS],
  },
  {
    id: "restored-pillars",
    title: "Fallen and rebuilt",
    position: [-11.7, 3.4, 11.1],
    kind: "documented",
    teaser: "In 1885 most of the south colonnade had fallen",
    body: [
      "Simon's view of the south façade, published in 1885, shows only the eastern end of the south colonnade standing, with blocks of fallen stone lying in the courtyard. Today the colonnade is complete, and many of its pillars show the joints of courses of dressed blocks: they have been rebuilt.",
      "The reconstruction shows the south pillars west of the east end as coursed masonry, to keep that difference visible. Exactly which pillars were rebuilt, when, and by whom is not recorded in the sources used; the others are shown as cut rock.",
    ],
    sources: [SIMON_SOUTH, COMMONS],
  },
  {
    id: "frieze",
    title: "Frieze of blind arches",
    position: [4.95, 9.55, 11.1],
    kind: "documented",
    teaser: "Round arches carved under the roof's edge",
    body: [
      "The colonnade carries a plain architrave. Above it runs a frieze of round blind arches, one between each pair of pillars, each framed by two concentric moulded rims that start on small square blocks at the springing. A band runs between the arches at the springing line, with framed rectangular panels above it. Square panels carved with a cross take the arches' place in the short bays at the corners, and a cornice in two steps closes the frieze. On the ends of the church the arches step up beneath the low gable.",
      "The arrangement follows Simon's east and south façades and close photographs of the frieze; sizes are estimated.",
    ],
    sources: [SIMON_EAST, SIMON_SOUTH, COMMONS],
  },
  {
    id: "corner",
    title: "Corners and tie-beams",
    position: [14.9, 5.1, -10.3],
    kind: "documented",
    teaser: "Stone beams tie the corner pillars to the wall",
    body: [
      "At each corner the pillars cluster: a small square pillar on the angle, with others close by on both faces. Horizontal stone beams at about mid-height tie the pillars nearest the corners back to the church's wall, as if imitating timber framing.",
      "The beams are drawn in Simon's east façade and seen in photographs; their height and size are estimated.",
    ],
    sources: [SIMON_EAST, COMMONS],
  },
  {
    id: "roof",
    title: "The two-slope roof",
    position: [0, 11.4, 0],
    kind: "documented",
    teaser: "A very low, sculpted roof over the whole block",
    body: [
      "The church is covered by a sculpted two-slope roof. It is very low: the ridge runs east to west only about a metre above the eaves, so from the courtyard the roof is barely visible behind the frieze.",
      "Photographs from the rim show its surface rising to a rounded crest, its rock flaked away in shallow layered terraces and crossed by cracks, paler and greyer than the walls. A raised, dressed kerb runs along the gable ends. The profile and the pattern of erosion are estimated from those photographs, not measured.",
    ],
    sources: [FR_WIKI, SIMON_EAST, COMMONS],
  },
  {
    id: "west-door",
    title: "The west door",
    position: [-14.5, 3.2, 0],
    kind: "documented",
    teaser: "One of three doors, west, north and south",
    body: [
      "The church is entered by three doors, to the west, north and south, as Christian ritual prescribes. Simon's plan puts the west door in the middle of the west wall, and the two side doors near the west end of the long walls. Each is 1.20 metres wide.",
      "Photographs show the doorways with round heads wider than the shafts beneath them, stepping out at the shoulders, set in a raised frame. Their height is estimated from photographs. The podium steps in front of the doors are also estimated.",
    ],
    sources: [FR_WIKI, SIMON_PLAN, COMMONS],
  },
  {
    id: "windows",
    title: "Windows in two tiers",
    position: [1.65, 3.9, 9.8],
    kind: "documented",
    teaser: "Cross-pierced grilles below, round-headed lights above",
    body: [
      "Each bay of the long walls has two windows. Below is a square window filled with a stone grille pierced by a cross and four small lights, under a frame whose corner blocks project like the ends of timber beams (often called \"monkey heads\"). Above is a round-headed window. Two small square holes sit beneath each lower window. Two string courses divide the wall.",
      "Positions follow Simon's south façade and photographs; sizes are estimated.",
    ],
    sources: [SIMON_SOUTH, COMMONS],
  },
  {
    id: "east-windows",
    title: "The east end",
    position: [14.45, 4.3, 3.35],
    kind: "documented",
    teaser: "Twin lights over fretted panels",
    body: [
      "On the east end, the windows of the lower tier are pairs of round-headed lights over panels carved with crosses or a stepped fret, drawn in detail by Simon. Round-headed windows open above them, two side by side in the middle.",
      "The fret pattern here is simplified, and the window sizes are estimated.",
    ],
    sources: [SIMON_EAST, COMMONS],
  },
  {
    id: "aisles",
    title: "Five aisles, 28 pillars",
    position: [-1.65, 3.6, 3.35],
    kind: "documented",
    teaser: "A basilican plan unique in Ethiopia",
    body: [
      "Inside, four rows of seven square pillars divide the church into five aisles and eight bays, on a basilican plan oriented east–west. The five aisles are unique in Ethiopia.",
      "Simon's plan gives the pillars as 1.10 metres square with 2.20 metres between them, and the interior as 26 by 16.70 metres, inside walls 1.20 metres thick. The interior has no paintings.",
    ],
    sources: [FR_WIKI, SIMON_PLAN],
  },
  {
    id: "arches",
    title: "Capitals and round arches",
    position: [3.3, 5.9, -3.35],
    kind: "documented",
    teaser: "Arches spring both along and across the church",
    body: [
      "The pillars rise to moulded capitals, from which round arches spring in both directions, along the aisles and across them, as Simon's drawing of the piers and arches shows. Flat ceilings close the bays above the arches.",
      "The height of the capitals and of the ceilings is estimated from photographs.",
    ],
    sources: [FR_WIKI, SIMON_PIERS, COMMONS_INTERIOR],
  },
  {
    id: "vault",
    title: "The middle aisle",
    position: [0, 8.1, 0],
    kind: "documented",
    teaser: "A round vault rises over the central aisle",
    body: [
      "The middle aisle is no wider than the others, but it rises higher, to a round vault running the length of the church. Photographs looking up the middle aisle show transverse arches beneath it.",
      "The vault's height is estimated. Whether a row of high windows lights it has not been established, so none is modelled.",
    ],
    sources: [COMMONS_INTERIOR],
  },
  {
    id: "narthex",
    title: "Screens at capital height",
    position: [-9.9, 4.7, 4.2],
    kind: "documented",
    teaser: "Low walls close a narthex at the west end",
    body: [
      "Simon's plan shows low walls rising to the height of the capitals (\"mur à hauteur des chapiteaux\"). One crosses the church on the westernmost row of pillars, closing off a narthex. Another crosses it in front of the sanctuary. Each has a central door 1.20 metres wide.",
      "The screens' thickness and the height of their doors are estimated.",
    ],
    sources: [SIMON_PLAN],
  },
  {
    id: "sanctuary",
    title: "Sanctuary and sacristies",
    position: [6.6, 4.7, 2.4],
    kind: "documented",
    teaser: "The main altar, with a sacristy on each side",
    body: [
      "The east end, about six metres deep, holds the main altar (\"le Maître Autel\" on Simon's plan). It is flanked by two sacristies 2.70 by 6.00 metres, behind walls on the outer rows of pillars.",
      "A curtain hangs in the sanctuary door, as photographs show. The altar is not modelled, and the doors into the sacristies are placed by estimate.",
    ],
    sources: [SIMON_PLAN, COMMONS_INTERIOR],
  },
  {
    id: "graves",
    title: "Graves in the floor",
    position: [-2.95, 1.5, 6.95],
    kind: "documented",
    teaser: "Three empty graves cut in the rock",
    body: [
      "Three rectangular graves are cut into the church floor. A photograph on Wikimedia Commons is captioned \"tombs of the patriarchs\" (tombe dei patriarchi).",
      "The reconstruction does not know where in the plan they lie: they are placed in the south aisle by estimate.",
    ],
    sources: [GRAVES_PHOTO, COMMONS_INTERIOR],
  },
  {
    id: "lalibela-cross",
    title: "Home of the Lalibela Cross",
    position: [9.8, 2.6, 0],
    kind: "documented",
    teaser: "The church keeps the Lalibela Cross",
    body: [
      "Biete Medhane Alem is home to the Lalibela Cross.",
      "The sources used here say no more about it, and the reconstruction does not show where it is kept inside the church.",
    ],
    sources: [EN_WIKI],
  },
  {
    id: "zion",
    title: "A copy of St Mary of Zion?",
    position: [-14.6, 9.3, -6.8],
    kind: "interpretation",
    teaser: "Held to reproduce Aksum's ancient cathedral",
    body: [
      "The church is presented as a reproduction of St Mary of Zion, the ancient cathedral of Aksum, destroyed in 1535 by the armies of Ahmad ibn Ibrahim al-Ghazi. Since that cathedral is gone, the comparison cannot be checked directly.",
      "Biete Medhane Alem was cut in the Zagwe period. The French article dates the work to the 12th and 13th centuries.",
    ],
    sources: [FR_WIKI, EN_WIKI],
  },
  {
    id: "courtyard",
    title: "The excavated courtyard",
    position: [-20, 3.2, 6],
    kind: "documented",
    teaser: "15,000 cubic metres of rock cut away round it",
    body: [
      "The church stands free in a rectangular courtyard cut into the tuff. To make it, about 15,000 cubic metres of rock were removed from the courtyard and 10,000 from the interior. The church sits on a stepped podium, the frame of Simon's plan.",
      "Biete Medhane Alem belongs to the northern group of churches, with Biete Maryam close by. The size of the courtyard, the depth of the podium and the narrow trench leaving to the east are estimated from photographs.",
    ],
    sources: [FR_WIKI, UNESCO, SIMON_PLAN],
  },
  {
    id: "shelter",
    title: "The modern shelter",
    position: [17.5, 3, 14.6],
    kind: "documented",
    teaser: "A suspended roof now protects the church",
    body: [
      "The church is now protected by a suspended roof: a broad membrane on steel frames, carried by raking clusters of steel tubes that stand in the courtyard. It is a modern conservation structure, not part of the medieval church.",
      "It is hidden by default; use \"Show modern shelter\" to see it. Its size and form are approximated from photographs, and the reconstruction does not state when it was built.",
    ],
    sources: [FR_WIKI, COMMONS],
  },
];
