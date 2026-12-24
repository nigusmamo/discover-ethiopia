import * as THREE from "three";
import { grassBladeGeometry, instanced, rockGeometry, scatter, seededRng, shrubGeometry, tallTreeGeometry, treeGeometry, type Placement } from "@/engine/environment/vegetation";
import { MeshBatch } from "@/engine/geometry/MeshBatch";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { edgeNormal, orient, toShapePoints, type Outline } from "@/engine/geometry/outline";
import { cavityGeometry, RockWall, tunnelBetweenLoops } from "@/engine/geometry/rockWall";
import { buildTerrain, polygonSignedDistance } from "@/engine/geometry/terrain";
import { Centreline, intersectLines, rampThenStairsProfile, stairGeometry } from "@/engine/geometry/trench";
import { blockGeometry } from "@/engine/geometry/facade";
import { fbm3 } from "@/engine/utils/noise";
import { hillsGeometry, mixRgb, outcropField, ridgeField, type Rgb } from "@/engine/environment/landscape";
import { ENVIRONMENT_LAYOUT, type Dims } from "./dimensions";

export interface EnvironmentMaterials {
  rock: THREE.Material;
  cell: THREE.Material;
  floor: THREE.Material;
  /** Courtyard floor; uses vertex colours (dust, wet patches). */
  courtyard: THREE.Material;
  ground: THREE.Material;
  hills: THREE.Material;
  /** Boulders and outcrops scattered over the land (instanced). */
  outcrop: THREE.Material;
  plants: THREE.Material;
  grass: THREE.Material;
  water: THREE.Material;
  /** Shallow muddy rainwater on the floor. */
  puddle: THREE.Material;
  /** Weathered timber: cell doors, the ladder. */
  timber: THREE.Material;
}

const ROW_HEIGHT = 0.5;
const COLUMN_SPACING = 0.6;
/** Finer grid on the courtyard walls, so pitting, ledges and grooves have vertices to live on. */
const PIT_ROW = 0.3;
const PIT_COLUMN = 0.35;
/** Finer columns on the trench end wall, so the tunnel opening can be centred in it. */
const CAP_SPACING = 0.3;
const v2 = (x: number, z: number) => new THREE.Vector2(x, z);

/**
 * The excavated courtyard and its setting: pit walls with carved cells, the
 * access tunnel and trenches (r28–r31), the surrounding rock and highland
 * terrain, vegetation and distant hills.
 */
/** What the walk map needs to know about the ground and the excavations. */
export interface EnvironmentWalkData {
  ground: (x: number, z: number) => number;
  /** Signed plan distance to the excavations (pit, trenches, channel): negative inside. */
  cut: (x: number, z: number) => number;
  /** Walkable floors inside excavations: plan polygon and floor height. */
  floors: { polygon: Outline; height: (x: number, z: number) => number }[];
  /** The tunnel: corridor polygon at floor level 0, rock above `ceiling`. */
  tunnel: { polygon: Outline; ceiling: number };
  /** Trunks and boulders standing on the ground, which walkers go round. */
  obstacles: { x: number; z: number; radius: number; height: number }[];
  /** Walkers stay within this distance of the church. */
  walkRadius: number;
}

/** Terrain grids, finest first: the last ring's edge is where the mountains begin. */
const TERRAIN = { innerHalf: 48, innerCell: 0.6, outerHalf: 150, outerCell: 3, rings: [{ half: 420, cell: 10 }] };

