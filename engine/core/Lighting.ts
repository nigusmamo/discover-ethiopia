import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";
import type { SunSettings } from "../types";

/**
 * Daylight rig: physical sky (also used as image-based lighting), one
 * shadow-casting sun, a hemisphere fill tinted by the red ground, and a weak
 * warm bounce light opposite the sun.
 */
export class Lighting {
  readonly sun: THREE.DirectionalLight;
  private readonly sky: Sky;
  private readonly hemi: THREE.HemisphereLight;
  private readonly bounce: THREE.DirectionalLight;
  private readonly envTarget: THREE.WebGLRenderTarget;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, s: SunSettings, shadowMapSize = 4096) {
    const el = THREE.MathUtils.degToRad(s.elevation);
    const az = THREE.MathUtils.degToRad(s.azimuth);
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));

    this.sky = new Sky();
    this.sky.scale.setScalar(1000);
    const u = this.sky.material.uniforms;
    u.turbidity.value = 3;
    u.rayleigh.value = 1.1;
    u.mieCoefficient.value = 0.004;
    u.mieDirectionalG.value = 0.8;
    u.cloudCoverage.value = 0; // the analytic clouds read as smears at this scale
    u.sunPosition.value.copy(dir);

    // Bake the sky into a prefiltered environment map, then show it as the backdrop.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.add(this.sky);
    this.envTarget = pmrem.fromScene(envScene, 0.02);
    pmrem.dispose();
    scene.add(this.sky);
    scene.environment = this.envTarget.texture;
    // The Sky shader's radiance is high; keep image-based fill low so sun shadows read.
    scene.environmentIntensity = 0.14;

    this.hemi = new THREE.HemisphereLight(0xbfd3ee, 0x7a4a3a, 0.5);
    scene.add(this.hemi);

    // Warm bounce from sunlit rock, arriving low from the side opposite the sun.
    // Keeps shaded walls in excavations readable (r15) without flattening sunlit areas.
    const bounceAz = az + Math.PI;
    const bounceEl = THREE.MathUtils.degToRad(18);
    this.bounce = new THREE.DirectionalLight(0xd08a68, s.intensity * 0.23);
    this.bounce.position.set(Math.sin(bounceAz) * Math.cos(bounceEl), Math.sin(bounceEl), -Math.cos(bounceAz) * Math.cos(bounceEl));
    scene.add(this.bounce);

    this.sun = new THREE.DirectionalLight(0xfff1dc, s.intensity);
    const center = new THREE.Vector3(...s.shadowCenter);
    this.sun.position.copy(center).addScaledVector(dir, 80);
    this.sun.target.position.copy(center);
    this.sun.castShadow = true;
    const cam = this.sun.shadow.camera;
    cam.left = cam.bottom = -s.shadowExtent;
    cam.right = cam.top = s.shadowExtent;
    cam.near = 1;
    cam.far = 160;
    this.sun.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    this.sun.shadow.bias = -0.0003;
    this.sun.shadow.normalBias = 0.03;
    this.sun.shadow.radius = 2;
    scene.add(this.sun, this.sun.target);
  }

  dispose(): void {
    this.sun.shadow.dispose();
    this.sky.geometry.dispose();
    this.sky.material.dispose();
    this.envTarget.dispose();
  }
}
