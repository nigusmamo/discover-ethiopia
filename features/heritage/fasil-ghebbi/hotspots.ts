import type { HotspotContent, HotspotSource } from "../content";
import { HOTSPOTS as CASTLE_HOTSPOTS } from "../fasilides-castle/hotspots";
import { GALLERY } from "./gallery";
import { BUILDINGS, fromPlan, GATES, type BuildingId } from "./layout";

/**
 * Hotspots for the enclosure: those of Fasilides Castle, and one for each of the other
 * buildings and for the walls and gates. Positions come from the plan (layout.ts).
 * Statements come from the sources listed; where the reconstruction estimates, it says so.
 */
const EN: HotspotSource = { label: "Wikipedia — Fasil Ghebbi", url: "https://en.wikipedia.org/wiki/Fasil_Ghebbi" };
const DE: HotspotSource = { label: "Wikipedia (de) — Fasil Ghebbi", url: "https://de.wikipedia.org/wiki/Fasil_Ghebbi" };
const HE: HotspotSource = { label: "Wikipedia (he) — Fasil Gemb, with the numbered plan and bird's-eye drawing of the enclosure", url: "https://he.wikipedia.org/wiki/%D7%A4%D7%90%D7%A1%D7%99%D7%9C_%D7%92%D7%9E%D7%91" };
const ZAMANI: HotspotSource = { label: "Zamani Project (University of Cape Town) — Fasil Ghebbi", url: "https://zamaniproject.org/site-ethiopia-gondar-fasil-ghebbi.html" };
const COMMONS: HotspotSource = { label: "Wikimedia Commons — Fasil Ghebbi", url: "https://commons.wikimedia.org/wiki/Category:Fasil_Ghebbi" };
const FOOTAGE: HotspotSource = { label: "Motion Array — aerial footage of the Fasil Ghebbi by Alen Tkalcec (public preview)", url: "https://motionarray.com/stock-video/aerial-panorama-of-fasil-ghebbi-fortress-in-gondar-ethiopia-3768946/" };
const DRAWING: HotspotSource = { label: "Wikimedia Commons — bird's-eye view of the enclosure after Monti della Corte, I Castelli di Gondar (1938), CC0", url: "https://commons.wikimedia.org/wiki/File:FasilGibiMetNu.jpg" };

const at = (id: BuildingId, y: number): [number, number, number] => {
  const b = BUILDINGS.find((q) => q.id === id)!;
  const [x, z] = fromPlan(...b.plan);
  return [x, y, z];
};
const ESTIMATE = "Its place follows the numbered plan of the enclosure; its form is reconstructed from photographs, with heights and the number of openings estimated, and its interior is not modelled.";