export function buildEnvironment(d: Dims, mats: EnvironmentMaterials): { objects: THREE.Object3D[]; walk: EnvironmentWalkData } {
  const ground = groundHeight(d);
  const batch = new MeshBatch();

  const pit = buildPitWall(d, ground);
  const trenches = buildTrenches(d, ground);

  // Hand-cut tunnel along the west axis: from the outer trench straight to the porch stair (r34, r35).
  const tunnelCols = Math.round(d.trench.tunnelWidth / PIT_COLUMN);
  const [ex, ez] = ENVIRONMENT_LAYOUT.tunnelExit;
  const pc0 = Math.min(
    pit.nearestColumn(ex, ez - d.trench.tunnelWidth / 2),
    pit.nearestColumn(ex, ez + d.trench.tunnelWidth / 2),
  );
  const pitMouth = pit.cut(pc0, pc0 + tunnelCols, 0, pit.rowAt(pc0, d.trench.tunnelHeight));
  const capCols = Math.round(d.trench.tunnelWidth / CAP_SPACING);
  const capC0 = Math.round((trenches.cap.cols - 1 - capCols) / 2);
  const capMouth = trenches.cap.cut(capC0, capC0 + capCols, 0, trenches.cap.rowAt(capC0, d.trench.tunnelHeight));
  const rough = d.trench.tunnelRoughness;
  // Same tuff as the walls: near the exit the rough rock catches the daylight (r35).
  batch.add(mats.rock, tunnelBetweenLoops(pitMouth, capMouth, (p) => (fbm3(p.x * 1.1, p.y * 0.8, p.z * 1.1) - 0.3) * rough * 1.6, 0.35));

  // Cells cut into the pit walls.
  for (const cell of ENVIRONMENT_LAYOUT.cells) {
    const cols = Math.max(1, Math.round(cell.width / PIT_COLUMN));
    const c0 = pit.nearestColumn(cell.at[0], cell.at[1]) - Math.floor(cols / 2);
    const r0 = pit.rowAt(c0, cell.y);
    const loop = pit.cut(c0, c0 + cols, r0, pit.rowAt(c0, cell.y + cell.height));
    batch.add(mats.cell, cavityGeometry(loop, pit.intoRockAt(c0), cell.depth, cell.taper));
    if (cell.door) batch.add(mats.timber, cellDoorGeometry(loop, pit.intoRockAt(c0)));
  }

  batch.add(mats.rock, pit.geometry());
  // Rounded caves high in the approach trench's walls (Zamani panorama, trench station).
  const trenchA = [trenches.walls[3], trenches.walls[4]];
  for (const cell of ENVIRONMENT_LAYOUT.trenchCells) {
    let best = { wall: trenchA[0], col: 0, d: Infinity };
    for (const wall of trenchA) {
      const col = wall.nearestColumn(cell.at[0], cell.at[1]);
      const foot = wall.grid[col][0];
      const d = Math.hypot(foot.x - cell.at[0], foot.z - cell.at[1]);
      if (d < best.d) best = { wall, col, d };
    }
    const { wall } = best;
    const cols = Math.max(1, Math.round(cell.width / COLUMN_SPACING));
    const c0 = best.col - Math.floor(cols / 2);
    const floorY = wall.grid[c0][0].y;
    const topY = wall.grid[c0][wall.rows].y;
    if (topY - floorY < cell.above + cell.height + 0.8) continue;
    const loop = wall.cut(c0, c0 + cols, wall.rowAt(c0, floorY + cell.above), wall.rowAt(c0, floorY + cell.above + cell.height));
    batch.add(mats.cell, cavityGeometry(loop, wall.intoRockAt(c0), cell.depth, 0.45));
  }
  for (const w of [...trenches.walls, trenches.cap]) batch.add(mats.rock, w.geometry());

  // Courtyard floor inside the pit walls' foot.
  const foot = pit.grid.map((col) => v2(col[0].x, col[0].z));
  const pool = ENVIRONMENT_LAYOUT.pool;
  const poolOutline: Outline = [v2(pool.minX, pool.minZ), v2(pool.maxX, pool.minZ), v2(pool.maxX, pool.maxZ), v2(pool.minX, pool.maxZ)];
  const courtyard = courtyardFloor(foot, poolOutline);
  batch.add(mats.courtyard, courtyard.geometry);
  batch.add(mats.floor, tankGeometry(poolOutline, pool.depth));
  for (const g of trenches.stairs) batch.add(mats.floor, g);

  // Terrain, cut exactly along the pit rim and the trench edges.
  const sdPit = polygonSignedDistance(pit.topOutline());
  const sdTrench = polygonSignedDistance(trenches.outline);
  const channel = ENVIRONMENT_LAYOUT.rimChannel;
  const channelLine = channel.points.map(([x, z]) => v2(x, z));
  const sdChannel = (x: number, z: number) => polylineDistance(channelLine, x, z) - channel.width / 2;
  const cut = (x: number, z: number) => Math.min(sdPit(x, z), sdTrench(x, z), sdChannel(x, z));
  batch.add(mats.cell, channelGeometry(channelLine, channel.width / 2, channel.depth, ground));
  for (const g of propGeometries()) batch.add(mats.timber, g);
  batch.add(mats.floor, stonePileGeometry());
  for (const b of ENVIRONMENT_LAYOUT.rimBoulders) batch.add(mats.floor, boulderGeometry(b.at[0], b.at[1], b.size, ground));
  const colour = groundColour(cut);
  const terrain = buildTerrain({ ...TERRAIN, height: ground, cut, color: colour });
  batch.add(mats.ground, terrain.inner);
  batch.add(mats.ground, terrain.outer);
  for (const ring of terrain.rings) batch.add(mats.ground, ring);

  const meshes: THREE.Object3D[] = batch.build("environment");
  // Still, dark water in the tank, just below the rim.
  const water = new THREE.Mesh(new THREE.PlaneGeometry(pool.maxX - pool.minX, pool.maxZ - pool.minZ), mats.water);
  water.rotation.x = -Math.PI / 2;
  water.position.set((pool.minX + pool.maxX) / 2, pool.waterLevel, (pool.minZ + pool.maxZ) / 2);
  water.receiveShadow = true;
  water.name = "environment:pool-water";
  meshes.push(water);
  // Rain puddles left in some hollows of the floor (r30, r38).
  for (const p of courtyard.puddles) {
    const puddle = new THREE.Mesh(blobGeometry(p.radius, p.x * 7.1 + p.z), mats.puddle);
    puddle.position.set(p.x, p.level, p.z);
    puddle.name = "environment:puddle";
    puddle.receiveShadow = true;
    meshes.push(puddle);
  }
  const edge = TERRAIN.rings[TERRAIN.rings.length - 1];
  const hills = new THREE.Mesh(hillsGeometry(ground, (x, z) => colour(x, z), edge.half, edge.cell), mats.hills);
  hills.name = "environment:hills";
  meshes.push(hills);
  const vegetation = buildVegetation(ground, cut, mats);
  meshes.push(...vegetation.objects);

  // Walkable floors and the tunnel corridor, for first-person collision.
  const strip = (line: Centreline, half: number) => [...line.offset(half), ...line.offset(-half).reverse()];
  const [tx, tz] = ENVIRONMENT_LAYOUT.trenchB[0];
  const along = v2(tx - ex, tz - ez).normalize();
  const side = v2(-along.y, along.x).multiplyScalar(d.trench.tunnelWidth / 2 - 0.1);
  // Reaches well into the courtyard: the uneven wall foot no longer sits exactly at the exit.
  const a = v2(ex, ez).addScaledVector(along, -1.1), b = v2(tx, tz).addScaledVector(along, 0.5);
  const walk: EnvironmentWalkData = {
    ground,
    cut,
    floors: [
      { polygon: foot, height: () => 0 },
      { polygon: strip(trenches.bLine, d.trench.width / 2 - 0.05), height: () => 0 },
      {
        polygon: strip(trenches.aFloorLine, d.trench.width / 2 - 0.05),
        height: (x, z) => trenches.floorA(trenches.aFloorLine.along(x, z)),
      },
    ],
    tunnel: {
      polygon: [a.clone().add(side), b.clone().add(side), b.clone().sub(side), a.clone().sub(side)],
      ceiling: d.trench.tunnelHeight,
    },
    obstacles: vegetation.obstacles,
    walkRadius: ENVIRONMENT_LAYOUT.walkRadius,
  };
  return { objects: meshes, walk };
}

/**
 * Signed plan distance to the footpaths (negative on a path). The paths meander:
 * the query point is warped by noise, more so away from the trench entrances
 * where they must meet the rock-cut routes exactly.
 */
function footpathDistance(): (x: number, z: number) => number {
  const segments = ENVIRONMENT_LAYOUT.footpaths.flatMap((p) =>
    p.points.slice(1).map((b, i) => {
      const [ax, az] = p.points[i];
      const abx = b[0] - ax, abz = b[1] - az;
      return { ax, az, abx, abz, len2: abx * abx + abz * abz, half: p.width / 2 };
    }),
  );
  const nearest = (x: number, z: number) => {
    let best = Infinity;
    for (const s of segments) {
      const t = Math.max(0, Math.min(1, ((x - s.ax) * s.abx + (z - s.az) * s.abz) / s.len2));
      const dd = Math.hypot(x - s.ax - s.abx * t, z - s.az - s.abz * t) - s.half;
      if (dd < best) best = dd;
    }
    return best;
  };
  // The warp moves a query point by at most this much, so far from every path the
  // unwarped distance (less the warp) is close enough and the noise can be skipped.
  const maxWarp = 3.5 * Math.SQRT2;
  return (x, z) => {
    const plain = nearest(x, z);
    if (plain > maxWarp + 12) return plain - maxWarp;
    const wander = 3.5 * THREE.MathUtils.smoothstep(Math.hypot(x, z), 30, 60);
    const wx = x + wander * (fbm3(x * 0.03, 12.5, z * 0.03, 2) - 0.5) * 2;
    const wz = z + wander * (fbm3(x * 0.03, 15.2, z * 0.03, 2) - 0.5) * 2;
    return nearest(wx, wz);
  };
}

