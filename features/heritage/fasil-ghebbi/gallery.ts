import * as THREE from "three";
import { blockGeometry } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { createStoneMaterial } from "@/engine/materials/stone";
import { block, type KitMaterials, type KitOpening, type LocalBox } from "./kit";

/**
 * The long walled range between the library of Yohannes I and Fasilides' castle, missing from
 * the plan's key (its name is not identified here). The photographs show its form:
 * - as a ruin, a long double-walled range leaving the library's castle-side corner beside a
 *   two-storey tower block, and running towards the castle's north-east corner (079be95d…,
 *   seen from the castle roof; 410dd664…, from the north-west);
 * - restored, rendered white (worqamba-tours, close view over the library; images (13)):
 *   - a square tower with plain round-topped merlons against the library, an arched window;
 *   - a narrow range whose top is a walkway of dark paving between parapet walls, rising
 *     gently from the library tower towards the castle and ending in a short flight of steps;
 *   - a smaller crenellated tower at the castle end, with an arched door at the head of those
 *     steps;
 * - from above, it runs on the library's east side, nearly parallel to the stair's axis
 *   (images.jpeg).
 * Its line, the towers' sizes and all heights are estimated against the library and the castle;
 * the low walls joining the end tower to the castle are not modelled.
 *
 * Built in the castle's frame (the scene's world frame): the range runs along z at x = GALLERY.x.
 */
export const GALLERY = {
  x: 14.2,
  /** Tower against the library (its front, facing the castle, at z1). */
  libraryTower: { z0: -70.4, z1: -64.8, size: 5.6, height: 8.2 },
  /** The range's walls; its walkway rises from `walk[0]` (library end) to `walk[1]`, then `steps` up to the end tower's door. */
  range: { width: 4.5, height: 5.0, walk: [3.3, 3.7] as [number, number], steps: { count: 6, run: 0.32, top: 4.6 } },
  /** Tower at the castle end. */
  endTower: { z0: -34.2, z1: -29.0, size: 5.2, height: 7.6 },
};

const win = (face: KitOpening["face"], at: number, sill: number, w = 0.55, h = 1.0): KitOpening => ({ face, at, sill, width: w, height: h, kind: "window" });

export function buildGallery(batch: MeshBatch, mats: KitMaterials): { matrix: THREE.Matrix4; boxes: LocalBox[] }[] {
  const { x, libraryTower: lt, range, endTower: et } = GALLERY;
  // Each part is built along its own x (the kit's "length"), turned so that runs along the scene's
  // z: local +x → world −z, local front (+z) → world +x (east), local back → west,
  // local right → north, local left → south.
  const at = (z: number) => new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2));
  const out: { matrix: THREE.Matrix4; boxes: LocalBox[] }[] = [];

  // The tower against the library: rendered, a string course, the library's pierced parapet.
  const ltM = at((lt.z0 + lt.z1) / 2);
  out.push({
    matrix: ltM,
    boxes: block(batch, mats, ltM, {
      length: lt.z1 - lt.z0, width: lt.size, height: lt.height, thickness: 0.7, wall: "render", parapet: "round", roof: true, courses: [3.9],
      merlon: { width: 0.5, height: 0.8, pitch: 0.95 },
      openings: [win("front", 0, 4.8, 0.7, 1.4), win("back", 0, 4.8, 0.7, 1.4), win("right", 0, 4.8, 0.7, 1.4), win("front", 0, 1.6, 0.5, 0.9)],
    }),
  });

  // The range: two plain rendered walls with a few small windows, and on top a walkway of dark
  // paving between them, rising towards the castle and ending in steps (its ends run into the towers).
  const rz0 = lt.z1 - 0.3, rz1 = et.z0 + 0.3, rl = rz1 - rz0;
  const rM = at((rz0 + rz1) / 2);
  const windows = [-0.36, -0.12, 0.12, 0.36].flatMap((f) => [win("front", f * rl, 1.6), win("back", f * rl, 1.6)]);
  out.push({ matrix: rM, boxes: block(batch, mats, rM, { length: rl, width: range.width, height: range.height, thickness: 0.6, wall: "render", parapet: "none", openings: windows }) });
  // Profile along the range (local x: +rl/2 at the library end, −rl/2 at the end tower), extruded across it.
  const { walk, steps } = range, inner = range.width - 1.2, foot = -rl / 2 + steps.count * steps.run;
  const profile: THREE.Vector2[] = [new THREE.Vector2(rl / 2, walk[0] - 0.4), new THREE.Vector2(rl / 2, walk[0]), new THREE.Vector2(foot, walk[1])];
  for (let k = 0; k < steps.count; k++) {
    const y = walk[1] + ((steps.top - walk[1]) * (k + 1)) / steps.count;
    profile.push(new THREE.Vector2(foot - k * steps.run, y), new THREE.Vector2(foot - (k + 1) * steps.run, y));
  }
  profile.push(new THREE.Vector2(-rl / 2, walk[0] - 0.4));
  const deck = new THREE.ExtrudeGeometry(new THREE.Shape(profile), { depth: inner, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -inner / 2);
  batch.add(galleryPaving(), deck, rM);
  for (const s of [-1, 1]) {
    const w = s * (range.width / 2 - 0.3);
    batch.add(mats.dressing, blockGeometry(-rl / 2, range.height, w - 0.34, rl / 2, range.height + 0.1, w + 0.34), rM);
  }

  // The tower at the castle end: crenellated, an arched timber door at the head of the walkway's
  // steps, windows above.
  const etM = at((et.z0 + et.z1) / 2);
  out.push({
    matrix: etM,
    boxes: block(batch, mats, etM, {
      length: et.z1 - et.z0, width: et.size, height: et.height, thickness: 0.7, wall: "render", parapet: "round", roof: true,
      merlon: { width: 0.45, height: 0.8, pitch: 0.95 },
      openings: [{ face: "right", at: 0, sill: range.steps.top, width: 1.1, height: 2.2, kind: "door" }, win("back", 0, 4.6), win("left", 0, 4.6), win("front", 0, 4.6)],
    }),
  });
  return out;
}

/** The walkway's dark paving (worqamba-tours: a blue-grey surface, much darker than the walls). */
function galleryPaving(): THREE.Material {
  return createStoneMaterial({ name: "fasil-ghebbi-gallery-walk", color: 0x4b5058, colorVariation: 0.18, detailScale: 3, bump: 0.01, bedding: 0, streaks: 0.1, lichen: 0, slabs: { length: 0.7, width: 0.45 } });
}
