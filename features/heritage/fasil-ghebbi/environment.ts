import * as THREE from "three";
import type { SolidColumn } from "@/engine/controls/WalkMap";
import { hillsGeometry, mixRgb, ridgeField, type Rgb } from "@/engine/environment/landscape";
import { grassBladeGeometry, instanced, scatter, seededRng, shrubGeometry, tallTreeGeometry, treeGeometry, type Placement } from "@/engine/environment/vegetation";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { buildTerrain, polygonSignedDistance } from "@/engine/geometry/terrain";
import { fbm3 } from "@/engine/utils/noise";
import { BLOCK } from "../fasilides-castle/dimensions";
import type { LocalBox } from "./kit";
import { CURTAIN, fromPlan } from "./layout";

/**
 * The ground of the enclosure and the town round it (REFERENCE_ANALYSIS §2): a gently
 * sloping, grassy compound with dry patches and worn earth paths between the buildings,
 * trees (conifers and broad-leaved trees, as in the photographs and the views from the
 * hills, g36, g37), and the hills round Gondar beyond.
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

export function buildGround(mats: GroundMaterials, blocked: (x: number, z: number) => boolean): { objects: THREE.Object3D[]; ground: (x: number, z: number) => number; obstacles: { x: number; z: number; radius: number; height: number }[] } {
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
  const veg = vegetation(ground, sdEnclosure, blocked, mats);
  objects.push(...veg.objects);
  return { objects, ground, obstacles: veg.obstacles };
}

/** Grass inside the enclosure, with dry and worn patches; the town's red earth and roofs-in-the-trees outside. */
function groundColour(sd: (x: number, z: number) => number) {
  const green: Rgb = [0.08, 0.105, 0.04];
  const dry: Rgb = [0.21, 0.17, 0.085];
  const earth: Rgb = [0.17, 0.11, 0.07];
  const town: Rgb = [0.16, 0.12, 0.09];
  return (x: number, z: number): Rgb => {
    let c = mixRgb(green, dry, THREE.MathUtils.smoothstep(fbm3(x * 0.03, 3.3, z * 0.03), 0.42, 0.64));
    c = c.map((v) => v * (0.85 + 0.3 * fbm3(x * 0.4, 6.6, z * 0.4))) as Rgb;
    // Worn earth round the castle's foot and along paths that wander between the buildings.
    const foot = Math.max(Math.abs(x) - BLOCK.halfX - 3, Math.abs(z) - BLOCK.halfZ - 3);
    c = mixRgb(c, earth, 0.7 * (1 - THREE.MathUtils.smoothstep(foot, 0, 4)));
    const path = Math.abs(fbm3(x * 0.02, 1.7, z * 0.02) - 0.5);
    c = mixRgb(c, earth, 0.6 * (1 - THREE.MathUtils.smoothstep(path, 0.0, 0.025)));
    return mixRgb(c, town, 0.45 * THREE.MathUtils.smoothstep(sd(x, z), 4, 30));
  };
}

function vegetation(ground: (x: number, z: number) => number, sd: (x: number, z: number) => number, blocked: (x: number, z: number) => boolean, mats: GroundMaterials) {
  const rng = seededRng(1636);
  const out: THREE.Object3D[] = [];
  const obstacles: { x: number; z: number; radius: number; height: number }[] = [];
  const free = (x: number, z: number, m: number) => !blocked(x, z) && !blocked(x + m, z) && !blocked(x - m, z) && !blocked(x, z + m) && !blocked(x, z - m) && Math.abs(sd(x, z)) > 3 && Math.hypot(x, z) > 30;
  const place = (x: number, z: number, scale: number, sink = 0): Placement => ({ x, z, y: ground(x, z) - sink * scale, scale, rotation: rng() * Math.PI * 2 });
  // Trees stand thickest along the walls and in the enclosure's corners; fewer in the open lawns.
  const spots = scatter(rng, 260, 380, 7, (x, z) => free(x, z, 3) && (sd(x, z) > 0 ? rng() < 0.55 : rng() < 0.3 + 0.5 * THREE.MathUtils.smoothstep(sd(x, z), -25, -4)));
  const tall = instanced(tallTreeGeometry(17), mats.plants, spots.filter((_, i) => i % 6 === 0).map((p) => {
    const scale = 1.0 + rng() * 0.5;
    obstacles.push({ x: p.x, z: p.y, radius: 0.35 * scale, height: 12 });
    return { ...place(p.x, p.y, scale, 0.02), stretch: 1.1 + rng() * 0.5, tint: new THREE.Color().setScalar(0.7 + rng() * 0.35) };
  }), "fasil-ghebbi-ground:tall-trees");
  tall.castShadow = true;
  out.push(tall);
  [treeGeometry(9), treeGeometry(23)].forEach((geometry, kind) => {
    const mesh = instanced(geometry, mats.plants, spots.filter((_, i) => i % 3 === kind + 1).map((p) => {
      const scale = 1.1 + rng() * 0.8;
      obstacles.push({ x: p.x, z: p.y, radius: 0.4 * scale, height: 4 });
      return { ...place(p.x, p.y, scale, 0.05), stretch: 0.9 + rng() * 0.4, tint: new THREE.Color().setScalar(0.75 + rng() * 0.4) };
    }), `fasil-ghebbi-ground:trees-${kind}`);
    mesh.castShadow = true;
    out.push(mesh);
  });
  const shrubs = scatter(rng, 300, 260, 3, (x, z) => free(x, z, 1));
  const shrubMesh = instanced(shrubGeometry(5), mats.plants, shrubs.map((p) => ({ ...place(p.x, p.y, 0.5 + rng() * 0.6, 0.1), stretch: 0.6 + rng() * 0.4, tint: new THREE.Color(0.9, 1, 0.85).multiplyScalar(0.8 + rng() * 0.3) })), "fasil-ghebbi-ground:shrubs");
  shrubMesh.castShadow = true;
  out.push(shrubMesh);
  const blades: Placement[] = [];
  for (const c of scatter(rng, 700, 200, 2.5, (x, z) => free(x, z, 0.5) && sd(x, z) < 0)) {
    for (let k = 0; k < 22; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 1.3;
      const x = c.x + Math.cos(a) * r, z = c.y + Math.sin(a) * r;
      blades.push({ ...place(x, z, 0.35 + rng() * 0.4), tilt: (rng() - 0.5) * 0.6, tint: new THREE.Color(0.2 + rng() * 0.12, 0.24 + rng() * 0.06, 0.08) });
    }
  }
  out.push(instanced(grassBladeGeometry(), mats.grass, blades, "fasil-ghebbi-ground:grass"));
  return { objects: out, obstacles };
}
