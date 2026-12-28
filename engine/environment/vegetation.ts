import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { fbm3 } from "../utils/noise";

/**
 * Low-poly procedural vegetation, drawn with instancing (one draw call per kind).
 * Geometry carries linear vertex colours; per-instance tint adds variety.
 */

export type Rng = () => number;

export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paint(g: THREE.BufferGeometry, rgb: [number, number, number], vary = 0, seed = 0): THREE.BufferGeometry {
  const ng = g.index ? g.toNonIndexed() : g;
  const p = ng.getAttribute("position");
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = 1 + vary * (fbm3(p.getX(i) * 1.7 + seed, p.getY(i) * 1.7, p.getZ(i) * 1.7) - 0.5) * 2;
    col.set([rgb[0] * k, rgb[1] * k, rgb[2] * k], i * 3);
  }
  ng.setAttribute("color", new THREE.BufferAttribute(col, 3));
  ng.deleteAttribute("uv");
  return ng;
}

/** Foliage clump: an irregular lump, darker underneath (cheap self-shading). */
function foliage(radius: number, seed: number, squash: number, rgb: [number, number, number], detail = 1): THREE.BufferGeometry {
  // Welded so normals are smooth (Polyhedron geometries come unindexed, i.e. faceted).
  const ico = new THREE.IcosahedronGeometry(radius, detail);
  ico.deleteAttribute("uv");
  ico.deleteAttribute("normal");
  const g = mergeVertices(ico);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 0.55 + 0.9 * fbm3(x * 2.1 + seed, y * 2.1, z * 2.1);
    p.setXYZ(i, x * k, y * k * squash, z * k);
  }
  g.computeVertexNormals();
  const painted = paint(g, rgb, 0.45, seed);
  const pos = painted.getAttribute("position"), col = painted.getAttribute("color");
  for (let i = 0; i < pos.count; i++) {
    const shade = 0.55 + 0.45 * THREE.MathUtils.smoothstep(pos.getY(i), -radius * squash, radius * squash * 0.6);
    col.setXYZ(i, col.getX(i) * shade, col.getY(i) * shade, col.getZ(i) * shade);
  }
  return painted;
}

/** Tapered, bent cylinder from `from` to `to` (trunks and limbs). */
function limb(from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number, seed: number, rgb: [number, number, number]): THREE.BufferGeometry {
  const len = from.distanceTo(to);
  const g = new THREE.CylinderGeometry(r1, r0, len, 6, 3);
  g.translate(0, len / 2, 0);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.sin((p.getY(i) / len) * Math.PI) * 0.08 * Math.sin(seed));
  g.computeVertexNormals();
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  g.translate(from.x, from.y, from.z);
  return paint(g, rgb, 0.3, seed);
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  if (!merged) throw new Error("vegetation: merge failed");
  return merged;
}

/**
 * Highland tree with a short trunk, a few spreading limbs and a broad, layered,
 * open crown, in the manner of the junipers and olive-like trees around the
 * churches (r3, r4, r13, r14). Different seeds give differently shaped trees.
 */
export function treeGeometry(seed: number): THREE.BufferGeometry {
  const rng = seededRng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const bark: [number, number, number] = [0.1, 0.07, 0.05];
  const leaf: [number, number, number] = [0.05, 0.056, 0.03];
  const trunkH = 2.2 + rng() * 1.2;
  const lean = new THREE.Vector3((rng() - 0.5) * 0.5, trunkH, (rng() - 0.5) * 0.5);
  parts.push(limb(new THREE.Vector3(0, -0.2, 0), lean, 0.26, 0.17, seed, bark));
  const limbs = 3 + Math.floor(rng() * 2);
  for (let l = 0; l < limbs; l++) {
    const a = (l / limbs) * Math.PI * 2 + rng() * 0.8;
    const reach = 1.2 + rng() * 1.2;
    const tip = new THREE.Vector3(lean.x + Math.cos(a) * reach, trunkH + 0.9 + rng() * 1.1, lean.z + Math.sin(a) * reach);
    parts.push(limb(lean, tip, 0.13, 0.06, seed + l, bark));
    // Each limb carries a layered pad of foliage, wider than tall.
    const clumps = 4 + Math.floor(rng() * 3);
    for (let k = 0; k < clumps; k++) {
      const c = foliage(0.38 + rng() * 0.38, seed + l * 7 + k, 0.6, leaf);
      c.translate(tip.x + (rng() - 0.5) * 1.6, tip.y + (rng() - 0.35) * 0.9, tip.z + (rng() - 0.5) * 1.6);
      parts.push(c);
    }
  }
  for (let k = 0; k < 4; k++) {
    const top = foliage(0.4 + rng() * 0.3, seed + 99 + k, 0.6, leaf);
    top.translate(lean.x + (rng() - 0.5) * 1.2, trunkH + 1.5 + rng() * 0.7, lean.z + (rng() - 0.5) * 1.2);
    parts.push(top);
  }
  return merge(parts);
}

