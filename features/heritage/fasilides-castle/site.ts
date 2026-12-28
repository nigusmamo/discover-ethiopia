import * as THREE from "three";
import { swayingGrassMaterial } from "@/engine/environment/vegetation";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { scaleIndirectLight } from "@/engine/materials/painted";
import { createStoneMaterial } from "@/engine/materials/stone";
import { createWoodMaterial } from "@/engine/materials/wood";
import type { SiteDefinition } from "@/engine/types";
import { buildBalconies } from "./balconies";
import { FRAME_BEARING } from "./dimensions";
import { buildEnvironment } from "./environment";
import { HOTSPOTS } from "./hotspots";
import { buildKeep } from "./keep";
import { restorationLayer } from "./restoration";
import { buildEntranceStair } from "./stairs";
import { buildTowers } from "./towers";
import { buildWalkMap, insideCastle, walkSpawn } from "./walk";

/** Indirect light inside, relative to outdoors; the eye's adaptation is imitated by exposure. */
const INDOOR = 0.3;
export const INDOOR_EXPOSURE = 2.2;

/** The castle's materials; the enclosure scene (fasil-ghebbi) shares them. */
export function createCastleMaterials(grass: ReturnType<typeof swayingGrassMaterial>) {
  // Brown basalt rubble in pale lime mortar, warm tan in daylight (en, de; f04–f09; Zamani model u00–u10).
  const rubble = createStoneMaterial({
    name: "fasilides-rubble", color: 0x9a7d60, colorVariation: 0.3, detailScale: 3.2, bump: 0.05, pits: 0.2, bedding: 0,
    rubble: { size: 0.3, mortar: 0xa38d71, mortarWidth: 0.011 },
    lichen: 0.18, lichenFromY: 6, lichenToY: 18, lichenOnLedges: 0.2, greyLichen: 0.5, streaks: 0.6, contactShadeY: 1.6, moss: 0.25, mossToY: 1.4,
  });
  const ruin = createStoneMaterial({
    name: "fasilides-ruin", color: 0x6f5c48, colorVariation: 0.35, detailScale: 3.0, bump: 0.06, bedding: 0,
    rubble: { size: 0.28, mortar: 0x7d705c, mortarWidth: 0.02 },
    lichen: 0.35, lichenFromY: 0.5, lichenToY: 4, lichenOnLedges: 0.4, greyLichen: 0.6, streaks: 0.4, contactShadeY: 1.0, moss: 0.6, mossToY: 2.2,
  });
  // Domes and vaults: a weathered lime render, dark grey and crusted with lichen (f04, f05, f07).
  const dome = createStoneMaterial({
    name: "fasilides-dome", color: 0x5f5a52, colorVariation: 0.45, detailScale: 2.2, bump: 0.035, bedding: 0, pits: 0.3,
    lichen: 0.35, lichenFromY: 15, lichenToY: 21, lichenOnLedges: 0.5, greyLichen: 0.95, streaks: 0.7,
  });
  // Wine-coloured tuff of the arch dressings (en; "red volcanic stone", UMN).
  const tuff = createStoneMaterial({ name: "fasilides-tuff", color: 0x7e3a2c, colorVariation: 0.3, detailScale: 4, bump: 0.025, pits: 0.35, bedding: 0, streaks: 0.3 });
  const plaster = createStoneMaterial({
    name: "fasilides-plaster", color: 0xe0b878, colorVariation: 0.3, detailScale: 1.4, bump: 0.008, bedding: 0, streaks: 0.35, contactShadeY: 1.0, indirect: INDOOR * 1.4,
  });
  const floor = createStoneMaterial({ name: "fasilides-floor", color: 0x6d675f, colorVariation: 0.3, detailScale: 2.2, bump: 0.015, bedding: 0, streaks: 0, indirect: INDOOR });
  const deck = createStoneMaterial({ name: "fasilides-deck", color: 0x6f675c, colorVariation: 0.4, detailScale: 2.0, bump: 0.02, bedding: 0, lichen: 0.3, lichenFromY: 13, lichenToY: 15, greyLichen: 0.9, streaks: 0 });
  const timber = createWoodMaterial({ name: "fasilides-timber", color: 0x4d3524, plankWidth: 0.2, weathering: 0.35 });
  // Door and shutter leaves: warm brown planks, lightly weathered (Zamani model u00, u01; f10, f60).
  const doors = createWoodMaterial({ name: "fasilides-doors", color: 0x7b5434, plankWidth: 0.16, weathering: 0.15 });
  // Pale dressed stone of pilasters, string courses and copings (u03, u05).
  const dressing = createStoneMaterial({ name: "fasilides-dressing", color: 0xc4ad88, colorVariation: 0.25, detailScale: 3.5, bump: 0.015, bedding: 0, streaks: 0.4, pits: 0.2 });
  const fresco = new THREE.MeshStandardMaterial({ name: "fasilides-fresco", color: 0x8c4b33, roughness: 1, transparent: true, opacity: 0.55 });
  scaleIndirectLight(fresco, INDOOR);
  const dark = new THREE.MeshStandardMaterial({ name: "fasilides-dark", color: 0x0e0b09, roughness: 1, envMapIntensity: 0.1 });
  for (const m of [rubble, dome, plaster, deck, floor]) m.shadowSide = THREE.DoubleSide;
  return {
    rubble, ruin, dome, tuff, plaster, floor, deck, timber, doors, dressing, fresco, dark,
    ground: createStoneMaterial({ name: "fasilides-ground", color: 0xffffff, colorVariation: 0.3, detailScale: 2.0, bump: 0.06, vertexColors: true, bedding: 0, lichen: 0, streaks: 0 }),
    hills: new THREE.MeshStandardMaterial({ name: "fasilides-hills", vertexColors: true, roughness: 1 }),
    plants: new THREE.MeshStandardMaterial({ name: "fasilides-plants", vertexColors: true, roughness: 0.9 }),
    grass: grass.material,
  };
}

