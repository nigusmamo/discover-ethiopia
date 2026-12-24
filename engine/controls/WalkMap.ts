/**
 * Analytic collision for walking: the world as solid columns, each with a plan
 * footprint and a bottom and top height. Built from the same functions that
 * generate the geometry, so it is exact and costs a few comparisons per query
 * instead of raycasts against hundreds of thousands of triangles.
 *
 * A column with a raised `bottom` is an overhang (e.g. rock above a tunnel):
 * it only blocks a walker whose body reaches it.
 */
export interface SolidColumn {
  contains(x: number, z: number): boolean;
  top(x: number, z: number): number;
  /** Defaults to -Infinity (solid down to bedrock). */
  bottom?(x: number, z: number): number;
}

export class WalkMap {
  constructor(readonly columns: SolidColumn[]) {}

  /** Highest solid top at (x, z) that is not above `maxY`, or null if there is none. */
  supportAt(x: number, z: number, maxY: number): number | null {
    let best: number | null = null;
    for (const c of this.columns) {
      if (!c.contains(x, z)) continue;
      const t = c.top(x, z);
      if (t <= maxY && (best === null || t > best)) best = t;
    }
    return best;
  }

  /** True if any solid occupies the body's span above the stepping height at (x, z). */
  obstructed(x: number, z: number, feet: number, stepHeight: number, bodyHeight: number): boolean {
    for (const c of this.columns) {
      if (!c.contains(x, z)) continue;
      const top = c.top(x, z);
      const bottom = c.bottom ? c.bottom(x, z) : -Infinity;
      if (top > feet + stepHeight && bottom < feet + bodyHeight) return true;
    }
    return false;
  }
}

/** Axis-aligned box column. */
export function boxColumn(x0: number, x1: number, z0: number, z1: number, top: number, bottom = -Infinity): SolidColumn {
  return {
    contains: (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1,
    top: () => top,
    bottom: () => bottom,
  };
}

/** Vertical cylinder column (tree trunks, posts). */
export function circleColumn(cx: number, cz: number, radius: number, top: number): SolidColumn {
  return {
    contains: (x, z) => (x - cx) ** 2 + (z - cz) ** 2 <= radius * radius,
    top: () => top,
  };
}
