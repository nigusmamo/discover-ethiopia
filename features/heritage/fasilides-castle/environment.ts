import * as THREE from "three";
import { hillsGeometry, mixRgb, ridgeField, type Rgb } from "@/engine/environment/landscape";
import { grassBladeGeometry, instanced, scatter, seededRng, shrubGeometry, tallTreeGeometry, treeGeometry, type Placement } from "@/engine/environment/vegetation";
import { axisPlane, blockGeometry } from "@/engine/geometry/facade";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { buildTerrain } from "@/engine/geometry/terrain";
import { fbm3 } from "@/engine/utils/noise";
import { ANNEX, BLOCK, ENTRANCE_STAIR, TURRET, WALK_RADIUS } from "./dimensions";
import { merlonRow } from "./ornament";

/**
 * The castle's immediate setting in the Fasil Ghebbi (REFERENCE_ANALYSIS §3.9), as
 * context only: the open lawn with worn paths, the lower annex wing before the
 * south-east front with the small domed turret, the walled corridor leaving south-west,
 * the ruined walls on the north-east side, a stretch of the enclosure wall, trees, and
 * the hills round Gondar. The compound's other palaces are not built here.
 */
export interface EnvironmentMaterials {
  rubble: THREE.Material;
  ruin: THREE.Material;
  dome: THREE.Material;
  ground: THREE.Material;
  hills: THREE.Material;
  plants: THREE.Material;
  grass: THREE.Material;
}

export interface Box { x0: number; x1: number; z0: number; z1: number; top: number }

export interface EnvironmentWalkData {
  ground: (x: number, z: number) => number;
  /** Solid masses a visitor walks round. */
  solids: Box[];
  obstacles: { x: number; z: number; radius: number; height: number }[];
  walkRadius: number;
}

const TERRAIN = { innerHalf: 60, innerCell: 0.75, outerHalf: 150, outerCell: 5, rings: [{ half: 420, cell: 10 }] };

/** Paths across the lawn (f14, f34, Top View): to the entrance stair and along the castle. */
const PATHS: [number, number][][] = [
  [[ENTRANCE_STAIR.x, ENTRANCE_STAIR.foot - 0.5], [-4, -40], [6, -70]],
  [[-24, -16], [-14, -24], [2, -28], [24, -22]],
  [[-24, -16], [-30, 6], [-26, 30]],
];

export function buildEnvironment(mats: EnvironmentMaterials): { objects: THREE.Object3D[]; walk: EnvironmentWalkData } {
  const ground = groundHeight();
  const batch = new MeshBatch();
  const pathDist = pathDistance();
  const colour = groundColour(pathDist);
  const terrain = buildTerrain({ ...TERRAIN, height: ground, cut: () => 10, color: colour });
  for (const g of [terrain.inner, terrain.outer, ...terrain.rings]) batch.add(mats.ground, g);

  const solids = buildCastleContext(batch, mats);
  // A stretch of the compound's enclosure wall to the north, crenellated.
  const wallZ = -58;
  batch.add(mats.rubble, blockGeometry(-70, -0.5, wallZ - 1.2, 60, 6.2, wallZ));
  for (const g of merlonRow(-60, 70, 1.4, 6.2, 0.7, 1.0, -1.2, 0)) batch.add(mats.rubble, g, axisPlane("z", wallZ, 1).matrix);
  solids.push({ x0: -70, x1: 60, z0: wallZ - 1.2, z1: wallZ, top: 7.2 });

  const objects: THREE.Object3D[] = batch.build("fasilides-environment");
  const edge = TERRAIN.rings[TERRAIN.rings.length - 1];
  const hills = new THREE.Mesh(hillsGeometry(ground, (x, z) => colour(x, z), edge.half, edge.cell), mats.hills);
  hills.name = "fasilides-environment:hills";
  objects.push(hills);
  const vegetation = buildVegetation(ground, pathDist, solids, mats);
  objects.push(...vegetation.objects);
  return { objects, walk: { ground, solids, obstacles: vegetation.obstacles, walkRadius: WALK_RADIUS } };
}

