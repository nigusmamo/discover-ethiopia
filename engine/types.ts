import type * as THREE from "three";
import type { Spawn } from "./controls/FirstPersonControls";
import type { WalkMap } from "./controls/WalkMap";
import type { HotspotAnchor } from "./interactions/HotspotManager";

export type Vec3 = [number, number, number];

export interface ViewPreset {
  label: string;
  position: Vec3;
  target: Vec3;
  fov?: number;
  /** Once there, keep circling the target at this many degrees per second (a drone shot) until the visitor takes over. */
  orbit?: number;
}

export interface SunSettings {
  /** Degrees above the horizon. */
  elevation: number;
  /** Degrees clockwise from north (north = -Z, east = +X). */
  azimuth: number;
  intensity: number;
  /** Centre and half-size of the area that must receive crisp shadows. */
  shadowCenter: Vec3;
  shadowExtent: number;
}

/**
 * Everything the engine needs from a heritage site. Sites build their own
 * meshes; the engine owns the renderer, camera, lighting and lifecycle.
 */
export interface SiteDefinition {
  id: string;
  name: string;
  sun: SunSettings;
  views: Record<string, ViewPreset>;
  defaultView: string;
  /** Points of interest shown as clickable markers. */
  hotspots?: HotspotAnchor[];
  /** Slow circling shot for non-interactive previews (e.g. a landing-page hero). */
  preview?: PreviewOrbit;
  /**
   * Adds the site's objects to the scene (the engine disposes them on teardown)
   * and, optionally, returns what is needed to explore it on foot.
   */
  build(scene: THREE.Scene): SiteBuildResult | void;
}

/** A camera circling `target` at `radius` and `height`, `speed` radians per second. */
export interface PreviewOrbit {
  target: Vec3;
  radius: number;
  height: number;
  /** Radians, measured like a walker's yaw: 0 puts the camera south (+Z) of the target. */
  startAngle: number;
  speed: number;
  /** The camera swings back and forth over this arc (radians) instead of circling fully. */
  arc?: number;
  fov?: number;
  /** Shifts the picture right by this fraction of its width on wide screens (room for text on the left). */
  shift?: number;
}

export interface SiteBuildResult {
  walk?: { map: WalkMap; spawn: Spawn };
  /**
   * Exposure multiplier for a camera at `position` (e.g. > 1 inside a building, as
   * the eye adapts to the dark). The engine eases towards it. Defaults to 1.
   */
  exposureAt?: (position: THREE.Vector3) => number;
  /** Lowest height (before a small margin) that the orbiting camera may sink to at (x, z). */
  floorAt?: (x: number, z: number) => number;
  /** Called every frame with the elapsed seconds (animation such as swaying grass). */
  update?: (dt: number) => void;
  /** Groups of objects the visitor can show or hide (e.g. a modern shelter). The site adds them to the scene. */
  layers?: SiteLayer[];
}

export interface SiteLayer {
  id: string;
  label: string;
  objects: THREE.Object3D[];
  /** Shown at start. */
  visible: boolean;
  /** Called with the new state, for layers that change the scene rather than show objects (e.g. materials). */
  apply?: (visible: boolean) => void;
}
