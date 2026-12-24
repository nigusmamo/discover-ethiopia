import * as THREE from "three";
import { hillsGeometry, mixRgb, outcropField, ridgeField, type Rgb } from "@/engine/environment/landscape";
import { grassBladeGeometry, instanced, rockGeometry, scatter, seededRng, shrubGeometry, tallTreeGeometry, treeGeometry, type Placement } from "@/engine/environment/vegetation";
import { blockGeometry } from "@/engine/geometry/facade";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { resampleClosed, roundedPolygon, type Outline } from "@/engine/geometry/outline";
import { RockWall } from "@/engine/geometry/rockWall";
import { buildTerrain, polygonSignedDistance } from "@/engine/geometry/terrain";
import { fbm3 } from "@/engine/utils/noise";
import { COURTYARD, PODIUM, SHELTER, WALK_RADIUS } from "./dimensions";

/**
 * Medhane Alem's setting (REFERENCE_ANALYSIS §3.5, §3.6): a broad rectangular courtyard
 * cut deep into the tuff round the podium, a narrow trench leaving it to the east, fallen
 * boulders, the highland landscape round
 * it, and, shown only on request, the modern shelter.
 */
export interface EnvironmentMaterials {
  rock: THREE.Material;
  /** Courtyard floor; uses vertex colours (dust, damp). */
  courtyardFloor: THREE.Material;
  ground: THREE.Material;
  hills: THREE.Material;
  plants: THREE.Material;
  grass: THREE.Material;
  membrane: THREE.Material;
  steel: THREE.Material;
}

export interface EnvironmentWalkData {
  ground: (x: number, z: number) => number;
  /** Signed distance to the excavation: negative inside. */
  cut: (x: number, z: number) => number;
  /** Plan of the courtyard floor and its height. */
  courtyard: { polygon: Outline; height: (x: number, z: number) => number };
  obstacles: { x: number; z: number; radius: number; height: number }[];
  walkRadius: number;
}

const v2 = (x: number, z: number) => new THREE.Vector2(x, z);
const COLUMN = 0.4;
const ROW = 0.35;
const TERRAIN = { innerHalf: 45, innerCell: 0.6, outerHalf: 150, outerCell: 3, rings: [{ half: 420, cell: 10 }] };

export function buildEnvironment(mats: EnvironmentMaterials): { objects: THREE.Object3D[]; shelter: THREE.Object3D[]; walk: EnvironmentWalkData } {
  const ground = groundHeight();
  const batch = new MeshBatch();

  const wall = courtyardWall(ground);
  batch.add(mats.rock, wall.geometry());
  const foot = wall.grid.map((col) => v2(col[0].x, col[0].z));
  const floorHeight = (x: number, z: number) => 0.035 * (fbm3(x * 0.3, 9.1, z * 0.3) - 0.5) * 2 + 0.012 * fbm3(x * 2.2, 2.2, z * 2.2);
  batch.add(mats.courtyardFloor, courtyardFloor(foot, floorHeight));

  const sdCourt = polygonSignedDistance(wall.topOutline());
  const colour = groundColour(sdCourt);
  const terrain = buildTerrain({ ...TERRAIN, height: ground, cut: sdCourt, color: colour });
  for (const g of [terrain.inner, terrain.outer, ...terrain.rings]) batch.add(mats.ground, g);

  const objects: THREE.Object3D[] = batch.build("medhanialem-environment");
  const edge = TERRAIN.rings[TERRAIN.rings.length - 1];
  const hills = new THREE.Mesh(hillsGeometry(ground, (x, z) => colour(x, z), edge.half, edge.cell), mats.hills);
  hills.name = "medhanialem-environment:hills";
  objects.push(hills);
  const boulders = buildBoulders(mats);
  objects.push(boulders.mesh);
  const vegetation = buildVegetation(ground, sdCourt, mats);
  objects.push(...vegetation.objects);

  return {
    objects,
    shelter: buildShelter(mats),
    walk: {
      ground,
      cut: sdCourt,
      courtyard: { polygon: foot, height: floorHeight },
      obstacles: [...boulders.obstacles, ...vegetation.obstacles],
      walkRadius: WALK_RADIUS,
    },
  };
}

/* ----------------------------------------------------------------- courtyard */

