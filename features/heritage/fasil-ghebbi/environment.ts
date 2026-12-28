import * as THREE from "three";
import type { SolidColumn } from "@/engine/controls/WalkMap";
import { hillsGeometry, mixRgb, ridgeField, type Rgb } from "@/engine/environment/landscape";
import { eucalyptusGeometry, grassBladeGeometry, instanced, roundCrownTreeGeometry, scatter, seededRng, shrubGeometry, treeGeometry, type Placement } from "@/engine/environment/vegetation";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { buildTerrain, polygonSignedDistance } from "@/engine/geometry/terrain";
import { createStoneMaterial } from "@/engine/materials/stone";
import { fbm3 } from "@/engine/utils/noise";
import { BLOCK } from "../fasilides-castle/dimensions";
import type { LocalBox } from "./kit";
import { buildBollards, buildGrassBeds, buildPaving, buildSteppingStones, createCrazyPaving, OPEN_LAWN, walkwayDistance, walkways } from "./landscape";
import { CURTAIN, fromPlan, GATES } from "./layout";

/**
 * The ground of the enclosure as renewed (REFERENCE_ANALYSIS §5): mown lawns over the whole
 * compound, crossed by the paved walkways (landscape.ts); broad-leaved shade trees in a
 * dense band along the inside of the wall and in groups on the lawns, with a few
 * jacarandas; worn earth only at the gates. Outside, a few trees and the hills beyond.
 */
export interface GroundMaterials { ground: THREE.Material; hills: THREE.Material; plants: THREE.Material; grass: THREE.Material }

const TERRAIN = { innerHalf: 240, innerCell: 1.5, outerHalf: 600, outerCell: 10, rings: [{ half: 1200, cell: 40 }] };

/** The enclosure's outline in the scene, for colouring and for keeping trees in or out. */
export const enclosure = () => CURTAIN.map(([px, py]) => new THREE.Vector2(...fromPlan(px, py)));

/** Level at the castle, rising gently northwards across the enclosure, then the hills. */
export function compoundGround() {
  return (x: number, z: number) => {
    const r = Math.hypot(x, z);
    let h = 0.08 * (fbm3(x * 0.12, 2.1, z * 0.12) - 0.5);
    const near = THREE.MathUtils.smoothstep(r, 24, 90);
    h += near * (2.2 * (fbm3(x * 0.015, 4.4, z * 0.015) - 0.5));
    const far = THREE.MathUtils.smoothstep(r, 380, 900);
    h += far * (70 * fbm3(x * 0.003, 9.1, z * 0.003) + 30);
    return h + 10 * far * ridgeField(x * 0.5, z * 0.5);
  };
}

/** Oriented plan boxes of the buildings, for keeping trees away and for walking. */
export function worldColumns(placed: { matrix: THREE.Matrix4; boxes: LocalBox[] }[]): SolidColumn[] {
  return placed.flatMap(({ matrix, boxes }) => {
    const inv = matrix.clone().invert();
    const p = new THREE.Vector3();
    return boxes.map((b): SolidColumn => ({
      contains: (x, z) => {
        p.set(x, 0, z).applyMatrix4(inv);
        return p.x >= b.x0 && p.x <= b.x1 && p.z >= b.z0 && p.z <= b.z1;
      },
      top: () => b.top,
    }));
  });
}

export interface Ground {
  objects: THREE.Object3D[];
  ground: (x: number, z: number) => number;
  obstacles: { x: number; z: number; radius: number; height: number }[];
  /** Modern visitor equipment (bollard lights), for a layer of its own. */
  bollards: THREE.Object3D[];
  /** True inside a planted bed (not walked through). */
  inBed: (x: number, z: number) => boolean;
}

export function buildGround(mats: GroundMaterials, blocked: (x: number, z: number) => boolean): Ground {
  const ground = compoundGround();
  const sdEnclosure = polygonSignedDistance(enclosure(), 60);
  const colour = groundColour(sdEnclosure);
  const batch = new MeshBatch();
  const terrain = buildTerrain({ ...TERRAIN, height: ground, cut: () => 10, color: colour });
  for (const g of [terrain.inner, terrain.outer, ...terrain.rings]) batch.add(mats.ground, g);
  const objects: THREE.Object3D[] = batch.build("fasil-ghebbi-ground");
  const edge = TERRAIN.rings[TERRAIN.rings.length - 1];
  const hills = new THREE.Mesh(hillsGeometry(ground, (x, z) => colour(x, z), edge.half, edge.cell), mats.hills);
  hills.name = "fasil-ghebbi-ground:hills";
  objects.push(hills);
  const paths = walkways();
  const onPath = walkwayDistance(paths);
  objects.push(buildPaving(paths, ground, createCrazyPaving()));
  // Stepping stones: flat, warm red-brown stones, each one piece (images (7)).
  const stepping = createStoneMaterial({ name: "fasil-ghebbi-stepping", color: 0xa4705a, colorVariation: 0.3, detailScale: 3, bump: 0.02, bedding: 0, streaks: 0, lichen: 0 });
  objects.push(...buildSteppingStones(ground, stepping));
  const beds = buildGrassBeds(paths, ground, mats.grass, mats.plants, grassBladeGeometry());
  objects.push(...beds.objects);
  const veg = vegetation(ground, sdEnclosure, (x, z) => blocked(x, z) || beds.inBed(x, z), onPath, mats);
  objects.push(...veg.objects);
  const bollards = buildBollards(paths, ground, (x, z) => !blocked(x, z) && onPath(x, z) > 0.2 && !beds.inBed(x, z));
  return { objects, ground, obstacles: veg.obstacles, bollards, inBed: beds.inBed };
}

