import type { HotspotContent, HotspotSource } from "../content";

/**
 * Hotspot content for Bete Maryam (Biete Maryam, "House of Mary").
 *
 * Statements come from the sources listed with each hotspot, or describe the
 * reconstruction itself (and then say what is estimated). The detailed architectural
 * account is Popovich (1971), read here through the French Wikipedia article that
 * summarises it; the original could not be reached during research. Figural
 * paintings are named where documented but are not reproduced.
 */

const FR_WIKI: HotspotSource = {
  label: "Wikipédia (fr) — Bete Maryam (after Popovich 1971 and Kassaye 1995)",
  url: "https://fr.wikipedia.org/wiki/Bete_Maryam",
};
const UNESCO: HotspotSource = {
  label: "UNESCO World Heritage Centre — Rock-Hewn Churches, Lalibela",
  url: "https://whc.unesco.org/en/list/18/",
};
const WIKI_SITE: HotspotSource = {
  label: "Wikipedia — Rock-Hewn Churches, Lalibela",
  url: "https://en.wikipedia.org/wiki/Rock-Hewn_Churches,_Lalibela",
};
const COMMONS: HotspotSource = {
  label: "Wikimedia Commons — photographs of Biete Mariam",
  url: "https://commons.wikimedia.org/wiki/Category:Biete_Mariam",
};
const ZAMANI: HotspotSource = {
  label: "Zamani Project (University of Cape Town) — Bet Mariam laser scan (Sketchfab, viewed only)",
  url: "https://sketchfab.com/3d-models/bet-mariam-rock-hewn-church-lalibela-38311b38916143b4b8dca776a065c6a8",
};
const MET: HotspotSource = {
  label: "The Metropolitan Museum of Art — The Rock-hewn Churches of Lalibela (essay)",
  url: "https://www.metmuseum.org/toah/hd/lali/hd_lali.htm",
};
const BRILLIANT_CHURCHES: HotspotSource = {
  label: "Brilliant Ethiopia — The churches of Lalibela (tour operator)",
  url: "https://brilliant-ethiopia.com/regions/lalibela/churches",
};
const ROUGH_GUIDES: HotspotSource = {
  label: "Rough Guides — Lalibela, the northwest cluster",
  url: "https://www.roughguides.com/destinations/africa/ethiopia/lalibela-around/lalibela/lalibela-church-complex/the-northwest-cluster/",
};
const NILE_POST: HotspotSource = {
  label: "Nile Post — Lalibela, the city of Ethiopia's rock-cut churches (2018)",
  url: "https://nilepost.co.ug/2018/02/17/lalibella-the-city-of-ethiopias-rock-cut-churches-fertility-pools/",
};
const TUNNEL_PHOTO: HotspotSource = {
  label: "Wikimedia Commons — Tunnel linking Bet Medhane Alem with Bet Maryam (MarcD., CC BY-SA 3.0)",
  url: "https://commons.wikimedia.org/wiki/File:Tunnel_linking_Bet_Medhane_Alem_with_Bet_Maryam,_Lalibela_-_panoramio.jpg",
};
const COMMONS_INTERIOR: HotspotSource = {
  label: "Wikimedia Commons — interior of Biete Mariam, incl. G. Simon, L'Éthiopie (1885), plates 7–11",
  url: "https://commons.wikimedia.org/wiki/Category:Interior_of_Biete_Mariam",
};

