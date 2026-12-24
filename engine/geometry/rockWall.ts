import * as THREE from "three";

/**
 * Rock-cut wall: a vertical strip of quads raised along a plan path, displaced
 * into the rock by a noise function. Openings (cells, niches, tunnels) are cut
 * as real holes by removing quads, and the hole's boundary loop is returned so
 * a cavity or a tunnel tube can be stitched to it without cracks.
 */
export interface RockWallOptions {
  /** Plan path (x, z), sampled at roughly the desired column spacing. */
  path: THREE.Vector2[];
  closed: boolean;
  /** Per-point plan normal pointing INTO the rock. */
  intoRock: THREE.Vector2[];
  /** Floor and top heights per column. */
  bottom: (i: number) => number;
  top: (i: number) => number;
  /** Number of quad rows from bottom to top (the same for every column). */
  rows: number;
  /** Displacement into the rock (metres) for a point; `t` is 0 at the bottom, 1 at the top. */
  displace: (x: number, y: number, z: number, t: number) => number;
  /** Fade displacement to zero over this distance at both ends of an open strip, so corners meet exactly. */
  taperEnds?: number;
  /**
   * Extra row bending this far into the rock just below the top: a hidden lip under
   * the ground that closes any hairline gap where the terrain meets the rim.
   */
  lip?: number;
}

export class RockWall {
  readonly cols: number;
  readonly rows: number;
  /** Vertex grid [col][row]. */
  readonly grid: THREE.Vector3[][];
  private readonly removed = new Set<number>();

  constructor(private readonly o: RockWallOptions) {
    const n = o.path.length;
    this.cols = n;
    this.rows = o.rows;
    const along: number[] = [0];
    for (let i = 1; i < n; i++) along.push(along[i - 1] + o.path[i].distanceTo(o.path[i - 1]));
    const total = along[n - 1];
    this.grid = o.path.map((p, i) => {
      const taper = o.taperEnds && !o.closed
        ? THREE.MathUtils.smoothstep(Math.min(along[i], total - along[i]), 0, o.taperEnds)
        : 1;
      const b = o.bottom(i), t = o.top(i);
      const col: THREE.Vector3[] = [];
      for (let j = 0; j <= o.rows; j++) {
        const f = j / o.rows;
        const y = b + (t - b) * f;
        const d = o.displace(p.x, y, p.y, f) * taper;
        col.push(new THREE.Vector3(p.x + o.intoRock[i].x * d, y, p.y + o.intoRock[i].y * d));
      }
      if (o.lip) {
        const top = col[o.rows];
        col.push(new THREE.Vector3(top.x + o.intoRock[i].x * o.lip, top.y - 0.04, top.z + o.intoRock[i].y * o.lip));
      }
      return col;
    });
  }

