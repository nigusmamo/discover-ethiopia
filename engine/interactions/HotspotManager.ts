import * as THREE from "three";
import type { Vec3 } from "../types";

/** Where a hotspot sits in the scene. Its content lives with the site, not here. */
export interface HotspotAnchor {
  id: string;
  title: string;
  position: Vec3;
}

export type PickMode = "mouse" | "centre";

/**
 * Hotspot markers with raycast picking.
 *
 * Markers are camera-facing sprites drawn from a small procedural texture. Each
 * frame the manager picks the marker under the mouse ("mouse", orbit view) or
 * under the crosshair ("centre", first-person) and announces changes as
 * "focus" events; a click on the focused marker announces "open". Both carry
 * the hotspot id in `detail` (null when nothing is focused).
 *
 * The opened hotspot stays highlighted until `clearSelection()` (when its panel
 * closes); visited hotspots switch to a quieter marker. Size changes are eased.
 */
export class HotspotManager extends EventTarget {
  private readonly group = new THREE.Group();
  private readonly sprites: THREE.Sprite[] = [];
  private readonly texture: THREE.CanvasTexture;
  private readonly visitedTexture: THREE.CanvasTexture;
  private readonly raycaster = new THREE.Raycaster();
  private readonly mouse = new THREE.Vector2(9, 9);
  private pointerInside = false;
  private downAt: { x: number; y: number } | null = null;
  private time = 0;
  focused: string | null = null;
  /** The hotspot whose information is open. */
  selected: string | null = null;
  /** Hotspots already opened, shown with a calmer marker. */
  readonly visited = new Set<string>();

  constructor(
    scene: THREE.Scene,
    private readonly camera: THREE.Camera,
    private readonly dom: HTMLElement,
    readonly anchors: HotspotAnchor[],
    private readonly maxDistance = 40,
  ) {
    super();
    this.texture = markerTexture(false);
    this.visitedTexture = markerTexture(true);
    for (const a of anchors) {
      const material = new THREE.SpriteMaterial({ map: this.texture, transparent: true, depthWrite: false, fog: false });
      const sprite = new THREE.Sprite(material);
      sprite.position.set(...a.position);
      sprite.userData.id = a.id;
      sprite.userData.grow = 1;
      sprite.renderOrder = 10;
      this.sprites.push(sprite);
      this.group.add(sprite);
    }
    this.group.name = "hotspots";
    scene.add(this.group);
    this.raycaster.camera = camera;
    dom.addEventListener("pointermove", this.onPointerMove);
    dom.addEventListener("pointerleave", this.onPointerLeave);
    dom.addEventListener("pointerdown", this.onPointerDown);
    // Capture phase: runs before other click handlers (e.g. pointer-lock requests) so it can claim the click.
    dom.addEventListener("click", this.onClick, { capture: true });
  }

  set visible(v: boolean) {
    this.group.visible = v;
  }

  /** Marks a hotspot as opened and tells listeners to show it. */
  open(id: string): void {
    this.visited.add(id);
    this.selected = id;
    const sprite = this.sprites.find((s) => s.userData.id === id);
    if (sprite) (sprite.material as THREE.SpriteMaterial).map = this.visitedTexture;
    this.dispatchEvent(new CustomEvent("open", { detail: id }));
  }

  clearSelection(): void {
    this.selected = null;
  }

  update(dt: number, pick: PickMode | null): void {
    this.time += dt;
    let hit: string | null = null;
    if (pick && this.group.visible && (pick === "centre" || this.pointerInside)) {
      this.raycaster.setFromCamera(pick === "centre" ? new THREE.Vector2(0, 0) : this.mouse, this.camera);
      this.raycaster.far = this.maxDistance;
      const hits = this.raycaster.intersectObjects(this.sprites, false);
      hit = hits.length ? (hits[0].object.userData.id as string) : null;
    }
    if (hit !== this.focused) {
      this.focused = hit;
      this.dom.style.cursor = hit && pick === "mouse" ? "pointer" : "";
      this.dispatchEvent(new CustomEvent("focus", { detail: hit }));
    }
    // Size stays readable at any distance; focused and selected markers grow (eased),
    // unvisited ones breathe gently so they invite a look.
    const camPos = this.camera.getWorldPosition(new THREE.Vector3());
    const ease = 1 - Math.exp(-dt * 12);
    for (const s of this.sprites) {
      const id = s.userData.id as string;
      const active = id === this.focused || id === this.selected;
      const d = camPos.distanceTo(s.position);
      const base = THREE.MathUtils.clamp(d * 0.04, 0.3, 2.0);
      const pulse = this.visited.has(id) || active ? 1 : 1 + 0.05 * Math.sin(this.time * 2.4 + s.position.x);
      s.userData.grow += ((active ? 1.4 : 1) - s.userData.grow) * ease;
      s.scale.setScalar(base * s.userData.grow * pulse);
      (s.material as THREE.SpriteMaterial).opacity = this.visited.has(id) && !active ? 0.75 : 1;
    }
  }

  private readonly onPointerMove = (e: PointerEvent) => {
    const r = this.dom.getBoundingClientRect();
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.pointerInside = true;
  };

  private readonly onPointerLeave = () => {
    this.pointerInside = false;
  };

  private readonly onPointerDown = (e: PointerEvent) => {
    this.downAt = { x: e.clientX, y: e.clientY };
  };

  private readonly onClick = (e: MouseEvent) => {
    // Ignore the end of an orbit drag.
    const moved = this.downAt ? Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y) : 0;
    if (!this.focused || moved > 6 || !this.group.visible) return;
    e.stopImmediatePropagation();
    this.open(this.focused);
  };

  dispose(): void {
    this.dom.removeEventListener("pointermove", this.onPointerMove);
    this.dom.removeEventListener("pointerleave", this.onPointerLeave);
    this.dom.removeEventListener("pointerdown", this.onPointerDown);
    this.dom.removeEventListener("click", this.onClick, { capture: true });
    for (const s of this.sprites) s.material.dispose();
    this.texture.dispose();
    this.visitedTexture.dispose();
    this.group.removeFromParent();
  }
}

/**
 * Marker drawn once on a canvas: a dark disc with a bronze ring and a bright
 * centre; once visited, a muted ring with a small check instead.
 */
function markerTexture(visited: boolean): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d")!;
  const c = size / 2;
  // Soft shadow so the marker reads against bright rock and sky alike.
  const shadow = g.createRadialGradient(c, c + 2, 30, c, c + 2, 62);
  shadow.addColorStop(0, "rgba(0,0,0,0.45)");
  shadow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = shadow;
  g.fillRect(0, 0, size, size);
  g.fillStyle = "rgba(24,21,18,0.88)";
  g.beginPath(); g.arc(c, c, 42, 0, Math.PI * 2); g.fill();
  g.lineWidth = 5;
  g.strokeStyle = visited ? "#9c8b74" : "#d2a868";
  g.beginPath(); g.arc(c, c, 40, 0, Math.PI * 2); g.stroke();
  if (visited) {
    g.lineWidth = 7;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = "#e9dfcf";
    g.beginPath(); g.moveTo(c - 15, c + 1); g.lineTo(c - 4, c + 12); g.lineTo(c + 16, c - 11); g.stroke();
  } else {
    g.fillStyle = "#f5ecdd";
    g.beginPath(); g.arc(c, c, 12, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
