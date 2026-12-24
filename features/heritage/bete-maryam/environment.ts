import * as THREE from "three";
import { hillsGeometry, mixRgb, outcropField, ridgeField, type Rgb } from "@/engine/environment/landscape";
import { grassBladeGeometry, instanced, scatter, seededRng, shrubGeometry, tallTreeGeometry, treeGeometry, type Placement } from "@/engine/environment/vegetation";
import { blockGeometry, contourPlaneGeometry, crossContour, offsetContour, rectContour, reliefGeometry, revealGeometry, roundArchContour, type Contour } from "@/engine/geometry/facade";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { resampleClosed, roundedPolygon, type Outline } from "@/engine/geometry/outline";
import { RockWall } from "@/engine/geometry/rockWall";
import { buildTerrain, polygonSignedDistance } from "@/engine/geometry/terrain";
import { fbm3 } from "@/engine/utils/noise";
import { COURTYARD, POOL, TUNNEL, WALK_RADIUS, WEST_TRENCH } from "./dimensions";
import { buildTunnel, PORTAL_HALF_WIDTH, tunnelEnds } from "./tunnel";
import { buildWaterworks, poolLip } from "./waterworks";

/**
 * Bete Maryam's setting (REFERENCE_ANALYSIS §2, §5): a trapezoidal courtyard cut deep
 * into the tuff, Bete Meskel's façade carved in its north wall, a pool in its floor, a
 * stair trench up to ground level, and the highland landscape around. Built with the
 * shared terrain, rock-wall and landscape tools, configured for this site.
 */
export interface EnvironmentMaterials {
  rock: THREE.Material;
  /** Courtyard floor; uses vertex colours (dust, damp). */
  courtyardFloor: THREE.Material;
  ground: THREE.Material;
  floor: THREE.Material;
  dark: THREE.Material;
  hills: THREE.Material;
  plants: THREE.Material;
  grass: THREE.Material;
  water: THREE.Material;
}

export interface EnvironmentWalkData {
  ground: (x: number, z: number) => number;
  /** Signed distance to the excavations: negative inside. */
  cut: (x: number, z: number) => number;
  floors: { polygon: Outline; height: (x: number, z: number) => number }[];
  /** Solid blocks standing on the courtyard floor (the carved tank). */
  solids: { polygon: Outline; top: number }[];
  /** The tunnel: its plan, and its ceiling height along it. */
  tunnel: { polygon: Outline; ceiling: (x: number) => number };
  obstacles: { x: number; z: number; radius: number; height: number }[];
  walkRadius: number;
}

const v2 = (x: number, z: number) => new THREE.Vector2(x, z);
const COLUMN = 0.4;
const ROW = 0.35;
const TERRAIN = { innerHalf: 42, innerCell: 0.6, outerHalf: 150, outerCell: 3, rings: [{ half: 420, cell: 10 }] };

