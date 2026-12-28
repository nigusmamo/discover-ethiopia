import * as THREE from "three";
import { blockGeometry, roundArchContour, type Contour } from "@/engine/geometry/facade";
import type { MeshBatch } from "@/engine/geometry/MeshBatch";
import { ENTRANCE_STAIR } from "../fasilides-castle/dimensions";
import { slab } from "./kit";

/**
 * The restored approach to Fasilides' castle (REFERENCE_ANALYSIS §5): at the foot of the
 * entrance stair a court paved with large pale slabs crossed by darker stone bands; on the
 * court's west side a free-standing round arch, and beyond it a passage between low
 * limewashed walls with half-round copings, ending at two square gate piers.
 *
 * The stair lands in a small walled court (worqamba-tours, seen from the north-west over the
 * library): plain limewashed walls with a flat top, its north wall opened by a wide square-headed
 * gateway under a long dark timber lintel that faces the library, its west side closed by the
 * free-standing round arch. The two "false" gates, free-standing and leading from open lawn to
 * open lawn, thus face different ways: the lintel gate north, the arch west.
 *
 * The arch and the passage face across the stair's axis, not along it: drone views from the
 * west-south-west look straight down the passage and through the arch, with the castle's
 * balcony front beside them (references/fasiledes-detail: worqamba-tours, images (5), (2)),
 * the near-vertical view shows the passage running west-south-west from between the castle
 * and the library (images.jpeg), and the view from the castle roof sees the arch edge-on
 * beside the walk to the library (079be95d…). The ruined arch before restoration stands edge-on
 * to the north-north-west too (410dd664…).
 *
 * Built in the castle's frame (the scene's world frame): the passage runs along −x on the
 * line z = APPROACH.z. Sizes are estimated against the stair, the castle's balcony front and
 * the visitors in the photographs.
 */
export const APPROACH = {
  x: ENTRANCE_STAIR.x,
  /** The passage's axis (z), a little north of the stair's foot. */
  z: -28.8,
  court: { x0: -9.7, x1: 1.6, z0: -33.5, z1: ENTRANCE_STAIR.foot, band: 0.32, bandEvery: 3.5 },
  /**
   * The court's walls: the north wall (from the arch to the east corner) with the lintel
   * gateway, and the east wall back to the stair's foot. Sized against the stair's flanks in
   * the photograph (the gateway about as wide as the stair with its walls).
   */
  enclosure: { north: -31.0, east: -2.45, thickness: 0.9, height: 3.3, gate: { x0: -6.3, x1: -2.8, height: 2.6 } },
  arch: { x: -10.4, depth: 1.4, halfWidth: 3.1, height: 6.2, opening: 3.4, spring: 3.4 },
  passage: { x0: -30.2, x1: -11.1, halfWidth: 2.4, wall: 0.5, height: 1.1 },
  piers: { x: -31.0, halfSpan: 2.9, size: 1.4, height: 3.0 },
};

/** Whether a plan point lies on the approach (court, arch, passage or piers), with a margin. */
export function onApproach(x: number, z: number, margin = 1.5): boolean {
  const { court, passage, piers } = APPROACH;
  const inCourt = x > court.x0 - margin && x < court.x1 + margin && z > court.z0 - margin && z < court.z1 + margin;
  const inPassage = x > piers.x - piers.size / 2 - margin && x < passage.x1 + margin && Math.abs(z - APPROACH.z) < piers.halfSpan + piers.size / 2 + margin;
  return inCourt || inPassage;
}

export interface ApproachMaterials {
  slabs: THREE.Material;
  bands: THREE.Material;
  limewash: THREE.Material;
  rubble: THREE.Material;
  dressing: THREE.Material;
  timber: THREE.Material;
}

/** A plan box that blocks walking, with its top (world frame). */
export interface ApproachSolid { x0: number; x1: number; z0: number; z1: number; top: number }

