import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { FirstPersonControls, type Spawn } from "../controls/FirstPersonControls";
import { HotspotManager } from "../interactions/HotspotManager";
import type { PreviewOrbit, SiteDefinition, SiteLayer, ViewPreset } from "../types";
import { disposeNoiseTexture } from "../materials/noiseTexture";
import { disposePaintTextures } from "../materials/painted";
import { Lighting } from "./Lighting";

/**
 * Owns the WebGL lifecycle for one heritage site: renderer, camera, controls,
 * lighting, post-processing (ambient occlusion), resize handling and full
 * teardown. It has no React dependency.
 *
 * Two modes: "orbit" (inspection with OrbitControls and view presets) and
 * "walk" (first-person exploration over the site's WalkMap). Mode and pointer-lock
 * changes are announced on `events` ("modechange", "lockchange") for the UI.
 *
 * With `preview: true` it is a lightweight, non-interactive backdrop instead: the
 * camera follows the site's PreviewOrbit, there are no hotspots, walking or ambient
 * occlusion, resolution and shadows are capped, and rendering pauses while the
 * canvas is off screen or the tab is hidden. "ready" fires after the first frame.
 */
export type ExperienceMode = "orbit" | "walk";

export interface ExperienceOptions {
  preview?: boolean;
}

/** A camera move between two views, eased, rising over its middle so it clears the rock. */
interface ViewTween {
  fromPosition: THREE.Vector3;
  toPosition: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  fromFov: number;
  toFov: number;
  lift: number;
  /** The view being moved to (its drone orbit starts on arrival). */
  view: ViewPreset;
  elapsed: number;
  duration: number;
}
/** GTAO evaluated at half resolution (a quarter of the pixels); the blend upsamples it. */
class HalfResolutionGTAOPass extends GTAOPass {
  override setSize(width: number, height: number): void {
    super.setSize(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2)));
  }

  // GTAO hides points and lines from its depth/normal pass but not sprites, so
  // hotspot markers would print dark squares of false occlusion behind them.
  override render(...args: Parameters<GTAOPass["render"]>): void {
    const hidden: THREE.Object3D[] = [];
    this.scene.traverseVisible((o) => {
      if ((o as THREE.Sprite).isSprite) hidden.push(o);
    });
    for (const o of hidden) o.visible = false;
    super.render(...args);
    for (const o of hidden) o.visible = true;
  }
}

export class Experience {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  private readonly lighting: Lighting;
  private readonly resizeObserver: ResizeObserver;
  readonly events = new EventTarget();
  private _mode: ExperienceMode = "orbit";
  private readonly walker: FirstPersonControls | null = null;
  private readonly spawn: Spawn | null = null;
  private readonly clock = new THREE.Clock();
  /** Clickable points of interest; listen for "focus" and "open" on it. */
  readonly hotspots: HotspotManager | null = null;
  private readonly siteUpdate: ((dt: number) => void) | null = null;
  private readonly composer: EffectComposer | null = null;
  private readonly ao: GTAOPass | null = null;
  private readonly floorAt: ((x: number, z: number) => number) | null;
  private readonly exposureAt: ((position: THREE.Vector3) => number) | null;
  /** Optional groups the visitor can toggle (see SiteBuildResult.layers). */
  readonly layers: readonly SiteLayer[];
  private readonly baseExposure = 0.8;
  private readonly preview: PreviewOrbit | null;
  private readonly visibility: IntersectionObserver | null = null;
  private onScreen = true;
  private elapsed = 0;
  private tween: ViewTween | null = null;
  private readonly maxPixelRatio: number;
  private pixelRatio: number;
  private frames = 0;
  private sampleStart = performance.now();
  /** Shader compilation and the first uploads stall the opening seconds; don't judge the GPU on them. */
  private readonly warmUntil = performance.now() + 5000;
  private slowSeconds = 0;

