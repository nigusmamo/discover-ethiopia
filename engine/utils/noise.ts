/** Deterministic 3D value noise for CPU-side geometry displacement (0..1). */

function hash(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = smooth(x - xi), v = smooth(y - yi), w = smooth(z - zi);
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
}

/** Fractal sum of `octaves` noise layers, normalised to roughly 0..1. */
export function fbm3(x: number, y: number, z: number, octaves = 4): number {
  let sum = 0, amp = 0.5, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x, y, z);
    norm += amp;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 3.7;
    z = z * 2.03 + 9.3;
    amp *= 0.5;
  }
  return sum / norm;
}

/**
 * Ridged fractal noise (0..1): sharp crests where the noise crosses its midpoint,
 * for ridgelines, rock outcrops and mountain silhouettes. Each octave is weighted
 * by the one before, so crests carry the detail and valleys stay smooth.
 */
export function ridged3(x: number, y: number, z: number, octaves = 4): number {
  let sum = 0, amp = 0.5, norm = 0, weight = 1;
  for (let i = 0; i < octaves; i++) {
    let n = 1 - Math.abs(2 * noise3(x, y, z) - 1);
    n *= n * weight;
    weight = Math.min(1, n * 2);
    sum += amp * n;
    norm += amp;
    x = x * 2.07 + 5.3;
    y = y * 2.07 + 1.1;
    z = z * 2.07 + 7.9;
    amp *= 0.5;
  }
  return sum / norm;
}