export function buildEnvironment(mats: EnvironmentMaterials): { objects: THREE.Object3D[]; walk: EnvironmentWalkData } {
  const ground = groundHeight();
  const batch = new MeshBatch();

  // The courtyard's rock wall, with the hole behind the tunnel's portal cut in its west side.
  const courtyard = courtyardWall(ground);
  const wall = courtyard.wall;
  cutBehindPortal(wall, tunnelEnds.inner, 4.6);
  batch.add(mats.rock, wall.geometry());

  // The tunnel to Bete Medhane Alem, and the short trench beyond it where the walk begins.
  const tunnel = buildTunnel();
  for (const g of tunnel.rock) batch.add(mats.rock, g);
  for (const g of tunnel.dark) batch.add(mats.dark, g);
  const trench = westTrench(ground);
  cutBehindPortal(trench, tunnelEnds.outer, 2.7);
  batch.add(mats.rock, trench.geometry());
  const trenchFoot = trench.grid.map((col) => v2(col[0].x, col[0].z));
  batch.add(mats.floor, flatFloor(trenchFoot, []).translate(0, TUNNEL.rise, 0));

  // Courtyard floor: uneven worn rock with dusty and damp patches, the pool's raised lip,
  // the channel and the pool cut into it, the carved tank and the stair standing on it.
  const foot = wall.grid.map((col) => v2(col[0].x, col[0].z));
  const sdPool = polygonSignedDistance(POOL.outline.map(([x, z]) => v2(x, z)), 6);
  const floorHeight = (x: number, z: number) =>
    0.035 * (fbm3(x * 0.3, 9.1, z * 0.3) - 0.5) * 2 + 0.012 * fbm3(x * 2.2, 2.2, z * 2.2) + poolLip(x, z, sdPool);
  const waterworks = buildWaterworks(mats.water, floorHeight);
  batch.add(mats.courtyardFloor, unevenFloor(foot, waterworks.floorHoles, floorHeight));
  // Cut from the same rock as the floor, so they share its material.
  for (const g of waterworks.rock) batch.add(mats.floor, g);
  meskelFacade(batch, mats);

  // Terrain, cut along the courtyard rim and the trench's rim.
  const sdCourt = polygonSignedDistance(wall.topOutline());
  const sdTrench = polygonSignedDistance(trench.topOutline());
  const cut = (x: number, z: number) => Math.min(sdCourt(x, z), sdTrench(x, z));
  const colour = groundColour(cut);
  const terrain = buildTerrain({ ...TERRAIN, height: ground, cut, color: colour });
  for (const g of [terrain.inner, terrain.outer, ...terrain.rings]) batch.add(mats.ground, g);

  const objects: THREE.Object3D[] = batch.build("maryam-environment");
  const edge = TERRAIN.rings[TERRAIN.rings.length - 1];
  const hills = new THREE.Mesh(hillsGeometry(ground, (x, z) => colour(x, z), edge.half, edge.cell), mats.hills);
  hills.name = "maryam-environment:hills";
  objects.push(hills);
  objects.push(...waterworks.water);
  const vegetation = buildVegetation(ground, cut, mats);
  objects.push(...vegetation.objects);

  return {
    objects,
    walk: {
      ground,
      cut,
      // Most specific first: the pool and the stair lie inside the courtyard floor.
      floors: [
        ...waterworks.walk.floors,
        { polygon: tunnel.walk.polygon, height: (x) => tunnel.walk.floor(x) },
        { polygon: foot, height: floorHeight },
        { polygon: trenchFoot, height: () => TUNNEL.rise },
      ],
      solids: waterworks.walk.solids,
      tunnel: { polygon: tunnel.walk.polygon, ceiling: tunnel.walk.ceiling },
      obstacles: vegetation.obstacles,
      walkRadius: WALK_RADIUS,
    },
  };
}

/** Removes the rock wall's quads behind a portal at x ≈ `faceX`, up to `height`. */
function cutBehindPortal(wall: RockWall, faceX: number, height: number) {
  const half = PORTAL_HALF_WIDTH - 0.2;
  const c0 = wall.nearestColumn(faceX, TUNNEL.z - half), c1 = wall.nearestColumn(faceX, TUNNEL.z + half);
  const [a, b] = [Math.min(c0, c1), Math.max(c0, c1)];
  wall.cut(a, b, 0, wall.rowAt(a, height));
}

/**
 * The narrow trench beyond the tunnel, at courtyard level, where a visitor arrives. Its
 * continuation to Bete Medhane Alem is not modelled; it ends here in a rock face.
 */
function westTrench(ground: (x: number, z: number) => number): RockWall {
  const x1 = tunnelEnds.outer, x0 = x1 - WEST_TRENCH.length;
  const hw = WEST_TRENCH.width / 2, z = TUNNEL.z;
  const corners = [v2(x0, z - hw), v2(x1, z - hw), v2(x1, z + hw), v2(x0, z + hw)];
  const path = resampleClosed(roundedPolygon(corners, 0.35, 4), 0.3);
  const centre = v2((x0 + x1) / 2, z);
  const intoRock = path.map((p, i) => {
    const a = path[(i - 1 + path.length) % path.length], b = path[(i + 1) % path.length];
    const t = b.clone().sub(a).normalize();
    const n = v2(-t.y, t.x);
    return n.dot(p.clone().sub(centre)) < 0 ? n.negate() : n;
  });
  const tops = path.map((p) => ground(p.x, p.y) + 0.03);
  const nearPortal = (x: number, zz: number) => Math.abs(x - x1) < 0.6 && Math.abs(zz - z) < PORTAL_HALF_WIDTH + 0.4;
  return new RockWall({
    path, closed: true, intoRock, lip: 0.3,
    bottom: () => TUNNEL.rise - 0.05, top: (i) => tops[i],
    rows: Math.ceil(Math.max(...tops) / ROW),
    displace: (x, y, zz, t) => (nearPortal(x, zz) ? 0.2 * t : (fbm3(x * 0.4, y * 0.4, zz * 0.4) - 0.5) * 0.4 + 0.25 * t),
  });
}

