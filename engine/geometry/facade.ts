import * as THREE from "three";
import { edgeNormal, type Outline } from "./outline";

/**
 * Façade construction in face-local coordinates:
 *   u — along the wall (metres from the face's start vertex)
 *   v — up (metres from the face's base height)
 *   w — out of the wall (positive = outside, negative = into the rock)
 * `Face.matrix(baseY)` maps this space into the world.
 */
export interface Face {
  index: number;
  start: THREE.Vector2;
  end: THREE.Vector2;
  length: number;
  /** Outward plan normal (x, z). */
  normal: THREE.Vector2;
  matrix(baseY: number): THREE.Matrix4;
}

export function facesOf(outline: Outline): Face[] {
  return outline.map((start, index) => {
    const end = outline[(index + 1) % outline.length];
    const normal = edgeNormal(start, end);
    const t = new THREE.Vector3(end.x - start.x, 0, end.y - start.y).normalize();
    const n = new THREE.Vector3(normal.x, 0, normal.y);
    return {
      index,
      start,
      end,
      length: start.distanceTo(end),
      normal,
      matrix: (baseY: number) =>
        new THREE.Matrix4().makeBasis(t, new THREE.Vector3(0, 1, 0), n).setPosition(start.x, baseY, start.y),
    };
  });
}

/** Closed 2D contour in (u, v), counter-clockwise. */
export type Contour = THREE.Vector2[];

export function rectContour(cx: number, v0: number, w: number, h: number): Contour {
  return [
    new THREE.Vector2(cx - w / 2, v0),
    new THREE.Vector2(cx + w / 2, v0),
    new THREE.Vector2(cx + w / 2, v0 + h),
    new THREE.Vector2(cx - w / 2, v0 + h),
  ];
}

/**
 * Two-centred pointed arch on vertical jambs. `rise` is the height of the apex
 * above the springing line and must be ≥ w/2 for the arch to be pointed.
 * `keel` (metres) bows the last quarter of each arc outward, giving the slight
 * reverse curve at the tip seen on Ethiopian rock-cut windows.
 * `archWidth` < w makes the arch spring from impost ledges narrower than the jambs.
 */
export function pointedArchContour(
  cx: number,
  sill: number,
  w: number,
  jambHeight: number,
  rise: number,
  segments = 12,
  keel = 0,
  archWidth = w,
): Contour {
  const jamb = w / 2;
  const half = archWidth / 2;
  const spring = sill + jambHeight;
  const r = (half * half + rise * rise) / archWidth;
  const apexAngle = Math.atan2(rise, r - half);
  const bow = (t: number) => (t > 0.72 ? keel * Math.sin((Math.PI * (t - 0.72)) / 0.28) : 0);
  const pts: Contour = [new THREE.Vector2(cx - jamb, sill), new THREE.Vector2(cx + jamb, sill)];
  if (archWidth < w) pts.push(new THREE.Vector2(cx + jamb, spring));
  // Right arc: centred left of the right jamb, from springing up to the apex.
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const a = apexAngle * t;
    pts.push(new THREE.Vector2(cx + half - r + r * Math.cos(a) + bow(t), spring + r * Math.sin(a)));
  }
  // Left arc mirrors it, from just below the apex down to the springing.
  for (let i = segments - 1; i >= 0; i--) {
    const t = i / segments;
    const a = apexAngle * t;
    pts.push(new THREE.Vector2(cx - half + r - r * Math.cos(a) - bow(t), spring + r * Math.sin(a)));
  }
  if (archWidth < w) pts.push(new THREE.Vector2(cx - jamb, spring));
  return pts;
}

/** Mitred offset of a CCW contour; positive `d` grows it. */
export function offsetContour(c: Contour, d: number): Contour {
  const n = c.length;
  const out = (a: THREE.Vector2, b: THREE.Vector2) => {
    const t = b.clone().sub(a).normalize();
    return new THREE.Vector2(t.y, -t.x);
  };
  return c.map((p, i) => {
    const n0 = out(c[(i - 1 + n) % n], p);
    const n1 = out(p, c[(i + 1) % n]);
    const m = n0.clone().add(n1).normalize();
    return p.clone().addScaledVector(m, d / Math.max(0.35, m.dot(n0)));
  });
}

/**
 * U-shaped outline standing on v = 0 (a door frame or porch), as one simple
 * polygon, so no hole touches the outer boundary during triangulation.
 */
export function uFrameContour(cx: number, outerW: number, outerH: number, innerW: number, innerH: number): Contour {
  const o0 = cx - outerW / 2, o1 = cx + outerW / 2;
  const i0 = cx - innerW / 2, i1 = cx + innerW / 2;
  return [
    new THREE.Vector2(o0, 0), new THREE.Vector2(i0, 0), new THREE.Vector2(i0, innerH),
    new THREE.Vector2(i1, innerH), new THREE.Vector2(i1, 0), new THREE.Vector2(o1, 0),
    new THREE.Vector2(o1, outerH), new THREE.Vector2(o0, outerH),
  ];
}

export interface Notch {
  u0: number;
  u1: number;
  height: number;
}

/**
 * Flat wall panel (facing +w) with window holes and door notches cut from
 * its bottom edge.
 */
export function wallPanelGeometry(length: number, height: number, holes: Contour[], notches: Notch[] = []): THREE.BufferGeometry {
  const pts = [new THREE.Vector2(0, 0)];
  for (const n of [...notches].sort((a, b) => a.u0 - b.u0)) {
    pts.push(
      new THREE.Vector2(n.u0, 0), new THREE.Vector2(n.u0, n.height),
      new THREE.Vector2(n.u1, n.height), new THREE.Vector2(n.u1, 0),
    );
  }
  pts.push(new THREE.Vector2(length, 0), new THREE.Vector2(length, height), new THREE.Vector2(0, height));
  const shape = new THREE.Shape(pts);
  for (const h of holes) shape.holes.push(new THREE.Path(h));
  return new THREE.ShapeGeometry(shape, 1);
}

