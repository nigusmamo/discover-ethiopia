import * as THREE from "three";
import { swayingGrassMaterial } from "@/engine/environment/vegetation";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { scaleIndirectLight } from "@/engine/materials/painted";
import { createStoneMaterial } from "@/engine/materials/stone";
import type { SiteDefinition } from "@/engine/types";
import { buildExterior } from "./church";
import { buildEnvironment } from "./environment";
import { HOTSPOTS } from "./hotspots";
import { buildInterior, insideChurch } from "./interior";
import { buildWalkMap, floorHeight, walkSpawn } from "./walk";

/**
 * Indirect (sky) light reaching the interior, relative to outdoors. The interior is lit
 * only through the doors and windows; the eye's adaptation is imitated by raising
 * exposure inside (`exposureAt`).
 */
const INDOOR = 0.26;
const INDOOR_EXPOSURE = 2.8;

function createMaterials(grass: ReturnType<typeof swayingGrassMaterial>) {
  // Reddish tuff, weathered to a dusty rose with grey lichen on the upper parts (a12, a24, a35).
  const walls = createStoneMaterial({
    name: "medhanialem-walls", color: 0x8f5547, colorVariation: 0.4, detailScale: 3.0, bump: 0.03, pits: 0.55,
    lichen: 0.25, lichenFromY: 8.0, lichenToY: 10.4, lichenOnLedges: 0.15, greyLichen: 0.55, streaks: 0.8, contactShadeY: 1.8,
  });
  const roof = createStoneMaterial({
    // Paler and greyer than the walls, weathered tan with grey lichen (a15, a35).
    name: "medhanialem-roof", color: 0x8f6a57, colorVariation: 0.5, detailScale: 2.4, bump: 0.07, pits: 0.9,
    lichen: 0.45, lichenFromY: 10.0, lichenToY: 11.0, lichenOnLedges: 0.1, greyLichen: 0.85, streaks: 0,
  });
  // Rebuilt pillars: dressed blocks with joints (a12, a26, a33).
  const masonry = createStoneMaterial({
    name: "medhanialem-masonry", color: 0x925949, colorVariation: 0.35, detailScale: 3.4, bump: 0.025, pits: 0.3,
    streaks: 0.4, contactShadeY: 1.2, joints: { row: 0.36, length: 0.58 },
  });
  const podium = createStoneMaterial({
    name: "medhanialem-podium", color: 0x7c4a3c, colorVariation: 0.45, detailScale: 2.2, bump: 0.05, pits: 0.7, streaks: 0.3, contactShadeY: 0.6,
  });
  const interiorStone = createStoneMaterial({
    name: "medhanialem-interior", color: 0x5e392d, colorVariation: 0.3, detailScale: 2.6, bump: 0.035, streaks: 0, indirect: INDOOR,
  });
  const interiorFloor = createStoneMaterial({
    name: "medhanialem-interior-floor", color: 0x4c2d23, colorVariation: 0.35, detailScale: 2.4, bump: 0.02, streaks: 0, pits: 0.3, indirect: INDOOR,
  });
  const curtain = new THREE.MeshStandardMaterial({ name: "medhanialem-curtain", color: 0x6e1420, roughness: 0.95, side: THREE.DoubleSide });
  scaleIndirectLight(curtain, INDOOR);
  const dark = new THREE.MeshStandardMaterial({ name: "medhanialem-dark", color: 0x0d0907, roughness: 1, envMapIntensity: 0.1 });
  // Shell surfaces must block the sun from both sides, or light leaks into the interior.
  for (const m of [walls, roof, podium, interiorStone]) m.shadowSide = THREE.DoubleSide;
  return {
    walls, roof, masonry, podium, dark, curtain, interiorStone, interiorFloor,
    rock: createStoneMaterial({
      name: "medhanialem-courtyard-rock", color: 0x744a3d, colorVariation: 0.5, detailScale: 1.8, bump: 0.07, pits: 0.8, strata: 0.5,
      lichen: 0.3, lichenFromY: 8.5, lichenToY: 11.8, lichenOnLedges: 0.08, greyLichen: 0.6, streaks: 0.8, contactShadeY: 2.0,
      moss: 0.45, mossToY: 2.4,
    }),
    ground: createStoneMaterial({
      name: "medhanialem-ground", color: 0xffffff, colorVariation: 0.35, detailScale: 2.0, bump: 0.1, pits: 0.4, vertexColors: true, bedding: 0, lichen: 0, streaks: 0,
    }),
    courtyardFloor: createStoneMaterial({
      name: "medhanialem-courtyard-ground", color: 0xffffff, colorVariation: 0.3, detailScale: 2.4, bump: 0.05, streaks: 0, pits: 0.5, vertexColors: true, bedding: 0,
    }),
    hills: new THREE.MeshStandardMaterial({ name: "medhanialem-hills", vertexColors: true, roughness: 1 }),
    plants: new THREE.MeshStandardMaterial({ name: "medhanialem-plants", vertexColors: true, roughness: 0.9 }),
    grass: grass.material,
    membrane: new THREE.MeshStandardMaterial({ name: "medhanialem-membrane", color: 0xe2d3ae, roughness: 0.85, side: THREE.DoubleSide }),
    steel: new THREE.MeshStandardMaterial({ name: "medhanialem-steel", color: 0xc8ccd0, roughness: 0.45, metalness: 0.6 }),
  };
}

