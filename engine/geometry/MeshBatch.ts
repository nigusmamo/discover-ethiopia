import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Collects static geometry per material and merges each group into one mesh.
 * A whole monument then costs a handful of draw calls instead of hundreds.
 */
export class MeshBatch {
  private readonly parts = new Map<THREE.Material, THREE.BufferGeometry[]>();

  /** `keepUv` keeps texture coordinates, for materials with image maps (e.g. painted surfaces). */
  constructor(private readonly options: { keepUv?: boolean } = {}) {}

  add(material: THREE.Material, geometry: THREE.BufferGeometry, matrix?: THREE.Matrix4): void {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    // Materials use world-space procedural detail, so UVs are dropped unless asked for; vertex colours are kept.
    const keep = new Set(["position", "normal", "color", ...(this.options.keepUv ? ["uv"] : [])]);
    for (const name of Object.keys(g.attributes)) {
      if (!keep.has(name)) g.deleteAttribute(name);
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (matrix) g.applyMatrix4(matrix);
    g.clearGroups();
    const list = this.parts.get(material) ?? [];
    list.push(g);
    this.parts.set(material, list);
  }

  build(name: string, shadows = { cast: true, receive: true }): THREE.Mesh[] {
    const meshes: THREE.Mesh[] = [];
    for (const [material, list] of this.parts) {
      const merged = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      if (!merged) throw new Error(`MeshBatch "${name}": failed to merge geometry`);
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, material);
      mesh.name = `${name}:${material.name}`;
      mesh.castShadow = shadows.cast;
      mesh.receiveShadow = shadows.receive;
      meshes.push(mesh);
    }
    this.parts.clear();
    return meshes;
  }
}