  constructor(
    private readonly container: HTMLElement,
    readonly site: SiteDefinition,
    initialView?: string,
    options: ExperienceOptions = {},
  ) {
    const preview = options.preview ? (site.preview ?? null) : null;
    this.preview = preview;
    this.maxPixelRatio = Math.min(window.devicePixelRatio, preview ? 1.25 : 1.5);
    this.pixelRatio = this.maxPixelRatio;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.baseExposure;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    Object.assign(this.renderer.domElement.style, { display: "block", width: "100%", height: "100%" });
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 3000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxDistance = 300;
    // A drag or zoom takes over from any camera move in progress.
    this.controls.addEventListener("start", this.cancelTween);

    // Weaker devices (few cores, touch-first) get a smaller shadow map.
    const modest = preview !== null || navigator.hardwareConcurrency <= 4 || window.matchMedia("(pointer: coarse)").matches;
    this.lighting = new Lighting(this.renderer, this.scene, site.sun, modest ? 2048 : 4096);
    const built = site.build(this.scene);
    this.siteUpdate = built?.update ?? null;
    this.floorAt = built?.floorAt ?? null;
    this.exposureAt = built?.exposureAt ?? null;
    this.layers = built?.layers ?? [];
    for (const layer of this.layers) {
      for (const o of layer.objects) o.visible = layer.visible;
      layer.apply?.(layer.visible);
    }
    if (built?.walk && !preview) {
      this.walker = new FirstPersonControls(this.camera, this.renderer.domElement, built.walk.map);
      this.walker.addEventListener("lockchange", () => this.events.dispatchEvent(new Event("lockchange")));
      this.spawn = built.walk.spawn;
    }
    // Heritage scenes are static: render the shadow map once, not every frame.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    if (site.hotspots?.length && !preview) {
      this.hotspots = new HotspotManager(this.scene, this.camera, this.renderer.domElement, site.hotspots);
      // Reading a panel needs the mouse back.
      this.hotspots.addEventListener("open", () => {
        if (this.walker?.locked) document.exitPointerLock();
      });
    }
    if (preview) {
      this.controls.enabled = false;
      this.placePreviewCamera();
    } else {
      this.setView(initialView && site.views[initialView] ? initialView : site.defaultView, false);
    }