/**
 * Ground level around the site, in layers: flaking rock steps around the pit
 * (unchanged, so the excavation rims stay where they are), then low ridges,
 * the valley falling to the south and rising land to the north, and finally the
 * broad relief that runs into the distant mountains. Footpaths are worn in slightly.
 */
function groundHeight(d: Dims) {
  const base = d.courtyard.rimHeight;
  const path = footpathDistance();
  return (x: number, z: number) => {
    const r = Math.hypot(x, z);
    let h = base + 0.022 * (0.6 * x - 0.8 * z);
    h += 0.6 * (fbm3(x * 0.06, 0.5, z * 0.06) - 0.5);
    h += 0.16 * (fbm3(x * 0.25, 3.1, z * 0.25) - 0.5);
    // Around the pit the bare rock peels in thin sheets: low steps with sharp edges
    // (Zamani panoramas, rim). Step height estimated.
    const layer = fbm3(x * 0.05, 2.9, z * 0.05) * 5 + fbm3(x * 0.2, 6.1, z * 0.2) * 0.6;
    const steps = Math.floor(layer) + THREE.MathUtils.smoothstep(layer - Math.floor(layer), 0.82, 1);
    h += 0.18 * (steps - 2.5) * (1 - THREE.MathUtils.smoothstep(r, 26, 42));
    const away = THREE.MathUtils.smoothstep(r, 22, 140);
    h += away * 10 * (fbm3(x * 0.012, 7.3, z * 0.012) - 0.5);
    // Land falls towards a valley on the south side and rises to wooded hills on the north (r14).
    h += away * (-14 * THREE.MathUtils.smoothstep(z, 10, 160) + 12 * THREE.MathUtils.smoothstep(-z, 15, 160));
    h += THREE.MathUtils.smoothstep(r, 120, 330) * 35 * fbm3(x * 0.006, 9.7, z * 0.006);
    h += 9 * ridgeField(x, z);
    // Footpaths: worn a few centimetres into the ground.
    const p = path(x, z);
    if (p < 1.2) h -= 0.07 * (1 - THREE.MathUtils.smoothstep(p, -0.3, 1.2));
    return h;
  };
}

/**
 * Bare rock near the excavations, then dry highland ground: earth, straw-coloured
 * grass, greener hollows, grey-brown outcrops on the ridges and pale worn footpaths
 * (r12, r14, r15). Albedos are kept muted so the red tuff of the church stays the
 * strongest colour in view.
 */
function groundColour(cut: (x: number, z: number) => number) {
  // Linear albedos matched to the tuff of the walls (sRGB #86483a ≈ linear 0.24, 0.065, 0.044).
  // Bare rock around the pit: weathered orange-brown in sunlight, paler than fresh-cut tuff (Zamani panoramas).
  const rock: Rgb = [0.21, 0.11, 0.062];
  const greyCrust: Rgb = [0.13, 0.11, 0.09];
  const orange: Rgb = [0.36, 0.15, 0.035];
  const soil: Rgb = [0.18, 0.12, 0.072];
  const dry: Rgb = [0.24, 0.18, 0.1];
  const green: Rgb = [0.07, 0.08, 0.035];
  const outcrop: Rgb = [0.17, 0.115, 0.085];
  const dust: Rgb = [0.25, 0.17, 0.11];
  const path = footpathDistance();
  return (x: number, z: number): Rgb => {
    const sd = cut(x, z);
    const n = fbm3(x * 0.08, 1.3, z * 0.08);
    // Bare rock thins out raggedly into soil (no clean ring round the pit).
    const n2 = fbm3(x * 0.03, 7.7, z * 0.03);
    const bare = 1 - THREE.MathUtils.smoothstep(sd, 4 + 10 * n + 8 * n2, 12 + 14 * n + 12 * n2);
    let c = mixRgb(soil, dry, THREE.MathUtils.smoothstep(fbm3(x * 0.05, 4.2, z * 0.05), 0.4, 0.6));
    c = mixRgb(c, green, 0.55 * THREE.MathUtils.smoothstep(fbm3(x * 0.03, 8.8, z * 0.03), 0.55, 0.7));
    // Fine mottling so large areas never read as one flat colour.
    c = c.map((v) => v * (0.88 + 0.24 * fbm3(x * 0.45, 6.6, z * 0.45, 2))) as Rgb;
    c = mixRgb(c, outcrop, 0.85 * outcropField(x, z));
    let r = mixRgb(rock, greyCrust, 0.4 * THREE.MathUtils.smoothstep(fbm3(x * 0.18, 3.3, z * 0.18), 0.55, 0.7));
    // Orange lichen crusts gather along the edge of the pit.
    const edge = 1 - THREE.MathUtils.smoothstep(sd, 0.3, 2.5);
    r = mixRgb(r, orange, 0.8 * edge * THREE.MathUtils.smoothstep(fbm3(x * 0.9, 1.9, z * 0.9), 0.58, 0.68));
    const ground = mixRgb(c, r, bare);
    // Paths: dust in the middle, frayed edges.
    const p = path(x, z) + 0.6 * (fbm3(x * 0.8, 2.6, z * 0.8) - 0.5);
    return mixRgb(ground, dust, 0.8 * (1 - THREE.MathUtils.smoothstep(p, -0.2, 0.7)));
  };
}

/**
 * Courtyard walls (r37–r39): not a clean box but hand-hewn rock. The outline
 * wanders, corners have different radii, the faces bulge and recede, horizontal
 * bedding ledges and vertical grooves cross them, rubble rounds the foot, and
 * erosion has rolled the rim over in a deep, uneven lip.
 */
