import type { HotspotContent, HotspotSource } from "../content";

/**
 * Hotspot content for Bete Giyorgis.
 *
 * Every statement here is either drawn from the sources listed with it or is a
 * description of the reconstruction itself. `kind` tells the visitor what sort
 * of knowledge it is:
 *   documented     — stated by reference works (Wikipedia, published counts)
 *   tradition      — Ethiopian Orthodox / local tradition as told at the site
 *   interpretation — a symbolic or scholarly reading, not a recorded intention
 *
 * Claims that could not be confirmed in a readable source during research were
 * left out (e.g. a widow-built memorial, specifics of the drainage history).
 */
export type { HotspotContent, HotspotKind, HotspotSource } from "../content";

const WIKI_CHURCH: HotspotSource = {
  label: "Wikipedia — Church of Saint George, Lalibela",
  url: "https://en.wikipedia.org/wiki/Church_of_Saint_George,_Lalibela",
};
const WIKI_SITE: HotspotSource = {
  label: "Wikipedia — Rock-Hewn Churches, Lalibela",
  url: "https://en.wikipedia.org/wiki/Rock-Hewn_Churches,_Lalibela",
};
const CATBIRD: HotspotSource = {
  label: "Catbird in Africa — The wonder of Lalibela: Bet Giyorgis (2012)",
  url: "https://catbirdinafrica.wordpress.com/2012/10/26/the-wonder-of-lalibela-bet-giyorgis/",
};
const VELVET: HotspotSource = {
  label: "The Velvet Rocket — Bet Giyorgis, Lalibela (2010)",
  url: "https://thevelvetrocket.com/2010/04/21/bet-giyorgis-lalibela/",
};
const MY_ETHIOPIA: HotspotSource = {
  label: "My Ethiopia Tours — Saint George Lalibela",
  url: "https://www.myethiopiatours.com/saint-george-lalibela/",
};
const BAS: HotspotSource = {
  label: "Biblical Archaeology Society — The rock-hewn churches of Lalibela",
  url: "https://library.biblicalarchaeology.org/sidebar/the-rock-hewn-churches-of-lalibela",
};
const SCAN: HotspotSource = {
  label: "Ben Kreimer — Church of St. George in Lalibela (photogrammetry scan, Sketchfab)",
  url: "https://sketchfab.com/3d-models/church-of-st-george-in-lalibela-ethiopia-54a014ba8ad849b48625377347b6144a",
};
const ZAMANI: HotspotSource = {
  label: "Zamani Project (University of Cape Town) — Panorama tour of Lalibela (2008)",
  url: "https://www.zamaniproject.org/tl_files/data/panotours/Lalibela/TourWeaver_Panorama_Lalibela_Final.html",
};
const BRILLIANT: HotspotSource = {
  label: "Brilliant Ethiopia — Church of Saint George (tour operator)",
  url: "https://brilliant-ethiopia.com/church-of-saint-george",
};

