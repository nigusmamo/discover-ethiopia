import * as THREE from "three";
import { fbm3 } from "../utils/noise";

/**
 * Painted interior surfaces: procedural pigment patterns drawn once onto
 * canvases (no image files), aged with soot, fading and flaking, and shown on
 * a rough, matte material. Geometry using them needs UVs:
 *   u — along the band or across the panel, v — across the band.
 *
 * Patterns are geometric ornament only. Figural painting is never generated.
 */
export type PaintPattern =
  /** Greek-key meander band (arch soffits, friezes). */
  | "meander"
  /** Concentric roundels with rosettes on a green ground (arch soffits). */
  | "roundels"
  /** Ceiling bay: red cross band, roundel rosettes in the quarters, chevron border. */
  | "ceiling-roundels"
  /** Ceiling bay: cross of chevron bands, chequer squares and rosettes. */
  | "ceiling-chevrons"
  /** Capital block: scrolls and leaves in ochre on red. */
  | "capital";

/** Historic pigments, dulled: red ochre, yellow ochre, green earth, lime white, carbon black, indigo grey. */
const P = {
  red: "#8e2f1f",
  ochre: "#b98a3a",
  green: "#4d6a4a",
  white: "#d9cdb2",
  black: "#221a15",
  grey: "#46505a",
  ground: "#6b4434",
};

const SIZE: Record<PaintPattern, [number, number]> = {
  meander: [512, 128],
  roundels: [512, 128],
  "ceiling-roundels": [512, 512],
  "ceiling-chevrons": [512, 512],
  capital: [256, 256],
};

const cache = new Map<PaintPattern, THREE.CanvasTexture>();

export function paintTexture(pattern: PaintPattern): THREE.CanvasTexture {
  const hit = cache.get(pattern);
  if (hit) return hit;
  const [w, h] = SIZE[pattern];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d")!;
  DRAW[pattern](g, w, h);
  age(g, w, h, pattern.length * 7.3);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  cache.set(pattern, t);
  return t;
}

/** Frees the GPU copies; textures re-upload if used again. */
export function disposePaintTextures(): void {
  for (const t of cache.values()) t.dispose();
}

/**
 * Matte painted-plaster material. `indirect` scales sky and fill light, as for
 * the interior stone (see StoneOptions.indirect).
 */
export function createPaintedMaterial(name: string, pattern: PaintPattern, indirect = 1): THREE.MeshStandardMaterial {
  // The tint dulls the pigments to what survives on sooty, centuries-old plaster (m44–m52).
  const material = new THREE.MeshStandardMaterial({ name, map: paintTexture(pattern), color: 0xb5a99d, roughness: 0.93, metalness: 0 });
  scaleIndirectLight(material, indirect);
  return material;
}

/** Multiplies a standard material's indirect lighting by `factor` (chains any existing onBeforeCompile). */
export function scaleIndirectLight(material: THREE.MeshStandardMaterial, factor: number): void {
  if (factor === 1) return;
  const previous = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_end>",
      `#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= ${factor.toFixed(3)};\nreflectedLight.indirectSpecular *= ${factor.toFixed(3)};`,
    );
  };
  const key = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => `${key()}|indirect-${factor.toFixed(3)}`;
}

/* ------------------------------------------------------------------ drawing */

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;

function fillRect(g: CanvasRenderingContext2D, colour: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = colour;
  g.fillRect(x, y, w, h);
}