/** Ground at the rim: near-level bare rock, falling gently southwards, then the regional relief. */
function groundHeight() {
  const base = COURTYARD.rimHeight;
  return (x: number, z: number) => {
    const r = Math.hypot(x, z);
    let h = base - 0.01 * z + 0.004 * x;
    h += 0.45 * (fbm3(x * 0.06, 1.5, z * 0.06) - 0.5) + 0.12 * (fbm3(x * 0.25, 4.1, z * 0.25) - 0.5);
    const away = THREE.MathUtils.smoothstep(r, 30, 140);
    h += away * 8 * (fbm3(x * 0.012, 6.3, z * 0.012) - 0.5);
    h += away * (10 * THREE.MathUtils.smoothstep(-z, 20, 160) - 8 * THREE.MathUtils.smoothstep(z, 20, 160));
    h += THREE.MathUtils.smoothstep(r, 120, 330) * 30 * fbm3(x * 0.006, 8.7, z * 0.006);
    return h + 9 * ridgeField(x, z);
  };
}

/** Bare reddish rock round the courtyard, then soil and dry grass, outcrops on the ridges. */
function groundColour(cut: (x: number, z: number) => number) {
  const rock: Rgb = [0.22, 0.125, 0.085];
  const grey: Rgb = [0.14, 0.115, 0.095];
  const soil: Rgb = [0.18, 0.12, 0.072];
  const dry: Rgb = [0.24, 0.18, 0.1];
  const green: Rgb = [0.07, 0.085, 0.035];
  const outcrop: Rgb = [0.17, 0.115, 0.085];
  return (x: number, z: number): Rgb => {
    const sd = cut(x, z);
    const n = fbm3(x * 0.09, 2.3, z * 0.09);
    const bare = 1 - THREE.MathUtils.smoothstep(sd, 2 + 5 * n, 7 + 8 * n);
    let c = mixRgb(soil, dry, THREE.MathUtils.smoothstep(fbm3(x * 0.05, 5.2, z * 0.05), 0.4, 0.6));
    c = mixRgb(c, green, 0.55 * THREE.MathUtils.smoothstep(fbm3(x * 0.03, 7.8, z * 0.03), 0.52, 0.68));
    c = c.map((v) => v * (0.88 + 0.24 * fbm3(x * 0.45, 6.1, z * 0.45, 2))) as Rgb;
    c = mixRgb(c, outcrop, 0.85 * outcropField(x, z));
    const r = mixRgb(rock, grey, 0.5 * THREE.MathUtils.smoothstep(fbm3(x * 0.2, 3.9, z * 0.2), 0.5, 0.7));
    return mixRgb(c, r, bare);
  };
}

/**
 * The courtyard's rock-cut wall: one continuous strip round the rectangle and the
 * trench, rough and streaked, overhanging slightly at the top.
 */
function courtyardWall(ground: (x: number, z: number) => number): RockWall {
  const corners = COURTYARD.corners.map(([x, z]) => v2(x, z));
  const path = resampleClosed(roundedPolygon(corners, COURTYARD.cornerRadius, 6), COLUMN);
  const intoRock = path.map((p, i) => {
    const a = path[(i - 1 + path.length) % path.length], b = path[(i + 1) % path.length];
    const t = b.clone().sub(a).normalize();
    // The corners run anticlockwise in the (x, z) plane, so the rock lies to the right of the path.
    return v2(t.y, -t.x);
  });
  const displace = (x: number, y: number, z: number, t: number) => {
    const plan = (fbm3(x * 0.08, 2.3, z * 0.08) - 0.5) * 0.8;
    const bulges = (fbm3(x * 0.2, y * 0.14, z * 0.2) - 0.5) * 0.9 + (fbm3(x * 0.7, y * 0.5, z * 0.7) - 0.5) * 0.3;
    const bedding = -0.08 * THREE.MathUtils.smoothstep(Math.sin(y * 2.1 + fbm3(x * 0.3, 1.1, z * 0.3) * 6), 0.55, 0.95);
    const foot = -0.3 * (1 - THREE.MathUtils.smoothstep(t, 0, 0.05));
    const lip = 0.8 * THREE.MathUtils.smoothstep(t, 0.85, 1) ** 1.6 * (0.2 + fbm3(x * 0.12, 5.7, z * 0.12));
    return plan + bulges + bedding + foot + 0.35 * t + lip;
  };
  const tops = path.map((p, i) => {
    const d = displace(p.x, ground(p.x, p.y), p.y, 1);
    return ground(p.x + intoRock[i].x * d, p.y + intoRock[i].y * d) + 0.03;
  });
  return new RockWall({
    path, closed: true, intoRock, lip: 0.3,
    bottom: () => 0, top: (i) => tops[i],
    rows: Math.ceil(Math.max(...tops) / ROW), displace,
  });
}

