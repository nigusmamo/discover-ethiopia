import * as THREE from "three";
import { fbm3, ridged3 } from "../utils/noise";

/**
 * Highland landscape pieces shared by the heritage sites: low rocky ridges in
 * the midground, rock outcrops on their crests, and the ring of distant
 * mountains that rises from the terrain's outer edge. Each site supplies its own
 * ground height and colour; these only add the regional relief around them.
 * All positions are relative to the monument at the origin.
 */

export type Rgb = [number, number, number];
export const mixRgb = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Rgb;

/** Low rocky ridges of the midground: 0 near the site, up to 1 on the crests. */
export function ridgeField(x: number, z: number): number {
  const fade = THREE.MathUtils.smoothstep(Math.hypot(x, z), 40, 110);
  return fade > 0 ? fade * ridged3(x * 0.012, 4.4, z * 0.012, 4) : 0;
}

/** Where bare rock breaks through the soil (outcrops on the ridge crests), 0..1. */
export function outcropField(x: number, z: number): number {
  return THREE.MathUtils.smoothstep(ridgeField(x, z) + 0.25 * (fbm3(x * 0.07, 3.9, z * 0.07) - 0.5), 0.42, 0.62);
}

/**
 * Height of the distant highlands above the land they rise from: ridged mountains
 * cut into flat-topped ambas with cliff bands, as around Lalibela (r14), higher
 * towards the north (−Z), where the massif behind the town stands.
 */
export function mountainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const broad = fbm3(x * 0.0004, 8.1, z * 0.0004, 3);
  let m = 30 + 520 * ridged3(x * 0.0009, 2.2, z * 0.0009, 5) * (0.3 + 0.9 * broad);
  m += 300 * THREE.MathUtils.smoothstep(-z / r, 0.1, 0.9) * fbm3(x * 0.0007, 4.4, z * 0.0007, 3);
  // Plateaus and cliffs: snap towards horizontal benches, keeping some of the slope.
  const bench = 80;
  const q = m / bench;
  const stepped = (Math.floor(q) + THREE.MathUtils.smoothstep(q - Math.floor(q), 0.7, 1)) * bench;
  return THREE.MathUtils.lerp(m, stepped, 0.65);
}

/**
 * Distant highland ring (r14: hills beyond the town), faded by fog. Its inner edge
 * runs node by node along the outer edge of the terrain, at the same heights and
 * colours, so the land runs into the mountains without a seam.
 */
export function hillsGeometry(
  ground: (x: number, z: number) => number,
  colour: (x: number, z: number) => Rgb,
  half: number,
  cell: number,
): THREE.BufferGeometry {
  const radial = 44, far = 2700;
  const perSide = Math.round((2 * half) / cell), around = perSide * 4;
  const edgePoint = (i: number): [number, number] => {
    const side = Math.floor(i / perSide), t = (i % perSide) * cell - half;
    return [[t, -half], [half, t], [-t, half], [-half, -t]][side] as [number, number];
  };
  const pos: number[] = [], col: number[] = [], index: number[] = [];
  const mountain: number[] = [];
  for (let j = 0; j <= radial; j++) {
    for (let i = 0; i < around; i++) {
      const [ex, ez] = edgePoint(i);
      const r0 = Math.hypot(ex, ez);
      const r = r0 + (far - r0) * (j / radial) ** 1.7;
      const x = (ex / r0) * r, z = (ez / r0) * r;
      const rise = THREE.MathUtils.smoothstep(r - r0, 0, 1300) ** 1.3;
      pos.push(x, ground(x, z) + rise * mountainHeight(x, z), z);
      col.push(...colour(x, z));
      mountain.push(rise);
    }
  }
  for (let j = 0; j < radial; j++) {
    for (let i = 0; i < around; i++) {
      const a = j * around + i, b = j * around + ((i + 1) % around), c = a + around, e = b + around;
      index.push(a, c, b, b, c, e);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Wind so the faces point up whichever way the edge was walked.
  if (g.getAttribute("normal").getY(around * 2) < 0) {
    for (let k = 0; k < index.length; k += 3) [index[k + 1], index[k + 2]] = [index[k + 2], index[k + 1]];
    g.setIndex(index);
    g.computeVertexNormals();
  }
  // Colour the mountains by slope (grassy benches, dry slopes, darker cliff bands),
  // fading in from the terrain's own colours at the seam.
  const nor = g.getAttribute("normal");
  const bench: Rgb = [0.1, 0.09, 0.05], slope: Rgb = [0.19, 0.13, 0.08], cliff: Rgb = [0.12, 0.085, 0.07];
  for (let k = 0; k < nor.count; k++) {
    const up = nor.getY(k);
    const x = pos[k * 3], z = pos[k * 3 + 2];
    let c = mixRgb(cliff, slope, THREE.MathUtils.smoothstep(up, 0.55, 0.8));
    c = mixRgb(c, bench, THREE.MathUtils.smoothstep(up, 0.9, 0.97) * fbm3(x * 0.004, 1.7, z * 0.004));
    const own: Rgb = [col[k * 3], col[k * 3 + 1], col[k * 3 + 2]];
    col.splice(k * 3, 3, ...mixRgb(own, c, mountain[k]));
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