function buildPitWall(d: Dims, ground: (x: number, z: number) => number): RockWall {
  const c = d.courtyard;
  const corners: Outline = [v2(-c.west + c.skew, -c.north), v2(c.east + c.skew, -c.north), v2(c.east, c.south), v2(-c.west, c.south)];
  // NW, NE, SE, SW corner radii differ (r6, r26, r29); values estimated.
  const path = resample(orient(roundCorners(orient(corners), [c.cornerRadius, c.cornerRadius * 1.6, c.cornerRadius * 1.2, c.cornerRadius * 2.0], 8)), PIT_COLUMN);
  const n = path.length;
  const intoRock = path.map((p, i) => edgeNormal(path[(i - 1 + n) % n], p).add(edgeNormal(p, path[(i + 1) % n])).normalize());
  const rimBand = 2.6 / c.rimHeight;
  const exit = ENVIRONMENT_LAYOUT.tunnelExit;
  const displace = (x: number, y: number, z: number, t: number) => {
    // Positive = into the rock (the courtyard gets wider).
    const plan = (fbm3(x * 0.07, 3.3, z * 0.07) - 0.5) * 1.0;
    const bulges = (fbm3(x * 0.18, y * 0.12, z * 0.18) - 0.5) * 1.1 + (fbm3(x * 0.6, y * 0.45, z * 0.6) - 0.5) * 0.4;
    const rough = (fbm3(x * 2.3, y * 2.3, z * 2.3) - 0.5) * 0.12;
    // Bedding ledges: thin horizontal steps where harder layers stand proud.
    const bedding = -0.09 * THREE.MathUtils.smoothstep(Math.sin(y * 2.4 + fbm3(x * 0.3, 1.7, z * 0.3) * 6), 0.55, 0.95);
    // Vertical grooves from chisels and running water.
    const grooves = 0.22 * Math.max(0, 0.18 - Math.abs(fbm3(x * 1.3, y * 0.12, z * 1.3) - 0.5));
    // Rubble and wear round off the foot of the wall into the floor.
    const foot = -0.35 * (1 - THREE.MathUtils.smoothstep(t, 0, 0.05)) * (0.4 + fbm3(x * 0.8, 0, z * 0.8));
    // Away from the tunnel mouth: a raised rock bench along the foot in places, and
    // the lower wall eroded back under overhanging rock (Zamani panoramas).
    const clear = THREE.MathUtils.smoothstep(Math.hypot(x - exit[0], z - exit[1]), 2.2, 3.6);
    const bench = -0.55 * clear * THREE.MathUtils.smoothstep(fbm3(x * 0.15, 2.2, z * 0.15), 0.5, 0.6) * (1 - THREE.MathUtils.smoothstep(y, 0.55, 0.8));
    const overhang = -0.8 * clear * THREE.MathUtils.smoothstep(fbm3(x * 0.09, 6.6, z * 0.09), 0.5, 0.68)
      * THREE.MathUtils.smoothstep(y, 1.8, 3.6) * (1 - THREE.MathUtils.smoothstep(y, 5.5, 7.5));
    // Uneven lip at the top: deeply rounded in places, nearly crisp in others.
    const lip = c.rimRounding * Math.pow(THREE.MathUtils.smoothstep(t, 1 - rimBand, 1), 1.6)
      * (0.1 + 1.6 * THREE.MathUtils.smoothstep(fbm3(x * 0.12, 5.1, z * 0.12), 0.35, 0.7));
    return plan + bulges + rough + bedding + grooves + foot + bench + overhang + c.batter * t + lip;
  };
  // The rim is pushed metres into the rock, where the hillside stands higher, so
  // take each top's height from the ground where the top vertex actually lands.
  const tops = path.map((p, i) => {
    let y = ground(p.x, p.y);
    for (let k = 0; k < 2; k++) {
      const d = displace(p.x, y, p.y, 1);
      y = ground(p.x + intoRock[i].x * d, p.y + intoRock[i].y * d);
    }
    return y + 0.03;
  });
  return new RockWall({
    path, closed: true, intoRock, lip: 0.3,
    bottom: () => 0,
    top: (i) => tops[i],
    rows: Math.ceil(Math.max(...tops) / PIT_ROW),
    displace,
  });
}

/**
 * Courtyard floor (r30, r37, r38): worn rock and dust, gently uneven, with small
 * cups and hollows, darker wet patches, and puddles in some hollows. Clipped to
 * the foot of the walls, with the water tank cut out.
 */
function courtyardFloor(foot: Outline, tank: Outline) {
  const sdFoot = polygonSignedDistance(foot, 30);
  const sdTank = polygonSignedDistance(tank, 30);
  const rng = seededRng(4242);
  // Hollows away from the walls, the church and the tank (positions estimated).
  const hollows: { x: number; z: number; r: number; depth: number }[] = [];
  while (hollows.length < 22) {
    const x = -11 + rng() * 21, z = -9.5 + rng() * 20;
    const clearOfChurch = Math.abs(x) > 8.3 || Math.abs(z) > 8.3 || (Math.abs(x) > 4.9 && Math.abs(z) > 4.9);
    if (sdFoot(x, z) > -0.8 || sdTank(x, z) < 0.6 || !clearOfChurch) continue;
    hollows.push({ x, z, r: 0.12 + rng() * 0.3, depth: 0.04 + rng() * 0.08 });
  }
  const height = (x: number, z: number) => {
    // Never below 0 except in hollows, so the floor always meets the wall foot.
    let h = 0.045 * fbm3(x * 0.35, 9.1, z * 0.35) + 0.012 * fbm3(x * 2.5, 2.2, z * 2.5);
    for (const o of hollows) {
      const d2 = ((x - o.x) ** 2 + (z - o.z) ** 2) / (o.r * o.r);
      if (d2 < 1) h -= o.depth * (1 - d2) * (1 - d2);
    }
    return h;
  };
  const dust: [number, number, number] = [0.16, 0.068, 0.045];
  const wet: [number, number, number] = [0.085, 0.045, 0.035];
  const colour = (x: number, z: number, y: number): [number, number, number] => {
    const damp = THREE.MathUtils.smoothstep(fbm3(x * 0.22, 4.4, z * 0.22), 0.52, 0.7) * 0.8 + THREE.MathUtils.smoothstep(-y, 0.01, 0.05) * 0.6;
    const t = Math.min(1, damp);
    return dust.map((v, i) => v + (wet[i] - v) * t) as [number, number, number];
  };
  const floor = buildTerrain({
    innerHalf: 16, innerCell: 0.2, outerHalf: 16, outerCell: 16,
    height, cut: (x, z) => Math.min(-sdFoot(x, z), sdTank(x, z)), color: colour,
  });
  floor.outer.dispose();
  const puddles = hollows.filter((_, i) => i % 3 === 0).map((o) => ({ x: o.x, z: o.z, radius: o.r * 0.8, level: -o.depth * 0.45 }));
  return { geometry: floor.inner, puddles };
}

/** Irregular flat disc lying in the XZ plane (a puddle), facing up. */
function blobGeometry(radius: number, seed: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = radius * (0.75 + 0.5 * fbm3(Math.cos(a) * 1.5 + seed, Math.sin(a) * 1.5, 0.5));
    pts.push(v2(Math.cos(a) * r, Math.sin(a) * r));
  }
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts), 1);
  g.rotateX(-Math.PI / 2);
  return g;
}