/**
 * Tall, straight, narrow-crowned tree with a pale trunk, as in the eucalyptus
 * stands planted around highland villages, Lalibela included (r14).
 */
export function tallTreeGeometry(seed: number): THREE.BufferGeometry {
  const rng = seededRng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const h = 13 + rng() * 4;
  const top = new THREE.Vector3((rng() - 0.5) * 0.8, h, (rng() - 0.5) * 0.8);
  parts.push(limb(new THREE.Vector3(0, -0.3, 0), top, 0.22, 0.06, seed, [0.2, 0.17, 0.13]));
  const clumps = 18 + Math.floor(rng() * 6);
  for (let k = 0; k < clumps; k++) {
    const t = 0.4 + (k / clumps) * 0.6;
    const a = rng() * Math.PI * 2, r = 0.4 + rng() * 1.5 * (1.1 - t);
    // Seen from a distance: coarse clumps are enough.
    const c = foliage(0.4 + rng() * 0.35, seed + k * 3, 1.4, [0.055, 0.062, 0.045], 0);
    c.translate(top.x * t + Math.cos(a) * r, h * t + 0.6, top.z * t + Math.sin(a) * r);
    parts.push(c);
  }
  return merge(parts);
}

/**
 * Broad-leaved shade tree with a single trunk and a dense, rounded crown, like the
 * isolated trees standing in the lawns of the Fasil Ghebbi (fasil-ghebbi g35). Detail 0
 * gives coarse clumps for distant trees, so hundreds can be drawn at once; 1 for near ones.
 */
export function roundCrownTreeGeometry(seed: number, detail = 0): THREE.BufferGeometry {
  const rng = seededRng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const trunkH = 1.8 + rng() * 0.8;
  const crown = new THREE.Vector3((rng() - 0.5) * 0.4, trunkH + 2.1, (rng() - 0.5) * 0.4);
  parts.push(limb(new THREE.Vector3(0, -0.2, 0), crown, 0.24, 0.12, seed, [0.11, 0.085, 0.06]));
  const clumps = 11 + Math.floor(rng() * 4);
  for (let k = 0; k < clumps; k++) {
    // Points spread over a squashed sphere, so the crown reads as one mass with a lumpy edge.
    const a = rng() * Math.PI * 2, u = rng() * 2 - 1, r = 1.6 + rng() * 0.5;
    const s = Math.sqrt(1 - u * u);
    const c = foliage(0.95 + rng() * 0.45, seed + k * 4.1, 0.8, [0.07, 0.095, 0.04], detail);
    c.translate(crown.x + Math.cos(a) * s * r, crown.y + u * r * 0.62, crown.z + Math.sin(a) * s * r);
    parts.push(c);
  }
  return merge(parts);
}

/**
 * Eucalyptus as planted in and round Gondar (fasil-ghebbi g36): a tall, pale, often
 * leaning bole bare for half its height, and an open, ragged crown of drooping,
 * grey-green clumps spread wider than the narrow crown of `tallTreeGeometry`.
 */
export function eucalyptusGeometry(seed: number, detail = 0): THREE.BufferGeometry {
  const rng = seededRng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const h = 15 + rng() * 6;
  const top = new THREE.Vector3((rng() - 0.5) * 1.6, h, (rng() - 0.5) * 1.6);
  parts.push(limb(new THREE.Vector3(0, -0.3, 0), top, 0.3, 0.07, seed, [0.24, 0.21, 0.17]));
  const limbs = 3 + Math.floor(rng() * 2);
  for (let l = 0; l < limbs; l++) {
    const t = 0.5 + rng() * 0.3, a = rng() * Math.PI * 2, reach = 1.8 + rng() * 1.6;
    const from = top.clone().multiplyScalar(t);
    const tip = new THREE.Vector3(from.x + Math.cos(a) * reach, from.y + 1.5 + rng() * 2, from.z + Math.sin(a) * reach);
    parts.push(limb(from, tip, 0.1, 0.04, seed + l, [0.24, 0.21, 0.17]));
  }
  const clumps = 22 + Math.floor(rng() * 6);
  for (let k = 0; k < clumps; k++) {
    const t = 0.45 + rng() * 0.55, a = rng() * Math.PI * 2, r = 0.8 + rng() * 3.2 * (1.2 - t);
    const c = foliage(1.1 + rng() * 0.6, seed + k * 2.7, 1.2, [0.085, 0.098, 0.068], detail);
    c.translate(top.x * t + Math.cos(a) * r, h * t + 0.3, top.z * t + Math.sin(a) * r);
    parts.push(c);
  }
  return merge(parts);
}