/** Courtyard floor following `height`, clipped to the wall's foot and open under the podium. */
function courtyardFloor(foot: Outline, height: (x: number, z: number) => number): THREE.BufferGeometry {
  const sdFoot = polygonSignedDistance(foot, 40);
  const L = PODIUM.halfLength - 0.3, W = PODIUM.halfWidth - 0.3;
  const sdPodium = polygonSignedDistance([v2(-L, -W), v2(L, -W), v2(L, W), v2(-L, W)], 5);
  const dust: Rgb = [0.19, 0.1, 0.068];
  const damp: Rgb = [0.1, 0.062, 0.046];
  const floor = buildTerrain({
    innerHalf: 32, innerCell: 0.4, outerHalf: 32, outerCell: 32, height,
    cut: (x, z) => Math.min(-sdFoot(x, z), sdPodium(x, z)),
    color: (x, z) => {
      const wet = Math.min(1, THREE.MathUtils.smoothstep(fbm3(x * 0.25, 4.9, z * 0.25), 0.5, 0.7) * 0.7
        + (1 - THREE.MathUtils.smoothstep(-sdFoot(x, z), 0.2, 1.8)) * 0.55
        + (1 - THREE.MathUtils.smoothstep(sdPodium(x, z), 0.3, 1.2)) * 0.25);
      return mixRgb(dust, damp, wet);
    },
  });
  floor.outer.dispose();
  for (const r of floor.rings) r.dispose();
  return floor.inner;
}

/** Large fallen blocks lying in the courtyard (a09, a24); positions estimated. */
function buildBoulders(mats: EnvironmentMaterials) {
  const items: (Placement & { radius: number })[] = [
    { x: -19.2, z: -13.8, y: -0.4, scale: 3.4, rotation: 0.6, radius: 2.4 },
    { x: -16.9, z: -15.4, y: -0.3, scale: 2.2, rotation: 2.1, radius: 1.5 },
    { x: 19.4, z: 14.6, y: -0.4, scale: 2.8, rotation: 4.0, radius: 2.0 },
    { x: -19.8, z: 15.2, y: -0.3, scale: 1.9, rotation: 1.2, radius: 1.3 },
  ];
  const mesh = instanced(rockGeometry(71), mats.rock, items.map((b) => ({ ...b, stretch: 0.75 })), "medhanialem-environment:boulders");
  mesh.castShadow = true;
  return { mesh, obstacles: items.map((b) => ({ x: b.x, z: b.z, radius: b.radius, height: b.scale * 0.8 })) };
}

/* ------------------------------------------------------------------- shelter */

/**
 * The modern shelter (§3.6): a broad flat membrane roof on a steel frame, carried by
 * clusters of four raking tubes standing in the courtyard (a09, a12, a30). Not part of
 * the reconstruction; hidden by default.
 */
function buildShelter(mats: EnvironmentMaterials): THREE.Object3D[] {
  const S = SHELTER;
  const batch = new MeshBatch();
  const roof = new THREE.BoxGeometry(2 * S.halfLength, 0.3, 2 * S.halfWidth).translate(0, S.height + 0.6, 0);
  batch.add(mats.membrane, roof);
  // Frame under the membrane: two main girders and cross beams.
  const steel: THREE.BufferGeometry[] = [];
  for (const z of [-S.columnsZ, S.columnsZ]) steel.push(blockGeometry(-S.halfLength, S.height - 0.5, z - 0.25, S.halfLength, S.height + 0.45, z + 0.25));
  for (let x = -S.halfLength; x <= S.halfLength + 0.01; x += 4.5) steel.push(blockGeometry(x - 0.12, S.height + 0.1, -S.halfWidth, x + 0.12, S.height + 0.45, S.halfWidth));
  for (const x of S.columnsX) {
    for (const zc of [-S.columnsZ, S.columnsZ]) {
      const base = new THREE.Vector3(x, 0, zc);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const foot = base.clone().add(new THREE.Vector3(a * 0.2, 0, b * 0.2));
        const head = new THREE.Vector3(x + a * 1.8, S.height - 0.5, zc + b * 0.9);
        const len = foot.distanceTo(head);
        const tube = new THREE.CylinderGeometry(0.14, 0.14, len, 10);
        tube.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), head.clone().sub(foot).normalize()));
        steel.push(tube.translate((foot.x + head.x) / 2, (foot.y + head.y) / 2, (foot.z + head.z) / 2));
      }
      steel.push(blockGeometry(x - 0.6, 0, zc - 0.6, x + 0.6, 0.35, zc + 0.6));
    }
  }
  for (const g of steel) batch.add(mats.steel, g);
  return batch.build("medhanialem-shelter");
}