/** Greek key: one continuous squared spiral per module, in red on ochre, edged in white and black. */
const drawMeander: Draw = (g, w, h) => {
  fillRect(g, P.ochre, 0, 0, w, h);
  const edge = h * 0.1;
  fillRect(g, P.black, 0, 0, w, edge * 0.5);
  fillRect(g, P.white, 0, edge * 0.5, w, edge * 0.5);
  fillRect(g, P.white, 0, h - edge, w, edge * 0.5);
  fillRect(g, P.black, 0, h - edge * 0.5, w, edge * 0.5);
  const top = edge * 1.4, bottom = h - edge * 1.4, s = (bottom - top) / 5;
  g.strokeStyle = P.red;
  g.lineWidth = s * 0.9;
  g.lineJoin = "miter";
  g.lineCap = "butt";
  const period = s * 6;
  g.beginPath();
  for (let x0 = -period; x0 < w + period; x0 += period) {
    // Up, over, down, in, up: the classic key, repeating without breaks.
    g.moveTo(x0, bottom - s / 2);
    g.lineTo(x0 + s * 0.5, bottom - s / 2);
    g.lineTo(x0 + s * 0.5, top + s / 2);
    g.lineTo(x0 + s * 4.5, top + s / 2);
    g.lineTo(x0 + s * 4.5, bottom - s * 2.5);
    g.lineTo(x0 + s * 2.5, bottom - s * 2.5);
    g.lineTo(x0 + s * 2.5, bottom - s * 1.5);
    g.moveTo(x0 + s * 0.5, bottom - s / 2);
    g.lineTo(x0 + period, bottom - s / 2);
  }
  g.stroke();
};