/** Courtyard floor following `height`, clipped to the wall's foot with holes cut out. */
function unevenFloor(foot: Outline, holes: Outline[], height: (x: number, z: number) => number): THREE.BufferGeometry {
  const sdFoot = polygonSignedDistance(foot, 40);
  const sdHoles = holes.map((h) => polygonSignedDistance(h, 6));
  const dust: Rgb = [0.2, 0.105, 0.07];
  const damp: Rgb = [0.11, 0.065, 0.048];
  const floor = buildTerrain({
    innerHalf: 16.8, innerCell: 0.35, outerHalf: 16.8, outerCell: 16.8, height,
    cut: (x, z) => Math.min(-sdFoot(x, z), ...sdHoles.map((sd) => sd(x, z))),
    color: (x, z) => {
      // Damp near the walls' feet, round the pool and in hollows; dusty and worn elsewhere.
      const wet = Math.min(1, THREE.MathUtils.smoothstep(fbm3(x * 0.25, 4.4, z * 0.25), 0.5, 0.7) * 0.7
        + (1 - THREE.MathUtils.smoothstep(-sdFoot(x, z), 0.2, 1.6)) * 0.55
        + (1 - THREE.MathUtils.smoothstep(sdHoles[sdHoles.length - 1](x, z), 0, 1.4)) * 0.5);
      return mixRgb(dust, damp, wet);
    },
  });
  floor.outer.dispose();
  for (const r of floor.rings) r.dispose();
  return floor.inner;
}

/** Ground at the rim: near-level bare rock, rising towards the town to the north, then the regional relief. */
function groundHeight() {
  const base = COURTYARD.rimHeight;
  return (x: number, z: number) => {
    const r = Math.hypot(x, z);
    let h = base - 0.012 * z;
    h += 0.5 * (fbm3(x * 0.06, 0.5, z * 0.06) - 0.5) + 0.12 * (fbm3(x * 0.25, 3.1, z * 0.25) - 0.5);
    const away = THREE.MathUtils.smoothstep(r, 25, 140);
    h += away * 8 * (fbm3(x * 0.012, 7.3, z * 0.012) - 0.5);
    h += away * (10 * THREE.MathUtils.smoothstep(-z, 15, 160) - 8 * THREE.MathUtils.smoothstep(z, 15, 160));
    h += THREE.MathUtils.smoothstep(r, 120, 330) * 30 * fbm3(x * 0.006, 9.7, z * 0.006);
    return h + 9 * ridgeField(x, z);
  };
}

/** Bare pinkish rock round the courtyard (m02, m33), then soil and dry grass, outcrops on the ridges. */
function groundColour(cut: (x: number, z: number) => number) {
  const rock: Rgb = [0.24, 0.13, 0.085];
  const grey: Rgb = [0.14, 0.115, 0.095];
  const soil: Rgb = [0.18, 0.12, 0.072];
  const dry: Rgb = [0.24, 0.18, 0.1];
  const green: Rgb = [0.07, 0.085, 0.035];
  const outcrop: Rgb = [0.17, 0.115, 0.085];
  return (x: number, z: number): Rgb => {
    const sd = cut(x, z);
    const n = fbm3(x * 0.09, 1.3, z * 0.09);
    const bare = 1 - THREE.MathUtils.smoothstep(sd, 3 + 6 * n, 9 + 9 * n);
    let c = mixRgb(soil, dry, THREE.MathUtils.smoothstep(fbm3(x * 0.05, 4.2, z * 0.05), 0.4, 0.6));
    c = mixRgb(c, green, 0.55 * THREE.MathUtils.smoothstep(fbm3(x * 0.03, 8.8, z * 0.03), 0.52, 0.68));
    c = c.map((v) => v * (0.88 + 0.24 * fbm3(x * 0.45, 6.6, z * 0.45, 2))) as Rgb;
    c = mixRgb(c, outcrop, 0.85 * outcropField(x, z));
    const r = mixRgb(rock, grey, 0.45 * THREE.MathUtils.smoothstep(fbm3(x * 0.2, 3.3, z * 0.2), 0.5, 0.7));
    return mixRgb(c, r, bare);
  };
}

/**
 * The courtyard's rock-cut wall: one continuous strip round the trapezoid, open where
 * the access trench leaves it. Smooth and vertical where Bete Meskel's façade is
 * carved into the north wall, rougher elsewhere.
 */
