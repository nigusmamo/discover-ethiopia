import * as THREE from "three";
import { getNoiseTexture, NOISE_TILE_CELLS } from "./noiseTexture";

/**
 * Procedural rock material: a MeshStandardMaterial with world-space detail
 * injected via onBeforeCompile. It needs no UVs and no image textures, so
 * merged, irregular rock-cut geometry gets seamless detail.
 */
export interface StoneOptions {
  name: string;
  color: THREE.ColorRepresentation;
  roughness?: number;
  /** Large-scale tonal variation (0..1). */
  colorVariation?: number;
  /** Frequency of the fine pitting (per metre). */
  detailScale?: number;
  /** Height of the procedural relief in metres (normal perturbation only). */
  bump?: number;
  /** Lichen coverage (0 = none). */
  lichen?: number;
  /** World Y range over which lichen increases. */
  lichenFromY?: number;
  lichenToY?: number;
  /** Extra lichen on up-facing surfaces (ledges, bands, roof). */
  lichenOnLedges?: number;
  /** Shift lichen colour towards grey crust on up-facing surfaces (roof). */
  greyLichen?: number;
  /** Darken towards ground contact below this world Y (cheap occlusion). 0 disables. */
  contactShadeY?: number;
  /** Vertical water-staining streaks on walls (0..1). */
  streaks?: number;
  /** Darken carved recesses below this world Y (e.g. roof top); needs cavityDepth. */
  cavityTopY?: number;
  /** Depth over which recesses darken; 0 disables. */
  cavityDepth?: number;
  /** Multiply by the geometry's vertex colours (e.g. terrain zones). */
  vertexColors?: boolean;
  /**
   * Water-stain sources (up to 4), e.g. rainwater spouts: the surface below each
   * point darkens in a ragged streak that fades over `length` metres downward.
   */
  stains?: { x: number; y: number; z: number; width: number; length: number }[];
  /** Porous vesicles of the tuff: small dark pits in colour and relief (0..1). */
  pits?: number;
  /** Horizontal bedding bands in colour (0..1), as on excavated pit walls. */
  strata?: number;
  /** Faint bedding everywhere (default 1). Off for terrain, where bands by height would draw contour lines. */
  bedding?: number;
  /**
   * Mortar joints of built masonry on vertical faces: course height and block
   * length in metres (blocks are staggered by half a length per course).
   */
  joints?: { row: number; length: number };
  /**
   * Scales indirect light (sky, hemisphere fill, environment), 1 = unchanged.
   * Below 1 for surfaces inside a building, which the open-sky fill would
   * otherwise light as if they stood outdoors; direct sun still enters through openings.
   */
  indirect?: number;
  /** Green moss and damp staining on vertical faces near the ground, as in shaded, wet courtyards (0..1). */
  moss?: number;
  /** Height below which moss grows, fading out towards it. */
  mossToY?: number;
  /**
   * Rubble masonry: irregular stones (about `size` metres across, flatter than wide)
   * bedded in mortar of colour `mortar`, each stone a little different in tone. Works
   * on any surface (walls, towers, domes) because the stones are cells of 3D space.
   */
  rubble?: { size: number; mortar: THREE.ColorRepresentation; mortarWidth?: number };
  /**
   * Cut paving slabs on up-facing surfaces: rectangles `length` × `width` metres laid in
   * running bond, their long side at `angle` radians from world +X (about Y), with thin
   * dark joints. Faces that are not up-facing are untouched.
   */
  slabs?: { length: number; width: number; angle?: number };
}

const MAX_STAINS = 4;

