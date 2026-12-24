import * as THREE from "three";
import { swayingGrassMaterial } from "@/engine/environment/vegetation";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { createPaintedMaterial, scaleIndirectLight } from "@/engine/materials/painted";
import { createStoneMaterial } from "@/engine/materials/stone";
import { createWoodMaterial } from "@/engine/materials/wood";
import type { SiteDefinition } from "@/engine/types";
import { buildExterior } from "./church";
import { buildEnvironment } from "./environment";
import { HOTSPOTS } from "./hotspots";
import { buildInterior, insideChurch } from "./interior";
import { buildPorches } from "./porches";
import { buildWalkMap, floorHeight, walkSpawn } from "./walk";

/**
 * Indirect (sky) light reaching the interior, relative to outdoors. The interior is
 * lit mainly by sun through the doors and lattice windows; the eye's adaptation is
 * imitated by raising exposure inside (`exposureAt`).
 */
const INDOOR = 0.24;
const INDOOR_EXPOSURE = 2.6;

function createMaterials(grass: ReturnType<typeof swayingGrassMaterial>) {
  // Exterior tuff: lighter and pinker than Bete Giyorgis, with less lichen (m01, m10, m31).
  const walls = createStoneMaterial({
    name: "maryam-walls", color: 0x955a49, colorVariation: 0.42, detailScale: 3.0, bump: 0.03, pits: 0.5,
    lichen: 0.22, lichenFromY: 8.0, lichenToY: 10.5, lichenOnLedges: 0.15, greyLichen: 0.4, streaks: 0.75, contactShadeY: 1.4,
  });
  const roof = createStoneMaterial({
    name: "maryam-roof", color: 0x8c5646, colorVariation: 0.35, detailScale: 3.0, bump: 0.035,
    lichen: 0.35, lichenFromY: 9.0, lichenToY: 10.6, lichenOnLedges: 0.1, greyLichen: 0.85, streaks: 0,
  });
  // Restored porches: dressed blocks with joints (m03, m19).
  const masonry = createStoneMaterial({
    name: "maryam-masonry", color: 0x93594a, colorVariation: 0.4, detailScale: 3.4, bump: 0.025, pits: 0.3,
    streaks: 0.3, contactShadeY: 0.8, joints: { row: 0.31, length: 0.52 },
  });
  const interiorStone = createStoneMaterial({
    name: "maryam-interior", color: 0x5a352a, colorVariation: 0.3, detailScale: 2.6, bump: 0.03, streaks: 0, indirect: INDOOR,
  });
  const interiorFloor = createStoneMaterial({
    name: "maryam-interior-floor", color: 0x4a2c22, colorVariation: 0.35, detailScale: 2.4, bump: 0.02, streaks: 0, pits: 0.3, indirect: INDOOR,
  });
  // Gate leaves in the porch arches: old timber, greyed by weather.
  const timber = createWoodMaterial({ name: "maryam-timber", color: 0x5e4632, plankWidth: 0.18, weathering: 0.55 });
  const cloth = new THREE.MeshStandardMaterial({ name: "maryam-veil", color: 0xc4b79c, roughness: 1, vertexColors: true });
  scaleIndirectLight(cloth, INDOOR);
  const dark = new THREE.MeshStandardMaterial({ name: "maryam-dark", color: 0x0d0907, roughness: 1, envMapIntensity: 0.1 });
  // Shell surfaces must block the sun from both sides, or light leaks into the interior.
  for (const m of [walls, roof, masonry, interiorStone]) m.shadowSide = THREE.DoubleSide;
  return {
    walls, roof, masonry, dark, cloth, timber,
    interiorStone, interiorFloor,
    meander: createPaintedMaterial("maryam-paint-meander", "meander", INDOOR),
    roundels: createPaintedMaterial("maryam-paint-roundels", "roundels", INDOOR),
    ceilingA: createPaintedMaterial("maryam-paint-ceiling-a", "ceiling-roundels", INDOOR),
    ceilingB: createPaintedMaterial("maryam-paint-ceiling-b", "ceiling-chevrons", INDOOR),
    capital: createPaintedMaterial("maryam-paint-capital", "capital", INDOOR),
    rock: createStoneMaterial({
      // Same tuff as the church, weathered greyer; lichen kept sparse (photos show little orange here).
      name: "maryam-courtyard-rock", color: 0x7a4b3d, colorVariation: 0.5, detailScale: 1.8, bump: 0.07, pits: 0.8, strata: 0.5,
      lichen: 0.15, lichenFromY: 9.5, lichenToY: 11.4, lichenOnLedges: 0.04, greyLichen: 0.6, streaks: 0.7, contactShadeY: 2.0,
      moss: 0.75, mossToY: 3.2,
    }),
    ground: createStoneMaterial({
      name: "maryam-ground", color: 0xffffff, colorVariation: 0.35, detailScale: 2.0, bump: 0.1, pits: 0.4, vertexColors: true, bedding: 0, lichen: 0, streaks: 0,
    }),
    // Worn courtyard rock; dust and damp patches come from vertex colours.
    courtyardFloor: createStoneMaterial({
      name: "maryam-courtyard-ground", color: 0xffffff, colorVariation: 0.3, detailScale: 2.4, bump: 0.05, streaks: 0, pits: 0.5, vertexColors: true, bedding: 0,
    }),
    floor: createStoneMaterial({
      name: "maryam-courtyard-floor", color: 0x84503f, colorVariation: 0.35, detailScale: 2.4, bump: 0.04, streaks: 0, pits: 0.5,
    }),
    hills: new THREE.MeshStandardMaterial({ name: "maryam-hills", vertexColors: true, roughness: 1 }),
    plants: new THREE.MeshStandardMaterial({ name: "maryam-plants", vertexColors: true, roughness: 0.9 }),
    grass: grass.material,
    // The pool's water lies under a green skin of duckweed and algae (developer's photos, m24).
    water: new THREE.MeshStandardMaterial({ name: "maryam-water", color: 0x4c6a22, roughness: 0.75, metalness: 0, envMapIntensity: 0.4 }),
  };
}

