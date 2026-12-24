import * as THREE from "three";

/**
 * A closed plan polygon. `Vector2.x` is world X, `Vector2.y` is world Z.
 *
 * Outlines are kept in one orientation: for an edge with direction t, the
 * outward normal is (-t.y, t.x). With +Y up this makes (tangent, up, normal)
 * a right-handed frame, so façade geometry built in face-local space faces
 * outward without per-face special cases.
 */
export type Outline = THREE.Vector2[];

export function signedArea(o: Outline): number {
  let a = 0;
  for (let i = 0; i < o.length; i++) {
    const p = o[i];
    const q = o[(i + 1) % o.length];
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

/** Returns the outline in the canonical orientation (negative x/z shoelace area). */
export function orient(o: Outline): Outline {
  return signedArea(o) > 0 ? [...o].reverse() : o;
}

/** Greek cross: equal arms of width `armWidth`, total extent `span` in both axes. */
export function crossOutline(span: number, armWidth: number): Outline {
  const H = span / 2;
  const h = armWidth / 2;
  const v = (x: number, z: number) => new THREE.Vector2(x, z);
  return orient([
    v(-h, -H), v(h, -H), v(h, -h), v(H, -h), v(H, h), v(h, h),
    v(h, H), v(-h, H), v(-h, h), v(-H, h), v(-H, -h), v(-h, -h),
  ]);
}

export function edgeNormal(a: THREE.Vector2, b: THREE.Vector2): THREE.Vector2 {
  const t = b.clone().sub(a).normalize();
  return new THREE.Vector2(-t.y, t.x);
}

/**
 * Offsets an orthogonal (axis-aligned) outline by `d` (positive = outward).
 * Every edge moves by exactly `d`, so convex and re-entrant corners stay square.
 * This is what keeps bands, plinth tiers and roof crosses consistent with the plan.
 */
export function offsetOutline(o: Outline, d: number): Outline {
  const n = o.length;
  return o.map((p, i) => {
    const n0 = edgeNormal(o[(i - 1 + n) % n], p);
    const n1 = edgeNormal(p, o[(i + 1) % n]);
    if (n0.dot(n1) > 0.999) return p.clone().addScaledVector(n0, d);
    return p.clone().addScaledVector(n0, d).addScaledVector(n1, d);
  });
}

/** Plan outline → THREE.Shape points (shape Y is world -Z, undone by rotateX(-π/2)). */
export function toShapePoints(o: Outline): THREE.Vector2[] {
  return o.map((p) => new THREE.Vector2(p.x, -p.y));
}

/**
 * Vertical prism over an outline between y0 and y1. With `bevel` > 0 the arrises
 * are rounded while the overall footprint and height stay exactly as given.
 */
export function prismGeometry(o: Outline, y0: number, y1: number, bevel = 0): THREE.BufferGeometry {
  const footprint = bevel > 0 ? offsetOutline(o, -bevel) : o;
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(toShapePoints(footprint)), {
    depth: y1 - y0 - 2 * bevel,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0 + bevel, 0);
  return g;
}

/** Horizontal ring between two outlines (e.g. a raised border on a roof). */
export function ringGeometry(outer: Outline, inner: Outline, y0: number, y1: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(toShapePoints(outer));
  shape.holes.push(new THREE.Path(toShapePoints(inner)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 1 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  return g;
}

/** Polygon with each corner replaced by a quadratic fillet. */
export function roundedPolygon(o: Outline, radius: number, segments: number): Outline {
  const out: Outline = [];
  for (let i = 0; i < o.length; i++) {
    const p = o[i];
    const a = p.clone().add(o[(i - 1 + o.length) % o.length].clone().sub(p).setLength(radius));
    const b = p.clone().add(o[(i + 1) % o.length].clone().sub(p).setLength(radius));
    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      out.push(new THREE.Vector2((1 - t) ** 2 * a.x + 2 * (1 - t) * t * p.x + t * t * b.x, (1 - t) ** 2 * a.y + 2 * (1 - t) * t * p.y + t * t * b.y));
    }
  }
  return out;
}

/** Closed polygon resampled so no edge is longer than about `spacing`. */
export function resampleClosed(o: Outline, spacing: number): Outline {
  const out: Outline = [];
  for (let i = 0; i < o.length; i++) {
    const a = o[i], b = o[(i + 1) % o.length];
    const steps = Math.max(1, Math.round(a.distanceTo(b) / spacing));
    for (let s = 0; s < steps; s++) out.push(a.clone().lerp(b, s / steps));
  }
  return out;
}
