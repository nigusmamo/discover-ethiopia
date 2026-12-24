import * as THREE from "three";

/**
 * Helpers for rock-cut trenches: a centreline polyline in plan (x, z), a stepped
 * floor profile along it, mitred side offsets and the stair geometry.
 * Side +1 is the left-hand normal n = (-d.z, d.x) of the walking direction d.
 */
export class Centreline {
  readonly lengths: number[] = [0];

  constructor(readonly points: THREE.Vector2[]) {
    for (let i = 1; i < points.length; i++) this.lengths.push(this.lengths[i - 1] + points[i].distanceTo(points[i - 1]));
  }

  get length(): number {
    return this.lengths[this.lengths.length - 1];
  }

  /** Distances along the line of the interior corners. */
  get corners(): number[] {
    return this.lengths.slice(1, -1);
  }

  segment(s: number): number {
    for (let i = 0; i < this.points.length - 2; i++) if (s < this.lengths[i + 1]) return i;
    return this.points.length - 2;
  }

  direction(i: number): THREE.Vector2 {
    return this.points[i + 1].clone().sub(this.points[i]).normalize();
  }

  /** Point at distance s along segment i (s may run past the segment's ends). */
  pointOn(i: number, s: number): THREE.Vector2 {
    return this.points[i].clone().addScaledVector(this.direction(i), s - this.lengths[i]);
  }

  /** Distance along the line of the point nearest to (x, z). */
  along(x: number, z: number): number {
    const q = new THREE.Vector2(x, z);
    let best = 0, bestD = Infinity;
    for (let i = 0; i + 1 < this.points.length; i++) {
      const a = this.points[i], d = this.direction(i);
      const t = THREE.MathUtils.clamp(q.clone().sub(a).dot(d), 0, this.lengths[i + 1] - this.lengths[i]);
      const dist = q.distanceTo(a.clone().addScaledVector(d, t));
      if (dist < bestD) { bestD = dist; best = this.lengths[i] + t; }
    }
    return best;
  }

  /** Mitred offset of the whole line to one side. */
  offset(d: number): THREE.Vector2[] {
    const n = (v: THREE.Vector2) => new THREE.Vector2(-v.y, v.x);
    return this.points.map((p, i) => {
      if (i === 0) return p.clone().addScaledVector(n(this.direction(0)), d);
      if (i === this.points.length - 1) return p.clone().addScaledVector(n(this.direction(i - 1)), d);
      const n0 = n(this.direction(i - 1)), n1 = n(this.direction(i));
      const bis = n0.clone().add(n1).normalize();
      return p.clone().addScaledVector(bis, d / Math.max(0.3, bis.dot(n0)));
    });
  }

  /** Side normal (into the rock for side `sign`) at distance s. */
  sideNormal(s: number, sign: 1 | -1): THREE.Vector2 {
    const d = this.direction(this.segment(s));
    return new THREE.Vector2(-d.y, d.x).multiplyScalar(sign);
  }
}

/** Length of floor before s that is allowed to change height (outside the flat zones). */
function risingDistance(line: Centreline, flatUntil: number, landing: number) {
  const flats = line.corners.map((c) => [c - landing / 2, c + landing / 2] as [number, number]);
  return (s: number) => {
    let r = Math.max(0, s - flatUntil);
    for (const [a, b] of flats) r -= Math.max(0, Math.min(s, b) - Math.max(a, flatUntil));
    return Math.max(0, r);
  };
}

/**
 * Stepped floor: level 0 up to `flatUntil`, flat landings of `landing` length
 * centred on each corner, and evenly divided flights reaching `endHeight` at the end.
 */
export function steppedProfile(line: Centreline, flatUntil: number, landing: number, endHeight: number, riser: number) {
  const rising = risingDistance(line, flatUntil, landing);
  const total = rising(line.length);
  const n = Math.max(1, Math.round(endHeight / riser));
  const tread = total / n;
  return (s: number) => {
    const r = rising(s);
    return r <= 0 ? 0 : (endHeight / n) * Math.min(n, Math.floor(r / tread + 1e-9) + 1);
  };
}

/**
 * Smooth ramp from level 0 (after `flatUntil`) that ends in a short flight of
 * `stairs` steps at the far end, reaching `endHeight` there. Corners stay flat.
 */