/**
 * Inner sides of an opening: the contour swept from w = 0 to w = -depth, with
 * faces turned into the opening. `open` skips the first segment, which is the
 * threshold of a door.
 */
export function revealGeometry(c: Contour, depth: number, open = false): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  for (let i = open ? 1 : 0; i < c.length; i++) {
    const a = c[i];
    const b = c[(i + 1) % c.length];
    const t = b.clone().sub(a).normalize();
    const nx = -t.y, ny = t.x;
    // (a,0) (b,0) (a,-d) / (b,0) (b,-d) (a,-d): winding gives the inward normal.
    pos.push(a.x, a.y, 0, b.x, b.y, 0, a.x, a.y, -depth, b.x, b.y, 0, b.x, b.y, -depth, a.x, a.y, -depth);
    for (let k = 0; k < 6; k++) nor.push(nx, ny, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

/** Flat fill of a contour at depth w (back of a recess or the dark interior), optionally with holes. */
export function contourPlaneGeometry(c: Contour, w: number, holes: Contour[] = []): THREE.BufferGeometry {
  const shape = new THREE.Shape(c);
  for (const h of holes) shape.holes.push(new THREE.Path(h));
  const g = new THREE.ShapeGeometry(shape, 1);
  g.translate(0, 0, w);
  return g;
}

/** Raised relief: an outline (optionally with holes) extruded from w0 outward by `proud`. */
export function reliefGeometry(outer: Contour, holes: Contour[], proud: number, w0 = 0): THREE.BufferGeometry {
  const shape = new THREE.Shape(outer);
  for (const h of holes) shape.holes.push(new THREE.Path(h));
  const g = new THREE.ExtrudeGeometry(shape, { depth: proud, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, w0);
  return g;
}

/** Axis-aligned block in face space. */
export function blockGeometry(u0: number, v0: number, w0: number, u1: number, v1: number, w1: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(u1 - u0, v1 - v0, w1 - w0);
  g.translate((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2);
  return g;
}

/**
 * Thin ribbon along an open polyline, as a closed contour (for carved scrollwork).
 * Keep `width` smaller than the spacing between neighbouring turns.
 */
export function ribbonContour(path: THREE.Vector2[], width: number): Contour {
  const left: THREE.Vector2[] = [];
  const right: THREE.Vector2[] = [];
  for (let i = 0; i < path.length; i++) {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(path.length - 1, i + 1)];
    const t = b.clone().sub(a).normalize();
    const n = new THREE.Vector2(-t.y, t.x).multiplyScalar(width / 2);
    left.push(path[i].clone().add(n));
    right.push(path[i].clone().sub(n));
  }
  return [...left, ...right.reverse()];
}

/** Round-headed opening: vertical jambs and a semicircular head of diameter `w`. */
export function roundArchContour(cx: number, sill: number, w: number, jambHeight: number, segments = 16): Contour {
  const r = w / 2, spring = sill + jambHeight;
  const pts: Contour = [new THREE.Vector2(cx - r, sill), new THREE.Vector2(cx + r, sill)];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI;
    pts.push(new THREE.Vector2(cx + r * Math.cos(a), spring + r * Math.sin(a)));
  }
  return pts;
}

/** Greek cross centred on (cx, cy), `w` × `h` overall, arms `arm` wide. */
export function crossContour(cx: number, cy: number, w: number, h: number, arm: number): Contour {
  const a = arm / 2, x = w / 2, y = h / 2;
  return [
    [-a, -y], [a, -y], [a, -a], [x, -a], [x, a], [a, a], [a, y], [-a, y], [-a, a], [-x, a], [-x, -a], [-a, -a],
  ].map(([u, v]) => new THREE.Vector2(cx + u, cy + v));
}

/** Quatrefoil (four round lobes on the axes) of overall radius `r`. */
export function quatrefoilContour(cx: number, cy: number, r: number, segments = 64): Contour {
  const pts: Contour = [];
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const rho = r * (0.6 + 0.4 * Math.abs(Math.cos(2 * t)) ** 0.7);
    pts.push(new THREE.Vector2(cx + rho * Math.cos(t), cy + rho * Math.sin(t)));
  }
  return pts;
}

/** A vertical wall plane and its face space (u along the wall, v = world height, w out of the wall). */
export interface AxisPlane {
  matrix: THREE.Matrix4;
  /** u of the world point (x, z) projected onto the plane. */
  u(x: number, z: number): number;
}

/**
 * Vertical plane x = `at` (axis "x") or z = `at` (axis "z") whose outward side faces
 * `outward` (±1) along that axis. Unlike Face, it needs no outline: useful for
 * rectangular buildings, porches and interior walls.
 */
export function axisPlane(axis: "x" | "z", at: number, outward: 1 | -1): AxisPlane {
  const up = new THREE.Vector3(0, 1, 0);
  const n = axis === "x" ? new THREE.Vector3(outward, 0, 0) : new THREE.Vector3(0, 0, outward);
  const t = up.clone().cross(n);
  const matrix = new THREE.Matrix4().makeBasis(t, up, n).setPosition(axis === "x" ? at : 0, 0, axis === "z" ? at : 0);
  return { matrix, u: (x, z) => x * t.x + z * t.z };
}
