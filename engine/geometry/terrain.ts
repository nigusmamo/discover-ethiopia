import * as THREE from "three";

/**
 * Height-field terrain with excavations cut out of it.
 *
 * - A fine inner grid (±innerHalf) carries the detail around the site. Cells
 *   crossing an excavation edge are clipped with marching squares on a signed
 *   distance field, so the ground ends on the excavation rim instead of a
 *   staircase of whole cells.
 * - A coarse outer grid (±outerHalf) with a square hole continues the land.
 *   Inner heights blend to the coarse grid's linear interpolation at the seam,
 *   so the two meshes share their border without cracks.
 *
 * - Further `rings` (each coarser and larger than the last) can extend the land
 *   with the same seam rule, so detail falls off with distance without cracks.
 *
 * Normals come from central differences of the height over one grid cell, read
 * from a height cache, so a grid node costs one height evaluation, not five.
 */
export interface TerrainRing {
  half: number;
  cell: number;
}

export interface TerrainOptions {
  innerHalf: number;
  innerCell: number;
  outerHalf: number;
  outerCell: number;
  /** Extra rings beyond the outer grid, from nearest to farthest. */
  rings?: TerrainRing[];
  height: (x: number, z: number) => number;
  /** Signed distance to the excavations: negative inside (ground removed). */
  cut: (x: number, z: number) => number;
  /** Optional linear-space vertex colour. */
  color?: (x: number, z: number, y: number) => [number, number, number];
}

export function buildTerrain(o: TerrainOptions): { inner: THREE.BufferGeometry; outer: THREE.BufferGeometry; rings: THREE.BufferGeometry[] } {
  // With no coarse grid around it (outerHalf ≤ innerHalf) there is no seam to blend into.
  const levels: TerrainRing[] = [{ half: o.innerHalf, cell: o.innerCell }];
  if (o.outerHalf > o.innerHalf) levels.push({ half: o.outerHalf, cell: o.outerCell }, ...(o.rings ?? []));
  for (let k = 0; k + 1 < levels.length; k++) {
    const ratio = levels[k].half / levels[k + 1].cell;
    if (Math.abs(ratio - Math.round(ratio)) > 1e-6) throw new Error(`buildTerrain: level ${k} half-size must be a multiple of the next level's cell`);
  }
  // Bilinear interpolation of a grid (exactly linear along its edges); grid nodes are memoised.
  const coarse = (c: number) => {
    const nodes = new Map<string, number>();
    const node = (x: number, z: number) => {
      const key = `${x.toFixed(3)},${z.toFixed(3)}`;
      let h = nodes.get(key);
      if (h === undefined) nodes.set(key, (h = o.height(x, z)));
      return h;
    };
    return (x: number, z: number) => {
      const x0 = Math.floor(x / c) * c, z0 = Math.floor(z / c) * c;
      const u = (x - x0) / c, v = (z - z0) / c;
      const h00 = node(x0, z0), h10 = node(x0 + c, z0), h01 = node(x0, z0 + c), h11 = node(x0 + c, z0 + c);
      return (h00 * (1 - u) + h10 * u) * (1 - v) + (h01 * (1 - u) + h11 * u) * v;
    };
  };
  // Each level's heights blend, near its outer edge, into the next level's interpolation.
  const levelHeight = (k: number) => {
    if (k + 1 >= levels.length) return o.height;
    const { half } = levels[k];
    const next = levels[k + 1].cell;
    const outer = coarse(next);
    return (x: number, z: number) => {
      const edge = Math.max(Math.abs(x), Math.abs(z));
      const w = THREE.MathUtils.smoothstep(edge, half - 3 * next, half);
      return w > 0 ? THREE.MathUtils.lerp(o.height(x, z), outer(x, z), w) : o.height(x, z);
    };
  };
  const geometries = levels.map(({ half, cell }, k) => {
    const builder = new Builder(levelHeight(k), cell, o.color);
    const hole = k > 0 ? levels[k - 1].half : 0;
    const n = Math.round((2 * half) / cell);
    for (let ix = 0; ix < n; ix++) {
      for (let iz = 0; iz < n; iz++) {
        const x0 = -half + ix * cell, z0 = -half + iz * cell;
        if (k > 0 && x0 >= -hole && x0 + cell <= hole && z0 >= -hole && z0 + cell <= hole) continue;
        builder.cell(x0, z0, cell, k === 0 ? o.cut : null);
      }
    }
    return builder.build();
  });
  const [inner, outer = new THREE.BufferGeometry(), ...rings] = geometries;
  return { inner, outer, rings };
}