export const HOTSPOTS: HotspotContent[] = [
  {
    id: "church",
    title: "Bete Giyorgis — the House of Saint George",
    position: [3.2, 15.2, 13.4],
    kind: "documented",
    teaser: "One church, carved downward out of a single rock",
    body: [
      "Bete Giyorgis (Betä Giyorgis) is one of the eleven rock-hewn churches of Lalibela. It is a monolith: the builders cut a deep trench into the volcanic tuff and shaped the church from the block left standing, working downward from what is now its roof.",
      "It is dated to the late 12th or early 13th century and associated with King Gebre Mesqel Lalibela of the Zagwe dynasty. Sources give somewhat different dates, so the exact chronology is still discussed.",
      "Lalibela's churches stand in two groups either side of the town's stream, which is named Jordan. Bete Giyorgis stands on its own, linked to the others by trenches. The whole complex, which tradition connects with the idea of a new Jerusalem in Ethiopia, was inscribed on the UNESCO World Heritage List in 1978.",
    ],
    sources: [WIKI_CHURCH, WIKI_SITE],
  },
  {
    id: "legend",
    title: "Saint George's visit",
    position: [-20.2, 1.4, -0.6],
    kind: "tradition",
    teaser: "The saint, his white horse, and the church he was promised",
    body: [
      "Ethiopian tradition says the church was built after King Lalibela had a vision instructing him to make it. Some tellings name Saint George as the one who gave the instruction; others say it was God.",
      "A popular version says that, as the king was finishing his churches, Saint George, Ethiopia's patron saint, arrived on a white horse in full armour and complained that none had been dedicated to him. Lalibela promised him the most beautiful church of all. Tradition also counts it as the last of the eleven to be built.",
      "Guides and priests point out marks on the trench walls near the church as the hoof prints of the saint's horse. These are a cherished part of the legend, not archaeological evidence.",
    ],
    sources: [WIKI_CHURCH, CATBIRD, VELVET, MY_ETHIOPIA],
  },
  {
    id: "upper-windows",
    title: "The open upper windows",
    position: [-6.45, 9.7, 0],
    kind: "interpretation",
    teaser: "Twelve real windows, high up, open to the light",
    body: [
      "Only the upper row of windows is open. There are twelve, one on each face of the cross. Each has a pointed arch springing from carved impost blocks, a double roll moulding, and scrollwork with a small cross above. On some it is crisp; on others centuries of weather have almost erased it.",
      "Local tradition reads the building as Noah's Ark: the lower windows are closed and the upper windows are open and decorated, as the ark rode out the flood with its openings above the water. Guides at the site tell this reading, and believers hold it. It is not a design intention recorded by the builders.",
    ],
    sources: [MY_ETHIOPIA, BAS],
  },
  {
    id: "lower-windows",
    title: "The closed lower windows",
    position: [-3.72, 4.6, 3.05],
    kind: "interpretation",
    teaser: "Nine false windows in the Aksumite style",
    body: [
      "At door level, the faces without doors carry false windows: nine in all, carved as frames but never opened through the rock. Together with three doors and twelve upper windows, the count gives each of the twelve faces exactly one feature at the lower level.",
      "The frames follow the style of Aksumite architecture, which was built in wood and stone. Their projecting square corner blocks, sometimes called 'monkey heads', imitate the ends of timber beams.",
      "In the Noah's Ark reading told at the site, these closed windows are the hull below the waterline, sealed against the flood, while the open windows above let in the light.",
    ],
    sources: [BAS, MY_ETHIOPIA],
  },
  {
    id: "grass",
    title: "The baptismal pool and its grass",
    position: [-6.15, 1.1, 8.8],
    kind: "tradition",
    teaser: "Holy water, and grass gathered for Palm Sunday",
    body: [
      "The green patch beside the church is a small baptismal pool: a tank cut into the courtyard floor and filled with water. Grass grows up out of the water and floats on it, swaying as the surface moves. Visitors' accounts say the pool is still used for baptisms.",
      "The grass growing in it is gathered for the Palm Sunday services, which the Ethiopian Orthodox Church celebrates as Hosanna, the feast of Christ's entry into Jerusalem.",
      "In the reconstruction the tank is a rectangular cut in the rock, with dark water just below the rim and dense dark-green grass rising from it. Its depth and exact outline are estimated.",
    ],
    sources: [WIKI_CHURCH, CATBIRD, VELVET],
  },
  {
    id: "entrance",
    title: "The main door",
    position: [-7.0, 4.6, 0],
    kind: "documented",
    teaser: "The doorway the tunnel leads you to",
    body: [
      "The church has three doors, and all of them face the same way. The main door here sits inside a deep projecting frame, with two pilasters carrying capital blocks. The other two doors are on the adjacent faces of the neighbouring arms.",
      "A stair of seven steps rises straight from the courtyard floor to the threshold. Coming out of the tunnel, a visitor meets this view head-on.",
      "Shoes are left on the threshold, as photographs of the doorway show: as in all Ethiopian Orthodox churches, they are removed before entering. The interior, a consecrated and still active church, is not part of this reconstruction.",
    ],
    sources: [BAS, WIKI_CHURCH],
  },
  {
    id: "roof",
    title: "The roof crosses",
    position: [0, 14.2, 0],
    kind: "documented",
    teaser: "Three Greek crosses carved one inside another",
    body: [
      "The whole church is a Greek cross, with four equal arms. Its roof repeats the shape three times, as nested crosses separated by carved grooves and bands, with a small raised cross at the very centre.",
      "Because the roof is level with the surrounding rock, this is the face of the church that visitors see first as they approach across the hillside.",
      "In the reconstruction the roof layout follows a near-vertical photograph, measured at about 65 pixels per metre. Depths are estimated.",
    ],
    sources: [SCAN],
  },
  {
    id: "spouts",
    title: "Rainwater spouts",
    position: [0, 12.2, -6.7],
    kind: "documented",
    teaser: "How a church carved from rock sheds the rain",
    body: [
      "A narrow slot runs from the inner roof field through the carved bands to the edge of each of three arms. It drops down a notch in the cornice into a short stone trough that throws the water clear of the wall. The arm opposite the main door has none.",
      "Dark streaks below the spouts mark where the water has run for centuries, and lichen grows around but not along them.",
      "This description follows photographs and a 3D scan of the church. Slot widths and the spouts' exact lengths are estimated.",
    ],
    sources: [SCAN],
  },
  {
    id: "tunnel",
    title: "The way in: trench and tunnel",
    position: [-11.9, 2.7, 0.9],
    kind: "documented",
    teaser: "A hidden approach, cut deep into the rock",
    body: [
      "Bete Giyorgis is reached through a very narrow man-made canyon that changes into a tunnel close to the church, hiding the church until the last moment.",
      "Here the path runs down a long trench, with a few steps at first and then a smooth slope. It crosses a deep connecting trench and passes through a rough, hand-cut tunnel. The tunnel opens on the axis of the church, exactly opposite the main door and its stair.",
      "The churches of Lalibela are linked by such trenches and tunnels, and Bete Giyorgis is connected to the others by trenches. The routes and lengths shown here are estimated from aerial photographs.",
    ],
    sources: [WIKI_CHURCH, WIKI_SITE],
  },
  {
    id: "cells",
    title: "Cells in the courtyard walls",
    position: [-11.2, 1.8, 6.2],
    kind: "interpretation",
    teaser: "Openings cut into the surrounding rock",
    body: [
      "Small chambers and openings are cut into the walls of the courtyard, at floor level and higher up. Photographs of the site show them clearly.",
      "Around Lalibela's churches, such chambers are described as tombs of the monks and priests who served the churches, and as places of retreat. Which use each opening here served is not documented, so the reconstruction shows them simply as cut cells.",
      "Panoramic photographs of the courtyard show their variety: low cells, one closed with a simple plank door, tall narrow doorways, niches about a metre up, small square holes higher still, and rounded hollows left by erosion. Their exact positions here are estimated.",
    ],
    sources: [BRILLIANT, WIKI_SITE, ZAMANI],
  },
  {
    id: "carving",
    title: "Carved, not built",
    position: [-4.5, 2.6, 4.7],
    kind: "documented",
    teaser: "Podium, steps and walls are one piece of rock",
    body: [
      "Nothing here was assembled. The podium, the three stepped tiers that follow the cross outline, the walls and their projecting bands are all the same rock as the courtyard floor.",
      "The churches were made with hammers and chisels, by excavating trenches around blocks of rock that were then shaped and hollowed out.",
      "The lichen on the upper walls, bright yellow and orange crusts, gives Bete Giyorgis its characteristic colour in photographs.",
    ],
    sources: [WIKI_SITE, WIKI_CHURCH],
  },
];
