/**
 * Heritage catalogue: the destinations and sites shown on the landing page.
 *
 * Only sites with `status: "available"` and an `href` link to a 3D experience;
 * everything else is shown as coming soon. To open a new experience, build its
 * scene, then set its status and href here: the page needs no other change.
 *
 * Names, grouping and the short descriptions follow the sources listed with
 * them (Wikipedia articles on Lalibela and each church). Claims that the sources
 * disagree on, such as dates of construction, are left out on purpose.
 * Photographs are from Wikimedia Commons under the licences recorded with them.
 */

export type HeritageStatus = "available" | "coming-soon";

export interface Photo {
  src: string;
  alt: string;
  author: string;
  license: string;
  licenseUrl: string;
  /** The photograph's page on Wikimedia Commons. */
  sourceUrl: string;
  /** CSS object-position for cropping. */
  focus?: string;
}

export interface HeritageSite {
  id: string;
  name: string;
  /** Other spellings in common use. */
  alsoKnownAs?: string;
  summary: string;
  status: HeritageStatus;
  href?: string;
  photo: Photo;
  source: { label: string; url: string };
}

export interface ChurchGroup {
  id: string;
  title: string;
  note: string;
  churches: HeritageSite[];
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const wiki = (page: string) => ({ label: `Wikipedia — ${page.replaceAll("_", " ")}`, url: `https://en.wikipedia.org/wiki/${page}` });
const CC_BY_3 = { license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0" };
const CC_BY_SA_2 = { license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0" };
const CC_BY_SA_3 = { license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0" };
const CC_BY_SA_4 = { license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0" };

export const BETE_GIYORGIS: HeritageSite = {
  id: "bete-giyorgis",
  name: "Bete Giyorgis",
  alsoKnownAs: "Church of Saint George",
  summary:
    "Carved from living volcanic rock, Bete Giyorgis stands as one of Ethiopia's most remarkable expressions of architectural and spiritual heritage.",
  status: "available",
  href: "/explore/bete-giyorgis",
  photo: {
    src: "/images/heritage/giyorgis.jpg",
    alt: "Bete Giyorgis seen from the rim of its excavated courtyard, its cross-shaped roof level with the surrounding rock",
    author: "Sailko",
    ...CC_BY_3,
    sourceUrl: commons("Lalibela,_san_giorgio,_esterno_24.jpg"),
    focus: "50% 55%",
  },
  source: wiki("Church_of_Saint_George,_Lalibela"),
};

export const LALIBELA = {
  name: "Lalibela",
  region: "Amhara Region, Ethiopia",
  facts: [
    { value: "11", label: "Rock-hewn churches" },
    { value: "≈2,480 m", label: "Altitude" },
    { value: "1978", label: "UNESCO World Heritage List" },
  ],
  intro: [
    "High in the Ethiopian highlands, the churches of Lalibela were not built but excavated: trenches were cut down into the volcanic rock, and the blocks left standing were shaped and hollowed into churches.",
    "Five stand north of the town's river, which is named Jordan, and five south of it, each group linked by tunnels and trenches. The eleventh, Bete Giyorgis, stands on its own.",
  ],
  source: wiki("Rock-Hewn_Churches,_Lalibela"),
};

export const CHURCH_GROUPS: ChurchGroup[] = [
  {
    id: "north",
    title: "North of the Jordan",
    note: "The northern group",
    churches: [
      {
        id: "bete-medhane-alem",
        name: "Bete Medhane Alem",
        summary: "The House of the Saviour of the World, a church ringed by columns. It is home to the Lalibela Cross.",
        status: "available",
        href: "/explore/bete-medhanialem",
        photo: {
          src: "/images/heritage/medhane-alem.jpg",
          alt: "The columned exterior of Bete Medhane Alem beneath its protective shelter",
          author: "Sailko",
          ...CC_BY_3,
          sourceUrl: commons("Lalibela,_chiesa_di_bete_medhane_alem,_esterno_08,0.jpg"),
        },
        source: wiki("Biete_Medhane_Alem"),
      },
      {
        id: "bete-maryam",
        name: "Bete Maryam",
        alsoKnownAs: "Biete Maryam",
        summary: "The House of Mary, with three porches, carved lattice windows and an interior painted from floor to ceiling.",
        status: "available",
        href: "/explore/bete-maryam",
        photo: {
          src: "/images/heritage/maryam.jpg",
          alt: "Bete Maryam standing in its rock-cut courtyard, with its small porch in front",
          author: "MarcD.",
          ...CC_BY_SA_3,
          sourceUrl: commons("Bet_Maryam,_Lalibela,_Ethiopia_-_panoramio_(1).jpg"),
        },
        source: wiki("Biete_Maryam"),
      },
      {
        id: "bete-golgotha-mikael",
        name: "Bete Golgotha Mikael",
        alsoKnownAs: "Golgotha and Debre Sina",
        summary: "Golgotha and the church of Saint Michael, Debre Sina. Bete Golgotha is known for the human figures carved in relief inside.",
        status: "coming-soon",
        photo: {
          src: "/images/heritage/golgotha-mikael.jpg",
          alt: "Carved windows and niches in the rock face of Bete Debre Sina (Bete Mikael)",
          author: "Adam Jones",
          ...CC_BY_SA_2,
          sourceUrl: commons("Facade_and_Niches_-_Bet_Debre_Sina_(Bet_Mikael)_Rock-Hewn_Church_-_Lalibela_-_Ethiopia_(8724866581).jpg"),
        },
        source: wiki("Rock-Hewn_Churches,_Lalibela"),
      },
      {
        id: "bete-meskel",
        name: "Bete Meskel",
        summary: "The House of the Cross, one of the five churches of the northern group.",
        status: "coming-soon",
        photo: {
          src: "/images/heritage/meskel.jpg",
          alt: "Rock-cut steps and openings of Bete Meskel",
          author: "Geichhorn2000",
          ...CC_BY_SA_4,
          sourceUrl: commons("Biete_Meskel.jpg"),
          focus: "50% 35%",
        },
        source: wiki("Biete_Meskel"),
      },
      {
        id: "bete-denagel",
        name: "Bete Denagel",
        summary: "A small church of the northern group, entered through a doorway cut into the rock.",
        status: "coming-soon",
        photo: {
          src: "/images/heritage/denagel.jpg",
          alt: "The rock-cut doorway of Bete Denagel",
          author: "Sailko",
          ...CC_BY_3,
          sourceUrl: commons("Lalibela,_bet_danagel,_passaggio_esterno_01.jpg"),
        },
        source: wiki("Rock-Hewn_Churches,_Lalibela"),
      },
    ],
  },
  {
    id: "west",
    title: "Standing apart",
    note: "Linked to the others by trenches",
    churches: [BETE_GIYORGIS],
  },
  {
    id: "south",
    title: "South of the Jordan",
    note: "The southern group",
    churches: [
      {
        id: "bete-amanuel",
        name: "Bete Amanuel",
        summary: "The House of Emmanuel, a free-standing block with finely banded walls; possibly the former royal chapel.",
        status: "coming-soon",
        photo: {
          src: "/images/heritage/amanuel.jpg",
          alt: "The banded walls of Bete Amanuel in its excavated courtyard",
          author: "Sailko",
          ...CC_BY_3,
          sourceUrl: commons("Lalibela,_chiesa_di_bete_amanuel,_esterno_01,0.jpg"),
        },
        source: wiki("Biete_Amanuel"),
      },
      {
        id: "bete-merkorios",
        name: "Bete Merkorios",
        alsoKnownAs: "Biete Qeddus Mercoreus",
        summary: "Dedicated to Saint Mercurius. Ankle shackles found here have suggested it may once have served as a prison.",
        status: "coming-soon",
        photo: {
          src: "/images/heritage/merkorios.jpg",
          alt: "The weathered rock face of Bete Merkorios, with a cross above its openings",
          author: "Sailko",
          ...CC_BY_3,
          sourceUrl: commons("Lalibela,_bete_merkorios_01.jpg"),
        },
        source: wiki("Biete_Qeddus_Mercoreus"),
      },
      {
        id: "bete-abba-libanos",
        name: "Bete Abba Libanos",
        summary: "Dedicated to Abba Libanos, its carved façade stands within the rock that still surrounds it.",
        status: "coming-soon",
        photo: {
          src: "/images/heritage/abba-libanos.jpg",
          alt: "The carved façade of Bete Abba Libanos set into the rock",
          author: "Sailko",
          ...CC_BY_3,
          sourceUrl: commons("Bete_abba_libanos,_esterno_01.jpg"),
        },
        source: wiki("Biete_Abba_Libanos"),
      },
      {
        id: "bete-lehem",
        name: "Bete Lehem",
        summary: "A small church whose name comes from Bethlehem.",
        status: "coming-soon",
        photo: {
          src: "/images/heritage/lehem.jpg",
          alt: "Bete Lehem under its timber scaffolding",
          author: "Sailko",
          ...CC_BY_3,
          sourceUrl: commons("Lalibela,_bete_lehem,_01.jpg"),
        },
        source: wiki("Biete_Lehem"),
      },
      {
        id: "bete-gabriel-rufael",
        name: "Bete Gabriel-Rufael",
        summary: "Dedicated to the archangels Gabriel and Raphael, behind a deep trench; possibly a former royal palace.",
        status: "coming-soon",
        photo: {
          src: "/images/heritage/gabriel-rufael.jpg",
          alt: "The arched upper façade of Bete Gabriel-Rufael above a deep rock-cut trench",
          author: "Geichhorn2000",
          ...CC_BY_SA_4,
          sourceUrl: commons("Biete_Gabriel-Rufael.jpg"),
          focus: "50% 25%",
        },
        source: wiki("Biete_Gabriel-Rufael"),
      },
    ],
  },
];

export const GONDAR = {
  name: "Gondar",
  site: "Fasil Ghebbi",
  tagline: "Discover the historic royal architecture of Ethiopia's imperial city.",
  summary:
    "Fasil Ghebbi is the walled royal enclosure founded by Emperor Fasilides in the 17th century, home to the emperors of Ethiopia. It was inscribed as a UNESCO World Heritage Site in 1979.",
  status: "available" as HeritageStatus,
  /** The experience available in Gondar so far. */
  explore: { name: "Fasilides Castle", href: "/explore/fasilides-castle" },
  /** The whole royal enclosure, with all its palaces placed from the plan. */
  enclosure: { name: "the Fasil Ghebbi", href: "/explore/fasil-ghebbi" },
  photo: {
    src: "/images/heritage/gondar.jpg",
    alt: "The palace of Emperor Fasilides in Fasil Ghebbi, Gondar, with its round corner towers and battlements",
    author: "Bernard Gagnon",
    ...CC_BY_SA_3,
    sourceUrl: commons("Fasilides_Palace_01.jpg"),
  } satisfies Photo,
  source: wiki("Fasil_Ghebbi"),
};

export const MISSION_PHOTO: Photo = {
  src: "/images/heritage/mission.jpg",
  alt: "A saint carved in relief beside a wooden door inside Bete Golgotha, Lalibela",
  author: "Adam Jones",
  ...CC_BY_SA_2,
  sourceUrl: commons("Carved_Figure_of_Saint_with_Doorway_-_Bet_Golgotha_Rock-Hewn_Church_-_Lalibela_-_Ethiopia_(8732123352).jpg"),
};

/** Every photograph used on the site, for the credits list. */
export const ALL_PHOTOS: { title: string; photo: Photo }[] = [
  ...CHURCH_GROUPS.flatMap((g) => g.churches.map((c) => ({ title: c.name, photo: c.photo }))),
  { title: `${GONDAR.site}, ${GONDAR.name}`, photo: GONDAR.photo },
  { title: "Bete Golgotha (interior)", photo: MISSION_PHOTO },
];
