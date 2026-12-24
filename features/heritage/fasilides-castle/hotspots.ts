import type { HotspotContent, HotspotSource } from "../content";

/**
 * Hotspot content for Fasilides Castle (Fasil's Castle, Fasil Gemb) in the Fasil Ghebbi,
 * Gondar.
 *
 * Statements come from the sources listed with each hotspot, or describe the
 * reconstruction itself (and then say what is estimated). Room names and the floors they
 * are on come from the University of Minnesota's 2014 field study; where in the plan
 * each room lies is this reconstruction's estimate and is said to be so.
 */

const ZAMANI: HotspotSource = {
  label: "Zamani Project (University of Cape Town, 2018) — Fasil Ghebbi: plans, elevations, sections and 3D model (viewed only)",
  url: "https://zamaniproject.org/site-ethiopia-gondar-fasil-ghebbi.html",
};
const ZAMANI_MODEL: HotspotSource = {
  label: "Zamani Project — Fasil's Castle, 3D model on Sketchfab (viewed only)",
  url: "https://sketchfab.com/3d-models/fasils-castle-fassil-ghebbi-gondar-ethiopia-acbbcb14e0a544d081c60325478313f6",
};
const UMN: HotspotSource = {
  label: "University of Minnesota College of Design — Gondar Heritage Conservation (2014 field study), \"Fasil Castle\"",
  url: "https://design.umn.edu/sites/design.umn.edu/files/2020-10/WHC_Gondar.pdf",
};
const EN_WIKI: HotspotSource = { label: "Wikipedia — Fasil Ghebbi", url: "https://en.wikipedia.org/wiki/Fasil_Ghebbi" };
const DE_WIKI: HotspotSource = { label: "Wikipedia (de) — Fasil Ghebbi", url: "https://de.wikipedia.org/wiki/Fasil_Ghebbi" };
const FR_WIKI: HotspotSource = { label: "Wikipédia (fr) — Fasil Ghebbi", url: "https://fr.wikipedia.org/wiki/Fasil_Ghebbi" };
const COMMONS: HotspotSource = { label: "Wikimedia Commons — Fasilides Palace", url: "https://commons.wikimedia.org/wiki/Category:Fasilides_Palace" };
const RAFFRAY: HotspotSource = {
  label: "Wikimedia Commons — \"Le palais des Négouss, à Gondar\", engraving after Achille Raffray (1876)",
  url: "https://commons.wikimedia.org/wiki/File:1876fasil.jpg",
};