class Builder {
  /** Height, normal and colour per position: grid nodes are shared by up to six triangles. */
  private readonly cache = new Map<string, number[]>();
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  private readonly col: number[] = [];

  private readonly heights = new Map<string, number>();

  constructor(
    private readonly height: (x: number, z: number) => number,
    /** Grid spacing: normals are taken over one cell, so neighbours come from the cache. */
    private readonly step: number,
    private readonly color?: (x: number, z: number, y: number) => [number, number, number],
  ) {}

  private heightAt(x: number, z: number): number {
    const key = `${x.toFixed(4)},${z.toFixed(4)}`;
    let h = this.heights.get(key);
    if (h === undefined) this.heights.set(key, (h = this.height(x, z)));
    return h;
  }

  cell(x0: number, z0: number, s: number, cut: ((x: number, z: number) => number) | null) {
    const corners: [number, number][] = [[x0, z0], [x0 + s, z0], [x0 + s, z0 + s], [x0, z0 + s]];
    if (!cut) return this.polygon(corners);
    const d = corners.map(([x, z]) => this.distance(x, z, cut));
    if (d.every((v) => v <= 0)) return;
    if (d.every((v) => v > 0)) return this.polygon(corners);
    // Marching squares: keep the part of the cell outside the excavation.
    const poly: [number, number][] = [];
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4;
      if (d[k] > 0) poly.push(corners[k]);
      if (d[k] > 0 !== d[k2] > 0) {
        const t = d[k] / (d[k] - d[k2]);
        poly.push([
          corners[k][0] + (corners[k2][0] - corners[k][0]) * t,
          corners[k][1] + (corners[k2][1] - corners[k][1]) * t,
        ]);
      }
    }
    if (poly.length >= 3) this.polygon(poly);
  }

  private readonly sdCache = new Map<string, number>();

  private distance(x: number, z: number, cut: (x: number, z: number) => number): number {
    const key = `${x.toFixed(4)},${z.toFixed(4)}`;
    let d = this.sdCache.get(key);
    if (d === undefined) {
      d = cut(x, z);
      this.sdCache.set(key, d);
    }
    return d;
  }

  private polygon(p: [number, number][]) {
    for (let k = 1; k + 1 < p.length; k++) {
      const a = p[0];
      let b = p[k], c = p[k + 1];
      // Keep every triangle facing up.
      const cross = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
      if (cross < 0) [b, c] = [c, b];
      for (const [x, z] of [a, b, c]) this.vertex(x, z);
    }
  }

  private vertex(x: number, z: number) {
    const key = `${x.toFixed(4)},${z.toFixed(4)}`;
    let v = this.cache.get(key);
    if (!v) {
      const y = this.heightAt(x, z);
      const e = this.step;
      const dx = this.heightAt(x + e, z) - this.heightAt(x - e, z);
      const dz = this.heightAt(x, z + e) - this.heightAt(x, z - e);
      const n = new THREE.Vector3(-dx, 2 * e, -dz).normalize();
      v = [y, n.x, n.y, n.z, ...(this.color ? this.color(x, z, y) : [])];
      this.cache.set(key, v);
    }
    this.pos.push(x, v[0], z);
    this.nor.push(v[1], v[2], v[3]);
    if (this.color) this.col.push(v[4], v[5], v[6]);
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    if (this.color) g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return g;
  }
}

/**
 * Signed distance to a closed plan polygon (x, z): negative inside.
 * Beyond `exactWithin` metres of the bounding box the (smaller) box distance is
 * returned instead, so callers must not rely on exact values past that range.
 */
export function polygonSignedDistance(poly: THREE.Vector2[], exactWithin = 25): (x: number, z: number) => number {
  const n = poly.length;
  const xs = poly.map((p) => p.x), zs = poly.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  return (x, z) => {
    // Far from the polygon, the bounding-box distance is a cheap lower bound.
    const ox = Math.max(minX - x, 0, x - maxX), oz = Math.max(minZ - z, 0, z - maxZ);
    const boxDistance = Math.hypot(ox, oz);
    if (boxDistance > exactWithin) return boxDistance;
    let inside = false;
    let best = Infinity;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const a = poly[j], b = poly[i];
      if (b.y > z !== a.y > z && x < ((a.x - b.x) * (z - b.y)) / (a.y - b.y) + b.x) inside = !inside;
      const abx = b.x - a.x, abz = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.y) * abz) / (abx * abx + abz * abz || 1)));
      best = Math.min(best, (x - a.x - abx * t) ** 2 + (z - a.y - abz * t) ** 2);
    }
    const d = Math.sqrt(best);
    return inside ? -d : d;
  };
}
