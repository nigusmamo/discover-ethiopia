import * as THREE from "three";
import { blockGeometry } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { fbm3 } from "@/engine/utils/noise";
import { block, curtain, roundChurch, roundTower, squareTower, type KitMaterials, type KitOpening, type LocalBox } from "./kit";
import { BUILDINGS, fromPlan, yawFromPlan, type BuildingId } from "./layout";

/**
 * The enclosure's buildings other than Fasilides Castle (REFERENCE_ANALYSIS §3), each
 * placed from the plan (layout.ts) and built with the kit from its photographs
 * (references/fasil-ghebbi). They are reconstructed in less detail than the castle:
 * massing, openings, parapets and towers as photographed; heights and opening counts
 * are estimated; interiors are not modelled, and ruins are shown as they stand.
 */
export interface Placed { id: BuildingId; matrix: THREE.Matrix4; boxes: LocalBox[] }

const door = (face: KitOpening["face"], at: number, w = 1.2, h = 2.6, sill = 0): KitOpening => ({ face, at, sill, width: w, height: h, kind: "door" });
const win = (face: KitOpening["face"], at: number, sill: number, w = 0.8, h = 1.6): KitOpening => ({ face, at, sill, width: w, height: h, kind: "window" });
const arch = (face: KitOpening["face"], at: number, w: number, h: number, sill = 0): KitOpening => ({ face, at, sill, width: w, height: h, kind: "arch" });
const row = (face: KitOpening["face"], n: number, span: number, make: (face: KitOpening["face"], at: number) => KitOpening): KitOpening[] =>
  Array.from({ length: n }, (_, k) => make(face, -span / 2 + (span * (k + 0.5)) / n));

export function placeOf(id: BuildingId): THREE.Matrix4 {
  const b = BUILDINGS.find((q) => q.id === id)!;
  const [x, z] = fromPlan(...b.plan);
  return new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationY(yawFromPlan(b.angle)));
}
const sizeOf = (id: BuildingId) => BUILDINGS.find((q) => q.id === id)!.size;

/**
 * A timber balcony along a building's front (z = faceZ, outward +z), from u0 to u1 along x:
 * joists projecting from the wall, a plank floor, square posts, a top rail and a mid rail
 * (references/fasiledes-detail, images (8)–(10)).
 */
function timberBalcony(batch: MeshBatch, wood: THREE.Material, m: THREE.Matrix4, u0: number, u1: number, faceZ: number, y: number, depth: number): void {
  const z1 = faceZ + depth;
  batch.add(wood, blockGeometry(u0, y, faceZ, u1, y + 0.12, z1), m);
  for (let u = u0 + 0.15; u <= u1 - 0.1; u += 0.7) batch.add(wood, blockGeometry(u - 0.07, y - 0.22, faceZ - 0.1, u + 0.07, y, z1 + 0.1), m);
  const posts = Math.max(2, Math.round((u1 - u0) / 1.1));
  for (let k = 0; k <= posts; k++) {
    const u = u0 + 0.06 + ((u1 - u0 - 0.12) * k) / posts;
    batch.add(wood, blockGeometry(u - 0.06, y + 0.12, z1 - 0.12, u + 0.06, y + 1.1, z1), m);
  }
  for (const [h, t] of [[1.02, 0.1], [0.55, 0.06]]) {
    batch.add(wood, blockGeometry(u0, y + h, z1 - 0.12, u1, y + h + t, z1), m);
    batch.add(wood, blockGeometry(u0, y + h, faceZ, u0 + 0.1, y + h + t, z1), m);
    batch.add(wood, blockGeometry(u1 - 0.1, y + h, faceZ, u1, y + h + t, z1), m);
  }
  // Close-set balusters between the rails.
  for (let u = u0 + 0.2; u < u1 - 0.1; u += 0.22) batch.add(wood, blockGeometry(u - 0.025, y + 0.12, z1 - 0.09, u + 0.025, y + 1.02, z1 - 0.04), m);
}

