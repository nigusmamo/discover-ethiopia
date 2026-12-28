import * as THREE from "three";
import { instanced, seededRng, type Placement } from "@/engine/environment/vegetation";
import { createStoneMaterial } from "@/engine/materials/stone";
import { fromPlan } from "./layout";

/**
 * The renewed compound's walks, terraces and planting (REFERENCE_ANALYSIS §5).
 *
 * Sources:
 * - Drone footage of the restored enclosure (Alen Tkalcec on Motion Array, public previews:
 *   3768946, 3768944, 3768951) for the layout: which buildings the walks join and how they bend.
 * - Photographs of the renewed compound (references/fasiledes-detail) for their make:
 *   - walks of crazy paving, irregular flagstones in warm sandy, pink and orange tones with grey
 *     joints, laid straight into the lawn (images (10)–(13));
 *   - a round paved terrace in the lawn before the castle's balcony front (images (13));
 *   - stepping stones across the lawns (images (7), (16));
 *   - a bed of tall ornamental grass with yellow flowers beside a walk (images (12));
 *   - short black bollard lights along the walks (images (7)–(12)).
 * Every walk is kept as plan pixels (layout.ts) through points read against the buildings it
 * joins; routes are good to a few metres, widths are judged against visitors in the photographs.
 */
export interface WalkwayPlan {
  id: string;
  /** Points on the plan (px), smoothed into a curve. */
  plan: [number, number][];
  /** Paved width (m). */
  width: number;
  source: string;
}

export const WALKWAYS: WalkwayPlan[] = [
  {
    id: "main",
    // From the north edge of the court before the castle's stair (approach.ts) on along the
    // stair's axis past the west side of the library, then an S-bend to the chancellery's front.
    plan: [[351, 582], [339, 561], [317, 524], [301, 505], [279, 485], [266, 464], [258, 443]],
    width: 4.0,
    source: "3768946 @0:09, @0:19; 3768944 @0:21; 3768951 @0:01, @0:09; images (4), (11)",
  },
  {
    id: "library-north",
    // Off the main walk round the north of the library and of the walled range's tower beside
    // it (gallery.ts), then north-east across the terraced lawns towards Dawit's hall.
    plan: [[291, 492], [304, 475], [325, 464], [349, 462], [370, 468], [392, 432], [406, 392], [414, 356]],
    width: 3.0,
    source: "3768944 @0:21; 3768951 @0:01, @0:09; images (3), (16)",
  },
  {
    id: "south-gate",
    // From the round terrace before the castle's balcony front, west of the walled corridor to
    // the Awaj Mangaria tower, through the lawns and trees to the inner threshold of the Wember gate.
    plan: [[368, 666], [369, 684], [367, 700], [362, 728], [352, 750], [345, 762], [341, 769]],
    width: 3.2,
    source: "3768944 @0:16, @0:21; images (12)",
  },
  {
    id: "approach-west",
    // From the outer gate piers of the passage across the castle's stair (approach.ts), west
    // and then curving south round the castle's corner to the round terrace before its west front.
    plan: [[298, 625], [293, 639], [307, 660], [333, 668], [354, 667]],
    width: 3.0,
    source: "3768946 @0:09, @0:19; worqamba-tours; images (5)",
  },
  {
    id: "east-walk",
    // From the east side of the approach court, round the north of Iyasu's palace and the small
    // castle, then north along the inside of the east wall, under the trees. The footage seems to
    // show a walk past the round lawn east of the castle too, but the buildings and the castle's
    // walled court and corridor, as placed here, leave no room for it (§5.4).
    plan: [[370, 579], [380, 588], [405, 575], [430, 556], [452, 536], [474, 520], [496, 524], [512, 540], [530, 546], [545, 520], [549, 482], [556, 420], [562, 365]],
    width: 3.0,
    source: "3768944 @0:16, @0:21; 3768951 @0:09",
  },
  {
    id: "chancellery-west",
    // From the chancellery west, under the trees, round the north of the round church to the
    // inner threshold of the Gimjabet Maryam gate (gate 12).
    plan: [[222, 442], [196, 456], [156, 486], [118, 512], [84, 518], [77, 532], [76, 546], [76, 554]],
    width: 3.0,
    source: "3768946 @0:12, @0:19, @0:23",
  },
  {
    id: "north-loop",
    // From the north walk west past the pool back to the chancellery, closing the loop round the library.
    plan: [[412, 362], [382, 362], [356, 384], [326, 400], [292, 408], [268, 404]],
    width: 3.0,
    source: "3768951 @0:01, @0:09",
  },
];

