import * as THREE from "three";
import { swayingGrassMaterial } from "@/engine/environment/vegetation";
import { createStoneMaterial } from "@/engine/materials/stone";
import { createWoodMaterial } from "@/engine/materials/wood";
import type { SiteDefinition } from "@/engine/types";
import { buildChurch } from "./church";
import { buildEnvironment } from "./environment";
import { HOTSPOTS } from "./hotspots";
import { buildWalkMap, floorHeight, walkSpawn } from "./walk";
import { DIMS, levels, SPOUT_ARMS } from "./dimensions";

/** Points on the wall face just below each spout, where rainwater runs down (r24). */
function spoutStains() {
  const lv = levels(DIMS);
  const end = DIMS.plan.span / 2;
  const at: Record<string, [number, number]> = { W: [-end, 0], E: [end, 0], N: [0, -end], S: [0, end] };
  return SPOUT_ARMS.arms.map((arm) => ({
    x: at[arm][0], y: lv.corniceBase - 0.05, z: at[arm][1], width: 0.45, length: 6,
  }));
}

function createMaterials(grass: ReturnType<typeof swayingGrassMaterial>) {
  const roofTop = levels(DIMS).wallTop;
  // Reddish volcanic tuff; lichen concentrates on upper registers and ledges (r5, r13, r15).
  const tuff = 0x86483a;
  return {
    walls: createStoneMaterial({
      name: "tuff-walls", color: tuff, colorVariation: 0.35, detailScale: 3.2, bump: 0.025,
      lichen: 1, lichenFromY: 6, lichenToY: 13.5, lichenOnLedges: 0.25, streaks: 0.6, contactShadeY: 1.2,
      stains: spoutStains(),
    }),
    // Roof: the same red tuff as the walls (user review of the Zamani panoramas), with the
    // same yellow-orange lichen, heavier on the flat surfaces; carved recesses read darker.
    roof: createStoneMaterial({
      name: "tuff-roof", color: tuff, colorVariation: 0.35, detailScale: 3.2, bump: 0.035,
      lichen: 0.75, lichenFromY: 11.5, lichenToY: 14, lichenOnLedges: 0, streaks: 0,
      cavityTopY: roofTop, cavityDepth: 0.12,
    }),
    rock: createStoneMaterial({
      // Excavated tuff (r37–r39): porous, banded, dark grey-brown with reddish and tan patches.
      name: "pit-rock", color: 0x5e3a30, colorVariation: 0.6, detailScale: 1.8, bump: 0.07, pits: 0.9, strata: 0.8,
      lichen: 0.3, lichenFromY: 10.5, lichenToY: 13.8, lichenOnLedges: 0.05, streaks: 0.8, contactShadeY: 2.5,
    }),
    // Terrain colour zones (bare rock, soil, dry grass) come from vertex colours.
    ground: createStoneMaterial({
      name: "ground", color: 0xffffff, colorVariation: 0.35, detailScale: 2.0, bump: 0.1, pits: 0.4, vertexColors: true, bedding: 0,
      // Lichen on the rim rock comes from the vertex colours (orange crust along the pit edge).
      lichen: 0, streaks: 0,
    }),
    // Interiors of cells and the tunnel: same rock, in deep shade.
    cell: createStoneMaterial({
      name: "cell-rock", color: 0x3e241d, colorVariation: 0.3, detailScale: 1.8, bump: 0.05, streaks: 0,
    }),
    // Distant highlands: colours by slope come from the vertices; fog adds the distance.
    hills: new THREE.MeshStandardMaterial({ name: "hills", vertexColors: true, roughness: 1 }),
    // Weathered boulders on the open land: greyer than the cut tuff, crusted with lichen.
    outcrop: createStoneMaterial({
      name: "outcrop", color: 0x6b4a3c, colorVariation: 0.45, detailScale: 2.2, bump: 0.06, pits: 0.6,
      lichen: 0.55, lichenFromY: -100, lichenToY: -99, lichenOnLedges: 0.35, greyLichen: 0.6, streaks: 0.3,
    }),
    plants: new THREE.MeshStandardMaterial({ name: "plants", vertexColors: true, roughness: 0.9 }),
    grass: grass.material,
    // Still, dark water in the carved tank: low roughness so it picks up the sky.
    water: new THREE.MeshStandardMaterial({ name: "water", color: 0x13180f, roughness: 0.06, metalness: 0, envMapIntensity: 1.2 }),
    // Rainwater over dust: muddy, so it reflects the sky only faintly.
    puddle: new THREE.MeshStandardMaterial({ name: "puddle", color: 0x24150f, roughness: 0.2, metalness: 0, envMapIntensity: 0.35 }),
    floor: createStoneMaterial({
      name: "trench-floor", color: 0x7a4838, colorVariation: 0.3, detailScale: 2.0, bump: 0.03, streaks: 0, pits: 0.4,
    }),
    // Worn rock and dust underfoot; dust and wet patches come from vertex colours (r30, r38).
    courtyard: createStoneMaterial({
      name: "courtyard-floor", color: 0xffffff, colorVariation: 0.35, detailScale: 2.6, bump: 0.05, streaks: 0, pits: 0.5, vertexColors: true,
    }),
    // Church door leaves (r3, r16, Zamani panoramas): old dark planks, partly greyed.
    wood: createWoodMaterial({ name: "door-wood", color: 0x5a3f2b, plankWidth: 0.16, weathering: 0.4 }),
    // Cell doors and the ladder: silver-grey weathered timber (Zamani panoramas).
    timber: createWoodMaterial({ name: "timber", color: 0x7a5a40, plankWidth: 0.2, weathering: 0.6 }),
    // Dark cloth hung in the open doorway (r34).
    curtain: new THREE.MeshStandardMaterial({ name: "curtain", color: 0x3b3a22, roughness: 1, side: THREE.DoubleSide }),
    interior: new THREE.MeshStandardMaterial({ name: "interior", color: 0x1a120f, roughness: 1, envMapIntensity: 0.15 }),
  };
}