export function buildCompound(batch: MeshBatch, mats: KitMaterials): Placed[] {
  const out: Placed[] = [];
  const add = (id: BuildingId, build: (m: THREE.Matrix4, L: number, W: number) => LocalBox[]) => {
    const m = placeOf(id);
    const [L, W] = sizeOf(id);
    out.push({ id, matrix: m, boxes: build(m, L, W) });
  };

  // 4. Palace of Iyasu I: a long two-storey hall, crenellated, three great arches below and
  // arched windows above, a heavy tower rising above the parapet at one end (g02, g04, g07);
  // the interior open (roof gone).
  // As restored (references/fasiledes-detail, gondar-castle-restoration…worqamba-tours): the
  // end tower capped by a limewashed dome, and a round turret with a dome at the other front corner.
  add("iyasu", (m, L, W) => {
    squareTower(batch, mats, m, L / 2 - 3.1, 0, 6.6, 0, 16.2);
    const cap = new THREE.SphereGeometry(2.4, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(L / 2 - 3.1, 16.2, 0);
    batch.add(mats.dome, cap, m);
    const turret = roundTower(batch, mats, m, -L / 2 + 0.3, W / 2 - 0.3, 1.8, 13.6, "dome");
    return [
      ...turret,
    ...block(batch, mats, m, {
      length: L, width: W, height: 12, thickness: 1.2, wall: "rubble", parapet: "round", courses: [6.4],
      openings: [...row("front", 3, L * 0.55, (f, at) => arch(f, at, 2.0, 3.6)), ...row("front", 3, L * 0.55, (f, at) => win(f, at, 7.4, 1.0, 2.0)),
        ...row("back", 3, L * 0.55, (f, at) => win(f, at, 7.4, 1.0, 2.0)), door("back", L * 0.2), win("left", 0, 7.4, 1.0, 2.0)],
    }),
      { x0: L / 2 - 6.4, x1: L / 2, z0: -3.3, z1: 3.3, top: 18 },
    ];
  });
  // 5. The small castle of Fasilides: a small two-storey ruin.
  add("smallCastle", (m, L, W) => block(batch, mats, m, {
    length: L, width: W, height: 8, thickness: 0.9, wall: "ruin", parapet: "none", ruined: 1.6, seed: 5,
    openings: [door("front", 0), win("front", -2.5, 4.5), win("front", 2.5, 4.5), win("left", 0, 4.5)],
  }));
  // 6. Hall of Dawit III ("House of Song"): a long one-storey hall, crenellated, two tiers of
  // small arched openings, a round tower at its south-east corner (en; g09–g11), roofless.
  add("dawit", (m, L, W) => [
    ...block(batch, mats, m, {
      length: L, width: W, height: 7.2, thickness: 1.0, wall: "rubble", parapet: "round",
      openings: [...row("front", 7, L * 0.85, (f, at) => win(f, at, 4.0, 0.8, 1.6)), ...row("front", 6, L * 0.8, (f, at) => ({ ...door(f, at, 0.9, 1.9), shut: false })),
        ...row("back", 7, L * 0.85, (f, at) => win(f, at, 4.0, 0.8, 1.6)), arch("left", 0, 1.6, 3.2)],
    }),
    ...roundTower(batch, mats, m, L / 2 - 0.5, W / 2 - 0.5, 2.5, 10.5, "broken"),
  ]);
  // 7. Pool: a sunken rectangular basin with a dressed rim.
  add("pool", (m, L, W) => {
    batch.add(mats.ruin, blockGeometry(-L / 2, -0.4, -W / 2, L / 2, 0.5, -W / 2 + 0.6), m);
    batch.add(mats.ruin, blockGeometry(-L / 2, -0.4, W / 2 - 0.6, L / 2, 0.5, W / 2), m);
    batch.add(mats.ruin, blockGeometry(-L / 2, -0.4, -W / 2, -L / 2 + 0.6, 0.5, W / 2), m);
    batch.add(mats.ruin, blockGeometry(L / 2 - 0.6, -0.4, -W / 2, L / 2, 0.5, W / 2), m);
    batch.add(mats.dark, blockGeometry(-L / 2 + 0.6, -0.4, -W / 2 + 0.6, L / 2 - 0.6, 0.02, W / 2 - 0.6), m);
    return [{ x0: -L / 2, x1: L / 2, z0: -W / 2, z1: W / 2, top: 1.2 }];
  });
  // 8. Chancellery of Yohannes I: a massive block, two great arches below, arched windows
  // with red dressings above, crenellated, a small crenellated tower rising from one corner (g23–g27).
  // As restored (references/fasiledes-detail, images (8)–(10)): the two great arches closed by
  // tall timber doors, a timber balcony on joists across the front below the upper windows,
  // with a brown railing, and a round turret with a limewashed dome at the front corner.
  add("chancellery", (m, L, W) => {
    const boxes = block(batch, mats, m, {
      length: L, width: W, height: 12, thickness: 1.2, wall: "rubble", parapet: "round", roof: true, courses: [6.0],
      openings: [door("front", -L * 0.17, 2.4, 4.4), door("front", L * 0.17, 2.4, 4.4), ...row("front", 4, L * 0.7, (f, at) => win(f, at, 7.3, 0.8, 1.7)),
        door("left", 0), ...row("left", 2, W * 0.6, (f, at) => win(f, at, 7.3, 0.8, 1.7)), ...row("back", 3, L * 0.6, (f, at) => win(f, at, 7.3, 0.8, 1.7))],
    });
    squareTower(batch, mats, m, -L / 2 + 2.2, -W / 2 + 2.2, 4.2, 12, 4.8);
    const turret = roundTower(batch, mats, m, L / 2 - 0.2, W / 2 - 0.2, 1.7, 13.2, "dome");
    timberBalcony(batch, mats.doors, m, -L * 0.36, L * 0.3, W / 2, 6.9, 1.15);
    return [...boxes, ...turret];
  });
  // 9. Library of Yohannes I: a plastered two-storey cube; two great arched windows with red
  // dressings below, a row of small arched windows above, a parapet pierced by a lattice and
  // crowned by round-topped merlons; an outside stair on one side (g18–g22).
  add("library", (m) => {
    const L = 11, W = 8.5;
    const boxes = block(batch, mats, m, {
      length: L, width: W, height: 9.2, thickness: 0.9, wall: "render", parapet: "pierced", roof: true, courses: [4.8],
      merlon: { width: 0.55, height: 0.75, pitch: 1.0 },
      openings: [arch("front", -2.3, 2.0, 3.4, 0.4), arch("front", 2.3, 2.6, 3.6, 0.4), ...row("front", 5, L * 0.8, (f, at) => win(f, at, 5.7, 0.62, 1.55)),
        ...row("back", 4, L * 0.7, (f, at) => win(f, at, 5.7, 0.62, 1.55)), door("left", 0), win("left", 0, 5.7, 0.62, 1.55), door("right", 1.2, 1.0, 2.3, 4.8)],
    });
    // The outside stair up the right side to the upper door.
    for (let k = 0; k < 16; k++) batch.add(mats.rubble, blockGeometry(L / 2, -0.2, W / 2 - 0.4 - k * 0.32, L / 2 + 1.4, 0.3 * (k + 1), W / 2 - 0.4 - (k + 1) * 0.32), m);
    return [...boxes, { x0: L / 2, x1: L / 2 + 1.4, z0: -W / 2, z1: W / 2, top: 5 }];
  });
  // 10, 15. Round churches with conical roofs; 16. Asasame Qeddus Mikael inside a square
  // walled churchyard with round corner turrets (plan).
  add("gimjabet", (m, L) => roundChurch(batch, mats, m, L / 2, 4.2, 6.5));
  add("elfign", (m, L) => roundChurch(batch, mats, m, L / 2, 3.8, 5.5));
  add("asasame", (m, L, W) => {
    const boxes: LocalBox[] = [...roundChurch(batch, mats, m.clone().multiply(new THREE.Matrix4().makeScale(1, 1, 1)), 4.6, 3.6, 5.0)];
    const hl = L / 2, hw = W / 2;
    const corners = [new THREE.Vector2(-hl, -hw), new THREE.Vector2(hl, -hw), new THREE.Vector2(hl, hw), new THREE.Vector2(-hl, hw)];
    const world = corners.map((c) => { const p = new THREE.Vector3(c.x, 0, c.y).applyMatrix4(m); return new THREE.Vector2(p.x, p.z); });
    curtain(batch, mats.ruin, [...world, world[0]], 3.0, 0.8, false);
    for (const c of corners) boxes.push(...roundTower(batch, mats, m, c.x, c.y, 1.1, 4.2, "dome", "ruin"));
    boxes.push({ x0: -hl, x1: hl, z0: -hw - 0.4, z1: -hw + 0.4, top: 3.5 }, { x0: -hl, x1: hl, z0: hw - 0.4, z1: hw + 0.4, top: 3.5 }, { x0: -hl - 0.4, x1: -hl + 0.4, z0: -hw, z1: hw, top: 3.5 });
    return boxes;
  });
  // 11. Stables: a long low range of arched openings, roofless.
  add("stables", (m, L, W) => block(batch, mats, m, {
    length: L, width: W, height: 4.6, thickness: 0.8, wall: "ruin", parapet: "none", ruined: 0.9, seed: 11,
    openings: row("front", 10, L * 0.9, (f, at) => ({ ...door(f, at, 1.4, 2.6), shut: false })),
  }));
  // 12. Banqueting hall of Bakaffa: a long two-storey hall forming the north wall, crenellated,
  // with arched doors below and arched windows above, limewashed lower walls (restored), a round
  // tower at its east end (g12–g17).
  add("bakaffa", (m, L, W) => [
    ...block(batch, mats, m, {
      length: L, width: W, height: 9.4, thickness: 1.1, wall: "rubble", parapet: "round", roof: true, limeBase: 3.2, courses: [4.7],
      openings: [...row("front", 8, L * 0.85, (f, at) => door(f, at, 1.2, 2.7)), ...row("front", 9, L * 0.88, (f, at) => win(f, at, 5.6, 0.9, 1.8)),
        ...row("back", 9, L * 0.88, (f, at) => win(f, at, 5.6, 0.7, 1.4))],
    }),
    ...roundTower(batch, mats, m, L / 2 + 0.6, W / 2 - 0.4, 2.6, 11.5, "dome"),
  ]);
  // 13. House of the Lions, 14. Wedding House, 17. House of the commander of the cavalry: small
  // buildings, ruined or roofless.
  add("lions", (m, L, W) => block(batch, mats, m, { length: L, width: W, height: 3.6, thickness: 0.7, wall: "ruin", parapet: "none", ruined: 0.8, seed: 13, openings: [door("front", 0, 1.0, 2.0)] }));
  add("wedding", (m, L, W) => block(batch, mats, m, {
    length: L, width: W, height: 6.4, thickness: 0.9, wall: "rubble", parapet: "round", roof: true,
    openings: [door("front", 0), win("front", -3, 3.6), win("front", 3, 3.6), win("left", 0, 3.6)],
  }));
  add("cavalry", (m, L, W) => block(batch, mats, m, {
    length: L, width: W, height: 7.5, thickness: 0.8, wall: "ruin", parapet: "round", roof: true, merlon: { width: 0.5, height: 0.8, pitch: 1.0 },
    openings: [door("front", 0, 1.0, 2.2), win("front", 0, 4.2, 0.6, 1.2)],
  }));
  // 18. Castle of Mentewab: two storeys of red-arched windows, crenellated, a raised square
  // tower with an arched crest; walls studded with small square holes (g28–g31).
  add("mentewab", (m, L, W) => {
    const boxes = block(batch, mats, m, {
      length: L * 0.85, width: W * 0.65, height: 10.5, thickness: 1.0, wall: "rubble", parapet: "round", roof: true, courses: [5.2],
      openings: [...row("front", 4, L * 0.65, (f, at) => win(f, at, 1.1, 1.0, 2.2)), ...row("front", 4, L * 0.65, (f, at) => win(f, at, 6.2, 1.0, 2.4)),
        door("left", 0), ...row("back", 4, L * 0.65, (f, at) => win(f, at, 6.2, 0.9, 2.0))],
    });
    squareTower(batch, mats, m, -L * 0.15, -W * 0.05, 5.2, 10.5, 5.5);
    return boxes;
  });
  // 2. Water reservoir; the octagonal structure; the entrance hall between the two castles:
  // low ruined walls as the plan draws them, with the entrance hall's standing arch (g18, g22).
  add("reservoir", (m, L, W) => block(batch, mats, m, { length: L, width: W, height: 2.4, thickness: 0.7, wall: "ruin", parapet: "none", ruined: 0.5, seed: 2, openings: [] }));
  add("octagon", (m, L) => {
    const pts = Array.from({ length: 9 }, (_, k) => {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const p = new THREE.Vector3((L / 2) * Math.cos(a), 0, (L / 2) * Math.sin(a)).applyMatrix4(m);
      return new THREE.Vector2(p.x, p.z);
    });
    curtain(batch, mats.ruin, pts, 2.6, 0.8, false);
    return [{ x0: -L / 2, x1: L / 2, z0: -L / 2, z1: -L / 2 + 0.8, top: 3 }];
  });
  add("atrium", (m, L, W) => {
    const boxes = block(batch, mats, m, { length: L, width: W, height: 2.2, thickness: 0.8, wall: "ruin", parapet: "none", ruined: 0.9, seed: 7, openings: [{ ...door("front", 0, 2.4, 2.1), shut: false }] });
    // The standing arch (g18, g22): two piers and a round arch, free-standing.
    const archM = m.clone().multiply(new THREE.Matrix4().makeTranslation(-L * 0.25, 0, 0));
    block(batch, mats, archM, { length: 5.4, width: 1.1, height: 8.2, thickness: 0.55, wall: "render", parapet: "none", openings: [arch("front", 0, 3.4, 6.2), arch("back", 0, 3.4, 6.2)] });
    return boxes;
  });
  // 3. Awaj Mangaria tower at the south end of the walled corridor from the castle.
  add("awajTower", (m, L) => roundTower(batch, mats, m, 0, 0, L / 2, 9.5, "dome"));
  return out;
}

/** A gentle irregularity for broken wall tops, by plan position. */
export const ragged = (x: number, z: number) => fbm3(x * 0.2, 3.1, z * 0.2);