export const HOTSPOTS: HotspotContent[] = [
  {
    id: "west-entrance",
    title: "The west porch and main door",
    position: [-10.8, 3.4, 0],
    kind: "documented",
    teaser: "The largest of three porches, before the main door",
    body: [
      "Bete Maryam is entered through three low porches, which project to the west, north and south. The west porch, in front of the main façade, is larger and more developed than the other two.",
      "Its front opens in two tall round arches on a square pier, each with a raised band springing from impost blocks; timber gate leaves hang in the arches. Unlike the church, which is cut from a single block of rock, the porch walls are built of dressed blocks with visible joints: they have been rebuilt or restored. The reconstruction shows them as masonry to keep that difference visible. When the work was done, and how much of the original form survives, is not recorded in the sources used.",
      "Behind the porch is the main door, in a frame whose corner blocks project like the ends of timber beams. Proportions follow the Zamani Project's laser scan.",
    ],
    sources: [FR_WIKI, ZAMANI, COMMONS],
  },
  {
    id: "relief",
    title: "Two horsemen and a dragon",
    position: [-7.62, 5.95, 0],
    kind: "documented",
    teaser: "A rare animated relief, now badly worn",
    body: [
      "Above the west entrance, a shallow relief shows two riders on horseback, their lances lowered against a dragon. Animated sculpture is rare in Ethiopian sanctuaries, as in the Christian East generally, which makes this panel exceptional.",
      "UNESCO notes that the sculptures and bas-reliefs at the entrance of Biete Maryam have been severely damaged and that their original features are hardly recognisable.",
      "The riders are often identified as Saints George and Mercurius; that identification is a reading of the image, not an inscription. The reconstruction keeps the carving worn and broken rather than restoring it.",
    ],
    sources: [FR_WIKI, UNESCO, COMMONS],
  },
  {
    id: "windows",
    title: "Windows of carved lattice",
    position: [0.15, 3.0, 5.42],
    kind: "documented",
    teaser: "Hooked crosses, saltires and 'monkey heads'",
    body: [
      "The windows of the lower zone sit in frames whose corners carry projecting blocks, imitating the beam ends of Aksumite buildings in timber and stone. They are known as 'monkey heads'.",
      "The openings are filled with stone lattices on a cross pattern. Photographs show several kinds: the hooked cross (an ancient cross form, also called the swastika), the saltire or X, plain Greek crosses cut straight through the wall, and a cross framed by a stepped fret.",
      "In the reconstruction the kinds of window follow the photographs; their exact positions and spacing are estimated.",
    ],
    sources: [FR_WIKI, COMMONS],
  },
  {
    id: "cornices",
    title: "Three cornices and a gabled roof",
    position: [4.5, 7.15, 5.42],
    kind: "documented",
    teaser: "A plain exterior, banded and roofed in stone",
    body: [
      "The outer walls are articulated by three horizontal cornices and pierced by windows. The roof has two slopes, ending in low gables at the west and east.",
      "Published plans give the church as about 15 by 11 metres, or 15.6 by 9.2 metres, and 9 to over 10 metres high. The reconstruction is 15 by 10.6 metres, the width taken from the proportions of the Zamani Project's laser scan.",
      "Under the roof, on the uppermost of three levels, rooms hold the church's oldest treasures; only priests may enter them. They are not part of the reconstruction.",
    ],
    sources: [FR_WIKI],
  },
  {
    id: "side-entrances",
    title: "The north and south porches",
    position: [-2.0, 3.2, 8.15],
    kind: "documented",
    teaser: "Two porches a third of the way along",
    body: [
      "Besides the west porch, porches project from the north and south sides, about a third of the way along from the west end. Like the west porch they are built of dressed blocks, with two arches in front and two small arched windows high in each side wall.",
      "Their positions and proportions follow the Zamani Project's laser scan; in the reconstruction their doors open into the third bay of the side aisles.",
    ],
    sources: [FR_WIKI, ZAMANI, COMMONS],
  },
  {
    id: "east-windows",
    title: "The windows of the east end",
    position: [7.65, 5.9, 0],
    kind: "interpretation",
    teaser: "Seven windows, perhaps for the Trinity",
    body: [
      "Because the apses are cut into the thickness of the wall, the east end is flat outside. To make up for it, it has more windows than the other façades.",
      "Originally there seem to have been seven: three elaborate windows in the lower zone, three plain rectangles above, and one with a carved cross in the middle zone, on the central line. The openings lit the main apse and, it has been suggested, symbolised the Trinity. Two more were cut later, as they break the line of the original cornice.",
      "Which of the openings visible today are the later ones is estimated in the reconstruction.",
    ],
    sources: [FR_WIKI, COMMONS],
  },
  {
    id: "piers",
    title: "Twelve supports",
    position: [-1.1, 2.2, 1.85],
    kind: "documented",
    teaser: "A small basilica in three aisles",
    body: [
      "Inside, Bete Maryam is a small basilica in three aisles. On each side five rectangular piers separate the nave from the aisles, and two more stand in the sanctuary: twelve supports in all carry the ceiling.",
      "The piers are joined by round arches, forming an arcade that carries the flat ceiling. The whole interior was cut from the rock, not built.",
    ],
    sources: [FR_WIKI],
  },
  {
    id: "veiled-pillar",
    title: "The veiled pillar",
    position: [4.3, 2.4, -1.85],
    kind: "tradition",
    teaser: "A pillar that is never uncovered",
    body: [
      "One of the sanctuary pillars is permanently veiled. Tradition explains that, of two columns, one shows the past history of humanity, while the veiled one shows the future, known only to God.",
      "A central pillar is also said to represent Jacob's Ladder; it is described as carved on its four sides with symbols and texts in Ge'ez, Hebrew and Arabic.",
      "The sources do not make clear which pillar is which. The reconstruction veils the northern sanctuary pier; that choice is estimated.",
    ],
    sources: [FR_WIKI, COMMONS_INTERIOR],
  },
  {
    id: "capitals",
    title: "Capitals with rolled brackets",
    position: [0.7, 3.4, -1.85],
    kind: "documented",
    teaser: "Stylised volutes, carved and painted",
    body: [
      "The piers carry capitals in the form of rectangular blocks with simplified volutes, which have been compared to Ionic capitals. All are covered with geometric motifs and crosses in relief.",
      "Photographs show the carving painted, in ochre, red and green, with the rolled brackets projecting towards the arches.",
    ],
    sources: [FR_WIKI, COMMONS_INTERIOR],
  },
  {
    id: "painted-arches",
    title: "Painted arches and the meander frieze",
    position: [-2.0, 3.9, -1.85],
    kind: "documented",
    teaser: "Reds, yellows and greens on carved stone",
    body: [
      "The undersides of the arches that link the piers are carved and then painted. Reds, yellows and greens predominate. Above the nave arcade runs a frieze recalling a meander.",
      "The geometric vocabulary includes the six-pointed star, the Greek meander or labyrinth in many variations, a 'cloud' motif, and the cross. Several arches were drawn in colour in Simon's account of Lalibela, published in 1885.",
      "The painted surfaces in the reconstruction are procedural patterns in that vocabulary, aged and faded. They are not copies of individual paintings.",
    ],
    sources: [FR_WIKI, COMMONS_INTERIOR],
  },
  {
    id: "ceiling",
    title: "A flat ceiling painted as coffers",
    position: [0.2, 7.3, 0],
    kind: "documented",
    teaser: "Crosses, roundels and chevrons overhead",
    body: [
      "The ceiling is flat and painted to imitate coffers. Photographs show bays divided by red cross bands, with roundels of concentric rings and rosettes, and borders of chevrons. Simon's drawing of 1885 shows a bay crossed by chevron bands, with chequered squares and rosettes.",
      "The interior is said to be painted from floor to ceiling, with figural scenes too: the sun and moon as faces, animals such as doves, peacocks, zebu and camels, and scenes including the Annunciation to Zacharias, the Visitation, and the meal in the house of Simon. Those are not reproduced here: the reconstruction shows only geometric ornament rather than invent images.",
    ],
    sources: [FR_WIKI, COMMONS_INTERIOR, WIKI_SITE],
  },
  {
    id: "apses",
    title: "Three apses in the east wall",
    position: [5.6, 2.4, 0],
    kind: "documented",
    teaser: "Cut into the wall, invisible from outside",
    body: [
      "The main apse and two smaller lateral apses are semicircular in plan inside, but they are cut into the thickness of the east wall so that nothing projects outside: the east end is flat. Precedents for this arrangement are found in Egypt and especially in Syria, where it was well known by the 6th century.",
      "In the reconstruction the sanctuary in front of the apses is raised one step and separated from the nave by an arcade. The height of the step and the apses' exact sizes are estimated.",
    ],
    sources: [FR_WIKI],
  },
  {
    id: "gallery",
    title: "Galleries above the aisles",
    position: [-0.2, 5.85, 1.85],
    kind: "documented",
    teaser: "Openings that look like windows but admit no light",
    body: [
      "Small galleries run above the side aisles; the nave does not rise higher than them. From the galleries, openings look into the nave like clerestory windows, but they let in no direct light. Three windows on each of the north and south sides light the galleries.",
      "Some accounts describe a women's gallery reached through an Aksumite-style doorway. That could not be confirmed in the sources used for this reconstruction, so the galleries are shown only from below and are not walkable.",
    ],
    sources: [FR_WIKI],
  },
  {
    id: "courtyard",
    title: "The courtyard and Bete Meskel",
    position: [13.0, 3.2, 5.5],
    kind: "documented",
    teaser: "A deep court, shared with the House of the Cross",
    body: [
      "Like the other monolithic churches, Bete Maryam stands in a courtyard cut down into the volcanic rock around it. The courtyard is described as trapezoidal; its outline here is estimated from photographs.",
      "Its north wall carries the carved façade of Bete Meskel, the House of the Cross, one of the five churches north of the Jordan. It is shown here only in simplified form.",
      "A rock-cut stair rises at the north-east of the courtyard. Visitors enter from the west, through the tunnel from Bete Medhane Alem.",
      "Modern shelters on steel supports now stand over several of Lalibela's churches to protect them from rain. They are left out of this reconstruction.",
    ],
    sources: [UNESCO, FR_WIKI, COMMONS],
  },
  {
    id: "tank",
    title: "The carved tank",
    position: [10.4, 1.7, -4.2],
    kind: "documented",
    teaser: "A basin cut into a block of rock left standing",
    body: [
      "Before the east end of the church, the excavators left a block of rock standing about a metre above the courtyard floor and cut a stepped basin into its top. Its sides are vertical cut faces, its rim about half a metre wide.",
      "A narrow channel cut into the floor runs along the foot of the east wall towards it: the courtyards of Lalibela are part of a system of ditches and channels that carries rainwater away from the churches.",
      "The shape and position follow the Zamani Project's laser scan of the church; the measurements are estimated from it. What the basin was used for is not recorded in the sources consulted.",
    ],
    sources: [ZAMANI, UNESCO],
  },
  {
    id: "pool",
    title: "The deep green pool",
    position: [8.4, 1.2, -8.1],
    kind: "tradition",
    teaser: "Deep water believed to help women wishing to conceive",
    body: [
      "Off the north-east corner of the church, a large rectangular shaft is cut down into a low, rounded rise of rock. Water stands in it, covered with a green skin of plants and algae. Visitors' accounts describe it as very deep.",
      "Tradition holds that its water helps women who wish to have children, and accounts describe women being immersed in it during the pilgrimage of Genna, Ethiopian Christmas, on 7 January. Photographs also label it a baptismal font.",
      "The Metropolitan Museum notes three pools in the courtyard of Biete Mariam, filled by the site's hydraulic systems. The depth shown here is estimated; no measured figure was found.",
    ],
    sources: [MET, NILE_POST, ZAMANI, COMMONS],
  },
  {
    id: "tunnel",
    title: "The tunnel from Bete Medhane Alem",
    position: [-15.55, 2.6, -3.4],
    kind: "documented",
    teaser: "A short, low passage cut through the rock",
    body: [
      "The courtyard of Bete Maryam is reached from Bete Medhane Alem through a short, low tunnel cut through the rock. Lalibela's churches are linked by such tunnels and trenches, which also served as ceremonial passages.",
      "Here the passage opens in the courtyard's west wall as a narrow, round-headed doorway, with a blind niche of the same shape above it, as a photograph of the tunnel shows. Inside, it runs straight, just wide enough for one person.",
      "Its length and the route beyond are estimated: the walk begins in a short trench past the tunnel, and the way on to Bete Medhane Alem is not reconstructed.",
    ],
    sources: [BRILLIANT_CHURCHES, ROUGH_GUIDES, TUNNEL_PHOTO, UNESCO],
  },
];
