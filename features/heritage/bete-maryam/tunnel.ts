import * as THREE from "three";
import { blockGeometry, contourPlaneGeometry, roundArchContour, type Contour } from "@/engine/geometry/facade";
import type { Outline } from "@/engine/geometry/outline";
import { fbm3 } from "@/engine/utils/noise";
import { TUNNEL } from "./dimensions";

/**
 * The way into the courtyard (REFERENCE_ANALYSIS §10): a short, low, hand-cut tunnel
 * through the west wall, towards Bete Medhane Alem (documented), shaped after photo m60:
 * a narrow round-headed opening in a rock face, a blind round-headed niche above it on the
 * courtyard side, and a straight passage with light at its far end.
 *
 * The tunnel runs along −X from the courtyard. Its two mouths are set in thick blocks of
 * dressed rock ("portals") that close the holes cut in the rock walls around them.
 */
const v2 = (u: number, v: number) => new THREE.Vector2(u, v);
const PORTAL = { halfWidth: 1.15, depth: 0.4 };
const T = TUNNEL;
/** Springing of the round head: the crown minus half the width. */
const SPRING = T.height - T.width / 2;

/** x of the courtyard mouth, the far mouth, and the floor height along the tunnel. */
export const tunnelEnds = { inner: T.mouthX, outer: T.mouthX - T.length };
export const tunnelFloor = (x: number) => THREE.MathUtils.clamp((T.mouthX - x) / T.length, 0, 1) * T.rise;

/** Opening in a portal's face space: u along the wall (centred on the tunnel), v up from the floor. */
const opening = (floor: number): Contour => roundArchContour(0, floor, T.width, SPRING);

export interface TunnelParts {
  rock: THREE.BufferGeometry[];
  /** Shadowed back of the niche. */
  dark: THREE.BufferGeometry[];
  /** Plan of the passage, for collision, and its ceiling (lowest point of the crown). */
  walk: { polygon: Outline; floor: (x: number) => number; ceiling: (x: number) => number };
}

/**
 * Portal block facing along `facing` (+1: into the courtyard, towards +X; −1: into the
 * trench, towards −X), its face at x = `faceX`, `height` tall, with the tunnel opening
 * (and, optionally, the niche) cut through it.
 */
function portal(faceX: number, facing: 1 | -1, height: number, floor: number, niche: boolean): THREE.BufferGeometry[] {
  const w = PORTAL.halfWidth;
  // The tunnel opening reaches the bottom edge, so it is cut as a notch in the outline:
  // up the left jamb, over the head (left to right), down the right jamb.
  const head = opening(floor).slice(2).reverse();
  const s = new THREE.Shape([v2(-w, -0.1), v2(-T.width / 2, -0.1), ...head, v2(T.width / 2, -0.1), v2(w, -0.1), v2(w, height), v2(-w, height)]);
  const n = T.niche;
  const nicheHole = roundArchContour(0, n.sill, n.width, n.height - n.width / 2);
  if (niche) s.holes.push(new THREE.Path(nicheHole));
  const block = new THREE.ExtrudeGeometry(s, { depth: PORTAL.depth, bevelEnabled: false, curveSegments: 1 });
  // Local u → world z (centred on the tunnel), local w (extrusion) → world x, facing the open side.
  const m = facing > 0
    ? new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(faceX - PORTAL.depth, 0, T.z)
    : new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)).setPosition(faceX + PORTAL.depth, 0, T.z);
  const parts = [roughen(block.applyMatrix4(m), facing)];
  if (niche) parts.push(contourPlaneGeometry(nicheHole, 0).applyMatrix4(m));
  return parts;
}

/** Hand-cut unevenness on the portal face (only the face, so edges still meet). */
function roughen(g: THREE.BufferGeometry, facing: 1 | -1): THREE.BufferGeometry {
  const p = g.getAttribute("position");
  let front = -Infinity;
  for (let i = 0; i < p.count; i++) front = Math.max(front, facing * p.getX(i));
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(facing * p.getX(i) - front) > 1e-4) continue;
    const k = (fbm3(p.getY(i) * 1.4, p.getZ(i) * 1.4, 3.3) - 0.5) * 0.06;
    p.setX(i, p.getX(i) + facing * k);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * The passage between the portals: the round-headed profile swept along −X, rising
 * gently, roughened like hand-cut rock except at its two ends, facing inwards.
 */
