import * as THREE from "three";
import type { SiteLayer } from "@/engine/types";

/**
 * The castle as restored in 2024–25 (de: a one-year restoration of the palaces of
 * Fasilides, Yohannes I and Iyasu I with traditional materials, whose bright lime facades
 * were publicly debated; photographs in references/fasiledes-detail, d00–d23). The
 * default view follows the Zamani Project's 2018 scan (the weathered brown stone); this
 * layer retunes the same materials to the restored lime render: pale walls and domes,
 * the stones only faintly showing through, little lichen or moss.
 */
interface Look { color: number; colorVar?: number; mortar?: number; lichen?: number; moss?: number; streaks?: number }

type Uniforms = Record<string, { value: unknown }>;

/** Restored appearance of each material, by its name. */
const RESTORED: Record<string, Look> = {
  "fasilides-rubble": { color: 0xcfbfa2, colorVar: 0.24, mortar: 0xe2d6bf, lichen: 0.04, moss: 0.02, streaks: 0.3 },
  "fasilides-ruin": { color: 0xc4b497, colorVar: 0.26, mortar: 0xd8ccb4, lichen: 0.08, moss: 0.08, streaks: 0.35 },
  "fasilides-dome": { color: 0xddd3c1, colorVar: 0.22, lichen: 0.08, streaks: 0.45 },
  "fasilides-dressing": { color: 0xe6dac4, colorVar: 0.14 },
  "fasilides-deck": { color: 0xd9d2c4, colorVar: 0.2, lichen: 0.05 },
  "fasil-ghebbi-render": { color: 0xeee3cc, colorVar: 0.15, lichen: 0.02, streaks: 0.25 },
};

export function restorationLayer(materials: THREE.Material[]): SiteLayer {
  const targets = materials.filter((m): m is THREE.MeshStandardMaterial => m instanceof THREE.MeshStandardMaterial && m.name in RESTORED);
  // The 2018 values, captured before any change.
  const original = targets.map((m) => {
    const u = m.userData.stoneUniforms as Uniforms;
    return {
      color: m.color.getHex(),
      colorVar: u.uColorVar.value as number,
      mortar: (u.uMortar.value as THREE.Color).getHex(),
      lichen: u.uLichen.value as number,
      moss: u.uMoss.value as number,
      streaks: u.uStreaks.value as number,
    };
  });
  return {
    id: "restoration",
    label: "2025 restoration",
    objects: [],
    visible: false,
    apply(restored) {
      targets.forEach((m, k) => {
        const u = m.userData.stoneUniforms as Uniforms;
        const look = restored ? { ...original[k], ...RESTORED[m.name] } : original[k];
        m.color.setHex(look.color);
        u.uColorVar.value = look.colorVar;
        (u.uMortar.value as THREE.Color).setHex(look.mortar);
        u.uLichen.value = look.lichen;
        u.uMoss.value = look.moss;
        u.uStreaks.value = look.streaks;
      });
    },
  };
}