const COMPOUND: HotspotContent[] = [
  {
    id: "enclosure",
    title: "The Fasil Ghebbi",
    position: [40, 9, -60],
    kind: "documented",
    teaser: "The walled royal enclosure of Gondar",
    body: [
      "Emperor Fasilides made Gondar a permanent capital in 1636, and he and his successors built a walled royal enclosure there: the Fasil Ghebbi. It covers about 70,000 square metres inside a curtain wall about 900 metres long, and holds palaces, halls, churches and other buildings of the 17th and 18th centuries. It was inscribed as a UNESCO World Heritage Site in 1979.",
      "This reconstruction places each building after a numbered plan of the enclosure. The other buildings are shown in less detail than Fasilides' castle.",
    ],
    sources: [EN, DE, HE, ZAMANI],
  },
  {
    id: "iyasu",
    title: "The palace of Iyasu I",
    position: at("iyasu", 15),
    kind: "documented",
    teaser: "Built for Iyasu I, 1682–1706 (sign at the site)",
    body: [
      "The palace of Iyasu I stands just north-east of Fasilides' castle; a sign at the site names it \"Adiam Seghed Iyasu's castle, 1682–1706\". It is now a roofless shell: in the Second World War British bombardments brought down its ground floor, and an earthquake in 1704 is recorded as having damaged it earlier.",
      ESTIMATE,
    ],
    sources: [DE, HE, COMMONS],
  },
  {
    id: "library",
    title: "The library of Yohannes I",
    position: at("library", 12),
    kind: "documented",
    teaser: "A plastered two-storey building north of the castle",
    body: [
      "The library of Emperor Yohannes I stands north of Fasilides' castle and faces it. The palaces of Yohannes I and Iyasu I are attributed to the Ethiopian architect Walda Giyorgis. Its plastered walls, its two great arched windows framed in red stone and its parapet pierced by a lattice set it apart from the rubble buildings round it.",
      ESTIMATE,
    ],
    sources: [EN, HE, COMMONS],
  },
  {
    id: "chancellery",
    title: "The chancellery of Yohannes I",
    position: at("chancellery", 17),
    kind: "documented",
    teaser: "North-west of the library",
    body: [
      "The chancellery of Yohannes I stands north-west of the library: a massive, crenellated block opening below in two great arches, with a small tower rising from one corner of its roof.",
      ESTIMATE,
    ],
    sources: [HE, COMMONS],
  },
  {
    id: "dawit",
    title: "The hall of Dawit III",
    position: at("dawit", 10),
    kind: "documented",
    teaser: "The \"House of Song\"",
    body: [
      "Dawit's Hall stands in the northern part of the enclosure: a substantial one-storey building with a round tower at its south-east corner. It was roofless in 2002.",
      ESTIMATE,
    ],
    sources: [EN, HE, COMMONS],
  },
  {
    id: "bakaffa",
    title: "Bakaffa's banqueting hall",
    position: at("bakaffa", 12),
    kind: "documented",
    teaser: "A long hall forming part of the north wall",
    body: [
      "The banqueting hall of Emperor Bakaffa is a long building that forms part of the enclosure's northern wall. Its interior, a long gallery under a timber ceiling, has been restored. The stables stand to its south.",
      ESTIMATE,
    ],
    sources: [EN, HE, COMMONS],
  },
  {
    id: "mentewab",
    title: "The castle of Mentewab",
    position: at("mentewab", 16),
    kind: "documented",
    teaser: "North-east of Bakaffa's hall",
    body: [
      "The castle of Empress Mentewab stands north-east of Bakaffa's hall, at the north end of the enclosure: two storeys of arched windows framed in red stone under a crenellated parapet, with a raised tower in the middle.",
      ESTIMATE,
    ],
    sources: [HE, COMMONS],
  },
  {
    id: "churches",
    title: "Churches in the enclosure",
    position: at("elfign", 11),
    kind: "documented",
    teaser: "Elfign Giyorgis, Asasame Qeddus Mikael, Gimjabet Maryam",
    body: [
      "Three churches stand within the enclosure: Elfign Giyorgis, beside the Qwali gate; Asasame Qeddus Mikael, in the north-east corner, which the plan draws within a walled square; and Gimjabet Maryam, reached through the gate named after it.",
      "They are shown as round churches under conical roofs. Their present form is later than the palaces, and is simplified here.",
    ],
    sources: [EN, HE],
  },
  {
    id: "small-buildings",
    title: "The smaller buildings",
    position: at("wedding", 8),
    kind: "documented",
    teaser: "Wedding house, house of the lions, stables, pool",
    body: [
      "The plan of the enclosure numbers many smaller buildings: a small castle of Fasilides, a water reservoir, a pool, the stables, the house of the lions, the wedding house, and the house of the commander of the cavalry. They are shown as their footprints on the plan suggest, mostly as low ruins; their heights and forms are estimated.",
    ],
    sources: [HE, DRAWING],
  },
  {
    id: "walls",
    title: "The curtain wall and its gates",
    position: (() => { const [x, z] = fromPlan(...GATES[0].plan); return [x, 8.5, z] as [number, number, number]; })(),
    kind: "documented",
    teaser: "About 900 metres of wall, pierced by twelve gates",
    body: [
      "A curtain wall about 900 metres long surrounds the enclosure, pierced by twelve gates. Fit Ber, also called Jan Tekle Ber, opens onto Adababay, the marketplace to the south; Elfign Ber, the gate of the privy chamber, gave access to the private apartments.",
      "The wall's course follows the plan; its height and the form of the gateways are estimated from photographs.",
    ],
    sources: [EN, HE],
  },
  {
    id: "gallery",
    title: "The walled range by the library",
    position: [GALLERY.x, 6.5, -50],
    kind: "documented",
    teaser: "A long walled range between the library and the castle",
    body: [
      "A long, narrow range runs from beside the library of Yohannes I towards Fasilides' castle, with a tower at each end. Photographs from before the restoration show it as a ruin with double walls; recent photographs and drone footage show it restored and rendered white, its top a walkway between parapets that rises towards the castle and climbs by steps to a door in the end tower.",
      "Its name is not identified here, and it is not on the numbered plan this reconstruction follows. Its line, the size of its towers and all heights are estimated from photographs; the low walls that join its end tower to the castle are not modelled.",
    ],
    sources: [FOOTAGE, COMMONS],
  },
  {
    id: "grounds",
    title: "The renewed grounds",
    position: [-5.4, 3, -45],
    kind: "documented",
    teaser: "Lawns, paved walks and a formal approach to the castle",
    body: [
      "Recent photographs and drone footage show the enclosure's grounds laid out anew: mown lawns over most of the compound; curving walks of irregular flagstones joining the buildings; a court of large slabs before the castle's entrance stair, with an arch and a walled passage beside it; and low bollard lights along the walks. These are modern works on the historic site, not part of the 17th-century enclosure.",
      "The walks' routes are read from the footage and are good to a few metres; their widths, the stepping stones and the planted bed are estimated. The bollard lights can be hidden.",
    ],
    sources: [FOOTAGE],
  },
];

export const HOTSPOTS: HotspotContent[] = [...CASTLE_HOTSPOTS, ...COMPOUND];