  /** Column whose bottom point is nearest to (x, z). */
  nearestColumn(x: number, z: number): number {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < this.cols; i++) {
      const p = this.o.path[i];
      const d = (p.x - x) ** 2 + (p.y - z) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  /** Row index whose height in column `col` is closest to `y`. */
  rowAt(col: number, y: number): number {
    const c = this.grid[col];
    let best = 0;
    for (let j = 0; j <= this.rows; j++) if (Math.abs(c[j].y - y) < Math.abs(c[best].y - y)) best = j;
    return best;
  }

  intoRockAt(col: number): THREE.Vector2 {
    return this.o.intoRock[col];
  }

  /**
   * Removes the quads between columns c0..c1 and rows r0..r1 and returns the
   * hole's boundary loop: bottom (c0→c1), right side up, top (c1→c0), left side down.
   */
  cut(c0: number, c1: number, r0: number, r1: number): THREE.Vector3[] {
    for (let i = c0; i < c1; i++) for (let j = r0; j < r1; j++) this.removed.add(i * this.rows + j);
    const g = this.grid;
    const loop: THREE.Vector3[] = [];
    for (let i = c0; i < c1; i++) loop.push(g[i][r0]);
    for (let j = r0; j < r1; j++) loop.push(g[c1][j]);
    for (let i = c1; i > c0; i--) loop.push(g[i][r1]);
    for (let j = r1; j > r0; j--) loop.push(g[c0][j]);
    return loop.map((p) => p.clone());
  }

  /** Top-row points in plan, e.g. to cut the terrain exactly along the rim. */
  topOutline(): THREE.Vector2[] {
    return this.grid.map((c) => new THREE.Vector2(c[this.rows].x, c[this.rows].z));
  }

  geometry(): THREE.BufferGeometry {
    const { cols } = this;
    const rows = this.grid[0].length - 1; // includes the lip row, if any
    const pos = new Float32Array(cols * (rows + 1) * 3);
    this.grid.forEach((col, i) => col.forEach((p, j) => p.toArray(pos, (i * (rows + 1) + j) * 3)));
    const id = (i: number, j: number) => i * (rows + 1) + j;
    const index: number[] = [];
    const quadCols = this.o.closed ? cols : cols - 1;
    for (let i = 0; i < quadCols; i++) {
      const i2 = (i + 1) % cols;
      for (let j = 0; j < rows; j++) {
        if (this.removed.has(i * this.rows + j)) continue;
        index.push(id(i, j), id(i, j + 1), id(i2, j), id(i2, j), id(i, j + 1), id(i2, j + 1));
      }
    }
    // Face away from the rock: flip if the first triangle points into it.
    const a = this.grid[0][0], b = this.grid[0][1], c = this.grid[1 % cols][0];
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const into = this.o.intoRock[0];
    if (n.x * into.x + n.z * into.y > 0) {
      for (let k = 0; k < index.length; k += 3) [index[k + 1], index[k + 2]] = [index[k + 2], index[k + 1]];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }
}

/** Orients every triangle of a non-indexed geometry to face the given interior point. */
function faceInward(pos: number[], centre: THREE.Vector3): THREE.BufferGeometry {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let k = 0; k < pos.length; k += 9) {
    a.fromArray(pos, k); b.fromArray(pos, k + 3); c.fromArray(pos, k + 6);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const m = a.clone().add(b).add(c).divideScalar(3);
    if (n.dot(centre.clone().sub(m)) < 0) {
      for (let q = 0; q < 3; q++) [pos[k + 3 + q], pos[k + 6 + q]] = [pos[k + 6 + q], pos[k + 3 + q]];
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * Carved cavity behind an opening loop: sides run `depth` into the rock
 * (narrowing slightly, as hand-cut cells do) and end in a back wall.
 */
export function cavityGeometry(loop: THREE.Vector3[], intoRock: THREE.Vector2, depth: number, taper = 0.12): THREE.BufferGeometry {
  const centre = loop.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(loop.length);
  const dir = new THREE.Vector3(intoRock.x, 0, intoRock.y).normalize();
  const back = loop.map((p) => p.clone().lerp(centre, taper).addScaledVector(dir, depth));
  const backCentre = centre.clone().addScaledVector(dir, depth);
  const pos: number[] = [];
  const tri = (...ps: THREE.Vector3[]) => ps.forEach((p) => pos.push(p.x, p.y, p.z));
  for (let k = 0; k < loop.length; k++) {
    const k2 = (k + 1) % loop.length;
    tri(loop[k], loop[k2], back[k2]);
    tri(loop[k], back[k2], back[k]);
    tri(back[k], back[k2], backCentre);
  }
  return faceInward(pos, centre.clone().addScaledVector(dir, depth * 0.5));
}

/** Tube joining two equal-length opening loops (a tunnel between two walls). */
export function bridgeLoops(a: THREE.Vector3[], b: THREE.Vector3[]): THREE.BufferGeometry {
  if (a.length !== b.length) throw new Error("bridgeLoops: loops must have the same length");
  const n = a.length;
  // Facing walls traverse their loops in opposite directions; pick the pairing with the shortest edges.
  let best = { cost: Infinity, map: (k: number) => k };
  for (const rev of [false, true]) {
    for (let s = 0; s < n; s++) {
      const map = (k: number) => (rev ? (s - k + n * 2) % n : (s + k) % n);
      let cost = 0;
      for (let k = 0; k < n; k++) cost += a[k].distanceToSquared(b[map(k)]);
      if (cost < best.cost) best = { cost, map };
    }
  }
  const pos: number[] = [];
  const tri = (...ps: THREE.Vector3[]) => ps.forEach((p) => pos.push(p.x, p.y, p.z));
  for (let k = 0; k < n; k++) {
    const k2 = (k + 1) % n;
    tri(a[k], a[k2], b[best.map(k2)]);
    tri(a[k], b[best.map(k2)], b[best.map(k)]);
  }
  const centre = [...a, ...b].reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(2 * n);
  return faceInward(pos, centre);
}

/**
 * Re-samples a closed loop to `n` points, keeping every original vertex (so the
 * result traces the opening exactly, corners included) and spreading the extra
 * points along the edges in proportion to their length.
 */
function resampleLoop(loop: THREE.Vector3[], n: number): THREE.Vector3[] {
  const m = loop.length;
  if (n < m) throw new Error("resampleLoop: n must be at least the loop length");
  const seg = loop.map((p, i) => p.distanceTo(loop[(i + 1) % m]));
  const total = seg.reduce((a, b) => a + b, 0);
  // One point per vertex, then distribute the rest by largest remainder.
  const extra = n - m;
  const ideal = seg.map((l) => (l / total) * extra);
  const counts = ideal.map((x) => Math.floor(x));
  const order = ideal.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  const remaining = extra - counts.reduce((a, b) => a + b, 0);
  for (let k = 0; k < remaining; k++) counts[order[k][1]]++;
  const out: THREE.Vector3[] = [];
  loop.forEach((p, i) => {
    const q = loop[(i + 1) % m];
    const k = counts[i] + 1;
    for (let j = 0; j < k; j++) out.push(p.clone().lerp(q, j / k));
  });
  return out;
}

/**
 * Hand-cut tunnel between two wall openings of any shape (r34, r35): both loops
 * are re-sampled to the same count and matched, then intermediate rings are
 * pushed in and out by noise so the walls bulge irregularly. The floor stays
 * nearly level so it remains walkable. The end rings match the openings exactly.
 */
export function tunnelBetweenLoops(
  a: THREE.Vector3[],
  b: THREE.Vector3[],
  rough: (p: THREE.Vector3) => number,
  ringSpacing = 0.5,
  pointsPerRing = 48,
): THREE.BufferGeometry {
  const ra = resampleLoop(a, pointsPerRing);
  const rb0 = resampleLoop(b, pointsPerRing);
  const n = pointsPerRing;
  let best = { cost: Infinity, map: (k: number) => k };
  for (const rev of [false, true]) {
    for (let s = 0; s < n; s++) {
      const map = (k: number) => (rev ? (s - k + n * 2) % n : (s + k) % n);
      let cost = 0;
      for (let k = 0; k < n; k++) cost += ra[k].distanceToSquared(rb0[map(k)]);
      if (cost < best.cost) best = { cost, map };
    }
  }
  const rb = ra.map((_, k) => rb0[best.map(k)]);
  const ca = ra.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(n);
  const cb = rb.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(n);
  const minY = Math.min(...ra.map((p) => p.y), ...rb.map((p) => p.y));
  const rings = Math.max(2, Math.round(ca.distanceTo(cb) / ringSpacing));

  const ringAt = (r: number) => {
    const t = r / rings;
    const centre = ca.clone().lerp(cb, t);
    const fade = Math.sin(Math.PI * t); // 0 at both openings
    return ra.map((p, k) => {
      const q = p.clone().lerp(rb[k], t);
      const out = q.clone().sub(centre);
      const floorish = q.y < minY + 0.15;
      out.y = floorish ? 0 : out.y;
      if (out.lengthSq() > 0) out.normalize();
      return q.addScaledVector(out, fade * rough(q) * (floorish ? 0.25 : 1));
    });
  };
  const ringsPts = Array.from({ length: rings + 1 }, (_, r) => ringAt(r));

  const pos: number[] = [];
  const tri = (p: THREE.Vector3[], inside: THREE.Vector3) => {
    const [x, y, z] = p;
    const nrm = y.clone().sub(x).cross(z.clone().sub(x));
    const m = x.clone().add(y).add(z).divideScalar(3);
    for (const v of nrm.dot(inside.clone().sub(m)) >= 0 ? [x, y, z] : [x, z, y]) pos.push(v.x, v.y, v.z);
  };
  for (let r = 0; r < rings; r++) {
    const inside = ca.clone().lerp(cb, (r + 0.5) / rings);
    const A = ringsPts[r], B = ringsPts[r + 1];
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n;
      tri([A[k], A[k2], B[k2]], inside);
      tri([A[k], B[k2], B[k]], inside);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