function courtyardWall(ground: (x: number, z: number) => number) {
  const corners = COURTYARD.corners.map(([x, z]) => v2(x, z));
  const path = resampleClosed(roundedPolygon(corners, COURTYARD.cornerRadius, 8), COLUMN);
  const centre = corners.reduce((s, p) => s.add(p), v2(0, 0)).divideScalar(corners.length);
  const intoRock = path.map((p, i) => {
    const a = path[(i - 1 + path.length) % path.length], b = path[(i + 1) % path.length];
    const t = b.clone().sub(a).normalize();
    const n = v2(-t.y, t.x);
    return n.dot(p.clone().sub(centre)) < 0 ? n.negate() : n;
  });
  const { x0, x1 } = COURTYARD.meskel;
  const north = corners[0], east = corners[1];
  const onNorthWall = (x: number, z: number) => {
    const t = (x - north.x) / (east.x - north.x);
    return Math.abs(z - (north.y + t * (east.y - north.y))) < 0.6;
  };
  // Dressed flat round the tunnel's portal, as m60 shows.
  const nearPortal = (x: number, z: number) =>
    1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(x - tunnelEnds.inner) * 2, Math.abs(z - TUNNEL.z) - PORTAL_HALF_WIDTH), 0, 0.8);
  const displace = (x: number, y: number, z: number, t: number) => {
    // Flat and vertical across Bete Meskel's façade (its carving stands on that plane).
    const meskel = onNorthWall(x, z) ? 1 - THREE.MathUtils.smoothstep(Math.min(x - x0, x1 - x), -1.5, 0.5) : 1;
    const free = meskel * (1 - nearPortal(x, z));
    const plan = (fbm3(x * 0.08, 3.3, z * 0.08) - 0.5) * 0.8;
    const bulges = (fbm3(x * 0.2, y * 0.14, z * 0.2) - 0.5) * 0.9 + (fbm3(x * 0.7, y * 0.5, z * 0.7) - 0.5) * 0.3;
    const bedding = -0.08 * THREE.MathUtils.smoothstep(Math.sin(y * 2.3 + fbm3(x * 0.3, 1.7, z * 0.3) * 6), 0.55, 0.95);
    const foot = -0.3 * (1 - THREE.MathUtils.smoothstep(t, 0, 0.05));
    const lip = 0.8 * THREE.MathUtils.smoothstep(t, 0.85, 1) ** 1.6 * (0.2 + fbm3(x * 0.12, 5.1, z * 0.12));
    return free * (plan + bulges + bedding + foot) + 0.35 * t + lip;
  };
  const tops = path.map((p, i) => {
    let y = ground(p.x, p.y);
    const d = displace(p.x, y, p.y, 1);
    y = ground(p.x + intoRock[i].x * d, p.y + intoRock[i].y * d);
    return y + 0.03;
  });
  const wall = new RockWall({
    path, closed: true, intoRock, lip: 0.3,
    bottom: () => 0, top: (i) => tops[i],
    rows: Math.ceil(Math.max(...tops) / ROW), displace,
  });
  return { wall };
}

/**
 * Bete Meskel's façade in the north wall of the courtyard (observed m14, m34): a row of
 * blind arches high up, a cornice, doorways at floor level and small cross windows.
 * Simplified: it belongs to another church, to be reconstructed in its own right.
 */
function meskelFacade(batch: MeshBatch, mats: EnvironmentMaterials) {
  const [nw, ne] = COURTYARD.corners.map(([x, z]) => v2(x, z));
  const t = ne.clone().sub(nw).normalize();
  const { x0, x1 } = COURTYARD.meskel;
  const along = (x: number) => (x - nw.x) / t.x;
  const origin = nw.clone().addScaledVector(t, along(x0));
  const width = along(x1) - along(x0);
  const n = new THREE.Vector3(-t.y, 0, t.x);
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(t.x, 0, t.y), new THREE.Vector3(0, 1, 0), n).setPosition(origin.x, 0, origin.y);
  const height = 8.6;
  const doors: Contour[] = [rectContour(width * 0.3, 0.15, 1.0, 2.1), rectContour(width * 0.68, 0.15, 1.0, 2.1)];
  const windows: Contour[] = [0.18, 0.5, 0.82].map((f) => crossContour(width * f, 3.6, 0.36, 0.42, 0.13));
  const blind: Contour[] = Array.from({ length: 7 }, (_, k) => roundArchContour(width * ((k + 0.5) / 7), 5.75, 0.95, 0.55));
  const shape = new THREE.Shape([v2(0, 0), v2(width, 0), v2(width, height), v2(0, height)]);
  for (const h of [...doors, ...windows, ...blind]) shape.holes.push(new THREE.Path(h));
  const proud = 0.18;
  const front = new THREE.ShapeGeometry(shape, 1).translate(0, 0, proud);
  batch.add(mats.rock, front, m);
  batch.add(mats.rock, blockGeometry(0, height, 0, width, height + 0.02, proud), m);
  batch.add(mats.rock, blockGeometry(-0.02, 0, 0, 0, height, proud), m);
  batch.add(mats.rock, blockGeometry(width, 0, 0, width + 0.02, height, proud), m);
  for (const h of [...doors, ...windows]) {
    const g = revealGeometry(h, 0.5).translate(0, 0, proud);
    batch.add(mats.rock, g, m);
    batch.add(mats.dark, contourPlaneGeometry(h, proud - 0.5), m);
  }
  for (const h of blind) {
    batch.add(mats.rock, revealGeometry(h, 0.12).translate(0, 0, proud), m);
    batch.add(mats.rock, contourPlaneGeometry(h, proud - 0.12), m);
    batch.add(mats.rock, reliefGeometry(offsetContour(h, 0.08), [h], 0.05, proud), m);
  }
  batch.add(mats.rock, blockGeometry(0, 5.35, proud, width, 5.52, proud + 0.07), m);
  batch.add(mats.rock, blockGeometry(0, 7.45, proud, width, 7.62, proud + 0.07), m);
}