/**
 * The ruins round the castle (plans; E1, E2; Zamani model): the lower annex wing before the
 * south-east front, the small domed turret, the walled corridor running south-west from it
 * (`corridorSegments` lengths of 2.9 m; the full enclosure plan has it end at the Awaj
 * Mangaria tower), and the ruined walls on the north-east side. Returns their plan boxes.
 */
export function buildCastleContext(batch: MeshBatch, mats: Pick<EnvironmentMaterials, "rubble" | "ruin" | "dome">, corridorSegments = 9): Box[] {
  const solids: Box[] = [];
  const box = (b: Box, mat: THREE.Material = mats.rubble, bottom = -0.5) => {
    batch.add(mat, blockGeometry(b.x0, bottom, b.z0, b.x1, b.top, b.z1));
    solids.push(b);
  };
  // Lower annex wing with a crenellated parapet (E1, E2).
  box({ x0: ANNEX.x0, x1: ANNEX.x1, z0: ANNEX.z0, z1: ANNEX.z1, top: ANNEX.top });
  for (const [plane, u0, u1] of [
    [axisPlane("z", ANNEX.z1, 1), ANNEX.x0, ANNEX.x1],
    [axisPlane("x", ANNEX.x1, 1), -ANNEX.z1, -ANNEX.z0 - 2.6],
  ] as const) {
    for (const g of merlonRow(u0, u1, 1.15, ANNEX.top, 0.55, 0.95, -0.5, 0)) batch.add(mats.rubble, g, plane.matrix);
  }
  // The small domed turret off the annex (plans, E1).
  batch.add(mats.rubble, new THREE.CylinderGeometry(TURRET.radius, TURRET.radius + 0.1, TURRET.top + 0.5, 24).translate(TURRET.x, TURRET.top / 2 - 0.25, TURRET.z));
  const dome = new THREE.SphereGeometry(TURRET.radius - 0.08, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, TURRET.domeRise / (TURRET.radius - 0.08), 1);
  batch.add(mats.dome, dome.translate(TURRET.x, TURRET.top + 0.15, TURRET.z));
  batch.add(mats.rubble, new THREE.CylinderGeometry(TURRET.radius + 0.15, TURRET.radius + 0.15, 0.2, 24).translate(TURRET.x, TURRET.top + 0.1, TURRET.z));
  solids.push({ x0: TURRET.x - TURRET.radius, x1: TURRET.x + TURRET.radius, z0: TURRET.z - TURRET.radius, z1: TURRET.z + TURRET.radius, top: TURRET.top });
  // Walled corridor leaving south-west from the turret (Top View, model): two broken walls.
  const dir = new THREE.Vector2(-0.55, 1).normalize(), side = new THREE.Vector2(dir.y, -dir.x);
  for (const off of [-1.7, 1.7]) {
    const start = new THREE.Vector2(TURRET.x, TURRET.z).addScaledVector(side, off).addScaledVector(dir, 1.5);
    for (let k = 0; k < corridorSegments; k++) {
      const a = start.clone().addScaledVector(dir, k * 2.9), b = a.clone().addScaledVector(dir, 2.9);
      const h = 2.4 + 1.6 * fbm3(k * 0.7, off, 3.1);
      if (fbm3(k * 1.3, off * 2, 8.2) > 0.68) continue;
      wallSegment(batch, mats.ruin, a, b, 0.8, h, solids);
    }
  }
  // Ruined walls on the north-east side (Top View: a long walled enclosure).
  const ne: [number, number][] = [[14.6, 3.6], [21.2, 3.6], [21.2, 18.6], [14.6, 18.6]];
  ne.forEach((p, i) => {
    const q = ne[(i + 1) % ne.length];
    const a = new THREE.Vector2(...p), b = new THREE.Vector2(...q);
    const len = a.distanceTo(b), n = Math.ceil(len / 3);
    for (let k = 0; k < n; k++) {
      if (i === 3 && k === 1) continue;
      const s0 = a.clone().lerp(b, k / n), s1 = a.clone().lerp(b, (k + 1) / n);
      wallSegment(batch, mats.ruin, s0, s1, 0.85, 3.0 + 1.4 * fbm3(i + k * 0.6, 2.2, 5.1), solids);
    }
  });
  return solids;
}