const GLSL_COMMON = /* glsl */ `
#define NOISE_TILE_INV ${(1 / NOISE_TILE_CELLS).toFixed(6)}
uniform float uColorVar;
uniform float uDetailScale;
uniform float uBump;
uniform float uLichen;
uniform float uLichenFromY;
uniform float uLichenToY;
uniform float uLichenUp;
uniform float uGreyLichen;
uniform float uContactY;
uniform float uStreaks;
uniform float uCavityTopY;
uniform float uCavityDepth;
uniform vec4 uStains[4];
uniform float uStainLength[4];
uniform float uStainCount;
uniform float uPits;
uniform float uStrata;
uniform float uBedding;
uniform float uJointRow;
uniform float uJointLen;
uniform float uIndirect;
uniform float uMoss;
uniform float uMossToY;
uniform float uRubble;
uniform float uMortarWidth;
uniform vec3 uMortar;
uniform vec3 uSlabs;
varying vec3 vStoneWorldPos;
varying vec3 vStoneWorldNormal;

uniform sampler3D uNoise3D;
// Noise comes from a baked tileable 3D texture (see noiseTexture.ts). A rotated,
// rescaled second fetch hides the tile period.
const mat3 sRot = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);
const vec4 sOctaves = vec4(0.5714, 0.2857, 0.1429, 0.0);
float sNoise(vec3 p) { return texture(uNoise3D, p * NOISE_TILE_INV).r; }
float sFbm(vec3 p) {
  return dot(texture(uNoise3D, p * NOISE_TILE_INV), sOctaves) * 0.6
       + dot(texture(uNoise3D, (sRot * p * 1.71 + 3.1) * NOISE_TILE_INV), sOctaves) * 0.4;
}
vec3 sHash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}
// Rubble stones as cells of a 3D Voronoi pattern, squashed vertically so they lie in
// rough courses: x = distance to the joint (metres), y = the stone's random id.
vec2 sRubbleCell(vec3 p) {
  vec3 q = vec3(p.x, p.y * 1.7, p.z) / uRubble;
  q += (vec3(sNoise(p * 1.3), sNoise(p * 1.3 + 7.0), sNoise(p * 1.3 + 13.0)) - 0.5) * 0.35;
  vec3 c = floor(q);
  float d1 = 8.0, d2 = 8.0; vec3 id = vec3(0.0);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) {
    vec3 g = c + vec3(i, j, k);
    vec3 o = g + 0.15 + 0.7 * sHash3(g);
    float d = length(q - o);
    if (d < d1) { d2 = d1; d1 = d; id = g; } else if (d < d2) { d2 = d; }
  }
  return vec2((d2 - d1) * 0.5 * uRubble, sHash3(id + 0.5).x);
}
`;