/**
 * Access trenches (r28–r36). Visitors come down the first trench (A) from the
 * east: a short flight at its entrance, then a smooth slope. It joins the middle
 * trench (B), which is level with the courtyard and has no stairs; from B the
 * third passage, the tunnel, leads to the church. B's wall on A's side is split at A's mouth and A's walls
 * start exactly at the split points; displacement fades to zero at every strip
 * end, so all corners meet without cracks.
 */
function buildTrenches(d: Dims, ground: (x: number, z: number) => number) {
  const L = ENVIRONMENT_LAYOUT;
  const w = d.trench.width;
  const half = w / 2;
  const landing = w;

  const bLine = new Centreline(L.trenchB.map(([x, z]) => v2(x, z)));
  const dirB = bLine.direction(0);
  const nB = v2(-dirB.y, dirB.x);
  const aPts = L.trenchA.map(([x, z]) => v2(x, z));
  const sideA: 1 | -1 = aPts[1].clone().sub(aPts[0]).dot(nB) > 0 ? 1 : -1;
  const toA = nB.clone().multiplyScalar(sideA);

  // Trench A starts on B's edge; its floor line reaches back under B's floor to close the seam.
  const aStart = aPts[0].clone().addScaledVector(toA, half);
  const aLine = new Centreline([aStart, ...aPts.slice(1)]);
  const dA = aLine.direction(0);
  const aFloorLine = new Centreline([aStart.clone().addScaledVector(dA, -0.8), ...aPts.slice(1)]);

  // Middle trench (B): level with the courtyard floor along its whole length, no stairs (r36).
  const floorB = () => 0;
  // First trench (A): a short flight at its entrance, then a smooth slope down to B (r36).
  const t = d.trench;
  const floorA = rampThenStairsProfile(aFloorLine, 2.3, landing, ground(aPts[2].x, aPts[2].y), t.entranceSteps, t.riser, t.entranceTread);

  // Where A's side lines meet B's edge.
  const edgeOrigin = bLine.points[0].clone().addScaledVector(toA, half);
  const nAperp = v2(-dA.y, dA.x);
  const meet = (sign: 1 | -1) => intersectLines(aStart.clone().addScaledVector(nAperp, sign * half), dA, edgeOrigin, dirB);
  const sOnB = (p: THREE.Vector2) => p.clone().sub(edgeOrigin).dot(dirB);
  const sides = ([1, -1] as const).map((sign) => ({ sign, at: meet(sign) })).sort((a, b) => sOnB(a.at) - sOnB(b.at));
  const [near, far] = sides;

  const wall = (pts: THREE.Vector2[], intoRock: (s: number) => THREE.Vector2, line: Centreline, floorAt: (s: number) => number) => {
    const path = resampleOpen(pts, COLUMN_SPACING);
    const ss = path.map((p) => line.along(p.x, p.y));
    const bottoms = ss.map((s) => Math.min(floorAt(s - 0.5), floorAt(s), floorAt(s + 0.5)) - 0.35);
    const tops = path.map((p) => ground(p.x, p.y) + 0.03);
    return new RockWall({
      path, closed: false, intoRock: ss.map((s) => intoRock(s)), taperEnds: 1, lip: 0.3,
      bottom: (i) => bottoms[i],
      top: (i) => tops[i],
      rows: Math.ceil(Math.max(...tops.map((h, i) => h - bottoms[i])) / ROW_HEIGHT),
      displace: (x, y, z) => (fbm3(x * 0.35, y * 0.35, z * 0.35) - 0.5) * 0.35,
    });
  };
  const bEdge = (s: number, toward: THREE.Vector2) => bLine.points[0].clone().addScaledVector(dirB, s).addScaledVector(toward, half);
  const away = toA.clone().negate();

  const bOpposite = wall([bEdge(0, away), bEdge(bLine.length, away)], () => away, bLine, floorB);
  const bNear = wall([bEdge(0, toA), near.at], () => toA, bLine, floorB);
  const bFar = wall([far.at, bEdge(bLine.length, toA)], () => toA, bLine, floorB);
  const aSide = (sign: 1 | -1, start: THREE.Vector2) => {
    const pts = aLine.offset(sign * half);
    pts[0] = start;
    return wall(pts, (s) => aLine.sideNormal(s, sign), aFloorLine, floorA);
  };
  const aNear = aSide(near.sign, near.at);
  const aFar = aSide(far.sign, far.at);

  // End wall at B's deep end, pierced by the tunnel; it faces back along B.
  const capPath = resampleOpen([bEdge(0, away), bEdge(0, toA)], CAP_SPACING);
  const capTops = capPath.map((p) => ground(p.x, p.y) + 0.03);
  const toPit = dirB.clone().negate();
  const cap = new RockWall({
    path: capPath, closed: false, intoRock: capPath.map(() => toPit.clone()), taperEnds: 0.5, lip: 0.3,
    bottom: () => 0,
    top: (i) => capTops[i],
    rows: Math.ceil(Math.max(...capTops) / ROW_HEIGHT),
    displace: (x, y, z) => (fbm3(x * 0.35, y * 0.35, z * 0.35) - 0.5) * 0.3,
  });

  // B ends in a closed rock face at its far (west) end.
  const endPath = resampleOpen([bEdge(bLine.length, toA), bEdge(bLine.length, away)], CAP_SPACING);
  const endTops = endPath.map((p) => ground(p.x, p.y) + 0.03);
  const endCap = new RockWall({
    path: endPath, closed: false, intoRock: endPath.map(() => dirB.clone()), taperEnds: 0.5, lip: 0.3,
    bottom: () => 0,
    top: (i) => endTops[i],
    rows: Math.ceil(Math.max(...endTops) / ROW_HEIGHT),
    displace: (x, y, z) => (fbm3(x * 0.35, y * 0.35, z * 0.35) - 0.5) * 0.3,
  });

  // Combined rim of both trenches, for cutting the terrain.
  const outline = [
    ...bOpposite.topOutline(),
    ...bFar.topOutline().reverse(),
    ...aFar.topOutline(),
    ...aNear.topOutline().reverse(),
    ...bNear.topOutline().reverse(),
  ];

  const stairsB = stairGeometry(bLine, w, floorB, landing);
  const stairsA = stairGeometry(aFloorLine, w, floorA, landing).translate(0, 0.004, 0);
  return { walls: [bOpposite, bNear, bFar, aNear, aFar, endCap], cap, stairs: [stairsB, stairsA], outline, bLine, aFloorLine, floorA };
}

/**
 * Vegetation and loose rock over the land, in layers like the terrain:
 * - nothing tall on the bare rock around the excavation, so every rim view of the
 *   church stays open; dry grass and low shrubs come right up to it;
 * - olive- and juniper-like trees in loose groves across the midground (r3, r4, r13);
 * - stands of tall eucalyptus further out, as around the town (r14);
 * - boulders on the ridge crests, half sunk into the ground.
 * Density follows noise, not a grid, and nothing grows on the footpaths.
 */