export const beteMedhaneAlem: SiteDefinition = {
  id: "bete-medhanialem",
  name: "Bete Medhane Alem",
  // Morning sun from the south-east: it lights the east end and the south colonnade.
  sun: { elevation: 52, azimuth: 128, intensity: 3.0, shadowCenter: [0, 5, 0], shadowExtent: 36 },
  views: {
    overview: { label: "Rim (SE)", position: [30, 24, 27], target: [0, 4, 0] },
    west: { label: "West front", position: [-21.8, 8.6, -6.8], target: [-14.2, 5, 0.6], fov: 62 },
    east: { label: "East end", position: [21.8, 8.6, 6.8], target: [14.2, 5, -0.6], fov: 62 },
    north: { label: "North side", position: [2, 23, -26], target: [0, 4.5, -4], fov: 56 },
    south: { label: "South side", position: [-2, 23, 26], target: [0, 4.5, 4], fov: 56 },
    top: { label: "Top-down", position: [0, 70, 0.01], target: [0, 0, 0], fov: 42 },
    roof: { label: "Roof", position: [-24, 26, 20], target: [0, 9, 0] },
    frieze: { label: "Frieze", position: [4.5, 12.6, 17.2], target: [1.5, 9.7, 10.9], fov: 50 },
    colonnade: { label: "Colonnade", position: [-4, 2.65, 13.6], target: [10, 5.2, 10.4], fov: 62 },
    corner: { label: "NE corner", position: [21.5, 2.6, -15.6], target: [14.5, 5.5, -9.8], fov: 58 },
    ambulatory: { label: "Ambulatory", position: [-12.2, 2.6, 10.2], target: [12, 4.2, 9.9], fov: 60 },
    entrance: { label: "West door", position: [-21, 1.75, 0.4], target: [-14, 3.2, 0], fov: 55 },
    interior: { label: "Interior", position: [-8.9, 2.6, 0.2], target: [4, 4.3, 0], fov: 72 },
    aisles: { label: "Five aisles", position: [-8.6, 2.6, 7.5], target: [0.5, 3.8, -5.5], fov: 72 },
    vault: { label: "Nave vault", position: [-4.6, 2.6, 0.05], target: [3.2, 8.2, 0], fov: 72 },
    sanctuary: { label: "Sanctuary", position: [1.6, 2.6, 0.4], target: [7, 3.0, 0], fov: 66 },
    graves: { label: "Graves", position: [-6.0, 3.4, 4.9], target: [-2.9, 0.9, 6.95], fov: 64 },
  },
  defaultView: "overview",
  hotspots: HOTSPOTS,
  build(scene) {
    const grass = swayingGrassMaterial(0.08);
    const mats = createMaterials(grass);
    scene.fog = new THREE.FogExp2(0xbccbd9, 0.00045);
    const stone = new MeshBatch();
    buildExterior(stone, { walls: mats.walls, roof: mats.roof, masonry: mats.masonry, podium: mats.podium, dark: mats.dark });
    buildInterior(stone, { stone: mats.interiorStone, floor: mats.interiorFloor, dark: mats.dark, curtain: mats.curtain });
    const environment = buildEnvironment(mats);
    scene.add(...stone.build("medhanialem"), ...environment.objects, ...environment.shelter);
    const floor = floorHeight(environment.walk);
    return {
      walk: { map: buildWalkMap(environment.walk), spawn: walkSpawn() },
      // Ground outside the excavation; inside it the courtyard floor (≈ 0) or the podium.
      floorAt: (x, z) => (environment.walk.cut(x, z) > 1 ? floor(x, z) : 0),
      exposureAt: (p) => (insideChurch(p) ? INDOOR_EXPOSURE : 1),
      update: grass.update,
      layers: [{ id: "shelter", label: "modern shelter", objects: environment.shelter, visible: false }],
    };
  },
};