const GLSL_COLOR = /* glsl */ `
#include <color_fragment>
vec3 sWp = vStoneWorldPos;
vec3 sWn = normalize(vStoneWorldNormal);
float sUp = clamp(sWn.y, 0.0, 1.0);
float sLarge = sNoise(sWp * 0.15) * 0.65 + sNoise(sWp * 0.4) * 0.35;
float sFine = sFbm(sWp * uDetailScale);
vec3 sBase = diffuseColor.rgb * (1.0 + uColorVar * (sLarge - 0.5) * 1.8) * (0.86 + 0.28 * sFine);
// Faint bedding in the tuff, stronger where requested (excavation walls).
sBase *= 1.0 + 0.05 * uBedding * sin(sWp.y * 2.1 + sLarge * 5.0);
sBase *= 1.0 - uStrata * 0.22 * smoothstep(0.2, 0.9, sin(sWp.y * 3.3 + sLarge * 7.0) * 0.5 + 0.5);
// Porous vesicles: small dark cavities scattered through the rock.
// Uniform branch: materials without pits skip the fetch.
float sPitMask = uPits > 0.0 ? uPits * smoothstep(0.62, 0.76, texture(uNoise3D, sRot * sWp * 9.0 * NOISE_TILE_INV).a) : 0.0;
sBase *= 1.0 - 0.24 * sPitMask;
// Mortar joints on vertical faces of built masonry: staggered courses of blocks.
if (uJointRow > 0.0 && sUp < 0.6) {
  float jAlong = abs(sWn.x) > abs(sWn.z) ? sWp.z : sWp.x;
  float jRow = floor(sWp.y / uJointRow);
  float jv = fract(sWp.y / uJointRow);
  float ju = fract(jAlong / uJointLen + 0.5 * mod(jRow, 2.0) + 0.13 * sNoise(vec3(jRow, 0.0, 3.7)));
  float jDist = min(min(jv, 1.0 - jv) * uJointRow, min(ju, 1.0 - ju) * uJointLen);
  sBase *= 1.0 - 0.4 * (1.0 - smoothstep(0.004, 0.012 + 0.006 * sFine, jDist));
}
// Rubble masonry: stones of varied tone in a pale lime mortar.
float sJointR = 1.0;
if (uRubble > 0.0) {
  vec2 sCell = sRubbleCell(sWp);
  sBase *= 0.86 + 0.28 * sCell.y;
  sJointR = smoothstep(uMortarWidth * 0.4, uMortarWidth * (1.0 + 0.6 * sFine), sCell.x);
  sBase = mix(mix(sBase, uMortar, 0.75) * (0.9 + 0.2 * sFine), sBase, sJointR);
}
// Cut slabs in running bond on up-facing surfaces (paved courts and walks).
if (uSlabs.x > 0.0 && sUp > 0.6) {
  vec2 sP = vec2(cos(uSlabs.z) * sWp.x + sin(uSlabs.z) * sWp.z, -sin(uSlabs.z) * sWp.x + cos(uSlabs.z) * sWp.z);
  float sRow = floor(sP.y / uSlabs.y);
  float sU = sP.x / uSlabs.x + 0.5 * mod(sRow, 2.0);
  float sFu = fract(sU), sFv = fract(sP.y / uSlabs.y);
  float sJd = min(min(sFu, 1.0 - sFu) * uSlabs.x, min(sFv, 1.0 - sFv) * uSlabs.y);
  sBase *= 0.9 + 0.2 * sHash3(vec3(floor(sU), sRow, 4.0)).x;
  sJointR = min(sJointR, smoothstep(0.003, 0.009 + 0.004 * sFine, sJd));
  sBase = mix(sBase * 0.6, sBase, sJointR);
}
// Water staining runs down vertical faces.
float sStreak = sNoise(vec3(sWp.x * 2.2, sWp.y * 0.12, sWp.z * 2.2));
sBase *= 1.0 - uStreaks * 0.3 * smoothstep(0.55, 0.85, sStreak) * (1.0 - sUp);
if (uContactY > 0.0) sBase *= mix(0.6, 1.0, smoothstep(0.0, uContactY, sWp.y));
// Cheap occlusion for shallow carved recesses below a reference surface (e.g. roof grooves).
// Rain-water streaks below spouts: dark, ragged, narrowing downward; lichen avoids them.
float sStain = 0.0;
for (int i = 0; i < 4; i++) {
  if (float(i) >= uStainCount) break;
  vec4 st = uStains[i];
  float below = st.y - sWp.y;
  if (below < -0.05 || below > uStainLength[i]) continue;
  float fall = below / uStainLength[i];
  float halfWidth = st.w * (1.0 - 0.45 * fall) * (0.7 + 0.6 * sNoise(vec3(sWp.y * 2.5, st.x, st.z)));
  float d = length(sWp.xz - st.xz);
  sStain = max(sStain, (1.0 - smoothstep(halfWidth * 0.5, halfWidth, d)) * (1.0 - smoothstep(0.55, 1.0, fall)));
}
sBase *= 1.0 - 0.45 * sStain;
float sCavity = uCavityDepth > 0.0 ? 1.0 - smoothstep(uCavityTopY - uCavityDepth, uCavityTopY - 0.01, sWp.y) : 0.0;
// Lichen: ragged colonies stretched vertically into drips (r5, r7, r13), growing
// with height and on ledges, but only where the height factor allows it.
vec3 sWarp = texture(uNoise3D, sRot * sWp * 0.5 * NOISE_TILE_INV).rga - 0.5;
vec3 sLp = vec3(sWp.x * 2.2, sWp.y * 0.45, sWp.z * 2.2) + sWarp * 1.5;
float sL = sFbm(sLp + 11.0) * 0.8 + sNoise(sRot * sWp * 6.0) * 0.2;
float sH = smoothstep(uLichenFromY, uLichenToY, sWp.y);
float sLichen = uLichen * sH * smoothstep(0.0, 0.14, sL - 0.66 + 0.16 * sH + uLichenUp * sUp) * (1.0 - sStain);
// Break colony edges and interiors into speckled crust rather than flat blobs.
float sSpeck = texture(uNoise3D, sRot * sWp * 2.2 * NOISE_TILE_INV).b;
sLichen *= smoothstep(0.25, 0.55, sSpeck + sLichen * 0.35);
// Ochre-yellow to rust-orange crusts; kept below full saturation, as they read in daylight photos.
vec3 sLichenCol = mix(vec3(0.5, 0.33, 0.06), vec3(0.52, 0.18, 0.04), smoothstep(0.45, 0.8, sNoise(sWp * 0.35)));
// Grey crust on up-facing surfaces (roofs): dark, weathered grey-brown, with small
// orange colonies scattered through it (Zamani panoramas).
vec3 sGreyCol = mix(vec3(0.1, 0.086, 0.07), vec3(0.42, 0.15, 0.03), smoothstep(0.7, 0.76, sNoise(sRot * sWp * 9.0)) * 0.9);
sLichenCol = mix(sLichenCol, sGreyCol, uGreyLichen * sUp);
diffuseColor.rgb = mix(sBase, sLichenCol * (0.75 + 0.4 * sFine), clamp(sLichen, 0.0, 1.0) * 0.75);
diffuseColor.rgb *= 1.0 - 0.45 * sCavity;
// Moss in patches low on vertical faces, where the rock stays damp.
if (uMoss > 0.0) {
  float sMoss = uMoss * (1.0 - smoothstep(uMossToY * 0.35, uMossToY, sWp.y)) * (1.0 - 0.7 * sUp)
    * smoothstep(0.42, 0.62, sFbm(sWp * 0.8 + 21.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.085, 0.045) * (0.75 + 0.5 * sFine), clamp(sMoss, 0.0, 1.0) * 0.8);
}
`;