/** One roundel: concentric rings and an eight-petalled rosette. */
function roundel(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, ring: string, petals: string) {
  const rings = [P.black, ring, P.white, ring, P.black];
  rings.forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(cx, cy, r * (1 - i * 0.13), 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = petals;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    g.beginPath();
    g.ellipse(cx + Math.cos(a) * r * 0.26, cy + Math.sin(a) * r * 0.26, r * 0.22, r * 0.08, a, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = P.red;
  g.beginPath();
  g.arc(cx, cy, r * 0.08, 0, Math.PI * 2);
  g.fill();
}

/** Six-pointed star in a circle, as at arch crowns (m44, m52). */
function starMedallion(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.fillStyle = P.grey;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = P.ochre;
  g.lineWidth = r * 0.12;
  for (const rot of [0, Math.PI]) {
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = rot - Math.PI / 2 + (k / 3) * Math.PI * 2;
      const x = cx + Math.cos(a) * r * 0.8, y = cy + Math.sin(a) * r * 0.8;
      if (k === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.stroke();
  }
  roundel(g, cx, cy, r * 0.32, P.red, P.white);
}

const drawRoundels: Draw = (g, w, h) => {
  fillRect(g, P.green, 0, 0, w, h);
  fillRect(g, P.black, 0, 0, w, h * 0.05);
  fillRect(g, P.black, 0, h * 0.95, w, h * 0.05);
  const r = h * 0.38, step = h * 0.92;
  for (let i = 0, x = step / 2; x < w + r; i++, x += step) {
    if (i % 4 === 2) starMedallion(g, x, h / 2, r);
    else roundel(g, x, h / 2, r, i % 2 ? P.ochre : P.white, i % 2 ? P.white : P.ochre);
  }
};

/** Chevron band (white and red zigzags), drawn in a rectangle along its long side. */
function chevrons(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, vertical: boolean) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  fillRect(g, P.red, x, y, w, h);
  g.strokeStyle = P.white;
  g.lineWidth = Math.min(w, h) * 0.14;
  const len = vertical ? h : w, across = vertical ? w : h;
  for (let k = -1; k < len / (across * 0.5) + 1; k++) {
    const t = k * across * 0.5;
    g.beginPath();
    if (vertical) {
      g.moveTo(x, y + t);
      g.lineTo(x + w / 2, y + t - across * 0.35);
      g.lineTo(x + w, y + t);
    } else {
      g.moveTo(x + t, y);
      g.lineTo(x + t - across * 0.35, y + h / 2);
      g.lineTo(x + t, y + h);
    }
    g.stroke();
  }
  g.restore();
}

/** Bay with a red cross band and four roundels (m44, m46, m47). */
const drawCeilingRoundels: Draw = (g, w) => {
  fillRect(g, P.grey, 0, 0, w, w);
  const border = w * 0.06;
  chevrons(g, 0, 0, w, border, false);
  chevrons(g, 0, w - border, w, border, false);
  chevrons(g, 0, 0, border, w, true);
  chevrons(g, w - border, 0, border, w, true);
  const band = w * 0.08;
  fillRect(g, P.white, w / 2 - band * 0.75, border, band * 1.5, w - border * 2);
  fillRect(g, P.white, border, w / 2 - band * 0.75, w - border * 2, band * 1.5);
  fillRect(g, P.red, w / 2 - band / 2, border, band, w - border * 2);
  fillRect(g, P.red, border, w / 2 - band / 2, w - border * 2, band);
  const q = (w - border * 2) / 4;
  for (const [i, j] of [[1, 1], [3, 1], [1, 3], [3, 3]]) {
    roundel(g, border + q * i, border + q * j, q * 0.78, (i + j) % 4 ? P.ochre : P.white, P.white);
  }
};

/** Bay after Simon (1885), pl. 11: cross of chevron bands, chequer squares, rosettes (m59). */
const drawCeilingChevrons: Draw = (g, w) => {
  fillRect(g, P.white, 0, 0, w, w);
  const band = w * 0.24, c0 = (w - band) / 2;
  chevrons(g, c0, 0, band, w, true);
  chevrons(g, 0, c0, w, band, false);
  fillRect(g, P.white, c0, c0, band, band);
  const quarter = c0;
  const chequer = (x: number, y: number) => {
    const n = 7, s = quarter / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) fillRect(g, (i + j) % 2 ? P.green : P.white, x + i * s, y + j * s, s, s);
  };
  chequer(0, 0);
  chequer(c0 + band, c0 + band);
  roundel(g, c0 + band + quarter / 2, quarter / 2, quarter * 0.42, P.green, P.ochre);
  roundel(g, quarter / 2, c0 + band + quarter / 2, quarter * 0.42, P.ochre, P.white);
  g.strokeStyle = P.black;
  g.lineWidth = w * 0.012;
  g.strokeRect(0, 0, w, w);
};

/** Capital: paired scrolls and a leaf, ochre on red, outlined in black (m48, m49). */
const drawCapital: Draw = (g, w, h) => {
  fillRect(g, P.red, 0, 0, w, h);
  g.lineWidth = w * 0.03;
  g.strokeStyle = P.black;
  g.fillStyle = P.ochre;
  for (const side of [-1, 1]) {
    g.beginPath();
    const cx = w / 2 + side * w * 0.24;
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 3.2;
      const r = w * 0.2 * (1 - i / 48);
      const x = cx + side * Math.cos(a) * r, y = h * 0.42 + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  g.beginPath();
  g.moveTo(w / 2, h * 0.92);
  g.quadraticCurveTo(w * 0.3, h * 0.6, w / 2, h * 0.3);
  g.quadraticCurveTo(w * 0.7, h * 0.6, w / 2, h * 0.92);
  g.fill();
  g.stroke();
  fillRect(g, P.green, 0, 0, w, h * 0.07);
  fillRect(g, P.green, 0, h * 0.93, w, h * 0.07);
};

const DRAW: Record<PaintPattern, Draw> = {
  meander: drawMeander,
  roundels: drawRoundels,
  "ceiling-roundels": drawCeilingRoundels,
  "ceiling-chevrons": drawCeilingChevrons,
  capital: drawCapital,
};

/**
 * Centuries of wear: soot darkening, faded pigment, and flaked patches where
 * the stone shows through. Noise is sampled on a coarse grid for speed.
 */
function age(g: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const stone = [92, 58, 44];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / 64, v = y / 64;
      const soot = fbm3(u * 0.8 + seed, v * 0.8, 1.3, 3);
      const flake = fbm3(u * 3.1, v * 3.1 + seed, 7.7, 3);
      const i = (y * w + x) * 4;
      const fade = 0.55 + 0.4 * soot;
      const bare = THREE.MathUtils.smoothstep(flake, 0.6, 0.68);
      for (let c = 0; c < 3; c++) {
        // Faded towards a warm soot brown, not towards black.
        const faded = d[i + c] * fade * 0.85 + [40, 26, 18][c] * (1 - fade);
        d[i + c] = faded + (stone[c] * (0.8 + 0.4 * soot) - faded) * bare;
      }
    }
  }
  g.putImageData(img, 0, 0);
}