/** A straight wall from a to b (plan), `thickness` thick and `height` tall, with a ragged top. */
function wallSegment(batch: MeshBatch, mat: THREE.Material, a: THREE.Vector2, b: THREE.Vector2, thickness: number, height: number, solids: Box[]) {
  const len = a.distanceTo(b), ang = Math.atan2(b.y - a.y, b.x - a.x);
  const g = new THREE.BoxGeometry(len, height, thickness, Math.ceil(len / 0.5), 2, 1);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > 0) p.setY(i, p.getY(i) - 0.5 * fbm3(a.x + p.getX(i) * 0.9, 1.7, a.y));
  }
  g.computeVertexNormals();
  g.rotateY(-ang).translate((a.x + b.x) / 2, height / 2 - 0.3, (a.y + b.y) / 2);
  batch.add(mat, g);
  solids.push({ x0: Math.min(a.x, b.x) - thickness / 2, x1: Math.max(a.x, b.x) + thickness / 2, z0: Math.min(a.y, b.y) - thickness / 2, z1: Math.max(a.y, b.y) + thickness / 2, top: height });
}

/** Level ground in the compound, rising gently to the north, then the hills round Gondar. */
function groundHeight() {
  return (x: number, z: number) => {
    const r = Math.hypot(x, z);
    const near = THREE.MathUtils.smoothstep(r, 26, 70);
    let h = 0.06 * (fbm3(x * 0.15, 2.1, z * 0.15) - 0.5);
    h += near * (1.6 * (fbm3(x * 0.02, 4.4, z * 0.02) - 0.5) - 0.012 * (z + 26));
    const far = THREE.MathUtils.smoothstep(r, 140, 360);
    h += far * (45 * fbm3(x * 0.005, 9.1, z * 0.005) + 20);
    return h + 6 * far * ridgeField(x, z);
  };
}

function pathDistance() {
  const segs = PATHS.flatMap((p) => p.slice(0, -1).map((a, i) => [new THREE.Vector2(...a), new THREE.Vector2(...p[i + 1])] as const));
  return (x: number, z: number) => {
    const q = new THREE.Vector2(x, z);
    let best = Infinity;
    for (const [a, b] of segs) {
      const ab = b.clone().sub(a);
      const t = THREE.MathUtils.clamp(q.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1);
      best = Math.min(best, q.distanceTo(a.clone().addScaledVector(ab, t)));
    }
    return best;
  };
}

/** Green-gold lawn with dry patches, worn earth round the castle's foot, cobbled paths (f14, f34). */
function groundColour(pathDist: (x: number, z: number) => number) {
  const green: Rgb = [0.075, 0.1, 0.035];
  const dry: Rgb = [0.2, 0.17, 0.08];
  const earth: Rgb = [0.16, 0.11, 0.07];
  const cobble: Rgb = [0.13, 0.115, 0.1];
  return (x: number, z: number): Rgb => {
    let c = mixRgb(green, dry, THREE.MathUtils.smoothstep(fbm3(x * 0.04, 3.3, z * 0.04), 0.42, 0.62));
    c = c.map((v) => v * (0.85 + 0.3 * fbm3(x * 0.5, 6.6, z * 0.5))) as Rgb;
    const foot = Math.max(Math.abs(x) - BLOCK.halfX - 2.5, Math.abs(z) - BLOCK.halfZ - 2.5);
    c = mixRgb(c, earth, 0.75 * (1 - THREE.MathUtils.smoothstep(foot, 0, 3.5)));
    const p = pathDist(x, z);
    c = mixRgb(c, cobble, 1 - THREE.MathUtils.smoothstep(p, 0.9, 1.6));
    return c;
  };
}