export const HOTSPOTS: HotspotContent[] = [
  {
    id: "castle",
    title: "The castle of Emperor Fasilides",
    position: [0, 12.2, -11.3],
    kind: "documented",
    teaser: "Emperor Fasilides' palace in the Fasil Ghebbi",
    body: [
      "Emperor Fasilides (r. 1632–1667) made Gondar his permanent capital in 1636. This palace, his private residence, stands in the walled royal enclosure named after him, the Fasil Ghebbi, which remained the centre of Ethiopian government until 1864.",
      "A Yemeni envoy who visited in 1648 described it as a great house of stone and lime, and named its builder as an Indian called Abdal Kerim. Its style is described as drawing on Hindu and Arab influences, with Baroque elements that reached Gondar through Jesuit missionaries. Its high towers and crenellated walls have often been compared to a piece of medieval Europe, but it is an Ethiopian royal palace.",
    ],
    sources: [EN_WIKI, DE_WIKI, ZAMANI, UMN],
  },
  {
    id: "entrance-stair",
    title: "The entrance staircase",
    position: [-5.4, 8.4, -18.3],
    kind: "documented",
    teaser: "A walled stair climbs straight to the main floor",
    body: [
      "Visitors enter the castle by an exterior stone stair that climbs between solid walls to the main floor. The first room it leads into is the court room.",
      "The stair's course and height follow the Zamani Project's measured elevation and section of this front. The arched gateway at its head is shown as photographs show it today.",
    ],
    sources: [UMN, ZAMANI, COMMONS],
  },
  {
    id: "round-towers",
    title: "Four domed corner towers",
    position: [-10.05, 19.5, -13.6],
    kind: "documented",
    teaser: "Round towers about five metres across, each with a dome",
    body: [
      "A round tower stands on each corner of the main block. Each rises a little above the battlements and ends in a cornice, a short drum and a dome, about 21 metres above the ground.",
      "The four are not identical: on the Zamani Project's measured elevations their diameters vary between about 4.8 and 5.4 metres, and their windows differ. Narrow slit windows light their interiors; at least two hold spiral stairs. Sizes here are measured from those drawings to within a few decimetres.",
    ],
    sources: [ZAMANI, UMN, COMMONS],
  },
  {
    id: "tall-tower",
    title: "The tall square tower",
    position: [-7, 27.2, 3.0],
    kind: "documented",
    teaser: "The highest part of the castle, about 28 metres",
    body: [
      "A square tower rises from inside one corner of the block to a crenellated terrace about 28 metres above the ground. Timber balconies project from it, and a timber stair climbs its flank to the top.",
      "Inside it a stone stair rises in flights from the ground floor (visible in the Zamani section). The two rooms above the roof are, in this reconstruction's reading of the University of Minnesota study, the dressing room and, above it, the bedroom.",
    ],
    sources: [ZAMANI, ZAMANI_MODEL, UMN],
  },
  {
    id: "battlements",
    title: "Battlements",
    position: [2, 16.4, -10.6],
    kind: "documented",
    teaser: "A crenellated parapet round the roof terrace",
    body: [
      "A parapet crowned by merlons with rounded tops runs round the roof terrace between the towers. The tall tower carries taller, narrower merlons. The spacing here, about 1.2 metres, is measured from the elevations and photographs.",
    ],
    sources: [ZAMANI, COMMONS],
  },
  {
    id: "balcony",
    title: "The long timber balcony",
    position: [-11.3, 8.6, -3],
    kind: "documented",
    teaser: "Timber balconies project from the stone",
    body: [
      "A long timber balcony runs across this front at the level of the main floor, reached through its tall arched doorways. Smaller balconies stand before single windows on the other fronts and on the tall tower.",
      "They are plain: cantilevered beams, a plank floor and a balustrade of posts and close square balusters. The timber is shown dark and weathered, without added carving.",
    ],
    sources: [ZAMANI, COMMONS],
  },
  {
    id: "arches",
    title: "Arches of red tuff",
    position: [0.1, 11.0, -11.3],
    kind: "documented",
    teaser: "Basalt walls, with arches dressed in wine-red stone",
    body: [
      "The walls are of brown basalt rubble laid in lime mortar. The doors and windows have round heads framed by voussoirs of local wine-coloured tuff, with projecting corbel blocks at the springing. The same red arches frame the doorways inside.",
    ],
    sources: [EN_WIKI, DE_WIKI, UMN, COMMONS],
  },
  {
    id: "stonework",
    title: "Rubble masonry and its repairs",
    position: [10.6, 4, 4],
    kind: "documented",
    teaser: "Rough stone walls, repaired many times",
    body: [
      "The castle's walls are rubble masonry of basalt bedded in lime mortar, with string courses marking the floors.",
      "Engravings of 1876 and 1884 show the castle partly ruined. It was restored in the 1930s, with cement and reinforced concrete that damaged the original fabric; these were replaced with lime mortar under UNESCO in the 1970s. The compound was bombed by British aircraft in November 1941, and restored again in 2024–25. The reconstruction shows the castle as it stands today.",
    ],
    sources: [DE_WIKI, EN_WIKI, FR_WIKI, RAFFRAY],
  },
  {
    id: "court-room",
    title: "The court room",
    position: [-2.5, 10, -7.0],
    kind: "documented",
    teaser: "The first room entered from the stair",
    body: [
      "On the main floor, the first room was the court room. It is the first room entered from the entrance staircase. Like the other rooms of this floor, it has plastered walls, small arched windows and a ceiling of large timber beams with close joists.",
      "The ceilings and wood floors of the main level have been reconstructed, but details in the walls remain. Its extent in the plan here follows the Zamani ground plan's three bays.",
    ],
    sources: [UMN, ZAMANI],
  },
  {
    id: "mens-dining",
    title: "The men's dining room",
    position: [-1, 10, -0.5],
    kind: "documented",
    teaser: "Beyond the court room on the main floor",
    body: [
      "The court room was followed by the men's dining room, with the women's dining room adjacent to it. Which of the main floor's halls was which is not shown on any plan found for this reconstruction: the placement here is an estimate that follows the order the study gives.",
    ],
    sources: [UMN],
  },
  {
    id: "womens-dining",
    title: "The women's dining room and the shared fireplace",
    position: [1.6, 9.6, 3.4],
    kind: "documented",
    teaser: "A fireplace opens into both dining rooms",
    body: [
      "The women's dining room, or banquet hall, lay next to the men's. A photograph in the University of Minnesota study shows the view towards it with the fireplace the two rooms shared.",
      "Here the fireplace is set in the wall between them, open to both. Its size and position are estimated.",
    ],
    sources: [UMN],
  },
  {
    id: "ceilings",
    title: "Timber ceilings",
    position: [4, 13.0, -0.5],
    kind: "documented",
    teaser: "Large beams and close joists, reconstructed",
    body: [
      "The main floor's rooms are covered by timber ceilings: large beams across each room with close joists over them, resting in the walls. On the main level the ceilings and wood floors have been reconstructed.",
    ],
    sources: [UMN, COMMONS],
  },
  {
    id: "dressing-room",
    title: "The dressing room and its frescoes",
    position: [-7, 16.6, 7.2],
    kind: "documented",
    teaser: "Remains of painted decoration",
    body: [
      "The second floor held the Emperor's entertainment area and his dressing room. The dressing room shows remains of fresco designs.",
      "This reconstruction places the dressing room in the tall tower's first room above the roof, and shows the frescoes only as faint painted bands. Their actual designs are not reproduced.",
    ],
    sources: [UMN],
  },
  {
    id: "entertainment",
    title: "The entertainment area",
    position: [5.0, 18.4, -6.35],
    kind: "documented",
    teaser: "On the second floor, with the dressing room",
    body: [
      "The study names the Emperor's entertainment area as part of the second floor. This reconstruction reads it as the barrel-vaulted chamber on the roof and the terrace round it. That reading is an interpretation: the study does not locate it.",
      "The chamber's form is taken from the Zamani elevations and model: walls rising from the roof, a vault along its length and an arched window in each end.",
    ],
    sources: [UMN, ZAMANI, ZAMANI_MODEL],
  },
  {
    id: "bedroom",
    title: "The Emperor's bedroom",
    position: [-7, 22, 7.2],
    kind: "documented",
    teaser: "On the third floor, with the best views",
    body: [
      "The third floor was the Emperor's bedroom, and it provided the best views of the compound. This reconstruction places it in the tall tower's upper room, opening onto a balcony. That placement is an estimate consistent with the description.",
    ],
    sources: [UMN],
  },
  {
    id: "roof-stair",
    title: "The stair over the roof",
    position: [2, 18.2, 1.6],
    kind: "documented",
    teaser: "A raking wall climbs to the tower",
    body: [
      "On the Zamani elevations and model, a sloping wall rises over the roof to the tall tower, and the top view shows a ribbed strip beside it. This reconstruction interprets them as a masonry stair from the roof terrace to the tower's upper room. The interpretation is not confirmed by a written source.",
    ],
    sources: [ZAMANI, ZAMANI_MODEL],
  },
  {
    id: "ground-floor",
    title: "The ground floor",
    position: [-3, 3.5, -1],
    kind: "documented",
    teaser: "Three long halls under the main floor",
    body: [
      "The ground floor is divided into three long bays by thick walls pierced with arched doorways, as on the Zamani and University of Minnesota plans. Doors open from it onto two fronts. Public access is only to the main floor; the uses of these rooms are not described in the sources found, so none is given here.",
    ],
    sources: [ZAMANI, UMN],
  },
];