function buildVegetation(
  ground: (x: number, z: number) => number,
  cut: (x: number, z: number) => number,
  mats: EnvironmentMaterials,
): { objects: THREE.Object3D[]; obstacles: EnvironmentWalkData["obstacles"] } {
  const rng = seededRng(1979);
  const out: THREE.Object3D[] = [];
  const obstacles: EnvironmentWalkData["obstacles"] = [];
  const path = footpathDistance();
  const place = (x: number, z: number, scale: number, sink = 0): Placement => ({
    x, z, y: ground(x, z) - sink * scale, scale, rotation: rng() * Math.PI * 2,
  });
  // 0..1: how readily things grow here (patchy, never uniform).
  const fertile = (x: number, z: number) =>
    THREE.MathUtils.smoothstep(fbm3(x * 0.018, 5.5, z * 0.018, 3) + 0.15 * fbm3(x * 0.09, 2.4, z * 0.09, 2), 0.42, 0.68) * (1 - outcropField(x, z));
  const clearOf = (x: number, z: number, rim: number, pathMargin: number) => cut(x, z) > rim && path(x, z) > pathMargin;

  // Midground trees in loose groves; two shapes, so neighbours never repeat exactly.
  const groves = scatter(rng, 26, 170, 20, (x, z) => clearOf(x, z, 16, 4) && fertile(x, z) > 0.3 && Math.hypot(x, z) < 170);
  const treeSpots = scatter(rng, 170, 175, 3.8, (x, z) => {
    if (!clearOf(x, z, 13, 2.5) || rng() > 0.25 + fertile(x, z)) return false;
    return groves.some((g) => (g.x - x) ** 2 + (g.y - z) ** 2 < 13 * 13);
  });
  const treeKinds = [treeGeometry(7), treeGeometry(23)];
  treeKinds.forEach((geometry, kind) => {
    const spots = treeSpots.filter((_, i) => i % treeKinds.length === kind);
    const mesh = instanced(geometry, mats.plants, spots.map((p) => {
      const scale = 0.75 + rng() * 0.6;
      obstacles.push({ x: p.x, z: p.y, radius: 0.35 * scale, height: 3 });
      return { ...place(p.x, p.y, scale, 0.05), stretch: 0.85 + rng() * 0.35, tint: new THREE.Color().setScalar(0.75 + rng() * 0.45) };
    }), `environment:trees-${kind}`);
    mesh.castShadow = true;
    out.push(mesh);
  });

  // Eucalyptus stands, in dense clusters further out.
  const stands = scatter(rng, 16, 390, 45, (x, z) => {
    const r = Math.hypot(x, z);
    return r > 110 && r < 390 && path(x, z) > 8 && outcropField(x, z) < 0.3;
  });
  const tallSpots: THREE.Vector2[] = [];
  for (const s of stands) {
    const n = 10 + Math.floor(rng() * 16), spread = 9 + rng() * 10;
    for (let k = 0; k < n; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * spread;
      const x = s.x + Math.cos(a) * r, z = s.y + Math.sin(a) * r;
      if (path(x, z) > 2.5 && Math.abs(x) < 410 && Math.abs(z) < 410) tallSpots.push(new THREE.Vector2(x, z));
    }
  }
  const tall = instanced(tallTreeGeometry(31), mats.plants, tallSpots.map((p) => {
    const scale = 0.8 + rng() * 0.45;
    obstacles.push({ x: p.x, z: p.y, radius: 0.25 * scale, height: 10 });
    return { ...place(p.x, p.y, scale, 0.02), stretch: 0.85 + rng() * 0.35, rotation: rng() * Math.PI * 2, tint: new THREE.Color().setScalar(0.8 + rng() * 0.35) };
  }), "environment:tall-trees");
  tall.castShadow = true;
  out.push(tall);

  // Low shrubs: sparse near the rim, thicker where the ground is fertile.
  const shrubSpots = scatter(rng, 420, 150, 2.2, (x, z) =>
    clearOf(x, z, 3, 1) && Math.hypot(x, z) < 150 && rng() < 0.15 + 0.85 * fertile(x, z));
  const shrubs = instanced(shrubGeometry(11), mats.plants, shrubSpots.map((p) => {
    // Some shrubs are dry and brown, most a dull olive green.
    const dry = rng() < 0.3;
    const k = 0.75 + rng() * 0.5;
    return {
      ...place(p.x, p.y, 0.5 + rng() * 0.7, 0.1), stretch: 0.6 + rng() * 0.5,
      tint: dry ? new THREE.Color(1.9 * k, 1.25 * k, 0.9 * k) : new THREE.Color(k, k * 1.05, k * 0.9),
    };
  }), "environment:shrubs");
  shrubs.castShadow = true;
  out.push(shrubs);

  // Boulders: thick on the outcrops, a few scattered elsewhere.
  const rockSpots = scatter(rng, 260, 230, 2.5, (x, z) => {
    const r = Math.hypot(x, z);
    if (r < 30 || r > 230 || !clearOf(x, z, 6, 1.5)) return false;
    return rng() < 0.03 + outcropField(x, z);
  });
  const rockKinds = [rockGeometry(3), rockGeometry(8)];
  rockKinds.forEach((geometry, kind) => {
    const spots = rockSpots.filter((_, i) => i % rockKinds.length === kind);
    const mesh = instanced(geometry, mats.outcrop, spots.map((p) => {
      const scale = 0.7 + rng() ** 2 * 3.8;
      if (scale > 1.2) obstacles.push({ x: p.x, z: p.y, radius: 0.5 * scale, height: scale * 0.6 });
      return { ...place(p.x, p.y, scale, 0.12), stretch: 0.7 + rng() * 0.6, tilt: (rng() - 0.5) * 0.25 };
    }), `environment:rocks-${kind}`);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    out.push(mesh);
  });

  // Dry grass in clumps on the soil, densest where the ground is fertile (r14, r15).
  const blades: Placement[] = [];
  const clumps = scatter(rng, 320, 95, 2.2, (x, z) =>
    clearOf(x, z, 2.5, 0.6) && Math.hypot(x, z) < 95 && rng() < 0.25 + 0.75 * fertile(x, z));
  for (const c of clumps) {
    const n = 20 + Math.floor(rng() * 30);
    for (let k = 0; k < n; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 1.3;
      const x = c.x + Math.cos(a) * r, z = c.y + Math.sin(a) * r;
      if (cut(x, z) < 1 || path(x, z) < 0.2) continue;
      blades.push({
        ...place(x, z, 0.45 + rng() * 0.5), tilt: (rng() - 0.5) * 0.6,
        tint: new THREE.Color(0.3 + rng() * 0.1, 0.23 + rng() * 0.06, 0.1),
      });
    }
  }
  // Grass growing up out of the water tank in dense, dark-green tussocks (r30; developer).
  const pool = ENVIRONMENT_LAYOUT.pool;
  for (let t = 0; t < 26; t++) {
    const cx = THREE.MathUtils.lerp(pool.minX + 0.2, pool.maxX - 0.2, rng());
    const cz = THREE.MathUtils.lerp(pool.minZ + 0.2, pool.maxZ - 0.2, rng());
    for (let k = 0; k < 75; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 0.3;
      const x = THREE.MathUtils.clamp(cx + Math.cos(a) * r, pool.minX + 0.04, pool.maxX - 0.04);
      const z = THREE.MathUtils.clamp(cz + Math.sin(a) * r, pool.minZ + 0.04, pool.maxZ - 0.04);
      blades.push({
        x, y: pool.waterLevel, z, scale: 0.45 + rng() * 0.45, rotation: a, tilt: 0.15 + rng() * 0.45,
        tint: new THREE.Color(0.018 + rng() * 0.015, 0.05 + rng() * 0.035, 0.014),
      });
    }
  }
  out.push(instanced(grassBladeGeometry(), mats.grass, blades, "environment:grass"));
  return { objects: out, obstacles };
}