const GLSL_ROUGHNESS = /* glsl */ `
#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + 0.12 * (sFine - 0.5) - 0.08 * sLichen, 0.45, 1.0);
`;

// Bump from a procedural height via screen-space derivatives (as perturbNormalArb).
const GLSL_NORMAL = /* glsl */ `
#include <normal_fragment_maps>
{
  float sHgt = sNoise(sRot * sWp * uDetailScale * 2.7) * 0.5 + sFine * 0.5 + sLichen * 0.15 + (sJointR - 1.0) * 0.9;
  vec3 sDpx = dFdx(-vViewPosition);
  vec3 sDpy = dFdy(-vViewPosition);
  float sDhx = dFdx(sHgt) * uBump;
  float sDhy = dFdy(sHgt) * uBump;
  vec3 sR1 = cross(sDpy, normal);
  vec3 sR2 = cross(normal, sDpx);
  float sDet = dot(sDpx, sR1);
  vec3 sGrad = sign(sDet) * (sDhx * sR1 + sDhy * sR2);
  normal = normalize(abs(sDet) * normal - sGrad);
}
`;

export function createStoneMaterial(o: StoneOptions): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    name: o.name,
    color: o.color,
    roughness: o.roughness ?? 0.92,
    metalness: 0,
    vertexColors: o.vertexColors ?? false,
  });
  const uniforms = {
    uColorVar: { value: o.colorVariation ?? 0.35 },
    uDetailScale: { value: o.detailScale ?? 3.0 },
    uBump: { value: o.bump ?? 0.03 },
    uLichen: { value: o.lichen ?? 0 },
    uLichenFromY: { value: o.lichenFromY ?? 0 },
    uLichenToY: { value: o.lichenToY ?? 10 },
    uLichenUp: { value: o.lichenOnLedges ?? 0.15 },
    uGreyLichen: { value: o.greyLichen ?? 0 },
    uContactY: { value: o.contactShadeY ?? 0 },
    uStreaks: { value: o.streaks ?? 0.5 },
    uCavityTopY: { value: o.cavityTopY ?? 0 },
    uCavityDepth: { value: o.cavityDepth ?? 0 },
    uStains: { value: Array.from({ length: MAX_STAINS }, (_, i) => {
      const st = o.stains?.[i];
      return st ? new THREE.Vector4(st.x, st.y, st.z, st.width) : new THREE.Vector4();
    }) },
    uStainLength: { value: Array.from({ length: MAX_STAINS }, (_, i) => o.stains?.[i]?.length ?? 1) },
    uStainCount: { value: Math.min(MAX_STAINS, o.stains?.length ?? 0) },
    uPits: { value: o.pits ?? 0 },
    uStrata: { value: o.strata ?? 0 },
    uBedding: { value: o.bedding ?? 1 },
    uJointRow: { value: o.joints?.row ?? 0 },
    uJointLen: { value: o.joints?.length ?? 1 },
    uIndirect: { value: o.indirect ?? 1 },
    uMoss: { value: o.moss ?? 0 },
    uMossToY: { value: o.mossToY ?? 3 },
    uRubble: { value: o.rubble?.size ?? 0 },
    uMortarWidth: { value: o.rubble?.mortarWidth ?? 0.025 },
    uMortar: { value: new THREE.Color(o.rubble?.mortar ?? 0xffffff) },
    uSlabs: { value: new THREE.Vector3(o.slabs?.length ?? 0, o.slabs?.width ?? 1, o.slabs?.angle ?? 0) },
    uNoise3D: { value: getNoiseTexture() },
  };
  // Exposed so a site can retune a material live (e.g. a restoration toggle).
  material.userData.stoneUniforms = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vStoneWorldPos;\nvarying vec3 vStoneWorldNormal;")
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
vec4 sLocal = vec4(transformed, 1.0);
vec3 sNormal = objectNormal;
#ifdef USE_INSTANCING
  sLocal = instanceMatrix * sLocal;
  sNormal = mat3(instanceMatrix) * sNormal;
#endif
vStoneWorldPos = (modelMatrix * sLocal).xyz;
vStoneWorldNormal = normalize(mat3(modelMatrix) * sNormal);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLSL_COMMON}`)
      .replace("#include <color_fragment>", GLSL_COLOR)
      .replace("#include <roughnessmap_fragment>", GLSL_ROUGHNESS)
      .replace("#include <normal_fragment_maps>", GLSL_NORMAL)
      .replace(
        "#include <lights_fragment_end>",
        "#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= uIndirect;\nreflectedLight.indirectSpecular *= uIndirect;",
      );
  };
  // Same GLSL for every stone material; parameters differ only by uniform values.
  material.customProgramCacheKey = () => "procedural-stone-v12";
  return material;
}
