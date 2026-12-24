import * as THREE from "three";
import { blockGeometry } from "@/engine/geometry/facade";
import type { Outline } from "@/engine/geometry/outline";
import { fbm3 } from "@/engine/utils/noise";
import { CHANNEL, NE_STAIR, POOL, TANK } from "./dimensions";

/**
 * Water and rock-cut works in the courtyard floor east of the church, after the Zamani
 * scan and the developer's photographs (REFERENCE_ANALYSIS §9–10): the raised carved tank
 * with its sunken stepped basin and cistern, the drainage channel along the east wall,
 * the deep green pool in its rounded lip of rock, and the stair at the north-east.
 * Everything is cut from the floor's rock: vertical faces carry slight hand-cut
 * unevenness, and exposed edges are worn into small chamfers.
 */
const v2 = (x: number, z: number) => new THREE.Vector2(x, z);
const toOutline = (plan: readonly (readonly [number, number])[]): Outline => plan.map(([x, z]) => v2(x, z));

/** Wear on exposed edges (metres). */
const WEAR = 0.045;

/** Signed area in plan; > 0 when the points run counter-clockwise in (x, z). */
function area(o: Outline): number {
  let a = 0;
  for (let i = 0; i < o.length; i++) {
    const p = o[i], q = o[(i + 1) % o.length];
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

/** Mitred inward (d > 0) or outward (d < 0) offset of a simple polygon. */
function inset(o: Outline, d: number): Outline {
  const ccw = area(o) > 0 ? 1 : -1;
  const n = o.length;
  const normal = (a: THREE.Vector2, b: THREE.Vector2) => {
    const t = b.clone().sub(a).normalize();
    // Left of the direction for CCW outlines points inside.
    return v2(-t.y, t.x).multiplyScalar(ccw);
  };
  return o.map((p, i) => {
    const n0 = normal(o[(i - 1 + n) % n], p), n1 = normal(p, o[(i + 1) % n]);
    const m = n0.clone().add(n1).normalize();
    return p.clone().addScaledVector(m, d / Math.max(0.4, m.dot(n0)));
  });
}

/** Pushes triangles of quad a-b-c-d (a→b along the bottom, d above a) facing `facing`. */
function quad(pos: number[], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, facing: THREE.Vector3) {
  const n = b.clone().sub(a).cross(d.clone().sub(a));
  const tris = n.dot(facing) >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
  for (const p of tris) pos.push(p.x, p.y, p.z);
}

/** Vertical faces whose top follows a height function (where they meet an uneven floor). */
function wallsTo(o: Outline, y0: number, top: (x: number, z: number) => number, outward: boolean): THREE.BufferGeometry {
  const pos: number[] = [];
  const ccw = area(o) > 0 ? 1 : -1;
  for (let i = 0; i < o.length; i++) {
    const a = o[i], b = o[(i + 1) % o.length];
    const t = b.clone().sub(a).normalize();
    const inward = v2(-t.y, t.x).multiplyScalar(ccw);
    const facing = new THREE.Vector3(inward.x, 0, inward.y).multiplyScalar(outward ? -1 : 1);
    const cols = Math.max(1, Math.ceil(a.distanceTo(b) / 0.3));
    for (let c = 0; c < cols; c++) {
      const p0 = a.clone().lerp(b, c / cols), p1 = a.clone().lerp(b, (c + 1) / cols);
      const h0 = top(p0.x, p0.y) + 0.03, h1 = top(p1.x, p1.y) + 0.03;
      const rows = Math.max(1, Math.ceil((Math.max(h0, h1) - y0) / 0.35));
      for (let r = 0; r < rows; r++) {
        const at = (p: THREE.Vector2, h: number, f: number, edge: boolean) => {
          const y = y0 + (h - y0) * f;
          const k = edge || f === 0 || f === 1 ? 0 : rough(p.x, y, p.y) * 1.6;
          return new THREE.Vector3(p.x + facing.x * k, y, p.y + facing.z * k);
        };
        // Corners stay exact so neighbouring faces meet without cracks.
        const e0 = c === 0, e1 = c === cols - 1;
        quad(pos, at(p0, h0, r / rows, e0), at(p1, h1, r / rows, e1), at(p1, h1, (r + 1) / rows, e1), at(p0, h0, (r + 1) / rows, e0), facing);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Hand-cut unevenness of a vertical face: a few centimetres in and out. */
const rough = (x: number, y: number, z: number) => (fbm3(x * 1.6, y * 1.6, z * 1.6) - 0.5) * 0.05;

/**
 * Vertical faces round an outline between heights y0 and y1, split into rows and
 * columns so the surface can be roughened. `outward` faces away from the outline's
 * interior (a block's sides) or towards it (a basin's or a shaft's walls).
 */
function walls(o: Outline, y0: number, y1: number, outward: boolean, roughen = true): THREE.BufferGeometry {
  const pos: number[] = [];
  const ccw = area(o) > 0 ? 1 : -1;
  const rows = Math.max(1, Math.ceil((y1 - y0) / 0.35));
  for (let i = 0; i < o.length; i++) {
    const a = o[i], b = o[(i + 1) % o.length];
    const t = b.clone().sub(a).normalize();
    const inward = v2(-t.y, t.x).multiplyScalar(ccw);
    const facing = new THREE.Vector3(inward.x, 0, inward.y).multiplyScalar(outward ? -1 : 1);
    const cols = Math.max(1, Math.ceil(a.distanceTo(b) / 0.4));
    const at = (u: number, v: number) => {
      const p = a.clone().lerp(b, u);
      const y = y0 + (y1 - y0) * v;
      // Corners and the top and bottom lines stay exact, so faces meet without cracks.
      const k = roughen && u > 0 && u < 1 && v > 0 && v < 1 ? rough(p.x, y, p.y) : 0;
      return new THREE.Vector3(p.x + facing.x * k, y, p.y + facing.z * k);
    };
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const u0 = c / cols, u1 = (c + 1) / cols, w0 = r / rows, w1 = (r + 1) / rows;
        quad(pos, at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1), facing);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Sloped strip between two parallel outlines at heights ya and yb (a worn edge). */
function chamfer(a: Outline, ya: number, b: Outline, yb: number, up: boolean): THREE.BufferGeometry {
  const pos: number[] = [];
  const facing = new THREE.Vector3(0, up ? 1 : -1, 0);
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const p = (o: Outline, k: number, y: number) => new THREE.Vector3(o[k].x, y, o[k].y);
    quad(pos, p(a, i, ya), p(a, j, ya), p(b, j, yb), p(b, i, yb), facing);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Horizontal face at height y: an outline with holes, facing up. */
function flat(o: Outline, holes: Outline[], y: number): THREE.BufferGeometry {
  const flip = (p: Outline) => p.map((q) => v2(q.x, -q.y));
  const shape = new THREE.Shape(flip(o));
  for (const h of holes) shape.holes.push(new THREE.Path(flip(h)));
  return new THREE.ShapeGeometry(shape, 1).rotateX(-Math.PI / 2).translate(0, y, 0);
}

export interface WaterworksParts {
  /** Carved rock (tank, stair, channel, pool shaft). */
  rock: THREE.BufferGeometry[];
  /** Holes the courtyard floor must leave open (channel, pool). */
  floorHoles: Outline[];
  /** Water in the pool. */
  water: THREE.Mesh[];
  /** Walkable surfaces and solids for collision. */
  walk: {
    floors: { polygon: Outline; height: (x: number, z: number) => number }[];
    solids: { polygon: Outline; top: number }[];
  };
}

/** Raised rounded lip of rock round the pool, as a floor height (0 away from it). */
export function poolLip(x: number, z: number, sdPool: (x: number, z: number) => number): number {
  // At or just inside the outline (rounding at the floor's clipped edge) it is the full lip.
  const d = Math.max(0, sdPool(x, z));
  if (d > POOL.lip.width) return 0;
  const shape = 0.5 + 0.5 * Math.cos((Math.PI * d) / POOL.lip.width);
  return POOL.lip.height * shape * (0.85 + 0.3 * fbm3(x * 1.3, 4.1, z * 1.3));
}

/**
 * `floorAt` is the courtyard floor's height (uneven, with the pool's lip); the pool's
 * walls rise to meet it.
 */
export function buildWaterworks(waterMaterial: THREE.Material, floorAt: (x: number, z: number) => number): WaterworksParts {
  const rock: THREE.BufferGeometry[] = [];
  const floorHoles: Outline[] = [];

  // The tank: a raised block with a worn top edge. Its basin is sunk below the courtyard,
  // with steps down at the north end and a deeper cistern in the southern leg.
  const outer = toOutline(TANK.outline), basin = toOutline(TANK.basin), cistern = toOutline(TANK.cistern);
  const h = TANK.height;
  rock.push(walls(outer, -0.1, h - WEAR, true));
  rock.push(chamfer(outer, h - WEAR, inset(outer, WEAR), h, true));
  rock.push(flat(inset(outer, WEAR), [inset(basin, -WEAR)], h));
  rock.push(chamfer(inset(basin, -WEAR), h, basin, h - WEAR, true));
  rock.push(walls(basin, TANK.basinFloor, h - WEAR, false));
  rock.push(flat(basin, [cistern], TANK.basinFloor));
  rock.push(walls(cistern, TANK.cisternFloor, TANK.basinFloor, false));
  rock.push(flat(cistern, [], TANK.cisternFloor));
  // Steps down inside, against the north wall of the basin.
  const [bx0, bz0] = TANK.basin[0], bx1 = TANK.basin[1][0];
  const st = TANK.steps, drop = (h - TANK.basinFloor) / (st.count + 1);
  for (let k = 0; k < st.count; k++) {
    rock.push(blockGeometry(bx0, TANK.basinFloor, bz0, bx1, h - drop * (k + 1), bz0 + st.tread * (k + 1)));
  }

  // Drainage channel: a narrow groove cut into the floor along the east wall.
  const line = toOutline(CHANNEL.points);
  const strip = channelOutline(line, CHANNEL.width / 2);
  floorHoles.push(strip);
  rock.push(walls(strip, -CHANNEL.depth, 0.03, false, false));
  rock.push(flat(strip, [], -CHANNEL.depth));

  // The deep pool: a rough shaft rising into the rounded lip of the floor; green water.
  const pool = toOutline(POOL.outline);
  floorHoles.push(pool);
  rock.push(wallsTo(pool, -POOL.depth, floorAt, false));
  rock.push(flat(pool, [], -POOL.depth));
  const water = new THREE.Mesh(flat(pool, [], POOL.waterLevel), waterMaterial);
  water.name = "maryam-environment:pool-water";
  water.receiveShadow = true;

  // Stair at the north-east, rising east to a ledge against the courtyard wall.
  const s = NE_STAIR;
  for (let k = 0; k < s.steps; k++) {
    const x = s.x0 + k * s.tread;
    rock.push(blockGeometry(x, -0.1, s.z0, x + s.tread + 0.02, (k + 1) * s.riser, s.z1));
  }
  const top = s.steps * s.riser, stairEnd = s.x0 + s.steps * s.tread;
  rock.push(blockGeometry(stairEnd, -0.1, s.z0, stairEnd + s.landing, top, s.z1));

  const stairPlan: Outline = [v2(s.x0, s.z0), v2(stairEnd + s.landing, s.z0), v2(stairEnd + s.landing, s.z1), v2(s.x0, s.z1)];
  return {
    rock,
    floorHoles,
    water: [water],
    walk: {
      floors: [
        { polygon: pool, height: () => -POOL.depth },
        {
          polygon: stairPlan,
          height: (x) => (x >= stairEnd ? top : Math.min(s.steps, Math.floor((x - s.x0) / s.tread) + 1) * s.riser),
        },
      ],
      solids: [{ polygon: outer, top: h }],
    },
  };
}

/** Closed outline of a strip of half-width `half` along a polyline (mitred at the corners). */
function channelOutline(line: Outline, half: number): Outline {
  const left: THREE.Vector2[] = [], right: THREE.Vector2[] = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const t = b.clone().sub(a).normalize();
    const n = v2(-t.y, t.x);
    left.push(line[i].clone().addScaledVector(n, half));
    right.push(line[i].clone().addScaledVector(n, -half));
  }
  return [...left, ...right.reverse()];
}