/** Round paved terraces in the lawn (plan px, radius in metres). */
export const TERRACES: { id: string; plan: [number, number]; radius: number; source: string }[] = [
  // Before the castle's west front, under its long balcony; the south walk leaves from it.
  { id: "castle-west", plan: [365, 665], radius: 4.6, source: "images (13)" },
];

/** Trails of stepping stones across the lawn (plan px). Placement estimated: the photographs show such trails by the chancellery. */
export const STEPPING_STONES: { id: string; plan: [number, number][]; source: string }[] = [
  { id: "chancellery-lawn", plan: [[279, 487], [268, 478], [256, 468], [244, 458], [236, 450]], source: "images (7), (16)" },
];

/** Beds of tall ornamental grass with yellow flowers beside a walk: which walk, from/to (0..1 of its length), which side, depth (m). */
export const GRASS_BEDS: { walk: string; from: number; to: number; side: -1 | 1; depth: number; source: string }[] = [
  { walk: "south-gate", from: 0.12, to: 0.55, side: -1, depth: 1.6, source: "images (12)" },
];

/**
 * The open central lawn between Fasilides' castle, the library, the chancellery, Iyasu's
 * palace and the terraces north of the library: in the footage it carries almost no trees
 * (3768951 @0:01, @0:09; 3768944 @0:21), while groves stand round it. Plan pixels.
 */
export const OPEN_LAWN: [number, number][] = [[248, 446], [292, 398], [360, 372], [418, 372], [452, 450], [488, 540], [452, 612], [380, 620], [330, 560]];

/** A walkway as a smooth curve in the scene, sampled every 40 cm. */
export interface Walkway { id: string; points: THREE.Vector2[]; width: number }

const SAMPLE = 0.4;
const toScene = ([px, py]: [number, number]) => new THREE.Vector2(...fromPlan(px, py));

export function walkways(): Walkway[] {
  return WALKWAYS.map((w) => {
    const curve = new THREE.CatmullRomCurve3(w.plan.map((p) => { const v = toScene(p); return new THREE.Vector3(v.x, 0, v.y); }), false, "centripetal");
    const n = Math.max(8, Math.ceil(curve.getLength() / SAMPLE));
    return { id: w.id, width: w.width, points: curve.getSpacedPoints(n).map((p) => new THREE.Vector2(p.x, p.z)) };
  });
}

