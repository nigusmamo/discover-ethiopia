import * as THREE from "three";
import type { SolidColumn } from "@/engine/controls/WalkMap";
import { swayingGrassMaterial } from "@/engine/environment/vegetation";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { createStoneMaterial } from "@/engine/materials/stone";
import type { SiteDefinition } from "@/engine/types";
import { buildBalconies } from "../fasilides-castle/balconies";
import { BLOCK, FRAME_BEARING } from "../fasilides-castle/dimensions";
import { buildCastleContext } from "../fasilides-castle/environment";
import { buildKeep } from "../fasilides-castle/keep";
import { createCastleMaterials, INDOOR_EXPOSURE } from "../fasilides-castle/site";
import { buildEntranceStair } from "../fasilides-castle/stairs";
import { buildTowers } from "../fasilides-castle/towers";
import { buildWalkMap, insideCastle } from "../fasilides-castle/walk";
import { buildCompound } from "./buildings";
import { buildGround, worldColumns } from "./environment";
import { HOTSPOTS } from "./hotspots";
import { fromPlan } from "./layout";
import { buildWalls, WALL } from "./walls";

/** A true compass bearing (degrees) expressed in the scene's frame (Fasilides Castle's). */
const bearing = (trueDeg: number) => (trueDeg - FRAME_BEARING + 360) % 360;

/** Scene position of a point on the plan, at height y. */
const P = (px: number, py: number, y: number): [number, number, number] => {
  const [x, z] = fromPlan(px, py);
  return [x, y, z];
};

export const fasilGhebbi: SiteDefinition = {
  id: "fasil-ghebbi",
  name: "Fasil Ghebbi",
  sun: { elevation: 48, azimuth: bearing(235), intensity: 3.0, shadowCenter: [60, 10, -90], shadowExtent: 170 },
  views: {
    overview: { label: "Whole enclosure", position: P(720, 900, 120), target: P(380, 420, 0), fov: 50 },
    aerial: { label: "Aerial", position: P(380, 420, 380), target: P(380, 421, 0), fov: 50 },
    castle: { label: "Fasilides Castle", position: [-40, 26, -32], target: [0, 10, 0] },
    castles: { label: "Two castles", position: P(560, 700, 30), target: P(440, 600, 8), fov: 55 },
    iyasu: { label: "Iyasu I", position: P(540, 520, 14), target: P(471, 562, 7), fov: 55 },
    library: { label: "Library & chancellery", position: P(380, 520, 10), target: P(290, 460, 7), fov: 58 },
    dawit: { label: "Dawit's hall", position: P(470, 410, 12), target: P(420, 322, 4), fov: 55 },
    north: { label: "Bakaffa & Mentewab", position: P(470, 250, 26), target: P(370, 120, 6), fov: 55 },
    churches: { label: "Churches", position: P(470, 210, 22), target: P(530, 220, 4), fov: 58 },
    gate: { label: "South gates", position: P(280, 870, 8), target: P(260, 780, 4), fov: 55 },
    court: { label: "Court room", position: [-7.9, 9.2, -7.2], target: [6, 10.2, -6.8], fov: 70 },
  },
  defaultView: "overview",
  hotspots: HOTSPOTS,
  build(scene) {
    const grass = swayingGrassMaterial(0.07);
    const mats = createCastleMaterials(grass);
    const render = createStoneMaterial({ name: "fasil-ghebbi-render", color: 0xc2a982, colorVariation: 0.4, detailScale: 1.6, bump: 0.012, bedding: 0, streaks: 0.6, contactShadeY: 1.4, lichen: 0.1, lichenFromY: 6, lichenToY: 12, greyLichen: 0.5 });
    const thatch = createStoneMaterial({ name: "fasil-ghebbi-roofs", color: 0x55473a, colorVariation: 0.3, detailScale: 4, bump: 0.05, bedding: 0, streaks: 0.3 });
    const kitMats = { ...mats, render, thatch };
    scene.fog = new THREE.FogExp2(0xc4cfda, 0.0011);

    const batch = new MeshBatch();
    buildKeep(batch, mats);
    buildTowers(batch, mats);
    buildEntranceStair(batch, mats);
    buildBalconies(batch, mats.timber);
    // The castle's surroundings, its corridor running on to the Awaj Mangaria tower (plan key 3).
    const castleSolids = buildCastleContext(batch, mats, 13);
    const placed = buildCompound(batch, kitMats);
    const walls = buildWalls(batch, kitMats);
    scene.add(...batch.build("fasil-ghebbi"));

    // Columns for walking round the buildings, the wall and the gate piers.
    const buildingColumns = worldColumns([...placed, ...walls.gates]);
    const wallColumns: SolidColumn[] = walls.segments.map((s) => {
      const ab = s.b.clone().sub(s.a), len2 = ab.lengthSq();
      return {
        contains: (x, z) => {
          const t = THREE.MathUtils.clamp(((x - s.a.x) * ab.x + (z - s.a.y) * ab.y) / len2, 0, 1);
          return Math.hypot(x - (s.a.x + ab.x * t), z - (s.a.y + ab.y * t)) <= WALL.thickness / 2 + 0.1;
        },
        top: () => WALL.height + 1,
      };
    });
    const blocked = (x: number, z: number) =>
      (Math.abs(x) < BLOCK.halfX + 6 && Math.abs(z) < BLOCK.halfZ + 30) ||
      buildingColumns.some((c) => c.contains(x, z)) || wallColumns.some((c) => c.contains(x, z)) ||
      castleSolids.some((b) => x > b.x0 - 2 && x < b.x1 + 2 && z > b.z0 - 2 && z < b.z1 + 2);
    const ground = buildGround(mats, blocked);
    scene.add(...ground.objects);

    const walk = buildWalkMap({ ground: ground.ground, solids: castleSolids, obstacles: ground.obstacles, walkRadius: 330 }, [...buildingColumns, ...wallColumns]);
    return {
      walk: { map: walk, spawn: { x: P(262, 830, 0)[0], z: P(262, 830, 0)[2], yaw: -Math.PI / 6, pitch: 0.05 } },
      floorAt: () => 0,
      exposureAt: (p) => (insideCastle(p) ? INDOOR_EXPOSURE : 1),
      update: grass.update,
    };
  },
};