/** Distance from (x, z) to a polyline in plan. */
function polylineDistance(line: THREE.Vector2[], x: number, z: number): number {
  let best = Infinity;
  const p = v2(x, z);
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], ab = line[i + 1].clone().sub(a);
    const t = THREE.MathUtils.clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1);
    best = Math.min(best, p.distanceTo(a.clone().addScaledVector(ab, t)));
  }
  return best;
}

/** Pushes quad a-b-c-d as two triangles, wound so the face points along `facing`. */
function pushQuad(pos: number[], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, facing: THREE.Vector3) {
  const n = b.clone().sub(a).cross(c.clone().sub(a));
  const tris = n.dot(facing) >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
  for (const p of tris) pos.push(p.x, p.y, p.z);
}

/** Narrow channel cut into the rock: two walls from the ground down, a floor, and end walls. */
function channelGeometry(line: THREE.Vector2[], half: number, depth: number, ground: (x: number, z: number) => number): THREE.BufferGeometry {
  const samples: { p: THREE.Vector2; n: THREE.Vector2; t: THREE.Vector2 }[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    const t = b.clone().sub(a).normalize();
    const steps = Math.max(1, Math.ceil(a.distanceTo(b) / 0.3));
    for (let k = 0; k < steps || (i + 2 === line.length && k === steps); k++) {
      samples.push({ p: a.clone().lerp(b, k / steps), n: v2(-t.y, t.x), t });
    }
  }
  const pos: number[] = [];
  const v3 = (p: THREE.Vector2, y: number) => new THREE.Vector3(p.x, y, p.y);
  const rows = samples.map(({ p, n }) => {
    const l = p.clone().addScaledVector(n, half), r = p.clone().addScaledVector(n, -half);
    const bottom = ground(p.x, p.y) - depth;
    return { l: v3(l, ground(l.x, l.y) + 0.02), r: v3(r, ground(r.x, r.y) + 0.02), lb: v3(l, bottom), rb: v3(r, bottom), n };
  });
  for (let i = 0; i + 1 < rows.length; i++) {
    const a = rows[i], b = rows[i + 1];
    const inL = new THREE.Vector3(-a.n.x, 0, -a.n.y), inR = inL.clone().negate();
    pushQuad(pos, a.l, b.l, b.lb, a.lb, inL);
    pushQuad(pos, a.r, b.r, b.rb, a.rb, inR);
    pushQuad(pos, a.lb, b.lb, b.rb, a.rb, new THREE.Vector3(0, 1, 0));
  }
  const first = rows[0], last = rows[rows.length - 1];
  const t0 = samples[0].t, t1 = samples[samples.length - 1].t;
  pushQuad(pos, first.l, first.r, first.rb, first.lb, new THREE.Vector3(t0.x, 0, t0.y));
  pushQuad(pos, last.l, last.r, last.rb, last.lb, new THREE.Vector3(-t1.x, 0, -t1.y));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * Plank door set just inside a cell mouth (Zamani panorama, NW corner): four
 * vertical boards held by two ledges and a diagonal brace, facing the courtyard.
 */
function cellDoorGeometry(loop: THREE.Vector3[], intoRock: THREE.Vector2): THREE.BufferGeometry {
  const n = new THREE.Vector3(intoRock.x, 0, intoRock.y).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const t = up.clone().cross(n).normalize();
  const centre = loop.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(loop.length);
  let u0 = Infinity, u1 = -Infinity, y0 = Infinity, y1 = -Infinity, back = -Infinity;
  for (const p of loop) {
    const d = p.clone().sub(centre);
    u0 = Math.min(u0, d.dot(t)); u1 = Math.max(u1, d.dot(t));
    y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    back = Math.max(back, d.dot(n));
  }
  const w = u1 - u0 - 0.08, h = y1 - y0 - 0.1;
  const parts: THREE.BufferGeometry[] = [];
  // Local frame: u across the door, v up from its foot, w towards the courtyard.
  const boards = 4, gap = 0.008, bw = (w - gap * (boards - 1)) / boards;
  for (let i = 0; i < boards; i++) {
    const a = -w / 2 + i * (bw + gap);
    parts.push(blockGeometry(a, 0, 0, a + bw, h - (i % 2) * 0.03, 0.04));
  }
  for (const v of [0.22, h - 0.3]) parts.push(blockGeometry(-w / 2 + 0.05, v, 0.04, w / 2 - 0.05, v + 0.11, 0.07));
  const span = Math.hypot(w - 0.2, h - 0.63);
  const brace = blockGeometry(-span / 2, -0.05, 0.04, span / 2, 0.05, 0.065);
  brace.rotateZ(Math.atan2(h - 0.63, w - 0.2));
  brace.translate(0, (0.33 + h - 0.3) / 2, 0);
  parts.push(brace);
  const m = new THREE.Matrix4().makeBasis(t, up, n.clone().negate());
  m.setPosition(centre.clone().addScaledVector(t, (u0 + u1) / 2).addScaledVector(n, back + 0.12).setY(y0 + 0.02));
  const merged = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { g.deleteAttribute("uv"); return g; }), false);
  if (!merged) throw new Error("cellDoorGeometry: merge failed");
  return merged.applyMatrix4(m);
}

