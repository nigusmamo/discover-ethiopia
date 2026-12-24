import * as THREE from "three";
import { blockGeometry, rectContour, roundArchContour, type Contour } from "@/engine/geometry/facade";
import type { Opening } from "./dimensions";

/**
 * The castle's carved and dressed vocabulary (REFERENCE_ANALYSIS §3.5), in face space:
 * u along the wall, v height, w out of the wall (w = 0 is its surface).
 */

const v2 = (u: number, v: number) => new THREE.Vector2(u, v);

/** The hole an opening cuts: a round head on straight jambs, or a plain slit. */
export function openingContour(o: Opening, cu: number): Contour {
  if (o.kind === "slit") return rectContour(cu, o.sill, o.width, o.height);
  return roundArchContour(cu, o.sill, o.width, Math.max(0.05, o.height - o.width / 2), 20);
}

/**
 * Arch dressings of red tuff (f10, f45, f59; "red volcanic stone arch", UMN): voussoirs
 * radiating round the head, standing slightly proud and separated by lime joints, and
 * two corbel blocks stepping out at each springing.
 */
export function archDressing(cu: number, spring: number, halfWidth: number): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  const r0 = halfWidth + 0.01, r1 = halfWidth + Math.min(0.32, 0.12 + halfWidth * 0.28);
  const n = Math.max(7, Math.round((Math.PI * (r0 + r1) / 2) / 0.17)) | 1;
  const gap = 0.012;
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI + gap / r1, a1 = ((k + 1) / n) * Math.PI - gap / r1;
    const pts = [
      v2(cu + r0 * Math.cos(a0), spring + r0 * Math.sin(a0)),
      v2(cu + r1 * Math.cos(a0), spring + r1 * Math.sin(a0)),
      v2(cu + r1 * Math.cos(a1), spring + r1 * Math.sin(a1)),
      v2(cu + r0 * Math.cos(a1), spring + r0 * Math.sin(a1)),
    ].reverse();
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.05 + (k % 2) * 0.015, bevelEnabled: false });
    parts.push(g);
  }
  for (const s of [-1, 1]) {
    const u = cu + s * (r0 + (r1 - r0) / 2);
    parts.push(blockGeometry(u - 0.17, spring - 0.13, 0, u + 0.17, spring, 0.13));
    parts.push(blockGeometry(u - 0.12 + s * 0.02, spring - 0.25, 0, u + 0.12 + s * 0.02, spring - 0.13, 0.09));
  }
  return parts;
}

/**
 * One merlon of the parapets (f04, f16, E3): a rectangular block whose top rounds over
 * into a low cap. Centred on u, standing on v0, thickness from w0 to w1.
 */
export function merlon(u: number, v0: number, width: number, height: number, w0: number, w1: number): THREE.BufferGeometry {
  const capR = width / 2;
  const shoulder = height - capR * 0.55;
  const pts: THREE.Vector2[] = [v2(u - width / 2, v0), v2(u + width / 2, v0), v2(u + width / 2, v0 + shoulder)];
  for (let i = 1; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    pts.push(v2(u + capR * Math.cos(a), v0 + shoulder + capR * 0.55 * Math.sin(a)));
  }
  pts.push(v2(u - width / 2, v0 + shoulder));
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: w1 - w0, bevelEnabled: false });
  return g.translate(0, 0, w0);
}

/** Merlons spaced along a run from u0 to u1 (ends included), on top of a parapet. */
export function merlonRow(u0: number, u1: number, pitch: number, v0: number, width: number, height: number, w0: number, w1: number): THREE.BufferGeometry[] {
  const n = Math.max(1, Math.round((u1 - u0 - width) / pitch));
  const step = (u1 - u0 - width) / n;
  return Array.from({ length: n + 1 }, (_, k) => merlon(u0 + width / 2 + k * step, v0, width, height, w0, w1));
}