/** A flat surface laid on the ground between x0..x1, z0..z1, `lift` above it, its edges sunk into the turf. */
export function drapedRect(x0: number, x1: number, z0: number, z1: number, ground: (x: number, z: number) => number, lift = 0.04, step = 1): THREE.BufferGeometry {
  const nx = Math.max(1, Math.ceil((x1 - x0) / step)), nz = Math.max(1, Math.ceil((z1 - z0) / step));
  const pos: number[] = [], idx: number[] = [];
  // One ring of skirt vertices round the edge, sunk below the turf.
  for (let j = -1; j <= nz + 1; j++) {
    for (let i = -1; i <= nx + 1; i++) {
      const skirt = i < 0 || j < 0 || i > nx || j > nz;
      const x = x0 + (x1 - x0) * THREE.MathUtils.clamp(i, 0, nx) / nx, z = z0 + (z1 - z0) * THREE.MathUtils.clamp(j, 0, nz) / nz;
      const ox = i < 0 ? -0.06 : i > nx ? 0.06 : 0, oz = j < 0 ? -0.06 : j > nz ? 0.06 : 0;
      pos.push(x + ox, ground(x, z) + (skirt ? -0.05 : lift), z + oz);
    }
  }
  const w = nx + 3;
  for (let j = 0; j < nz + 2; j++) for (let i = 0; i < nx + 2; i++) {
    const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function buildApproach(batch: MeshBatch, mats: ApproachMaterials, ground: (x: number, z: number) => number): ApproachSolid[] {
  const { z: az, court, arch, passage, piers } = APPROACH;
  const solids: ApproachSolid[] = [];
  const base = (x: number, z: number) => ground(x, z) - 0.4;

  // The court before the stair: slabs, crossed by darker bands every few metres both ways.
  batch.add(mats.slabs, drapedRect(court.x0, court.x1, court.z0, court.z1, ground));
  for (let x = court.x1; x >= court.x0 - 0.01; x -= court.bandEvery) {
    batch.add(mats.bands, drapedRect(x - court.band / 2, x + court.band / 2, court.z0, court.z1, ground, 0.05, 0.5));
  }
  for (let z = court.z1; z >= court.z0 - 0.01; z -= court.bandEvery) {
    batch.add(mats.bands, drapedRect(court.x0, court.x1, z - court.band / 2, z + court.band / 2, ground, 0.05, 0.5));
  }

  // The court's walls and the lintel gateway in the north wall (worqamba-tours).
  const { north, east, thickness: et, height: eh, gate } = APPROACH.enclosure;
  const nz0 = north - et / 2, nz1 = north + et / 2;
  const wall = (x0: number, x1: number, z0: number, z1: number, y1: number) => {
    batch.add(mats.limewash, blockGeometry(x0, base(x0, z0), z0, x1, y1, z1));
    batch.add(mats.limewash, blockGeometry(x0 - 0.04, y1, z0 - 0.04, x1 + 0.04, y1 + 0.12, z1 + 0.04));
    solids.push({ x0, x1, z0, z1, top: y1 + 0.12 });
  };
  const wx0 = arch.x + arch.depth / 2, wx1 = east + et / 2;
  wall(wx0, gate.x0, nz0, nz1, eh);
  wall(gate.x1, wx1, nz0, nz1, eh);
  // Over the gateway: the wall carried on the lintel.
  batch.add(mats.limewash, blockGeometry(gate.x0, gate.height + 0.22, nz0, gate.x1, eh, nz1));
  batch.add(mats.limewash, blockGeometry(gate.x0 - 0.04, eh, nz0 - 0.04, gate.x1 + 0.04, eh + 0.12, nz1 + 0.04));
  // The lintel: a squared beam bedded in the wall's outer face, running well past the jambs (longer
  // on the west), and a second one behind it on the court side.
  batch.add(mats.timber, blockGeometry(gate.x0 - 0.9, gate.height, nz0 - 0.03, gate.x1 + 0.35, gate.height + 0.22, nz0 + 0.25));
  batch.add(mats.timber, blockGeometry(gate.x0 - 0.2, gate.height, nz1 - 0.25, gate.x1 + 0.2, gate.height + 0.2, nz1 + 0.02));
  // A low stone threshold across the gateway.
  batch.add(mats.dressing, blockGeometry(gate.x0, base(gate.x0, north), nz0, gate.x1, ground(gate.x0, north) + 0.08, nz1));
  wall(east - et / 2, east + et / 2, nz1, court.z1, eh);

  // The free-standing arch: a rubble block with a round-headed opening on the passage's axis,
  // and a flat dressed cap (worqamba-tours, images (5)). Built facing +z, then turned to face along x.
  const ay = base(arch.x, az);
  const outline: Contour = [new THREE.Vector2(-arch.halfWidth, 0), new THREE.Vector2(arch.halfWidth, 0), new THREE.Vector2(arch.halfWidth, arch.height - ay), new THREE.Vector2(-arch.halfWidth, arch.height - ay)];
  // The opening starts just above the slab's bottom edge (a hole may not touch the outline); that sliver is below ground.
  const hole = roundArchContour(0, 0.02, arch.opening, arch.spring - ay - 0.02, 20);
  const archGeo = slab(outline, [hole], arch.depth).translate(0, 0, arch.depth / 2).rotateY(Math.PI / 2).translate(arch.x, ay, az);
  batch.add(mats.rubble, archGeo);
  batch.add(mats.dressing, blockGeometry(arch.x - arch.depth / 2 - 0.08, arch.height, az - arch.halfWidth - 0.08, arch.x + arch.depth / 2 + 0.08, arch.height + 0.22, az + arch.halfWidth + 0.08));
  for (const s of [-1, 1]) {
    const z0 = s < 0 ? az - arch.halfWidth : az + arch.opening / 2, z1 = s < 0 ? az - arch.opening / 2 : az + arch.halfWidth;
    solids.push({ x0: arch.x - arch.depth / 2, x1: arch.x + arch.depth / 2, z0, z1, top: arch.height });
  }

  // The passage: slabs crossed by bands, between two low limewashed walls with half-round
  // copings (worqamba-tours, images (2), (5)).
  const fz0 = az - passage.halfWidth + passage.wall / 2, fz1 = az + passage.halfWidth - passage.wall / 2;
  batch.add(mats.slabs, drapedRect(piers.x - 1.9, arch.x, fz0, fz1, ground));
  for (let x = passage.x1 - 2.5; x > piers.x; x -= 2.5) batch.add(mats.bands, drapedRect(x - passage.wall / 2, x + passage.wall / 2, fz0, fz1, ground, 0.05, 0.5));
  for (const s of [-1, 1]) {
    const cz = az + s * passage.halfWidth;
    const y0 = base((passage.x0 + passage.x1) / 2, cz);
    batch.add(mats.limewash, blockGeometry(passage.x0, y0, cz - passage.wall / 2, passage.x1, passage.height, cz + passage.wall / 2));
    // Turned so its axis runs along the wall (x) and the half-round faces up.
    const coping = new THREE.CylinderGeometry(passage.wall / 2, passage.wall / 2, passage.x1 - passage.x0, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2);
    batch.add(mats.limewash, coping.translate((passage.x0 + passage.x1) / 2, passage.height, cz));
    solids.push({ x0: passage.x0, x1: passage.x1, z0: cz - passage.wall / 2, z1: cz + passage.wall / 2, top: passage.height + passage.wall / 2 });
  }

  // The two square gate piers at the passage's outer end, a little taller than its walls
  // (worqamba-tours, images (5)).
  for (const s of [-1, 1]) {
    const cz = az + s * piers.halfSpan, h = piers.size / 2;
    const y0 = base(piers.x, cz);
    batch.add(mats.rubble, blockGeometry(piers.x - h, y0, cz - h, piers.x + h, piers.height, cz + h));
    batch.add(mats.dressing, blockGeometry(piers.x - h - 0.1, piers.height, cz - h - 0.1, piers.x + h + 0.1, piers.height + 0.18, cz + h + 0.1));
    solids.push({ x0: piers.x - h, x1: piers.x + h, z0: cz - h, z1: cz + h, top: piers.height + 0.2 });
  }
  return solids;
}