/** Distance (m) from (x, z) to the nearest paved edge (walks and terraces); negative on the paving. */
export function walkwayDistance(paths: Walkway[]): (x: number, z: number) => number {
  // A coarse grid of the segments near each cell keeps the query cheap.
  const cell = 8;
  const grid = new Map<string, { a: THREE.Vector2; b: THREE.Vector2; half: number }[]>();
  const add = (a: THREE.Vector2, b: THREE.Vector2, half: number) => {
    const reach = half + cell;
    for (let gx = Math.floor((Math.min(a.x, b.x) - reach) / cell); gx <= Math.floor((Math.max(a.x, b.x) + reach) / cell); gx++) {
      for (let gz = Math.floor((Math.min(a.y, b.y) - reach) / cell); gz <= Math.floor((Math.max(a.y, b.y) + reach) / cell); gz++) {
        const k = `${gx},${gz}`;
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k)!.push({ a, b, half });
      }
    }
  };
  for (const p of paths) for (let i = 0; i + 1 < p.points.length; i++) add(p.points[i], p.points[i + 1], p.width / 2);
  // A terrace is a "segment" of zero length with its radius as half-width.
  for (const t of TERRACES) { const c = toScene(t.plan); add(c, c, t.radius); }
  return (x, z) => {
    const segs = grid.get(`${Math.floor(x / cell)},${Math.floor(z / cell)}`);
    if (!segs) return cell;
    let best = cell;
    for (const { a, b, half } of segs) {
      const abx = b.x - a.x, abz = b.y - a.y, len2 = abx * abx + abz * abz;
      const t = len2 > 0 ? THREE.MathUtils.clamp(((x - a.x) * abx + (z - a.y) * abz) / len2, 0, 1) : 0;
      best = Math.min(best, Math.hypot(x - a.x - abx * t, z - a.y - abz * t) - half);
    }
    return best;
  };
}

/** Crazy paving: irregular flagstones, warm sandy to pinkish, in grey joints (images (10)–(13)). */
export function createCrazyPaving(): THREE.MeshStandardMaterial {
  const m = createStoneMaterial({
    name: "fasil-ghebbi-crazy-paving", color: 0xc79f7f, colorVariation: 0.35, detailScale: 2.6, bump: 0.012, bedding: 0, streaks: 0, lichen: 0, roughness: 0.88,
    rubble: { size: 0.42, mortar: 0x8e8780, mortarWidth: 0.014 },
  });
  m.polygonOffset = true;
  m.polygonOffsetFactor = -2;
  return m;
}

/**
 * The paving as one mesh: a ribbon laid on the ground along each walk, a few centimetres
 * proud of it with its edges dropped into the turf (so no edge floats), and each round
 * terrace as a disc laid the same way. Walks and terraces overlap where they meet; their
 * stones are cells of world space, so the joins are seamless.
 */
export function buildPaving(paths: Walkway[], ground: (x: number, z: number) => number, material: THREE.Material): THREE.Mesh {
  const positions: number[] = [];
  const index: number[] = [];
  const lift = 0.05;
  for (const p of paths) {
    const base = positions.length / 3;
    const n = p.points.length;
    for (let i = 0; i < n; i++) {
      const prev = p.points[Math.max(0, i - 1)], next = p.points[Math.min(n - 1, i + 1)];
      const dir = next.clone().sub(prev).normalize();
      const nx = -dir.y, nz = dir.x;
      const c = p.points[i];
      // Sunk edge, top edge, crown, top edge, sunk edge: a flat top with bevelled sides.
      for (const [off, h] of [[-p.width / 2 - 0.07, -0.04], [-p.width / 2, lift], [0, lift + 0.01], [p.width / 2, lift], [p.width / 2 + 0.07, -0.04]]) {
        const x = c.x + nx * off, z = c.y + nz * off;
        positions.push(x, ground(x, z) + h, z);
      }
    }
    for (let i = 0; i + 1 < n; i++) {
      for (let k = 0; k < 4; k++) {
        // Wound so the faces look up (a and b across the walk, c and d the next row).
        const a = base + i * 5 + k, b = a + 1, c = a + 5, d = b + 5;
        index.push(a, b, c, b, d, c);
      }
    }
  }
  for (const t of TERRACES) {
    const c = toScene(t.plan);
    const rings = Math.ceil(t.radius / 0.5), seg = 48;
    const base = positions.length / 3;
    positions.push(c.x, ground(c.x, c.y) + lift, c.y);
    for (let r = 1; r <= rings + 1; r++) {
      const rad = r <= rings ? (t.radius * r) / rings : t.radius + 0.07;
      for (let s = 0; s < seg; s++) {
        const a = (s / seg) * Math.PI * 2, x = c.x + Math.cos(a) * rad, z = c.y + Math.sin(a) * rad;
        positions.push(x, ground(x, z) + (r <= rings ? lift : -0.04), z);
      }
    }
    for (let s = 0; s < seg; s++) {
      const s1 = (s + 1) % seg;
      index.push(base, base + 1 + s1, base + 1 + s);
      for (let r = 1; r <= rings; r++) {
        const a = base + 1 + (r - 1) * seg + s, b = base + 1 + (r - 1) * seg + s1, cc = a + seg, d = b + seg;
        index.push(a, b, cc, b, d, cc);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, material);
  mesh.name = "fasil-ghebbi-paving";
  mesh.receiveShadow = true;
  return mesh;
}

/** A flat, irregular stepping stone: a rounded polygon with a ragged rim, about 1 m across, 6 cm thick. */
function steppingStoneGeometry(seed: number): THREE.BufferGeometry {
  const rng = seededRng(seed);
  const shape = new THREE.Shape();
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, r = 0.5 * (0.78 + 0.3 * rng());
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.8);
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8);
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.02, bevelSegments: 1 });
  g.rotateX(-Math.PI / 2);
  g.deleteAttribute("uv");
  return g;
}