/** Low, dense highland shrub: a cluster of small faceted clumps. */
export function shrubGeometry(seed: number): THREE.BufferGeometry {
  const rng = seededRng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const clumps = 8 + Math.floor(rng() * 4);
  for (let k = 0; k < clumps; k++) {
    const a = rng() * Math.PI * 2, r = rng() * 0.5;
    const c = foliage(0.14 + rng() * 0.14, seed + k * 5.3, 0.8, [0.06, 0.06, 0.035], 0);
    c.translate(Math.cos(a) * r, 0.1 + rng() * 0.3 * (1 - r), Math.sin(a) * r);
    parts.push(c);
  }
  return merge(parts);
}

/**
 * Weathered boulder of tuff or basalt: broken faces, a flattened top and a wide
 * base meant to be sunk into the ground. Unit size; scale per instance.
 */
export function rockGeometry(seed: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.5, 2);
  const p = g.getAttribute("position");
  const cut = 0.18 + 0.1 * Math.sin(seed);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 0.7 + 0.55 * fbm3(x * 2.2 + seed, y * 2.2, z * 2.2) + 0.12 * fbm3(x * 7 + seed, y * 7, z * 7);
    p.setXYZ(i, x * k * 1.25, Math.min(y * k * 0.8, cut), z * k);
  }
  g.computeVertexNormals();
  const out = g.toNonIndexed();
  out.computeVertexNormals();
  out.deleteAttribute("uv");
  return out;
}

/** Single tapered grass blade, base at the origin, coloured darker at the root. */
export function grassBladeGeometry(height = 1): THREE.BufferGeometry {
  const w = 0.03;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0.02, height, 0.01], 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute([0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 1, 1, 1], 3));
  g.computeVertexNormals();
  return g;
}

export interface Placement {
  x: number;
  y: number;
  z: number;
  scale: number;
  /** Optional non-uniform height factor. */
  stretch?: number;
  rotation: number;
  tilt?: number;
  tint?: THREE.Color;
}

/** Builds an InstancedMesh from placements. */
export function instanced(geometry: THREE.BufferGeometry, material: THREE.Material, items: Placement[], name: string): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  mesh.name = name;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  items.forEach((it, i) => {
    e.set(it.tilt ?? 0, it.rotation, (it.tilt ?? 0) * 0.5);
    q.setFromEuler(e);
    s.set(it.scale, it.scale * (it.stretch ?? 1), it.scale);
    p.set(it.x, it.y, it.z);
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
    if (it.tint) mesh.setColorAt(i, it.tint);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/** Rejection-sampled scatter inside a square, accepted by `accept`, with a minimum spacing. */
export function scatter(rng: Rng, count: number, half: number, minSpacing: number, accept: (x: number, z: number) => boolean): THREE.Vector2[] {
  const out: THREE.Vector2[] = [];
  for (let tries = 0; out.length < count && tries < count * 60; tries++) {
    const x = (rng() * 2 - 1) * half, z = (rng() * 2 - 1) * half;
    if (!accept(x, z)) continue;
    if (out.some((p) => (p.x - x) ** 2 + (p.y - z) ** 2 < minSpacing * minSpacing)) continue;
    out.push(new THREE.Vector2(x, z));
  }
  return out;
}

/**
 * Grass material whose blades sway: tips move most, roots not at all, and each
 * instance gets its own phase from its position so a patch never moves in unison.
 * Call `update(dt)` every frame.
 */
export function swayingGrassMaterial(amplitude = 0.08): { material: THREE.MeshStandardMaterial; update: (dt: number) => void } {
  const material = new THREE.MeshStandardMaterial({ name: "grass", vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
  const time = { value: 0 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
#ifdef USE_INSTANCING
  vec2 gPos = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
#else
  vec2 gPos = vec2(0.0);
#endif
  float gBend = position.y * position.y;
  transformed.x += (sin(uTime * 1.7 + gPos.x * 1.9 + gPos.y * 1.3) + 0.5 * sin(uTime * 3.1 + gPos.y * 2.7)) * ${amplitude.toFixed(3)} * gBend;
  transformed.z += cos(uTime * 1.3 + gPos.y * 2.3 - gPos.x) * ${(amplitude * 0.8).toFixed(3)} * gBend;`,
      );
  };
  material.customProgramCacheKey = () => `swaying-grass-${amplitude}`;
  return { material, update: (dt) => { time.value += dt; } };
}