/* ---------------------------------------------------------------- vegetation */

function buildVegetation(ground: (x: number, z: number) => number, cut: (x: number, z: number) => number, mats: EnvironmentMaterials) {
  const rng = seededRng(2111);
  const out: THREE.Object3D[] = [];
  const obstacles: EnvironmentWalkData["obstacles"] = [];
  const place = (x: number, z: number, scale: number, sink = 0): Placement => ({ x, z, y: ground(x, z) - sink * scale, scale, rotation: rng() * Math.PI * 2 });
  const fertile = (x: number, z: number) =>
    THREE.MathUtils.smoothstep(fbm3(x * 0.018, 4.5, z * 0.018, 3) + 0.15 * fbm3(x * 0.09, 2.9, z * 0.09, 2), 0.4, 0.66) * (1 - outcropField(x, z));

  // Junipers and olives near the rim (a09, a24), eucalyptus stands further out.
  const treeSpots = scatter(rng, 150, 150, 4.2, (x, z) => cut(x, z) > 6 && rng() < 0.2 + fertile(x, z));
  [treeGeometry(11), treeGeometry(43)].forEach((geometry, kind) => {
    const spots = treeSpots.filter((_, i) => i % 2 === kind);
    const mesh = instanced(geometry, mats.plants, spots.map((p) => {
      const scale = 0.75 + rng() * 0.6;
      obstacles.push({ x: p.x, z: p.y, radius: 0.35 * scale, height: 3 });
      return { ...place(p.x, p.y, scale, 0.05), stretch: 0.85 + rng() * 0.35, tint: new THREE.Color().setScalar(0.75 + rng() * 0.45) };
    }), `medhanialem-environment:trees-${kind}`);
    mesh.castShadow = true;
    out.push(mesh);
  });
  const stands = scatter(rng, 14, 380, 45, (x, z) => Math.hypot(x, z) > 90 && Math.hypot(x, z) < 380);
  const tallSpots: THREE.Vector2[] = [];
  for (const s of stands) {
    for (let k = 0; k < 18; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 14;
      const x = s.x + Math.cos(a) * r, z = s.y + Math.sin(a) * r;
      if (Math.abs(x) < 410 && Math.abs(z) < 410) tallSpots.push(v2(x, z));
    }
  }
  const tall = instanced(tallTreeGeometry(31), mats.plants, tallSpots.map((p) => {
    const scale = 0.8 + rng() * 0.45;
    obstacles.push({ x: p.x, z: p.y, radius: 0.25 * scale, height: 10 });
    return { ...place(p.x, p.y, scale, 0.02), stretch: 0.85 + rng() * 0.35, tint: new THREE.Color().setScalar(0.8 + rng() * 0.35) };
  }), "medhanialem-environment:tall-trees");
  tall.castShadow = true;
  out.push(tall);
  const shrubSpots = scatter(rng, 320, 120, 2.2, (x, z) => cut(x, z) > 2 && rng() < 0.15 + 0.85 * fertile(x, z));
  const shrubs = instanced(shrubGeometry(17), mats.plants, shrubSpots.map((p) => {
    const k = 0.75 + rng() * 0.5;
    const dry = rng() < 0.3;
    return { ...place(p.x, p.y, 0.5 + rng() * 0.7, 0.1), stretch: 0.6 + rng() * 0.5, tint: dry ? new THREE.Color(1.9 * k, 1.25 * k, 0.9 * k) : new THREE.Color(k, k * 1.05, k * 0.9) };
  }), "medhanialem-environment:shrubs");
  shrubs.castShadow = true;
  out.push(shrubs);
  const blades: Placement[] = [];
  for (const c of scatter(rng, 240, 80, 2.2, (x, z) => cut(x, z) > 1.5 && rng() < 0.25 + 0.75 * fertile(x, z))) {
    for (let k = 0; k < 30; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 1.3;
      const x = c.x + Math.cos(a) * r, z = c.y + Math.sin(a) * r;
      if (cut(x, z) < 0.8) continue;
      blades.push({ ...place(x, z, 0.45 + rng() * 0.5), tilt: (rng() - 0.5) * 0.6, tint: new THREE.Color(0.3 + rng() * 0.1, 0.23 + rng() * 0.06, 0.1) });
    }
  }
  out.push(instanced(grassBladeGeometry(), mats.grass, blades, "medhanialem-environment:grass"));
  return { objects: out, obstacles };
}