export const beteGiyorgis: SiteDefinition = {
  id: "bete-giyorgis",
  name: "Bete Giyorgis",
  // Afternoon highland sun (Lalibela ≈ 12°N, 2,500 m) from the WSW, lighting the
  // porch side as in r13/r15. True north is unverified, so azimuth is a choice.
  sun: { elevation: 52, azimuth: 240, intensity: 3.0, shadowCenter: [2, 6, -4], shadowExtent: 60 },
  views: {
    overview: { label: "Rim (NW)", position: [-22, 20, -13], target: [-1, 5, 1] },
    top: { label: "Top-down", position: [0, 62, 0.01], target: [0, 6, 0], fov: 40 },
    roof: { label: "Roof oblique", position: [14, 32, 19], target: [0, 10, 0] },
    elevation: { label: "Rim (N)", position: [-7, 20, -21], target: [-1, 7, -1] },
    porch: { label: "Porch", position: [-21, 22, -9], target: [-4, 5, 1], fov: 45 },
    courtyard: { label: "Courtyard eye level", position: [-10.6, 1.7, 6.5], target: [0, 6.5, 0], fov: 60 },
    tunnel: { label: "From the tunnel", position: [-13.6, 1.6, 0], target: [-6, 3.4, 0], fov: 55 },
    corner: { label: "Worm's-eye corner", position: [-10, 1.6, 9], target: [-3, 8, 3], fov: 65 },
  },
  defaultView: "overview",
  // Hero shot: from beyond the north-west rim, low enough to show the highlands behind,
  // swinging slowly across the porch side; the church sits right of the page's headline.
  preview: { target: [-1, 11, 1], radius: 30, height: 7, startAngle: -2.15, speed: 0.03, arc: 0.9, fov: 46, shift: 0.22 },
  hotspots: HOTSPOTS,
  build(scene) {
    // Grass sways in the breeze, and the grass in the tank floats on the water.
    const grass = swayingGrassMaterial(0.08);
    const mats = createMaterials(grass);
    // Highland haze for depth: barely there near the site, thickening with distance so
    // the mountains step back in paler layers while keeping their silhouettes (r14).
    scene.fog = new THREE.FogExp2(0xbccbd9, 0.00045);
    const environment = buildEnvironment(DIMS, mats);
    const floor = floorHeight(environment.walk);
    scene.add(...buildChurch(DIMS, mats), ...environment.objects);
    return {
      walk: { map: buildWalkMap(DIMS, environment.walk), spawn: walkSpawn() },
      // Ground (or the tunnel floor) outside the open excavations; inside them, the floor
      // (≈ 0) is low enough. Rock benches at the wall foot must not lift the camera.
      floorAt: (x, z) => (environment.walk.cut(x, z) > 1 ? floor(x, z) : 0),
      update: grass.update,
    };
  },
};