function buildVegetation(ground: (x: number, z: number) => number, pathDist: (x: number, z: number) => number, solids: Box[], mats: EnvironmentMaterials) {
  const rng = seededRng(1636);
  const out: THREE.Object3D[] = [];
  const obstacles: EnvironmentWalkData["obstacles"] = [];
  const clear = (x: number, z: number, m: number) =>
    Math.abs(x) > BLOCK.halfX + 9 || Math.abs(z) > BLOCK.halfZ + 9
      ? pathDist(x, z) > 2.5 && !solids.some((s) => x > s.x0 - m && x < s.x1 + m && z > s.z0 - m && z < s.z1 + m) && !(x > -9 && x < -2 && z < -10 && z > -27)
      : false;
  const place = (x: number, z: number, scale: number, sink = 0): Placement => ({ x, z, y: ground(x, z) - sink * scale, scale, rotation: rng() * Math.PI * 2 });
  // Tall conifers and broad trees stand about the compound (f04, f13, f20, f33).
  const tallSpots = scatter(rng, 26, 110, 9, (x, z) => Math.hypot(x, z) > 34 && clear(x, z, 3));
  const tall = instanced(tallTreeGeometry(17), mats.plants, tallSpots.map((p) => {
    const scale = 1.0 + rng() * 0.5;
    obstacles.push({ x: p.x, z: p.y, radius: 0.35 * scale, height: 12 });
    return { ...place(p.x, p.y, scale, 0.02), stretch: 1.1 + rng() * 0.5, tint: new THREE.Color().setScalar(0.7 + rng() * 0.35) };
  }), "fasilides-environment:tall-trees");
  tall.castShadow = true;
  out.push(tall);
  const broad = scatter(rng, 36, 130, 8, (x, z) => Math.hypot(x, z) > 32 && clear(x, z, 3));
  [treeGeometry(9), treeGeometry(23)].forEach((geometry, kind) => {
    const spots = broad.filter((_, i) => i % 2 === kind);
    const mesh = instanced(geometry, mats.plants, spots.map((p) => {
      const scale = 1.1 + rng() * 0.7;
      obstacles.push({ x: p.x, z: p.y, radius: 0.4 * scale, height: 4 });
      return { ...place(p.x, p.y, scale, 0.05), stretch: 0.9 + rng() * 0.4, tint: new THREE.Color().setScalar(0.75 + rng() * 0.4) };
    }), `fasilides-environment:trees-${kind}`);
    mesh.castShadow = true;
    out.push(mesh);
  });
  const shrubs = scatter(rng, 140, 90, 2.5, (x, z) => Math.hypot(x, z) > 20 && clear(x, z, 1));
  const shrubMesh = instanced(shrubGeometry(5), mats.plants, shrubs.map((p) => ({ ...place(p.x, p.y, 0.5 + rng() * 0.6, 0.1), stretch: 0.6 + rng() * 0.4, tint: new THREE.Color(0.9, 1, 0.85).multiplyScalar(0.8 + rng() * 0.3) })), "fasilides-environment:shrubs");
  shrubMesh.castShadow = true;
  out.push(shrubMesh);
  const blades: Placement[] = [];
  for (const c of scatter(rng, 420, 70, 1.6, (x, z) => clear(x, z, 0.5))) {
    for (let k = 0; k < 26; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 1.2;
      const x = c.x + Math.cos(a) * r, z = c.y + Math.sin(a) * r;
      if (pathDist(x, z) < 1.4) continue;
      blades.push({ ...place(x, z, 0.35 + rng() * 0.4), tilt: (rng() - 0.5) * 0.6, tint: new THREE.Color(0.2 + rng() * 0.12, 0.24 + rng() * 0.06, 0.08) });
    }
  }
  out.push(instanced(grassBladeGeometry(), mats.grass, blades, "fasilides-environment:grass"));
  return { objects: out, obstacles };
}