export const beteMaryam: SiteDefinition = {
  id: "bete-maryam",
  name: "Bete Maryam",
  // Afternoon sun from the south-west: it lights the west front and the south side and
  // reaches into the interior through the west door and the south lattices.
  sun: { elevation: 50, azimuth: 235, intensity: 3.0, shadowCenter: [0, 4, 0], shadowExtent: 30 },
  views: {
    overview: { label: "Rim (SW)", position: [-22, 19.5, 19], target: [0, 5, 0] },
    front: { label: "West front", position: [-20, 17.5, 1], target: [-7.5, 4.6, 0], fov: 50 },
    rear: { label: "East end", position: [19, 17.5, -1.5], target: [8.5, 3.6, -2], fov: 52 },
    north: { label: "North side", position: [1, 21.5, -15.5], target: [0, 4.5, -1], fov: 55 },
    south: { label: "South side", position: [-1, 21.5, 15.5], target: [0, 4.5, 1], fov: 55 },
    top: { label: "Top-down", position: [0, 54, 0.01], target: [0, 0, 0], fov: 40 },
    roof: { label: "Roof oblique", position: [-17, 24, 16], target: [0, 8, 0] },
    courtyard: { label: "Courtyard", position: [-14.5, 1.7, 8.8], target: [0, 5.5, -1], fov: 62 },
    entrance: { label: "Main entrance", position: [-14.2, 1.7, 0.6], target: [-8, 3.6, 0], fov: 55 },
    tunnel: { label: "Tunnel", position: [-10.5, 1.7, -1.6], target: [-16, 2.1, -3.4], fov: 60 },
    pool: { label: "Green pool", position: [4.2, 2.8, -7.4], target: [8.4, -0.7, -8.1], fov: 60 },
    tank: { label: "Carved tank", position: [13.6, 4.6, 2.2], target: [10.2, 0.4, -4.0], fov: 58 },
    interior: { label: "Interior", position: [-6.0, 1.9, 0], target: [4, 3.0, 0], fov: 70 },
    columns: { label: "Columns", position: [-3.6, 1.7, 3.5], target: [0.6, 3.5, -1.9], fov: 68 },
    ceiling: { label: "Painted ceiling", position: [-1.2, 1.7, 0.4], target: [0.4, 7.8, 0.1], fov: 72 },
    apses: { label: "Three apses", position: [1.6, 2.0, 0], target: [6.4, 2.7, 0], fov: 75 },
  },
  defaultView: "overview",
  hotspots: HOTSPOTS,
  build(scene) {
    const grass = swayingGrassMaterial(0.08);
    const mats = createMaterials(grass);
    scene.fog = new THREE.FogExp2(0xbccbd9, 0.00045);
    const stone = new MeshBatch();
    const paint = new MeshBatch({ keepUv: true });
    buildExterior(stone, { walls: mats.walls, roof: mats.roof, dark: mats.dark });
    buildPorches(stone, { masonry: mats.masonry, timber: mats.timber });
    buildInterior(stone, paint, {
      stone: mats.interiorStone, floor: mats.interiorFloor, dark: mats.dark, cloth: mats.cloth,
      meander: mats.meander, roundels: mats.roundels, ceilingA: mats.ceilingA, ceilingB: mats.ceilingB, capital: mats.capital,
    });
    const environment = buildEnvironment(mats);
    scene.add(...stone.build("maryam"), ...paint.build("maryam-paint"), ...environment.objects);
    const floor = floorHeight(environment.walk);
    return {
      walk: { map: buildWalkMap(environment.walk), spawn: walkSpawn() },
      // Ground outside the excavations; inside them the floor (≈ 0) is low enough.
      floorAt: (x, z) => (environment.walk.cut(x, z) > 1 ? floor(x, z) : 0),
      exposureAt: (p) => (insideChurch(p) ? INDOOR_EXPOSURE : 1),
      update: grass.update,
    };
  },
};