/** Flat floor at y = 0 inside `outline`, with holes. */
function flatFloor(outline: Outline, holes: Outline[]): THREE.BufferGeometry {
  const flip = (o: Outline) => o.map((p) => v2(p.x, -p.y));
  const shape = new THREE.Shape(flip(outline));
  for (const h of holes) shape.holes.push(new THREE.Path(flip(h)));
  return new THREE.ShapeGeometry(shape, 1).rotateX(-Math.PI / 2);
}

function buildVegetation(ground: (x: number, z: number) => number, cut: (x: number, z: number) => number, mats: EnvironmentMaterials) {
  const rng = seededRng(1981);
  const out: THREE.Object3D[] = [];
  const obstacles: EnvironmentWalkData["obstacles"] = [];
  const place = (x: number, z: number, scale: number, sink = 0): Placement => ({ x, z, y: ground(x, z) - sink * scale, scale, rotation: rng() * Math.PI * 2 });
  const fertile = (x: number, z: number) =>
    THREE.MathUtils.smoothstep(fbm3(x * 0.018, 5.5, z * 0.018, 3) + 0.15 * fbm3(x * 0.09, 2.4, z * 0.09, 2), 0.4, 0.66) * (1 - outcropField(x, z));

  // Olive- and juniper-like trees come close to the rim here (m25, m33); eucalyptus further out.
  const treeSpots = scatter(rng, 150, 150, 4.2, (x, z) => cut(x, z) > 6 && rng() < 0.2 + fertile(x, z));
  [treeGeometry(5), treeGeometry(29)].forEach((geometry, kind) => {
    const spots = treeSpots.filter((_, i) => i % 2 === kind);
    const mesh = instanced(geometry, mats.plants, spots.map((p) => {
      const scale = 0.75 + rng() * 0.6;
      obstacles.push({ x: p.x, z: p.y, radius: 0.35 * scale, height: 3 });
      return { ...place(p.x, p.y, scale, 0.05), stretch: 0.85 + rng() * 0.35, tint: new THREE.Color().setScalar(0.75 + rng() * 0.45) };
    }), `maryam-environment:trees-${kind}`);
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
  const tall = instanced(tallTreeGeometry(37), mats.plants, tallSpots.map((p) => {
    const scale = 0.8 + rng() * 0.45;
    obstacles.push({ x: p.x, z: p.y, radius: 0.25 * scale, height: 10 });
    return { ...place(p.x, p.y, scale, 0.02), stretch: 0.85 + rng() * 0.35, tint: new THREE.Color().setScalar(0.8 + rng() * 0.35) };
  }), "maryam-environment:tall-trees");
  tall.castShadow = true;
  out.push(tall);
  const shrubSpots = scatter(rng, 320, 120, 2.2, (x, z) => cut(x, z) > 2 && rng() < 0.15 + 0.85 * fertile(x, z));
  const shrubs = instanced(shrubGeometry(13), mats.plants, shrubSpots.map((p) => {
    const k = 0.75 + rng() * 0.5;
    const dry = rng() < 0.3;
    return { ...place(p.x, p.y, 0.5 + rng() * 0.7, 0.1), stretch: 0.6 + rng() * 0.5, tint: dry ? new THREE.Color(1.9 * k, 1.25 * k, 0.9 * k) : new THREE.Color(k, k * 1.05, k * 0.9) };
  }), "maryam-environment:shrubs");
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
  out.push(instanced(grassBladeGeometry(), mats.grass, blades, "maryam-environment:grass"));
  return { objects: out, obstacles };
}