/** Stepping stones along each trail, about 0.8 m apart, each turned and sized a little differently. */
export function buildSteppingStones(ground: (x: number, z: number) => number, material: THREE.Material): THREE.Object3D[] {
  const rng = seededRng(77);
  return STEPPING_STONES.map((trail) => {
    const curve = new THREE.CatmullRomCurve3(trail.plan.map((p) => { const v = toScene(p); return new THREE.Vector3(v.x, 0, v.y); }));
    const n = Math.round(curve.getLength() / 0.8);
    const items: Placement[] = curve.getSpacedPoints(n).map((p) => {
      const x = p.x + (rng() - 0.5) * 0.25, z = p.z + (rng() - 0.5) * 0.25;
      return { x, z, y: ground(x, z) - 0.03, scale: 0.55 + rng() * 0.25, rotation: rng() * Math.PI * 2 };
    });
    const mesh = instanced(steppingStoneGeometry(trail.id.length * 13), material, items, `fasil-ghebbi-stepping:${trail.id}`);
    mesh.receiveShadow = true;
    return mesh;
  });
}

/** Point at fraction t along a walkway, and the unit normal to its left. */
function alongWalk(w: Walkway, t: number): { p: THREE.Vector2; n: THREE.Vector2 } {
  const i = Math.min(w.points.length - 2, Math.max(0, Math.floor(t * (w.points.length - 1))));
  const dir = w.points[i + 1].clone().sub(w.points[i]).normalize();
  return { p: w.points[i], n: new THREE.Vector2(-dir.y, dir.x) };
}

/**
 * Beds of tall ornamental grass and yellow flowers beside a walk (images (12)): dense
 * blades up to a metre high on the swaying-grass material, flowers as small yellow heads.
 * Also returns a test for walking (beds are not walked through).
 */