/** A true compass bearing (degrees) expressed in the castle's local frame. */
const bearing = (trueDeg: number) => (trueDeg - FRAME_BEARING + 360) % 360;

export const fasilidesCastle: SiteDefinition = {
  id: "fasilides-castle",
  name: "Fasilides Castle",
  // Afternoon sun from the west-south-west, as in most photographs of the balcony front.
  sun: { elevation: 46, azimuth: bearing(235), intensity: 3.0, shadowCenter: [0, 10, 0], shadowExtent: 34 },
  views: {
    overview: { label: "Full exterior", position: [-40, 26, -32], target: [0, 10, 0] },
    front: { label: "Entrance front", position: [-3, 10, -46], target: [-1, 11, 0], fov: 50 },
    balconyFront: { label: "Balcony front", position: [-46, 10, 2], target: [0, 11, 1], fov: 50 },
    rear: { label: "South-east front", position: [3, 10, 46], target: [0, 11, 0], fov: 50 },
    east: { label: "North-east front", position: [46, 10, -3], target: [0, 11, 0], fov: 50 },
    aerial: { label: "Aerial", position: [0, 80, 0.01], target: [0, 0, 0], fov: 42 },
    entrance: { label: "Main entrance", position: [-2.2, 2.2, -33], target: [-5.4, 6.0, -15], fov: 55 },
    tower: { label: "Corner tower", position: [-21, 13, -21], target: [-10, 17, -10.8], fov: 45 },
    tallTower: { label: "Tall tower", position: [-27, 22, 22], target: [-7, 21, 7], fov: 50 },
    roof: { label: "Roof", position: [20, 28, -20], target: [0, 15, 0] },
    balcony: { label: "Balcony", position: [-17, 10, -11], target: [-10.6, 8.4, -2], fov: 55 },
    groundFloor: { label: "Ground floor", position: [-8, 1.7, -0.4], target: [6, 3.2, -0.4], fov: 70 },
    courtRoom: { label: "Court room", position: [-7.9, 9.2, -7.2], target: [6, 10.2, -6.8], fov: 70 },
    dining: { label: "Dining rooms", position: [7.6, 9.2, 6.6], target: [-2, 9.4, 3.2], fov: 72 },
    staircase: { label: "Staircase", position: [-8.25, 1.7, 5.05], target: [-5.2, 3.4, 6.2], fov: 78 },
    upperFloor: { label: "Upper floor", position: [-5.4, 15.9, 9.2], target: [-8.6, 16.4, 5.4], fov: 78 },
    bedroom: { label: "Bedroom", position: [-5.4, 21.4, 9.2], target: [-9.6, 21.2, 6.2], fov: 78 },
  },
  defaultView: "overview",
  hotspots: HOTSPOTS,
  build(scene) {
    const grass = swayingGrassMaterial(0.07);
    const mats = createCastleMaterials(grass);
    scene.fog = new THREE.FogExp2(0xc4cfda, 0.0012);
    const batch = new MeshBatch();
    buildKeep(batch, mats);
    buildTowers(batch, mats);
    buildEntranceStair(batch, mats);
    buildBalconies(batch, mats.timber);
    const environment = buildEnvironment(mats);
    scene.add(...batch.build("fasilides"), ...environment.objects);
    return {
      walk: { map: buildWalkMap(environment.walk), spawn: walkSpawn() },
      floorAt: () => 0,
      exposureAt: (p) => (insideCastle(p) ? INDOOR_EXPOSURE : 1),
      update: grass.update,
      layers: [restorationLayer(Object.values(mats) as THREE.Material[])],
    };
  },
};