    if (!preview) {
      // Scene → ambient occlusion → tone mapping and sRGB output. The composer's
      // target is multisampled so edges stay antialiased.
      const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
      this.composer = new EffectComposer(this.renderer, target);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.ao = new HalfResolutionGTAOPass(this.scene, this.camera, 1, 1);
      this.ao.updateGtaoMaterial({ radius: 1.4, distanceExponent: 1.3, thickness: 2.5, scale: 1.8, samples: 8, distanceFallOff: 1 });
      this.ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 8 });
      this.ao.blendIntensity = 1.0;
      this.composer.addPass(this.ao);
      this.composer.addPass(new OutputPass());
    } else {
      // A background needs no frames while nobody can see it.
      this.visibility = new IntersectionObserver(([entry]) => {
        this.onScreen = entry.isIntersecting;
        this.updateLoop();
      });
      this.visibility.observe(container);
      document.addEventListener("visibilitychange", this.updateLoop);
    }

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.renderer.setAnimationLoop(this.tick);
  }

  /** Runs the frame loop only while a preview is visible (interactive scenes always run). */
  private readonly updateLoop = () => {
    const run = !this.preview || (this.onScreen && document.visibilityState === "visible");
    if (run) this.clock.getDelta(); // don't count the paused time as one long frame
    this.renderer.setAnimationLoop(run ? this.tick : null);
  };

  private placePreviewCamera(): void {
    const p = this.preview!;
    // Swing back and forth over the arc (or circle, without one), easing at the ends.
    const a = p.arc ? p.startAngle + (p.arc / 2) * (1 - Math.cos((this.elapsed * p.speed * 2 * Math.PI) / p.arc)) : p.startAngle + this.elapsed * p.speed;
    const [tx, ty, tz] = p.target;
    this.camera.position.set(tx - Math.sin(a) * p.radius, ty + p.height, tz + Math.cos(a) * p.radius);
    this.camera.fov = p.fov ?? 50;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(tx, ty, tz);
  }

  get mode(): ExperienceMode {
    return this._mode;
  }

  get canWalk(): boolean {
    return this.walker !== null;
  }

  get pointerLocked(): boolean {
    return this.walker?.locked ?? false;
  }

  /** Shows or hides a layer; the static shadow map is redrawn once. */
  setLayerVisible(id: string, visible: boolean): void {
    const layer = this.layers.find((l) => l.id === id);
    if (!layer) return;
    for (const o of layer.objects) o.visible = visible;
    layer.apply?.(visible);
    this.renderer.shadowMap.needsUpdate = true;
  }

  /** Switches between orbit inspection and walking (walking starts at the site's spawn point). */
  setMode(mode: ExperienceMode): void {
    if (mode === this._mode || (mode === "walk" && !this.walker)) return;
    this._mode = mode;
    if (mode === "walk") {
      this.controls.enabled = false;
      this.camera.fov = 70;
      this.camera.updateProjectionMatrix();
      this.walker!.start(this.spawn!);
    } else {
      this.walker?.stop();
      this.controls.enabled = true;
      this.setView(this.site.defaultView);
    }
    this.events.dispatchEvent(new Event("modechange"));
  }

  /** Captures the mouse for looking around (must be called from a user gesture). */
  lockPointer(): void {
    if (this._mode === "walk") this.renderer.domElement.requestPointerLock();
  }

  /** Moves to a view preset, gliding there from the current view unless `animate` is false. */
  setView(name: string, animate = true): void {
    const view = this.site.views[name];
    if (!view || this.preview) return;
    const fromWalk = this._mode === "walk";
    if (fromWalk) this.setMode("orbit");
    this.controls.autoRotate = false;
    const toPosition = new THREE.Vector3(...view.position), toTarget = new THREE.Vector3(...view.target);
    const toFov = view.fov ?? 50;
    // Leaving walk mode jumps (the walker's view has no orbit target to glide from).
    if (!animate || fromWalk || reducedMotion()) {
      this.tween = null;
      this.camera.position.copy(toPosition);
      this.camera.fov = toFov;
      this.camera.updateProjectionMatrix();
      this.controls.target.copy(toTarget);
      this.controls.update();
      this.startOrbit(view);
      return;
    }
    const distance = this.camera.position.distanceTo(toPosition);
    this.tween = {
      fromPosition: this.camera.position.clone(), toPosition,
      fromTarget: this.controls.target.clone(), toTarget,
      fromFov: this.camera.fov, toFov,
      lift: Math.min(12, distance * 0.25),
      view,
      elapsed: 0,
      duration: THREE.MathUtils.clamp(0.8 + distance / 40, 1, 2.2),
    };
    this.controls.enabled = false;
  }

  private readonly cancelTween = () => {
    this.tween = null;
    this.controls.autoRotate = false;
  };

  /** Starts the view's drone orbit, if it has one (OrbitControls' speed 1 is 6° a second). */
  private startOrbit(view: ViewPreset): void {
    this.controls.autoRotate = !!view.orbit && !reducedMotion();
    this.controls.autoRotateSpeed = (view.orbit ?? 0) / 6;
  }

  private stepTween(dt: number): void {
    const t = this.tween!;
    t.elapsed += dt;
    const k = Math.min(1, t.elapsed / t.duration);
    const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
    this.camera.position.lerpVectors(t.fromPosition, t.toPosition, e);
    this.camera.position.y += Math.sin(Math.PI * e) * t.lift;
    this.controls.target.lerpVectors(t.fromTarget, t.toTarget, e);
    this.camera.fov = THREE.MathUtils.lerp(t.fromFov, t.toFov, e);
    this.camera.updateProjectionMatrix();
    if (k >= 1) {
      this.tween = null;
      this.controls.enabled = true;
      this.startOrbit(t.view);
    }
  }

  /** Keeps the orbiting camera from sinking into the ground or the courtyard floor. */
  private keepAboveGround(): void {
    if (!this.floorAt) return;
    const p = this.camera.position;
    const floor = this.floorAt(p.x, p.z) + 0.4;
    if (p.y < floor) p.y = floor;
  }

  private readonly tick = () => {
    const dt = this.clock.getDelta();
    this.elapsed += Math.min(dt, 0.1);
    this.siteUpdate?.(dt);
    if (this.preview) this.placePreviewCamera();
    else if (this._mode === "walk") this.walker?.update(dt);
    else {
      if (this.tween) this.stepTween(dt);
      this.controls.update();
      this.keepAboveGround();
    }
    if (this.exposureAt) {
      // Eyes adapt over a second or two when stepping between daylight and an interior.
      const target = this.baseExposure * this.exposureAt(this.camera.position);
      const e = this.renderer.toneMappingExposure;
      this.renderer.toneMappingExposure = e + (target - e) * (1 - Math.exp(-Math.min(dt, 0.1) * 2.5));
    }
    // Pick under the crosshair while walking with the mouse captured, otherwise under the mouse.
    this.hotspots?.update(dt, this._mode === "walk" && this.walker?.locked ? "centre" : "mouse");
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    if (!this.firstFrame) {
      this.firstFrame = true;
      this.events.dispatchEvent(new Event("ready"));
    }
    this.adaptResolution();
  };

  private firstFrame = false;

  /**
   * Keeps the frame rate usable on weaker GPUs: once per second, lower the
   * pixel ratio if under ~40 fps, raise it again when there is headroom. If the
   * frame rate stays poor at the lowest ratio, ambient occlusion is switched off.
   */
  private adaptResolution(): void {
    this.frames++;
    const elapsed = performance.now() - this.sampleStart;
    if (elapsed < 1000) return;
    const fps = (this.frames * 1000) / elapsed;
    this.frames = 0;
    this.sampleStart = performance.now();
    const next =
      fps < 40 ? Math.max(0.75, this.pixelRatio - 0.25) : fps > 57 ? Math.min(this.maxPixelRatio, this.pixelRatio + 0.25) : this.pixelRatio;
    if (next !== this.pixelRatio) {
      this.pixelRatio = next;
      this.renderer.setPixelRatio(next);
      this.composer?.setPixelRatio(next);
      this.resize();
    } else if (this.ao && performance.now() > this.warmUntil && this.pixelRatio <= 0.75 && this.ao.enabled) {
      // AO goes only after several slow seconds in a row at the lowest resolution.
      this.slowSeconds = fps < 20 ? this.slowSeconds + 1 : 0;
      if (this.slowSeconds >= 3) this.ao.enabled = false;
    }
  }

  private resize(): void {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (w === 0 || h === 0) return;
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
    this.camera.aspect = w / h;
    const shift = this.preview?.shift ?? 0;
    if (shift && w / h > 1.2) this.camera.setViewOffset(w, h, -w * shift, 0, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    this.visibility?.disconnect();
    document.removeEventListener("visibilitychange", this.updateLoop);
    this.controls.removeEventListener("start", this.cancelTween);
    this.controls.dispose();
    this.walker?.dispose();
    this.hotspots?.dispose();
    this.ao?.dispose();
    this.composer?.renderTarget1.dispose();
    this.composer?.renderTarget2.dispose();
    this.composer?.dispose();
    this.lighting.dispose();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.InstancedMesh) obj.dispose();
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        for (const m of [obj.material].flat()) materials.add(m);
      }
    });
    for (const m of materials) {
      (m as THREE.MeshStandardMaterial).map?.dispose();
      m.dispose();
    }
    disposeNoiseTexture();
    disposePaintTextures();
    this.scene.clear();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
