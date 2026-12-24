import * as THREE from "three";
import type { WalkMap } from "./WalkMap";

export interface WalkOptions {
  eyeHeight: number;
  bodyHeight: number;
  radius: number;
  /** Highest ledge the walker steps up onto. */
  maxStep: number;
  /** Deepest drop the walker steps down; anything deeper blocks (no falling into the pit). */
  maxDrop: number;
  walkSpeed: number;
  runSpeed: number;
  /** Radians per pixel of mouse movement. */
  lookSensitivity: number;
}

export const DEFAULT_WALK: WalkOptions = {
  eyeHeight: 1.6,
  bodyHeight: 1.75,
  radius: 0.25,
  maxStep: 0.45,
  maxDrop: 1.0,
  walkSpeed: 1.6,
  runSpeed: 3.6,
  lookSensitivity: 0.0022,
};

/** Move directions tried in order when walking into something (radians from the intended heading). */
const SLIDE_ANGLES = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2];

export interface Spawn {
  x: number;
  z: number;
  /** Heading in radians: 0 looks towards -Z (north), π/2 towards -X (west). */
  yaw: number;
  pitch?: number;
}

/**
 * First-person walking over a WalkMap: pointer-lock mouse-look, WASD/arrow
 * movement, Shift to run, sliding along obstacles, smoothed steps. Emits
 * "lockchange" when the pointer is captured or released.
 */
export class FirstPersonControls extends EventTarget {
  enabled = false;
  private yaw = 0;
  private pitch = 0;
  private feet = 0;
  private targetFeet = 0;
  private readonly position = new THREE.Vector2();
  private readonly keys = new Set<string>();
  private readonly o: WalkOptions;

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    private readonly dom: HTMLElement,
    private readonly map: WalkMap,
    options: Partial<WalkOptions> = {},
  ) {
    super();
    this.o = { ...DEFAULT_WALK, ...options };
    dom.addEventListener("click", this.onClick);
    document.addEventListener("pointerlockchange", this.onLockChange);
    document.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
  }

  get locked(): boolean {
    return document.pointerLockElement === this.dom;
  }

  /** Places the walker on the ground at the spawn point and starts walking. */
  start(spawn: Spawn): void {
    this.position.set(spawn.x, spawn.z);
    this.yaw = spawn.yaw;
    this.pitch = spawn.pitch ?? 0;
    const ground = this.map.supportAt(spawn.x, spawn.z, Infinity) ?? 0;
    this.feet = this.targetFeet = ground;
    this.enabled = true;
    this.applyCamera();
  }

  stop(): void {
    this.enabled = false;
    this.keys.clear();
    if (this.locked) document.exitPointerLock();
  }

  update(dt: number): void {
    if (!this.enabled) return;
    const step = Math.min(dt, 0.1);
    const forward = (this.keys.has("KeyW") || this.keys.has("ArrowUp") ? 1 : 0) - (this.keys.has("KeyS") || this.keys.has("ArrowDown") ? 1 : 0);
    const strafe = (this.keys.has("KeyD") || this.keys.has("ArrowRight") ? 1 : 0) - (this.keys.has("KeyA") || this.keys.has("ArrowLeft") ? 1 : 0);
    if (forward || strafe) {
      const speed = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") ? this.o.runSpeed : this.o.walkSpeed;
      const len = Math.hypot(forward, strafe);
      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      // Forward is -Z rotated by yaw; right is +X rotated by yaw.
      const dx = ((-sin * forward + cos * strafe) / len) * speed * step;
      const dz = ((-cos * forward - sin * strafe) / len) * speed * step;
      // Try the full move; if blocked, slide: rotate the move towards either side
      // (shortened by the cosine) so the walker follows walls at any angle.
      for (const turn of SLIDE_ANGLES) {
        const c = Math.cos(turn), sn = Math.sin(turn);
        if (this.tryMove((dx * c - dz * sn) * c, (dx * sn + dz * c) * c)) break;
      }
    }
    // Ease the body onto the new floor height so steps don't jolt the view.
    this.feet += (this.targetFeet - this.feet) * (1 - Math.exp(-step * 14));
    this.applyCamera();
  }

  private tryMove(dx: number, dz: number): boolean {
    if (dx === 0 && dz === 0) return false;
    const ox = this.position.x, oz = this.position.y;
    const x = ox + dx, z = oz + dz;
    const floor = this.standHeight(x, z, this.targetFeet);
    if (floor === null) return false;
    // Check the body's footprint all round. A blocked point only stops the move if
    // the walker is moving into it or it was clear before: overlaps being left
    // behind (the ledge just stepped off, a wall being slid along) never trap you.
    const len = Math.hypot(dx, dz);
    const reference = Math.max(floor, this.targetFeet);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const cx = Math.cos(a), cz = Math.sin(a);
      const r = this.o.radius;
      if (!this.edgeBlocked(x + cx * r, z + cz * r, floor, reference)) continue;
      const movingInto = (cx * dx + cz * dz) / len > 0.05;
      if (movingInto || !this.edgeBlocked(ox + cx * r, oz + cz * r, this.targetFeet, this.targetFeet)) return false;
    }
    this.position.set(x, z);
    this.targetFeet = floor;
    return true;
  }

  /** An edge point of the body is blocked by a solid at body height, or has nothing safe under it. */
  private edgeBlocked(px: number, pz: number, floor: number, reference: number): boolean {
    if (this.map.obstructed(px, pz, reference, this.o.maxStep, this.o.bodyHeight)) return true;
    const under = this.map.supportAt(px, pz, reference + this.o.maxStep);
    return under === null || floor - under > this.o.maxDrop;
  }

  /** Floor height to stand on at (x, z) coming from `from`, or null if blocked or too deep a drop. */
  private standHeight(x: number, z: number, from: number): number | null {
    const floor = this.map.supportAt(x, z, from + this.o.maxStep);
    if (floor === null || from - floor > this.o.maxDrop) return null;
    if (this.map.obstructed(x, z, floor, this.o.maxStep, this.o.bodyHeight)) return null;
    return floor;
  }

  private applyCamera(): void {
    this.camera.position.set(this.position.x, this.feet + this.o.eyeHeight, this.position.y);
    this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
  }

  private readonly onClick = () => {
    if (this.enabled && !this.locked) this.dom.requestPointerLock();
  };

  private readonly onLockChange = () => {
    if (!this.locked) this.keys.clear();
    this.dispatchEvent(new Event("lockchange"));
  };

  private readonly onMouseMove = (e: MouseEvent) => {
    if (!this.enabled || !this.locked) return;
    this.yaw -= e.movementX * this.o.lookSensitivity;
    this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * this.o.lookSensitivity, -1.45, 1.45);
  };

  private readonly onKeyDown = (e: KeyboardEvent) => {
    if (!this.enabled) return;
    this.keys.add(e.code);
  };

  private readonly onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private readonly onBlur = () => this.keys.clear();

  dispose(): void {
    this.stop();
    this.dom.removeEventListener("click", this.onClick);
    document.removeEventListener("pointerlockchange", this.onLockChange);
    document.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
  }
}