/** Mown lawn inside the enclosure, with a few thinner patches and worn earth at the gates; the town's red earth outside. */
function groundColour(sd: (x: number, z: number) => number) {
  // The lawns in the footage are a strong, even green; the land outside stays as it was.
  const lawn: Rgb = [0.075, 0.15, 0.035];
  const green: Rgb = [0.08, 0.105, 0.04];
  const dry: Rgb = [0.21, 0.17, 0.085];
  const earth: Rgb = [0.17, 0.11, 0.07];
  const town: Rgb = [0.16, 0.12, 0.09];
  const gates = GATES.map((g) => fromPlan(...g.plan));
  return (x: number, z: number): Rgb => {
    const inside = 1 - THREE.MathUtils.smoothstep(sd(x, z), -2, 2);
    let c = mixRgb(green, dry, THREE.MathUtils.smoothstep(fbm3(x * 0.03, 3.3, z * 0.03), 0.42, 0.64));
    // Inside: lawn, with broad, faint mowing and wear variation and only a few thin patches,
    // and the faint stripes of the mower seen in the aerial photographs (images (16), gondar-1).
    const thin = 0.3 * THREE.MathUtils.smoothstep(fbm3(x * 0.025, 8.1, z * 0.025), 0.58, 0.7);
    const stripe = 1 + 0.045 * Math.sign(Math.sin(((x + z * 0.35) / 2.6) * Math.PI));
    c = mixRgb(c, mixRgb(lawn, dry, thin).map((v) => v * stripe) as Rgb, inside);
    c = c.map((v) => v * (0.9 + 0.2 * fbm3(x * 0.4, 6.6, z * 0.4))) as Rgb;
    // Worn earth round the castle's foot and in front of each gate, on both sides.
    const foot = Math.max(Math.abs(x) - BLOCK.halfX - 3, Math.abs(z) - BLOCK.halfZ - 3);
    c = mixRgb(c, earth, 0.7 * (1 - THREE.MathUtils.smoothstep(foot, 0, 4)));
    let gate = Infinity;
    for (const [gx, gz] of gates) gate = Math.min(gate, Math.hypot(x - gx, z - gz));
    c = mixRgb(c, earth, 0.75 * (1 - THREE.MathUtils.smoothstep(gate, 3, 9)));
    return mixRgb(c, town, 0.45 * THREE.MathUtils.smoothstep(sd(x, z), 4, 30));
  };
}