export function buildGrassBeds(paths: Walkway[], ground: (x: number, z: number) => number, grass: THREE.Material, plants: THREE.Material, bladeGeometry: THREE.BufferGeometry): { objects: THREE.Object3D[]; inBed: (x: number, z: number) => boolean } {
  const rng = seededRng(4242);
  const blades: Placement[] = [], flowers: Placement[] = [];
  const beds: { w: Walkway; from: number; to: number; side: number; depth: number }[] = [];
  for (const b of GRASS_BEDS) {
    const w = paths.find((p) => p.id === b.walk);
    if (!w) continue;
    beds.push({ w, from: b.from, to: b.to, side: b.side, depth: b.depth });
    // About 60 blades a square metre.
    const length = (b.to - b.from) * (w.points.length - 1) * SAMPLE;
    for (let k = 0, count = Math.round(length * b.depth * 60); k < count; k++) {
      const { p, n } = alongWalk(w, b.from + (b.to - b.from) * rng());
      const off = b.side * (w.width / 2 + 0.25 + rng() * b.depth);
      const x = p.x + n.x * off, z = p.y + n.y * off;
      const y = ground(x, z);
      blades.push({ x, y, z, scale: 0.6 + rng() * 0.45, rotation: rng() * Math.PI * 2, tilt: (rng() - 0.5) * 0.35, tint: new THREE.Color(0.2 + rng() * 0.1, 0.36 + rng() * 0.1, 0.1) });
      if (rng() < 0.12) flowers.push({ x, y: y + 0.55 + rng() * 0.35, z, scale: 0.05 + rng() * 0.03, rotation: rng() * Math.PI * 2, tint: new THREE.Color(1.0, 0.78 + rng() * 0.12, 0.12) });
    }
  }
  const head = new THREE.IcosahedronGeometry(1, 0);
  head.setAttribute("color", new THREE.Float32BufferAttribute(new Array(head.getAttribute("position").count * 3).fill(1), 3));
  const objects: THREE.Object3D[] = [
    instanced(bladeGeometry, grass, blades, "fasil-ghebbi-beds:grass"),
    instanced(head, plants, flowers, "fasil-ghebbi-beds:flowers"),
  ];
  const inBed = (x: number, z: number) => beds.some(({ w, from, to, side, depth }) => {
    const i0 = Math.floor(from * (w.points.length - 1)), i1 = Math.ceil(to * (w.points.length - 1));
    for (let i = i0; i < i1; i += 2) {
      const p = w.points[i], { n } = alongWalk(w, i / (w.points.length - 1));
      const dx = x - p.x, dz = z - p.y;
      const across = (dx * n.x + dz * n.y) * side, along = Math.abs(-dx * n.y + dz * n.x);
      if (along < SAMPLE * 1.5 && across > w.width / 2 + 0.1 && across < w.width / 2 + 0.35 + depth) return true;
    }
    return false;
  });
  return { objects, inBed };
}

/**
 * Bollard lights along the walks (images (7)–(12)): short square black posts about 60 cm
 * high with a pale lamp head, a little off the paving, every eight metres, alternating
 * sides. Modern visitor equipment, kept apart from the historic fabric (a separate layer).
 * `clear` rejects places taken by a building or wall.
 */
export function buildBollards(paths: Walkway[], ground: (x: number, z: number) => number, clear: (x: number, z: number) => boolean): THREE.Object3D[] {
  const posts: Placement[] = [];
  const every = Math.round(8 / SAMPLE);
  for (const w of paths) {
    let side = 1;
    for (let i = 4; i < w.points.length - 4; i += every) {
      const { p, n } = alongWalk(w, i / (w.points.length - 1));
      const off = side * (w.width / 2 + 0.45);
      const x = p.x + n.x * off, z = p.y + n.y * off;
      side = -side;
      if (clear(x, z)) posts.push({ x, y: ground(x, z), z, scale: 1, rotation: Math.atan2(n.x, n.y) });
    }
  }
  const post = new THREE.BoxGeometry(0.11, 0.6, 0.11).translate(0, 0.3, 0);
  const lamp = new THREE.BoxGeometry(0.13, 0.07, 0.13).translate(0, 0.62, 0);
  const black = new THREE.MeshStandardMaterial({ name: "fasil-ghebbi-bollard", color: 0x1c1c1c, roughness: 0.55, metalness: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ name: "fasil-ghebbi-bollard-lamp", color: 0xd8d4c8, roughness: 0.3, emissive: 0x2a2618 });
  const posts3d = instanced(post, black, posts, "fasil-ghebbi-bollards:posts");
  posts3d.castShadow = true;
  return [posts3d, instanced(lamp, glass, posts, "fasil-ghebbi-bollards:lamps")];
}
