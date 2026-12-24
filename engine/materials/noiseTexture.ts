import * as THREE from "three";

/**
 * Tileable 3D value noise baked into a small Data3DTexture, generated at
 * runtime (no image assets). Channels R, G, B hold octaves of frequency
 * 1, 2, 4 per unit; A is an independent layer at frequency 4. One trilinear
 * fetch replaces ~3 noise evaluations in the fragment shader.
 *
 * Sampling `texture(tex, p / TILE_CELLS)` gives R ≈ noise(p), G ≈ noise(2p)…
 */
export const NOISE_TILE_CELLS = 4;
const SIZE = 64;
// The fourth channel is an independent 16-cell layer: 32 cells (2 texels per cell)
// would alias into visible squares under trilinear filtering.
const OCTAVE_CELLS = [4, 8, 16, 16];

let texture: THREE.Data3DTexture | null = null;

function hash(x: number, y: number, z: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Periodic value noise: `period` lattice cells across the tile. */
function periodicNoise(x: number, y: number, z: number, period: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const s = (t: number) => t * t * (3 - 2 * t);
  const u = s(x - xi), v = s(y - yi), w = s(z - zi);
  const c = (dx: number, dy: number, dz: number) =>
    hash((xi + dx) % period, (yi + dy) % period, (zi + dz) % period, seed);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
}

export function getNoiseTexture(): THREE.Data3DTexture {
  if (texture) return texture;
  const data = new Uint8Array(SIZE * SIZE * SIZE * 4);
  for (let z = 0; z < SIZE; z++) {
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = ((z * SIZE + y) * SIZE + x) * 4;
        for (let c = 0; c < 4; c++) {
          const cells = OCTAVE_CELLS[c];
          const k = cells / SIZE;
          data[i + c] = Math.round(255 * periodicNoise(x * k, y * k, z * k, cells, c + 1));
        }
      }
    }
  }
  texture = new THREE.Data3DTexture(data, SIZE, SIZE, SIZE);
  texture.format = THREE.RGBAFormat;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

/** Frees GPU copies; the texture re-uploads automatically if used again. */
export function disposeNoiseTexture(): void {
  texture?.dispose();
}