function passage(x0: number, x1: number): THREE.BufferGeometry {
  const steps = Math.max(2, Math.ceil(Math.abs(x0 - x1) / 0.3));
  const profile = opening(0).slice(1).concat(opening(0).slice(0, 1)); // right foot, up, over, down to left foot
  const pos: number[] = [];
  const ring = (k: number) => {
    const x = x0 + ((x1 - x0) * k) / steps;
    const floor = tunnelFloor(x);
    const end = Math.min(k, steps - k) <= 1 ? 0 : 1;
    return profile.map((p) => {
      const out = p.y > 0.05 ? end * (fbm3(x * 1.2, p.y * 1.2, p.x * 1.2) - 0.45) * 0.12 : 0;
      const r = v2(p.x, p.y - SPRING);
      const dir = p.y > SPRING ? r.normalize() : v2(Math.sign(p.x), 0);
      return new THREE.Vector3(x, floor + p.y + dir.y * out, T.z - (p.x + dir.x * out));
    });
  };
  let prev = ring(0);
  for (let k = 1; k <= steps; k++) {
    const next = ring(k);
    for (let i = 0; i + 1 < prev.length; i++) {
      const a = prev[i], b = prev[i + 1], c = next[i + 1], d = next[i];
      const centre = new THREE.Vector3((a.x + c.x) / 2, tunnelFloor(a.x) + SPRING * 0.7, T.z);
      for (const tri of [[a, b, c], [a, c, d]]) {
        const [p, q, r] = tri;
        const n = q.clone().sub(p).cross(r.clone().sub(p));
        const m = p.clone().add(q).add(r).divideScalar(3);
        const ordered = n.dot(centre.clone().sub(m)) >= 0 ? [p, q, r] : [p, r, q];
        for (const v of ordered) pos.push(v.x, v.y, v.z);
      }
    }
    // Floor between the two feet.
    const fl = [prev[0], prev[prev.length - 1], next[next.length - 1], next[0]];
    const up = new THREE.Vector3(0, 1, 0);
    for (const tri of [[fl[0], fl[1], fl[2]], [fl[0], fl[2], fl[3]]]) {
      const [p, q, r] = tri;
      const n = q.clone().sub(p).cross(r.clone().sub(p));
      for (const v of n.dot(up) >= 0 ? [p, q, r] : [p, r, q]) pos.push(v.x, v.y, v.z);
    }
    prev = next;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

export function buildTunnel(): TunnelParts {
  const { inner, outer } = tunnelEnds;
  const innerPortal = portal(inner, 1, 4.9, 0, true);
  const outerPortal = portal(outer, -1, 3.0, T.rise, false);
  const rock = [innerPortal[0], outerPortal[0], passage(inner - PORTAL.depth, outer + PORTAL.depth)];
  // Threshold slabs through each portal, where the notch leaves no floor.
  const half = T.width / 2 + 0.02;
  rock.push(blockGeometry(inner - PORTAL.depth - 0.02, -0.3, T.z - half, inner + 0.08, 0.005, T.z + half));
  rock.push(blockGeometry(outer - 0.08, -0.3, T.z - half, outer + PORTAL.depth + 0.02, T.rise + 0.005, T.z + half));
  const dark = innerPortal.slice(1);
  const hw = T.width / 2 - 0.12;
  return {
    rock,
    dark,
    walk: {
      polygon: [v2(inner + 0.6, T.z - hw), v2(outer - 0.6, T.z - hw), v2(outer - 0.6, T.z + hw), v2(inner + 0.6, T.z + hw)],
      floor: tunnelFloor,
      ceiling: (x) => tunnelFloor(x) + T.height - 0.15,
    },
  };
}

/** Half-width of the rock cut behind each portal (columns of the rock walls to remove). */
export const PORTAL_HALF_WIDTH = PORTAL.halfWidth;