export function rampThenStairsProfile(
  line: Centreline,
  flatUntil: number,
  landing: number,
  endHeight: number,
  stairs: number,
  riser: number,
  tread: number,
) {
  const rising = risingDistance(line, flatUntil, landing);
  const total = rising(line.length);
  const flight = Math.min(total * 0.5, stairs * tread);
  const rampLength = total - flight;
  const rampTop = endHeight - stairs * riser;
  return (s: number) => {
    const r = rising(s);
    if (r <= rampLength) return rampTop * (r / rampLength);
    return rampTop + riser * Math.min(stairs, Math.floor((r - rampLength) / tread + 1e-9) + 1);
  };
}

/**
 * Treads and risers along every leg plus a flat polygon at each corner landing.
 * `startAt` trims the beginning (e.g. where a branch leaves another trench).
 */
export function stairGeometry(line: Centreline, width: number, floorAt: (s: number) => number, landing: number, startAt = 0): THREE.BufferGeometry {
  const pos: number[] = [];
  const half = width / 2;
  const up = new THREE.Vector3(0, 1, 0);
  const push = (tri: THREE.Vector3[], facing: THREE.Vector3) => {
    const [a, b, c] = tri;
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    for (const p of n.dot(facing) >= 0 ? [a, b, c] : [a, c, b]) pos.push(p.x, p.y, p.z);
  };
  const v3 = (p: THREE.Vector2, y: number) => new THREE.Vector3(p.x, y, p.y);

  for (let i = 0; i + 1 < line.points.length; i++) {
    const d = line.direction(i);
    const n = new THREE.Vector2(-d.y, d.x);
    const down = new THREE.Vector3(-d.x, 0, -d.y);
    const s0 = Math.max(startAt, line.lengths[i] + (i > 0 ? landing / 2 : 0));
    const s1 = line.lengths[i + 1] - (i < line.points.length - 2 ? landing / 2 : 0);
    const at = (s: number, side: number, y: number) => v3(line.pointOn(i, s).addScaledVector(n, side * half), y);
    // Sample the profile; small changes become a sloped surface, jumps become risers.
    const step = 0.05;
    const count = Math.max(1, Math.ceil((s1 - s0) / step));
    let prevS = s0, prevH = floorAt(s0 + 1e-4);
    for (let k = 1; k <= count; k++) {
      const sk = s0 + ((s1 - s0) * k) / count;
      const hk = floorAt(Math.min(sk, s1) - 1e-4);
      const jump = Math.abs(hk - prevH) > 0.06;
      const top = jump ? prevH : hk;
      push([at(prevS, -1, prevH), at(sk, -1, top), at(sk, 1, top)], up);
      push([at(prevS, -1, prevH), at(sk, 1, top), at(prevS, 1, prevH)], up);
      if (jump) {
        push([at(sk, -1, prevH), at(sk, 1, prevH), at(sk, 1, hk)], down);
        push([at(sk, -1, prevH), at(sk, 1, hk), at(sk, -1, hk)], down);
      }
      prevS = sk;
      prevH = hk;
    }
  }
  // Corner landings: polygon between the two legs' end edges and the mitre points.
  const left = line.offset(half), right = line.offset(-half);
  line.corners.forEach((c, k) => {
    const i = k + 1;
    const h = floorAt(c);
    const d0 = line.direction(i - 1), d1 = line.direction(i);
    const n0 = new THREE.Vector2(-d0.y, d0.x), n1 = new THREE.Vector2(-d1.y, d1.x);
    const a = line.pointOn(i - 1, c - landing / 2), b = line.pointOn(i, c + landing / 2);
    const poly = [
      a.clone().addScaledVector(n0, half), left[i], b.clone().addScaledVector(n1, half),
      b.clone().addScaledVector(n1, -half), right[i], a.clone().addScaledVector(n0, -half),
    ];
    const g = new THREE.ShapeGeometry(new THREE.Shape(poly.map((p) => new THREE.Vector2(p.x, -p.y))), 1);
    g.rotateX(-Math.PI / 2);
    g.translate(0, h, 0);
    const p = g.toNonIndexed().getAttribute("position");
    for (let t = 0; t < p.count; t += 3) {
      push([0, 1, 2].map((q) => new THREE.Vector3().fromBufferAttribute(p, t + q)), up);
    }
    g.dispose();
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Intersection of the line through p with direction d and the line through q with direction e. */
export function intersectLines(p: THREE.Vector2, d: THREE.Vector2, q: THREE.Vector2, e: THREE.Vector2): THREE.Vector2 {
  const denom = d.x * e.y - d.y * e.x;
  const t = ((q.x - p.x) * e.y - (q.y - p.y) * e.x) / denom;
  return p.clone().addScaledVector(d, t);
}