function vegetation(ground: (x: number, z: number) => number, sd: (x: number, z: number) => number, blocked: (x: number, z: number) => boolean, onPath: (x: number, z: number) => number, mats: GroundMaterials) {
  const rng = seededRng(1636);
  const out: THREE.Object3D[] = [];
  const obstacles: { x: number; z: number; radius: number; height: number }[] = [];
  const free = (x: number, z: number, m: number) => !blocked(x, z) && !blocked(x + m, z) && !blocked(x - m, z) && !blocked(x, z + m) && !blocked(x, z - m) && Math.abs(sd(x, z)) > 3 && Math.hypot(x, z) > 30 && onPath(x, z) > m;
  const place = (x: number, z: number, scale: number, sink = 0): Placement => ({ x, z, y: ground(x, z) - sink * scale, scale, rotation: rng() * Math.PI * 2 });

  // Where trees stand (drone footage, §5; g36): a dense band of big shade trees along the
  // inside of the wall, and groves of a few trees each on the lawns round the open central
  // lawn, which stays clear; outside, a few trees as context.
  const sdOpen = polygonSignedDistance(OPEN_LAWN.map(([px, py]) => new THREE.Vector2(...fromPlan(px, py))), 40);
  const belt = scatter(rng, 300, 330, 7, (x, z) => { const d = sd(x, z); return d < -3.5 && d > -18 && free(x, z, 3); });
  const groves = scatter(rng, 26, 330, 26, (x, z) => sd(x, z) < -22 && sdOpen(x, z) > 8 && free(x, z, 4));
  const lawn: THREE.Vector2[] = [];
  for (const g of groves) {
    const n = 3 + Math.floor(rng() * 5);
    for (let k = 0, tries = 0; k < n && tries < 40; tries++) {
      const a = rng() * Math.PI * 2, r = 3 + rng() * 9;
      const p = new THREE.Vector2(g.x + Math.cos(a) * r, g.y + Math.sin(a) * r);
      if (sdOpen(p.x, p.y) < 4 || sd(p.x, p.y) > -6 || !free(p.x, p.y, 3) || lawn.some((q) => q.distanceTo(p) < 6)) continue;
      lawn.push(p);
      k++;
    }
  }
  const outside = scatter(rng, 160, 420, 8, (x, z) => sd(x, z) > 6 && rng() < 0.5);

  // Trees inside the walls are seen up close and get finer crowns; those outside, only from afar.
  type Kind = "eucalyptus" | "round" | "spreading" | "farEucalyptus" | "farRound";
  const kinds: Record<Kind, { geometry: THREE.BufferGeometry[]; radius: number; height: number; items: Placement[][] }> = {
    eucalyptus: { geometry: [eucalyptusGeometry(31, 1), eucalyptusGeometry(57, 1)], radius: 0.4, height: 14, items: [[], []] },
    round: { geometry: [roundCrownTreeGeometry(11, 1), roundCrownTreeGeometry(42, 1)], radius: 0.35, height: 5, items: [[], []] },
    spreading: { geometry: [treeGeometry(9), treeGeometry(23)], radius: 0.4, height: 4, items: [[], []] },
    farEucalyptus: { geometry: [eucalyptusGeometry(31), eucalyptusGeometry(57)], radius: 0.4, height: 14, items: [[], []] },
    farRound: { geometry: [roundCrownTreeGeometry(11), roundCrownTreeGeometry(42)], radius: 0.35, height: 5, items: [[], []] },
  };
  const plant = (p: THREE.Vector2, kind: Kind, scale: number, tint?: THREE.Color) => {
    const k = kinds[kind];
    if (Math.hypot(p.x, p.y) < 330) obstacles.push({ x: p.x, z: p.y, radius: k.radius * scale, height: k.height });
    k.items[Math.floor(rng() * k.items.length)].push({ ...place(p.x, p.y, scale, 0.03), stretch: 0.9 + rng() * 0.25, tint: tint ?? new THREE.Color().setScalar(0.75 + rng() * 0.35) });
  };
  // Jacaranda in flower along the east wall (3768944 @0:21): the round crown tinted mauve.
  const jacaranda = () => new THREE.Color(2.3, 0.95, 2.7).multiplyScalar(0.85 + rng() * 0.25);
  // The shade trees in the footage spread 8–14 m: the round crown at 1.4–2.3 times its size.
  for (const p of belt) { const r = rng(); plant(p, r < 0.05 ? "eucalyptus" : r < 0.8 ? "round" : "spreading", r < 0.05 ? 1 + rng() * 0.3 : 1.4 + rng() * 0.8, r > 0.95 ? jacaranda() : undefined); }
  for (const p of lawn) { const r = rng(); plant(p, r < 0.85 ? "round" : "spreading", 1.5 + rng() * 0.8, r < 0.06 ? jacaranda() : undefined); }
  for (const p of outside) plant(p, rng() < 0.55 ? "farEucalyptus" : "farRound", 0.85 + rng() * 0.45);
  for (const [kind, k] of Object.entries(kinds)) {
    k.geometry.forEach((geometry, i) => {
      const mesh = instanced(geometry, mats.plants, k.items[i], `fasil-ghebbi-ground:${kind}-${i}`);
      mesh.castShadow = true;
      out.push(mesh);
    });
  }

  // Shrubs only in the band under the trees by the wall; the open lawns are clean.
  const shrubs = scatter(rng, 220, 330, 3, (x, z) => { const d = sd(x, z); return d < -3.5 && d > -18 && free(x, z, 1); });
  const shrubMesh = instanced(shrubGeometry(5), mats.plants, shrubs.map((p) => ({ ...place(p.x, p.y, 0.5 + rng() * 0.6, 0.1), stretch: 0.6 + rng() * 0.4, tint: new THREE.Color(0.9, 1, 0.85).multiplyScalar(0.8 + rng() * 0.3) })), "fasil-ghebbi-ground:shrubs");
  shrubMesh.castShadow = true;
  out.push(shrubMesh);
  // Short, mown grass in tufts over the lawns (none on the paving), lending them depth up
  // close; densest along the walks and on the open lawn, where visitors look at it.
  const blades: Placement[] = [];
  const tufts = [
    ...scatter(rng, 900, 330, 2.5, (x, z) => free(x, z, 0.5) && sd(x, z) < 0),
    ...scatter(rng, 2400, 330, 1.0, (x, z) => sd(x, z) < 0 && onPath(x, z) > 0.2 && onPath(x, z) < 7 && !blocked(x, z)),
  ];
  for (const c of tufts) {
    for (let k = 0; k < 30; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 1.3;
      const x = c.x + Math.cos(a) * r, z = c.y + Math.sin(a) * r;
      if (onPath(x, z) < 0.15) continue;
      blades.push({ ...place(x, z, 0.14 + rng() * 0.14), tilt: (rng() - 0.5) * 0.5, tint: new THREE.Color(0.16 + rng() * 0.08, 0.3 + rng() * 0.08, 0.07) });
    }
  }
  out.push(instanced(grassBladeGeometry(), mats.grass, blades, "fasil-ghebbi-ground:grass"));
  return { objects: out, obstacles };
}
