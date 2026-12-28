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
import { boxColumn } from "@/engine/controls/WalkMap";
import { buildApproach, onApproach } from "./approach";
import { buildCompound } from "./buildings";
import { buildGround, compoundGround, worldColumns } from "./environment";
import { buildGallery } from "./gallery";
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
    // Drone-like views: a slow circle over the compound, a steep oblique one from the
    // south-west, and a plan view with north at the top of the screen (the camera sits a
    // little south of its target, so screen-up is north).
    drone: { label: "Drone orbit", position: P(380, 980, 150), target: P(380, 430, 0), fov: 45, orbit: 3 },
    oblique: { label: "From the south-west", position: P(40, 900, 170), target: P(370, 450, 0), fov: 45 },
    aerial: { label: "Plan view", position: P(360, 436, 285), target: P(360, 430, 0), fov: 58 },
    // Roughly the drone's view in the footage of the restored gardens (Motion Array 3768944 @0:21).
    gardens: { label: "Gardens from the east", position: P(640, 600, 75), target: P(400, 560, 0), fov: 50 },
    castle: { label: "Fasilides Castle", position: [-40, 26, -32], target: [0, 10, 0] },
    // As the drone photographs of the restored approach: from the west-south-west down the passage
    // (worqamba-tours, images (5)), and from the castle roof towards the library (079be95d…).
    approach: { label: "Castle approach", position: [-66, 34, -38], target: [-4, 4, -34], fov: 50 },
    // Over the library towards the castle, as the close view of the false gates (worqamba-tours).
    gates: { label: "False gates", position: [-12, 27, -88], target: [0, 3, -36], fov: 45 },
    roofView: { label: "From the castle roof", position: [-6, 34, 4], target: [6, 0, -62], fov: 58 },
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
    // The compound as restored (photographs of the renewed compound, references/fasiledes-detail;
    // REFERENCE_ANALYSIS §5): rubble walls repointed in pale lime, so they read grey-beige and
    // light (images (6)–(13)); domes and rendered walls freshly limewashed off-white (gondar-1,
    // images (3), (11), (17)). The castle's own scene keeps its weathered look.
    const castleMats = createCastleMaterials(grass);
    const restoredRubble = createStoneMaterial({
      name: "fasil-ghebbi-restored-rubble", color: 0xb59d80, colorVariation: 0.25, detailScale: 3.2, bump: 0.045, pits: 0.12, bedding: 0,
      rubble: { size: 0.3, mortar: 0xcdbfa6, mortarWidth: 0.012 },
      lichen: 0.04, lichenFromY: 8, lichenToY: 18, greyLichen: 0.5, streaks: 0.25, contactShadeY: 1.0,
    });
    const limewash = createStoneMaterial({ name: "fasil-ghebbi-limewash", color: 0xe6dfd1, colorVariation: 0.12, detailScale: 1.4, bump: 0.006, bedding: 0, streaks: 0.15, contactShadeY: 0.8 });
    const mats = { ...castleMats, rubble: restoredRubble, dome: limewash };
    const render = limewash;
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
    // The walled range from the library towards the castle, not on the plan's key (gallery.ts).
    const gallery = buildGallery(batch, kitMats);
    // The curtain wall is restored too (images (2)).
    const walls = buildWalls(batch, { ...kitMats, ruin: restoredRubble });
    // The approach to the castle: slab court at the stair's foot, then the arch, walled passage and gate piers running west-south-west.
    const slabs = createStoneMaterial({ name: "fasil-ghebbi-slabs", color: 0xcdbfa6, colorVariation: 0.2, detailScale: 2.4, bump: 0.008, bedding: 0, streaks: 0, lichen: 0, slabs: { length: 1.0, width: 0.6 } });
    const bands = createStoneMaterial({ name: "fasil-ghebbi-bands", color: 0x6f6a63, colorVariation: 0.25, detailScale: 3, bump: 0.01, bedding: 0, streaks: 0, lichen: 0, slabs: { length: 0.6, width: 0.32 } });
    for (const [m, f] of [[slabs, -2], [bands, -4]] as const) { m.polygonOffset = true; m.polygonOffsetFactor = f; }
    const approachSolids = buildApproach(batch, { slabs, bands, limewash, rubble: restoredRubble, dressing: mats.dressing, timber: mats.timber }, compoundGround());
    scene.add(...batch.build("fasil-ghebbi"));

    // Columns for walking round the buildings, the wall and the gate piers.
    const buildingColumns = worldColumns([...placed, ...gallery, ...walls.gates]);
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
      onApproach(x, z) ||
      buildingColumns.some((c) => c.contains(x, z)) || wallColumns.some((c) => c.contains(x, z)) ||
      castleSolids.some((b) => x > b.x0 - 2 && x < b.x1 + 2 && z > b.z0 - 2 && z < b.z1 + 2);
    const ground = buildGround(mats, blocked);
    scene.add(...ground.objects, ...ground.bollards);
    const approachColumns = approachSolids.map((b) => boxColumn(b.x0, b.x1, b.z0, b.z1, b.top));
    const bedColumn: SolidColumn = { contains: ground.inBed, top: (x, z) => ground.ground(x, z) + 0.9 };

    const walk = buildWalkMap({ ground: ground.ground, solids: castleSolids, obstacles: ground.obstacles, walkRadius: 330 }, [...buildingColumns, ...wallColumns, ...approachColumns, bedColumn]);
    return {
      walk: { map: walk, spawn: { x: P(262, 830, 0)[0], z: P(262, 830, 0)[2], yaw: -Math.PI / 6, pitch: 0.05 } },
      floorAt: () => 0,
      exposureAt: (p) => (insideCastle(p) ? INDOOR_EXPOSURE : 1),
      update: grass.update,
      layers: [{ id: "path-lights", label: "path lights", objects: ground.bollards, visible: true }],
    };
  },
};