/** A pole ladder lying on the courtyard floor (Zamani panorama, NW corner). */
function propGeometries(): THREE.BufferGeometry[] {
  const { from, to, width } = ENVIRONMENT_LAYOUT.props.ladder;
  const a = v2(...from), b = v2(...to);
  const len = a.distanceTo(b);
  const parts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const rail = new THREE.CylinderGeometry(0.035, 0.04, len, 7);
    rail.rotateZ(Math.PI / 2);
    rail.translate(len / 2, 0.04, (s * width) / 2);
    parts.push(rail);
  }
  const rungs = Math.floor(len / 0.4);
  for (let i = 1; i <= rungs; i++) {
    const rung = new THREE.CylinderGeometry(0.022, 0.022, width + 0.16, 6);
    rung.rotateX(Math.PI / 2);
    rung.rotateY(0.06 * Math.sin(i * 2.3));
    rung.translate((len * i) / (rungs + 1), 0.1, 0);
    parts.push(rung);
  }
  const angle = Math.atan2(-(b.y - a.y), b.x - a.x);
  return parts.map((g) => {
    g.rotateY(angle);
    g.translate(a.x, 0, a.y);
    return g;
  });
}

/** A few loose blocks of tuff piled against the wall (Zamani panorama, NW corner). */
function stonePileGeometry(): THREE.BufferGeometry {
  const [sx, sz] = ENVIRONMENT_LAYOUT.props.stones;
  const rng = seededRng(77);
  const parts: THREE.BufferGeometry[] = [];
  const spots = [[0, 0, 0.3], [0.42, 0.12, 0.26], [0.15, 0.45, 0.24], [0.2, 0.18, 0.2]];
  spots.forEach(([dx, dz, r], i) => {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const p = g.getAttribute("position");
    for (let k = 0; k < p.count; k++) {
      const f = 0.8 + 0.35 * fbm3(p.getX(k) * 4 + i, p.getY(k) * 4, p.getZ(k) * 4);
      p.setXYZ(k, p.getX(k) * f * 1.25, p.getY(k) * f * 0.7, p.getZ(k) * f);
    }
    g.rotateY(rng() * Math.PI);
    g.translate(sx + dx, i === 3 ? r * 1.6 : r * 0.55, sz + dz);
    g.computeVertexNormals();
    parts.push(g.toNonIndexed());
  });
  const merged = mergeGeometries(parts.map((g) => { g.deleteAttribute("uv"); return g; }), false);
  if (!merged) throw new Error("stonePileGeometry: merge failed");
  return merged;
}

/** A flat, broken slab of rock lying on the ground, half sunk into it. */
function boulderGeometry(x: number, z: number, size: number, ground: (x: number, z: number) => number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(size / 2, 2);
  const p = g.getAttribute("position");
  for (let k = 0; k < p.count; k++) {
    const vx = p.getX(k), vy = p.getY(k), vz = p.getZ(k);
    const f = 0.75 + 0.5 * fbm3(vx * 2.5 + x, vy * 2.5, vz * 2.5 + z);
    // Flattened into a slab with a planar top, like the exfoliated sheets around it.
    p.setXYZ(k, vx * f * 1.3, Math.min(vy * f * 0.55, size * 0.16), vz * f);
  }
  g.rotateY(fbm3(x, 0, z) * 6);
  g.translate(x, ground(x, z) + size * 0.06, z);
  g.computeVertexNormals();
  const out = g.toNonIndexed();
  out.deleteAttribute("uv");
  return out;
}

/** Carved tank: four sides facing inward and a floor, down to `depth` below the courtyard. */
function tankGeometry(o: Outline, depth: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const v3 = (p: THREE.Vector2, y: number) => [p.x, y, p.y];
  const centre = o.reduce((s, p) => s.add(p), v2(0, 0)).divideScalar(o.length);
  for (let i = 0; i < o.length; i++) {
    const a = o[i], b = o[(i + 1) % o.length];
    // Wind so the side faces the tank's centre.
    const n = new THREE.Vector3(b.x - a.x, 0, b.y - a.y).cross(new THREE.Vector3(0, -1, 0));
    const inward = n.x * (centre.x - a.x) + n.z * (centre.y - a.y) > 0;
    const quad = inward ? [[a, 0], [b, 0], [b, -depth], [a, 0], [b, -depth], [a, -depth]] : [[a, 0], [b, -depth], [b, 0], [a, 0], [a, -depth], [b, -depth]];
    for (const [p, y] of quad as [THREE.Vector2, number][]) pos.push(...v3(p, y));
  }
  const sides = new THREE.BufferGeometry();
  sides.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  sides.computeVertexNormals();
  const bottom = new THREE.ShapeGeometry(new THREE.Shape(toShapePoints(o)), 1).toNonIndexed();
  bottom.deleteAttribute("uv");
  bottom.rotateX(-Math.PI / 2);
  bottom.translate(0, -depth, 0);
  // Both pieces carry position + normal only, as mergeGeometries requires matching attributes.
  const merged = mergeGeometries([sides, bottom], false);
  if (!merged) throw new Error("tankGeometry: merge failed");
  return merged;
}

/** Replaces each corner with a quadratic fillet of radius ≈ r (one radius, or one per corner). */
function roundCorners(o: Outline, radius: number | number[], segments: number): Outline {
  const out: Outline = [];
  const n = o.length;
  for (let i = 0; i < n; i++) {
    const r = Array.isArray(radius) ? radius[i % radius.length] : radius;
    const p = o[i];
    const a = p.clone().add(o[(i - 1 + n) % n].clone().sub(p).setLength(r));
    const b = p.clone().add(o[(i + 1) % n].clone().sub(p).setLength(r));
    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      out.push(v2((1 - t) ** 2 * a.x + 2 * (1 - t) * t * p.x + t * t * b.x, (1 - t) ** 2 * a.y + 2 * (1 - t) * t * p.y + t * t * b.y));
    }
  }
  return out;
}

/** Evenly re-spaces a closed polyline to roughly `spacing` metres. */
function resample(o: Outline, spacing: number): Outline {
  const out: Outline = [];
  for (let i = 0; i < o.length; i++) {
    const a = o[i], b = o[(i + 1) % o.length];
    const steps = Math.max(1, Math.round(a.distanceTo(b) / spacing));
    for (let s = 0; s < steps; s++) out.push(a.clone().lerp(b, s / steps));
  }
  return out;
}

/** Re-spaces an open polyline, keeping its corner points. */
function resampleOpen(o: Outline, spacing: number): Outline {
  const out: Outline = [o[0].clone()];
  for (let i = 0; i + 1 < o.length; i++) {
    const a = o[i], b = o[i + 1];
    const steps = Math.max(1, Math.round(a.distanceTo(b) / spacing));
    for (let s = 1; s <= steps; s++) out.push(a.clone().lerp(b, s / steps));
  }
  return out;
}
