import * as THREE from "three";

export interface WoodOptions {
  name: string;
  color: THREE.ColorRepresentation;
  /** Plank width in metres; gaps between planks are drawn darker. */
  plankWidth?: number;
  /** 0 = fresh, 1 = silver-grey weathered surface with dark checks. */
  weathering?: number;
}

/**
 * Procedural wood for doors and poles: planks running vertically, fine grain along
 * them, dark gaps between planks and (when weathered) greying with dark checks.
 * Works in world space so it needs no UVs; the grain follows world Y, which suits
 * door leaves; on horizontal poles it reads as cross-banding at a distance.
 */
export function createWoodMaterial(o: WoodOptions): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ name: o.name, color: o.color, roughness: 0.85 });
  const plank = o.plankWidth ?? 0.18;
  const weathering = o.weathering ?? 0;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWoodPos;")
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
#ifdef USE_INSTANCING
  vWoodPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vWoodPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vWoodPos;
float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(wHash(i), wHash(i + vec2(1, 0)), u.x), mix(wHash(i + vec2(0, 1)), wHash(i + vec2(1, 1)), u.x), u.y);
}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
{
  float across = vWoodPos.x + vWoodPos.z;
  float plankId = floor(across / ${plank.toFixed(3)});
  float inPlank = fract(across / ${plank.toFixed(3)});
  // Grain: long streaks along Y, wavering, different per plank.
  float grain = wNoise(vec2(across * 90.0, vWoodPos.y * 2.5 + plankId * 7.0));
  grain = 0.75 + 0.35 * grain + 0.12 * sin(across * 260.0 + wNoise(vec2(vWoodPos.y * 4.0, plankId)) * 6.0);
  float tone = 0.8 + 0.4 * wHash(vec2(plankId, 3.7));
  vec3 c = diffuseColor.rgb * grain * tone;
  // Weathered surfaces go silver-grey, with dark checks (splits) along the grain.
  float grey = ${weathering.toFixed(2)} * (0.6 + 0.4 * wNoise(vec2(across * 6.0, vWoodPos.y * 1.5)));
  c = mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2))) * vec3(1.2, 1.08, 0.92), grey * 0.6);
  float check = smoothstep(0.82, 0.9, wNoise(vec2(across * 140.0, vWoodPos.y * 0.8 + plankId)));
  c *= 1.0 - ${weathering.toFixed(2)} * 0.5 * check;
  // Dark gaps between planks.
  c *= mix(0.35, 1.0, smoothstep(0.0, 0.05, inPlank) * smoothstep(1.0, 0.95, inPlank));
  diffuseColor.rgb = c;
}`,
      );
  };
  material.customProgramCacheKey = () => `procedural-wood-${plank}-${weathering}`;
  return material;
}
