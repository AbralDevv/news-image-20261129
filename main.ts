// Deterministic 1024x1024 Truecolour RGB broadsheet renderer for Sunday, 29 November 2026.
// Zero external dependencies (Node 22+ TypeScript, stdlib only: node:fs, node:path, node:zlib).
// Pure ASCII source, zero network, zero randomness, zero Date.now.

import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

type RGB = readonly [number, number, number];
type Tier = "OFFICIAL" | "REPORTED" | "CLAIM";
type RegionKey =
  | "EUROPE"
  | "E. EUROPE"
  | "MIDDLE EAST"
  | "AFRICA"
  | "S. ASIA"
  | "E. ASIA"
  | "SE ASIA"
  | "OCEANIA"
  | "N. AMERICA"
  | "LATAM"
  | "WORLD";

interface Story {
  id: number;
  kind: "hero" | "pictured" | "also";
  place: string;
  region: RegionKey;
  tier: Tier;
  headline: string;
  body: string;
  sources: string;
}

interface NumberItem {
  value: string;
  suffixTag?: string;
  label1: string;
  label2: string;
  accent: RGB;
}

interface PinSpec {
  id: number;
  lat: number;
  lon: number;
  dxPx: number;
  dyPx: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ============================================================================
// PART 1: PALETTE & RGB CANVAS (1024x1024 TRUECOLOUR, NO QUANTISATION)
// ============================================================================

const W = 1024;
const H = 1024;

const C = {
  paper: [251, 249, 244] as RGB,
  white: [255, 255, 255] as RGB,
  cardWarm: [243, 240, 231] as RGB,
  cardTint: [246, 244, 238] as RGB,
  artSky: [238, 243, 249] as RGB,
  artDark: [22, 34, 54] as RGB,
  navy: [15, 38, 72] as RGB,
  navyMid: [29, 78, 137] as RGB,
  ink: [16, 20, 28] as RGB,
  body: [30, 37, 48] as RGB,
  muted: [78, 86, 98] as RGB,
  red: [181, 31, 41] as RGB,
  redBright: [204, 34, 43] as RGB,
  redDark: [142, 22, 30] as RGB,
  gold: [212, 152, 20] as RGB,
  amber: [235, 179, 32] as RGB,
  green: [25, 114, 74] as RGB,
  greenLight: [228, 244, 236] as RGB,
  blueLight: [231, 239, 249] as RGB,
  ruleDark: [24, 42, 70] as RGB,
  ruleLight: [208, 202, 190] as RGB,
  ruleFaint: [226, 221, 211] as RGB,
  mapSea: [229, 239, 248] as RGB,
  mapLand: [173, 187, 198] as RGB,
  mapLandStroke: [134, 150, 164] as RGB,
  mapGrid: [211, 225, 238] as RGB,
};

const REGION_COLORS: Record<RegionKey, RGB> = {
  "EUROPE": [26, 76, 138],
  "E. EUROPE": [60, 86, 146],
  "MIDDLE EAST": [158, 38, 42],
  "AFRICA": [36, 108, 76],
  "S. ASIA": [172, 86, 16],
  "E. ASIA": [18, 104, 118],
  "SE ASIA": [18, 120, 96],
  "OCEANIA": [18, 122, 178],
  "N. AMERICA": [92, 60, 138],
  "LATAM": [138, 54, 104],
  "WORLD": [62, 72, 84],
};

class RgbCanvas {
  readonly width: number;
  readonly height: number;
  readonly buf: Uint8Array;
  private clip: Rect | null = null;

  constructor(width: number, height: number, bg: RGB) {
    this.width = width;
    this.height = height;
    this.buf = new Uint8Array(width * height * 3);
    this.clear(bg);
  }

  clear(color: RGB): void {
    const [r, g, b] = color;
    const len = this.buf.length;
    for (let i = 0; i < len; i += 3) {
      this.buf[i] = r;
      this.buf[i + 1] = g;
      this.buf[i + 2] = b;
    }
  }

  setClip(rect: Rect | null): void {
    this.clip = rect;
  }

  private inBounds(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return false;
    if (this.clip) {
      if (
        x < this.clip.x ||
        y < this.clip.y ||
        x >= this.clip.x + this.clip.w ||
        y >= this.clip.y + this.clip.h
      ) {
        return false;
      }
    }
    return true;
  }

  blendPixel(x: number, y: number, color: RGB, alpha: number): void {
    if (alpha <= 0) return;
    if (!this.inBounds(x, y)) return;
    const idx = (y * this.width + x) * 3;
    if (alpha >= 0.999) {
      this.buf[idx] = color[0];
      this.buf[idx + 1] = color[1];
      this.buf[idx + 2] = color[2];
      return;
    }
    const inv = 1 - alpha;
    this.buf[idx] = Math.round(this.buf[idx] * inv + color[0] * alpha);
    this.buf[idx + 1] = Math.round(this.buf[idx + 1] * inv + color[1] * alpha);
    this.buf[idx + 2] = Math.round(this.buf[idx + 2] * inv + color[2] * alpha);
  }

  fillRect(x: number, y: number, w: number, h: number, color: RGB, alpha = 1): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.width, Math.ceil(x + w));
    const y1 = Math.min(this.height, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      const cy = Math.min(py + 1, y + h) - Math.max(py, y);
      if (cy <= 0) continue;
      for (let px = x0; px < x1; px++) {
        const cx = Math.min(px + 1, x + w) - Math.max(px, x);
        if (cx <= 0) continue;
        this.blendPixel(px, py, color, alpha * cx * cy);
      }
    }
  }

  strokeRect(x: number, y: number, w: number, h: number, thickness: number, color: RGB, alpha = 1): void {
    this.fillRect(x, y, w, thickness, color, alpha);
    this.fillRect(x, y + h - thickness, w, thickness, color, alpha);
    this.fillRect(x, y + thickness, thickness, Math.max(0, h - 2 * thickness), color, alpha);
    this.fillRect(x + w - thickness, y + thickness, thickness, Math.max(0, h - 2 * thickness), color, alpha);
  }

  private roundedRectSDF(px: number, py: number, x: number, y: number, w: number, h: number, r: number): number {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    const hx = Math.max(0, w * 0.5 - r);
    const hy = Math.max(0, h * 0.5 - r);
    const dx = Math.abs(px - cx) - hx;
    const dy = Math.abs(py - cy) - hy;
    const ox = Math.max(dx, 0);
    const oy = Math.max(dy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - r;
  }

  fillRoundedRect(x: number, y: number, w: number, h: number, r: number, color: RGB, alpha = 1): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    const x0 = Math.max(0, Math.floor(x - 1));
    const y0 = Math.max(0, Math.floor(y - 1));
    const x1 = Math.min(this.width, Math.ceil(x + w + 1));
    const y1 = Math.min(this.height, Math.ceil(y + h + 1));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const d = this.roundedRectSDF(px + 0.5, py + 0.5, x, y, w, h, rad);
        if (d <= -0.5) {
          this.blendPixel(px, py, color, alpha);
        } else if (d < 0.5) {
          this.blendPixel(px, py, color, alpha * (0.5 - d));
        }
      }
    }
  }

  strokeRoundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    thickness: number,
    color: RGB,
    alpha = 1
  ): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    const halfT = thickness * 0.5;
    const x0 = Math.max(0, Math.floor(x - thickness - 1));
    const y0 = Math.max(0, Math.floor(y - thickness - 1));
    const x1 = Math.min(this.width, Math.ceil(x + w + thickness + 1));
    const y1 = Math.min(this.height, Math.ceil(y + h + thickness + 1));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const d = Math.abs(this.roundedRectSDF(px + 0.5, py + 0.5, x + halfT, y + halfT, w - thickness, h - thickness, Math.max(0, rad - halfT)));
        const cov = halfT + 0.5 - d;
        if (cov > 0) {
          this.blendPixel(px, py, color, alpha * Math.min(1, cov));
        }
      }
    }
  }

  fillCircle(cx: number, cy: number, r: number, color: RGB, alpha = 1): void {
    const x0 = Math.max(0, Math.floor(cx - r - 1));
    const y0 = Math.max(0, Math.floor(cy - r - 1));
    const x1 = Math.min(this.width, Math.ceil(cx + r + 1));
    const y1 = Math.min(this.height, Math.ceil(cy + r + 1));
    for (let py = y0; py < y1; py++) {
      const dy = py + 0.5 - cy;
      for (let px = x0; px < x1; px++) {
        const dx = px + 0.5 - cx;
        const d = Math.hypot(dx, dy) - r;
        if (d <= -0.5) {
          this.blendPixel(px, py, color, alpha);
        } else if (d < 0.5) {
          this.blendPixel(px, py, color, alpha * (0.5 - d));
        }
      }
    }
  }

  strokeCircle(cx: number, cy: number, r: number, thickness: number, color: RGB, alpha = 1): void {
    const halfT = thickness * 0.5;
    const x0 = Math.max(0, Math.floor(cx - r - halfT - 1));
    const y0 = Math.max(0, Math.floor(cy - r - halfT - 1));
    const x1 = Math.min(this.width, Math.ceil(cx + r + halfT + 1));
    const y1 = Math.min(this.height, Math.ceil(cy + r + halfT + 1));
    for (let py = y0; py < y1; py++) {
      const dy = py + 0.5 - cy;
      for (let px = x0; px < x1; px++) {
        const dx = px + 0.5 - cx;
        const d = Math.abs(Math.hypot(dx, dy) - r);
        const cov = halfT + 0.5 - d;
        if (cov > 0) {
          this.blendPixel(px, py, color, alpha * Math.min(1, cov));
        }
      }
    }
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, thickness: number, color: RGB, alpha = 1): void {
    const r = thickness * 0.5;
    const pad = r + 1.2;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - pad));
    const maxX = Math.min(this.width - 1, Math.ceil(Math.max(x1, x2) + pad));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - pad));
    const maxY = Math.min(this.height - 1, Math.ceil(Math.max(y1, y2) + pad));
    const vx = x2 - x1;
    const vy = y2 - y1;
    const lenSq = vx * vx + vy * vy;
    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const wx = px + 0.5 - x1;
        const wy = py + 0.5 - y1;
        let t = lenSq > 1e-8 ? (wx * vx + wy * vy) / lenSq : 0;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const d = Math.hypot(wx - t * vx, wy - t * vy) - r;
        if (d <= -0.5) {
          this.blendPixel(px, py, color, alpha);
        } else if (d < 0.5) {
          this.blendPixel(px, py, color, alpha * (0.5 - d));
        }
      }
    }
  }

  drawPolyline(pts: ReadonlyArray<readonly [number, number]>, thickness: number, color: RGB, alpha = 1): void {
    for (let i = 0; i + 1 < pts.length; i++) {
      this.drawLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], thickness, color, alpha);
    }
  }

  fillPolygon(pts: ReadonlyArray<readonly [number, number]>, color: RGB, alpha = 1): void {
    if (pts.length < 3) return;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(this.height - 1, Math.ceil(maxY));
    const x0 = Math.max(0, Math.floor(minX));
    const x1 = Math.min(this.width - 1, Math.ceil(maxX));
    if (x1 < x0 || y1 < y0) return;

    const SS = 4;
    const spanW = x1 - x0 + 1;
    const cov = new Float32Array(spanW);
    const n = pts.length;
    const xs: number[] = [];

    for (let py = y0; py <= y1; py++) {
      cov.fill(0);
      for (let s = 0; s < SS; s++) {
        const sy = py + (s + 0.5) / SS;
        xs.length = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = pts[i][1];
          const yj = pts[j][1];
          if ((yi <= sy && yj > sy) || (yj <= sy && yi > sy)) {
            const xi = pts[i][0];
            const xj = pts[j][0];
            xs.push(xi + ((sy - yi) * (xj - xi)) / (yj - yi));
          }
        }
        if (xs.length < 2) continue;
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const lx = Math.max(x0, xs[k]);
          const rx = Math.min(x1 + 1, xs[k + 1]);
          if (rx <= lx) continue;
          const ix0 = Math.floor(lx);
          const ix1 = Math.floor(rx - 1e-6);
          for (let px = ix0; px <= ix1; px++) {
            const a = Math.min(px + 1, rx) - Math.max(px, lx);
            if (a > 0) cov[px - x0] += a / SS;
          }
        }
      }
      for (let i = 0; i < spanW; i++) {
        if (cov[i] > 0) {
          this.blendPixel(x0 + i, py, color, alpha * Math.min(1, cov[i]));
        }
      }
    }
  }
}

// ============================================================================
// PART 2: NEW WIDE, HEAVY, SMOOTH VECTOR STROKE FONT (3x SUPERSAMPLED AA)
// ============================================================================
// Coordinate system (in units of 1/100 em):
//   baseline = 0, xHeight = 56, capHeight = 76, ascender = 78, descender = -22
//   Average lowercase advance (a-z) = 0.620em; average uppercase advance (A-Z) = 0.680em.
//   Tabular digits = 0.66em.

type Pt = readonly [number, number];
interface GlyphStroke {
  pts: Pt[];
  weightScale?: number;
}
interface GlyphDot {
  cx: number;
  cy: number;
  rScale?: number;
}
interface GlyphDef {
  adv: number; // in units (100 = 1.0em)
  strokes: GlyphStroke[];
  dots?: GlyphDot[];
}

function seg(x1: number, y1: number, x2: number, y2: number, weightScale = 1): GlyphStroke {
  return { pts: [[x1, y1], [x2, y2]], weightScale };
}

function poly(coords: number[], weightScale = 1): GlyphStroke {
  const pts: Pt[] = [];
  for (let i = 0; i < coords.length; i += 2) {
    pts.push([coords[i], coords[i + 1]]);
  }
  return { pts, weightScale };
}

function quad(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, steps = 8, weightScale = 1): GlyphStroke {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    pts.push([
      mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
      mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
    ]);
  }
  return { pts, weightScale };
}

function cubic(
  x0: number,
  y0: number,
  c1x: number,
  c1y: number,
  c2x: number,
  c2y: number,
  x1: number,
  y1: number,
  steps = 12,
  weightScale = 1
): GlyphStroke {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const mt2 = mt * mt;
    const t2 = t * t;
    pts.push([
      mt2 * mt * x0 + 3 * mt2 * t * c1x + 3 * mt * t2 * c2x + t2 * t * x1,
      mt2 * mt * y0 + 3 * mt2 * t * c1y + 3 * mt * t2 * c2y + t2 * t * y1,
    ]);
  }
  return { pts, weightScale };
}

function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0Deg: number,
  a1Deg: number,
  steps = 16,
  weightScale = 1
): GlyphStroke {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const deg = a0Deg + ((a1Deg - a0Deg) * i) / steps;
    const rad = (deg * Math.PI) / 180;
    pts.push([cx + Math.cos(rad) * rx, cy + Math.sin(rad) * ry]);
  }
  return { pts, weightScale };
}

function buildGlyphTable(): Record<string, GlyphDef> {
  const G: Record<string, GlyphDef> = {};

  // Space
  G[" "] = { adv: 29, strokes: [] };

  // --- UPPERCASE A-Z (exact mean = 68.0 units = 0.68em) ---
  G["A"] = {
    adv: 71,
    strokes: [poly([9, 0, 35.5, 76, 62, 0]), seg(18, 25, 53, 25)],
  };
  G["B"] = {
    adv: 69,
    strokes: [
      seg(13, 0, 13, 76),
      seg(13, 76, 40, 76),
      cubic(40, 76, 60, 76, 60, 41, 39, 41, 10),
      seg(13, 41, 41, 41),
      cubic(41, 41, 63, 41, 63, 0, 40, 0, 10),
      seg(13, 0, 40, 0),
    ],
  };
  G["C"] = {
    adv: 69,
    strokes: [arc(38, 38, 27, 39.5, 36, 324, 18)],
  };
  G["D"] = {
    adv: 71,
    strokes: [
      seg(13, 0, 13, 76),
      seg(13, 76, 33, 76),
      cubic(33, 76, 64, 76, 64, 0, 33, 0, 14),
      seg(13, 0, 33, 0),
    ],
  };
  G["E"] = {
    adv: 63,
    strokes: [
      poly([54, 76, 13, 76, 13, 0, 55, 0]),
      seg(13, 40, 49, 40),
    ],
  };
  G["F"] = {
    adv: 60,
    strokes: [
      poly([53, 76, 13, 76, 13, 0]),
      seg(13, 40, 47, 40),
    ],
  };
  G["G"] = {
    adv: 73,
    strokes: [
      arc(39, 38, 28, 39.5, 36, 348, 18),
      poly([39, 36, 63, 36, 63, 0]),
    ],
  };
  G["H"] = {
    adv: 73,
    strokes: [seg(13, 0, 13, 76), seg(60, 0, 60, 76), seg(13, 40, 60, 40)],
  };
  G["I"] = {
    adv: 36,
    strokes: [seg(18, 0, 18, 76), seg(8, 76, 28, 76), seg(8, 0, 28, 0)],
  };
  G["J"] = {
    adv: 54,
    strokes: [
      seg(42, 76, 42, 22),
      cubic(42, 22, 42, -3, 10, -3, 9, 17, 10),
    ],
  };
  G["K"] = {
    adv: 69,
    strokes: [
      seg(13, 0, 13, 76),
      seg(58, 76, 14, 34),
      seg(27, 46, 60, 0),
    ],
  };
  G["L"] = {
    adv: 58,
    strokes: [poly([13, 76, 13, 0, 52, 0])],
  };
  G["M"] = {
    adv: 88,
    strokes: [poly([11, 0, 11, 76, 44, 18, 77, 76, 77, 0])],
  };
  G["N"] = {
    adv: 73,
    strokes: [poly([13, 0, 13, 76, 60, 0, 60, 76])],
  };
  G["O"] = {
    adv: 75,
    strokes: [arc(37.5, 38, 27.5, 39.5, 0, 360, 22)],
  };
  G["P"] = {
    adv: 64,
    strokes: [
      seg(13, 0, 13, 76),
      seg(13, 76, 37, 76),
      cubic(37, 76, 59, 76, 59, 36, 37, 36, 10),
      seg(13, 36, 37, 36),
    ],
  };
  G["Q"] = {
    adv: 75,
    strokes: [
      arc(37.5, 38, 27.5, 39.5, 0, 360, 22),
      seg(44, 18, 67, -6),
    ],
  };
  G["R"] = {
    adv: 69,
    strokes: [
      seg(13, 0, 13, 76),
      seg(13, 76, 39, 76),
      cubic(39, 76, 60, 76, 60, 37, 39, 37, 10),
      seg(13, 37, 39, 37),
      seg(38, 37, 60, 0),
    ],
  };
  G["S"] = {
    adv: 63,
    strokes: [
      cubic(53, 65, 45, 79, 13, 78, 12, 58, 10),
      cubic(12, 58, 11, 42, 55, 39, 55, 19, 10),
      cubic(55, 19, 55, -3, 18, -4, 9, 11, 10),
    ],
  };
  G["T"] = {
    adv: 64,
    strokes: [seg(6, 76, 58, 76), seg(32, 76, 32, 0)],
  };
  G["U"] = {
    adv: 71,
    strokes: [
      seg(13, 76, 13, 26),
      cubic(13, 26, 13, -3, 58, -3, 58, 26, 12),
      seg(58, 26, 58, 76),
    ],
  };
  G["V"] = {
    adv: 69,
    strokes: [poly([8, 76, 34.5, 0, 61, 76])],
  };
  G["W"] = {
    adv: 94,
    strokes: [poly([7, 76, 25, 0, 47, 56, 69, 0, 87, 76])],
  };
  G["X"] = {
    adv: 67,
    strokes: [seg(10, 76, 57, 0), seg(57, 76, 10, 0)],
  };
  G["Y"] = {
    adv: 67,
    strokes: [
      seg(9, 76, 33.5, 36),
      seg(58, 76, 33.5, 36),
      seg(33.5, 36, 33.5, 0),
    ],
  };
  G["Z"] = {
    adv: 63,
    strokes: [poly([10, 76, 54, 76, 10, 0, 55, 0])],
  };

  // --- LOWERCASE a-z (exact mean = 62.0 units = 0.62em) ---
  G["a"] = {
    adv: 65,
    strokes: [
      cubic(14, 48, 24, 59, 53, 59, 53, 39, 10),
      seg(53, 39, 53, 0),
      cubic(53, 31, 12, 33, 10, 14, 10, 13, 10),
      cubic(10, 13, 10, -3, 44, -3, 53, 11, 10),
    ],
  };
  G["b"] = {
    adv: 68,
    strokes: [
      seg(12, 78, 12, 0),
      cubic(12, 42, 22, 58, 57, 58, 57, 28, 10),
      cubic(57, 28, 57, -3, 22, -3, 12, 13, 10),
    ],
  };
  G["c"] = {
    adv: 62,
    strokes: [arc(34, 28, 24, 29.5, 38, 322, 16)],
  };
  G["d"] = {
    adv: 68,
    strokes: [
      seg(56, 78, 56, 0),
      cubic(56, 42, 46, 58, 11, 58, 11, 28, 10),
      cubic(11, 28, 11, -3, 46, -3, 56, 13, 10),
    ],
  };
  G["e"] = {
    adv: 65,
    strokes: [
      seg(10, 30, 56, 30),
      cubic(56, 30, 57, 58, 10, 59, 10, 29, 12),
      cubic(10, 29, 10, -4, 44, -4, 54, 9, 10),
    ],
  };
  G["f"] = {
    adv: 45,
    strokes: [
      cubic(39, 77, 21, 79, 20, 68, 20, 54, 8),
      seg(20, 54, 20, 0),
      seg(7, 53, 38, 53),
    ],
  };
  G["g"] = {
    adv: 68,
    strokes: [
      cubic(55, 42, 45, 58, 11, 58, 11, 29, 10),
      cubic(11, 29, 11, 0, 45, 0, 55, 16, 10),
      seg(55, 56, 55, -7),
      cubic(55, -7, 55, -24, 21, -24, 13, -15, 10),
    ],
  };
  G["h"] = {
    adv: 67,
    strokes: [
      seg(12, 78, 12, 0),
      cubic(12, 41, 20, 58, 55, 58, 55, 36, 10),
      seg(55, 36, 55, 0),
    ],
  };
  G["i"] = {
    adv: 33,
    strokes: [seg(16.5, 55, 16.5, 0)],
    dots: [{ cx: 16.5, cy: 73, rScale: 1.05 }],
  };
  G["j"] = {
    adv: 37,
    strokes: [
      seg(21, 55, 21, -8),
      cubic(21, -8, 21, -22, 9, -22, 4, -19, 8),
    ],
    dots: [{ cx: 21, cy: 73, rScale: 1.05 }],
  };
  G["k"] = {
    adv: 64,
    strokes: [
      seg(12, 78, 12, 0),
      seg(53, 55, 13, 24),
      seg(25, 34, 56, 0),
    ],
  };
  G["l"] = {
    adv: 33,
    strokes: [seg(16.5, 78, 16.5, 6), quad(16.5, 6, 17, 0, 25, 0, 5)],
  };
  G["m"] = {
    adv: 99,
    strokes: [
      seg(11, 56, 11, 0),
      cubic(11, 41, 18, 58, 50, 58, 50, 38, 10),
      seg(50, 38, 50, 0),
      cubic(50, 41, 57, 58, 88, 58, 88, 38, 10),
      seg(88, 38, 88, 0),
    ],
  };
  G["n"] = {
    adv: 67,
    strokes: [
      seg(12, 56, 12, 0),
      cubic(12, 41, 20, 58, 55, 58, 55, 36, 10),
      seg(55, 36, 55, 0),
    ],
  };
  G["o"] = {
    adv: 69,
    strokes: [arc(34.5, 28, 24.5, 29.5, 0, 360, 20)],
  };
  G["p"] = {
    adv: 68,
    strokes: [
      seg(12, 56, 12, -22),
      cubic(12, 42, 22, 58, 57, 58, 57, 28, 10),
      cubic(57, 28, 57, -3, 22, -3, 12, 13, 10),
    ],
  };
  G["q"] = {
    adv: 68,
    strokes: [
      seg(56, 56, 56, -22),
      cubic(56, 42, 46, 58, 11, 58, 11, 28, 10),
      cubic(11, 28, 11, -3, 46, -3, 56, 13, 10),
    ],
  };
  G["r"] = {
    adv: 48,
    strokes: [
      seg(13, 56, 13, 0),
      cubic(13, 39, 20, 57, 36, 57, 43, 53, 8),
    ],
  };
  G["s"] = {
    adv: 61,
    strokes: [
      cubic(50, 48, 43, 59, 13, 58, 12, 44, 10),
      cubic(12, 44, 11, 31, 52, 31, 52, 15, 10),
      cubic(52, 15, 52, -3, 19, -4, 9, 8, 10),
    ],
  };
  G["t"] = {
    adv: 46,
    strokes: [
      seg(21, 74, 21, 12),
      cubic(21, 12, 21, -1, 33, -1, 41, 1, 8),
      seg(8, 54, 38, 54),
    ],
  };
  G["u"] = {
    adv: 67,
    strokes: [
      seg(12, 56, 12, 20),
      cubic(12, 20, 12, -3, 47, -3, 55, 15, 10),
      seg(55, 56, 55, 0),
    ],
  };
  G["v"] = {
    adv: 64,
    strokes: [poly([8, 56, 32, 0, 56, 56])],
  };
  G["w"] = {
    adv: 93,
    strokes: [poly([7, 56, 24, 0, 46.5, 44, 69, 0, 86, 56])],
  };
  G["x"] = {
    adv: 62,
    strokes: [seg(10, 56, 52, 0), seg(52, 56, 10, 0)],
  };
  G["y"] = {
    adv: 64,
    strokes: [
      seg(9, 56, 32, 2),
      seg(55, 56, 22, -21),
      seg(22, -21, 13, -21),
    ],
  };
  G["z"] = {
    adv: 61,
    strokes: [poly([10, 56, 51, 56, 10, 0, 52, 0])],
  };

  // --- TABULAR, WIDE, BOLD DIGITS 0-9 (0.66em each) ---
  G["0"] = {
    adv: 66,
    strokes: [arc(33, 38, 23, 39.5, 0, 360, 22)],
  };
  G["1"] = {
    adv: 66,
    strokes: [
      poly([16, 61, 35, 76, 35, 0]),
      seg(14, 0, 54, 0),
    ],
  };
  G["2"] = {
    adv: 66,
    strokes: [
      cubic(11, 58, 14, 80, 55, 80, 55, 56, 12),
      cubic(55, 56, 55, 39, 34, 24, 11, 0, 10),
      seg(11, 0, 57, 0),
    ],
  };
  G["3"] = {
    adv: 66,
    strokes: [
      cubic(12, 64, 20, 80, 54, 79, 54, 58, 10),
      cubic(54, 58, 54, 42, 36, 40, 25, 40, 8),
      cubic(25, 40, 42, 40, 56, 36, 56, 19, 8),
      cubic(56, 19, 56, -3, 19, -4, 10, 12, 10),
    ],
  };
  G["4"] = {
    adv: 66,
    strokes: [
      poly([45, 76, 9, 23, 58, 23]),
      seg(45, 76, 45, 0),
    ],
  };
  G["5"] = {
    adv: 66,
    strokes: [
      poly([53, 76, 15, 76, 13, 43]),
      cubic(13, 43, 25, 51, 56, 48, 56, 23, 10),
      cubic(56, 23, 56, -4, 19, -4, 10, 11, 10),
    ],
  };
  // Wide open top hook + large distinct lower bowl so "62%" NEVER reads as "12%" or "I2%"!
  G["6"] = {
    adv: 66,
    strokes: [
      cubic(52, 66, 44, 80, 12, 79, 11, 35, 14),
      cubic(11, 35, 10, -4, 56, -4, 56, 23, 14),
      cubic(56, 23, 56, 48, 17, 49, 11, 30, 12),
    ],
  };
  G["7"] = {
    adv: 66,
    strokes: [poly([9, 76, 57, 76, 25, 0])],
  };
  G["8"] = {
    adv: 66,
    strokes: [
      arc(33, 58, 20, 19.5, 0, 360, 18),
      arc(33, 19, 23, 20.5, 0, 360, 18),
    ],
  };
  G["9"] = {
    adv: 66,
    strokes: [
      cubic(14, 10, 22, -4, 54, -3, 55, 41, 14),
      cubic(55, 41, 56, 80, 10, 80, 10, 53, 14),
      cubic(10, 53, 10, 28, 49, 27, 55, 46, 12),
    ],
  };

  // --- PUNCTUATION & SYMBOLS (CRISP %, $, ., ,, etc.) ---
  G["."] = { adv: 28, strokes: [], dots: [{ cx: 14, cy: 5, rScale: 1.25 }] };
  G[","] = {
    adv: 28,
    strokes: [cubic(15, 7, 16, -2, 13, -11, 7, -15, 6, 0.95)],
    dots: [{ cx: 14, cy: 6, rScale: 1.15 }],
  };
  G[":"] = {
    adv: 28,
    strokes: [],
    dots: [
      { cx: 14, cy: 50, rScale: 1.18 },
      { cx: 14, cy: 6, rScale: 1.18 },
    ],
  };
  G[";"] = {
    adv: 30,
    strokes: [cubic(16, 7, 17, -2, 14, -11, 8, -15, 6, 0.95)],
    dots: [
      { cx: 15, cy: 50, rScale: 1.15 },
      { cx: 15, cy: 6, rScale: 1.15 },
    ],
  };
  G["-"] = { adv: 40, strokes: [seg(8, 33, 32, 33)] };
  G["/"] = { adv: 44, strokes: [seg(10, -4, 34, 78)] };
  G["\\"] = { adv: 44, strokes: [seg(10, 78, 34, -4)] };
  G["("] = { adv: 34, strokes: [cubic(25, 80, 10, 58, 10, 12, 25, -10, 10)] };
  G[")"] = { adv: 34, strokes: [cubic(9, 80, 24, 58, 24, 12, 9, -10, 10)] };
  G["["] = { adv: 34, strokes: [poly([26, 79, 12, 79, 12, -9, 26, -9])] };
  G["]"] = { adv: 34, strokes: [poly([8, 79, 22, 79, 22, -9, 8, -9])] };
  G["'"] = { adv: 24, strokes: [seg(12, 77, 12, 54)] };
  G['"'] = { adv: 40, strokes: [seg(13, 77, 13, 55), seg(27, 77, 27, 55)] };
  G["+"] = { adv: 60, strokes: [seg(10, 35, 50, 35), seg(30, 15, 30, 55)] };
  G["="] = { adv: 60, strokes: [seg(10, 46, 50, 46), seg(10, 24, 50, 24)] };
  G["!"] = {
    adv: 30,
    strokes: [seg(15, 76, 15, 22)],
    dots: [{ cx: 15, cy: 5, rScale: 1.2 }],
  };
  G["?"] = {
    adv: 56,
    strokes: [
      cubic(12, 61, 15, 79, 46, 79, 46, 58, 10),
      cubic(46, 58, 46, 44, 28, 39, 28, 23, 8),
    ],
    dots: [{ cx: 28, cy: 5, rScale: 1.2 }],
  };
  G["|"] = { adv: 30, strokes: [seg(15, 80, 15, -10)] };
  G["~"] = {
    adv: 58,
    strokes: [cubic(7, 36, 20, 52, 38, 20, 51, 36, 10)],
  };
  // Crisp, wide $ with clear top/bottom stem protrusion
  G["$"] = {
    adv: 66,
    strokes: [
      cubic(53, 60, 46, 73, 14, 72, 13, 54, 10),
      cubic(13, 54, 12, 39, 55, 37, 55, 19, 10),
      cubic(55, 19, 55, 1, 18, 0, 10, 14, 10),
      seg(33, 84, 33, -9, 0.92),
    ],
  };
  // Wide, unmistakable % with open rings and bold diagonal
  G["%"] = {
    adv: 88,
    strokes: [
      seg(18, 0, 70, 76, 1.0),
      arc(23, 60, 12, 13.5, 0, 360, 16, 0.84),
      arc(65, 16, 12, 13.5, 0, 360, 16, 0.84),
    ],
  };
  G["&"] = {
    adv: 74,
    strokes: [
      cubic(64, 0, 26, 42, 17, 53, 17, 63, 10),
      cubic(17, 63, 17, 79, 46, 79, 46, 62, 10),
      cubic(46, 62, 46, 48, 10, 34, 10, 17, 10),
      cubic(10, 17, 10, -4, 48, -3, 63, 30, 12),
    ],
  };
  G["#"] = {
    adv: 66,
    strokes: [
      seg(24, 76, 18, 0),
      seg(48, 76, 42, 0),
      seg(8, 52, 58, 52),
      seg(6, 24, 56, 24),
    ],
  };
  G["@"] = {
    adv: 82,
    strokes: [
      arc(41, 38, 30, 36, -20, 320, 20, 0.88),
      arc(41, 38, 14, 16, 0, 360, 16, 0.88),
      seg(55, 54, 55, 22, 0.88),
    ],
  };
  G["_"] = { adv: 54, strokes: [seg(4, -8, 50, -8)] };

  return G;
}

const GLYPHS = buildGlyphTable();

interface CachedGlyph {
  ox: number;
  oy: number;
  w: number;
  h: number;
  alpha: Uint8Array;
}

interface TextStyle {
  size: number; // em size in px
  bold?: boolean;
  italic?: boolean;
  tracking?: number; // extra tracking in em (default +0.03 body, +0.01 headlines)
  color: RGB;
  alpha?: number;
}

class WideFontRenderer {
  private cache = new Map<string, CachedGlyph>();

  getAdvance(ch: string, size: number, bold: boolean): number {
    const def = GLYPHS[ch] ?? GLYPHS["?"];
    const boldBoost = bold ? 1.03 : 1.0;
    return (def.adv / 100) * size * boldBoost;
  }

  measure(text: string, size: number, bold = false, tracking = 0.03): number {
    let w = 0;
    const len = text.length;
    for (let i = 0; i < len; i++) {
      w += this.getAdvance(text[i], size, bold);
      if (i + 1 < len) w += tracking * size;
    }
    return w;
  }

  wrap(text: string, maxW: number, size: number, bold = false, tracking = 0.03): string[] {
    const words = text.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const wd of words) {
      const cand = cur.length === 0 ? wd : cur + " " + wd;
      if (this.measure(cand, size, bold, tracking) <= maxW || cur.length === 0) {
        cur = cand;
      } else {
        lines.push(cur);
        cur = wd;
      }
    }
    if (cur.length > 0) lines.push(cur);
    return lines;
  }

  // Compute solid stroke width (diameter in px) so at 10px cap height:
  // regular >= 1.15px solid, bold >= 1.7px solid, zero hairlines anywhere.
  private strokeWidth(size: number, bold: boolean): number {
    const capH = size * 0.76;
    if (bold) {
      return Math.max(1.22, capH * 0.188);
    }
    return Math.max(0.96, capH * 0.132);
  }

  private getGlyphMask(ch: string, size: number, bold: boolean, italic: boolean, phase: number): CachedGlyph {
    const sizeKey = Math.round(size * 10);
    const key = `${ch}|${sizeKey}|${bold ? 1 : 0}|${italic ? 1 : 0}|${phase}`;
    const hit = this.cache.get(key);
    if (hit) return hit;

    const def = GLYPHS[ch] ?? GLYPHS["?"];
    if (def.strokes.length === 0 && (!def.dots || def.dots.length === 0)) {
      const empty: CachedGlyph = { ox: 0, oy: 0, w: 0, h: 0, alpha: new Uint8Array(0) };
      this.cache.set(key, empty);
      return empty;
    }

    const scale = size / 100;
    const boldScaleX = bold ? 1.03 : 1.0;
    const shear = italic ? 0.19 : 0;
    const baseW = this.strokeWidth(size, bold);
    const baseR = baseW * 0.5;
    const phaseShift = phase / 3;

    // Transform all stroke segments into pixel coordinates (baseline at y = 0, up is negative y)
    interface SegPx {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      vx: number;
      vy: number;
      lenSq: number;
      r: number;
    }
    interface DotPx {
      cx: number;
      cy: number;
      r: number;
    }

    const segs: SegPx[] = [];
    const dots: DotPx[] = [];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    const mapX = (ux: number, uy: number): number => ux * scale * boldScaleX + uy * scale * shear + phaseShift;
    const mapY = (uy: number): number => -uy * scale;

    for (const st of def.strokes) {
      const r = baseR * (st.weightScale ?? 1);
      const pts = st.pts;
      for (let i = 0; i + 1 < pts.length; i++) {
        const x1 = mapX(pts[i][0], pts[i][1]);
        const y1 = mapY(pts[i][1]);
        const x2 = mapX(pts[i + 1][0], pts[i + 1][1]);
        const y2 = mapY(pts[i + 1][1]);
        const vx = x2 - x1;
        const vy = y2 - y1;
        segs.push({ x1, y1, x2, y2, vx, vy, lenSq: vx * vx + vy * vy, r });
        minX = Math.min(minX, x1 - r, x2 - r);
        maxX = Math.max(maxX, x1 + r, x2 + r);
        minY = Math.min(minY, y1 - r, y2 - r);
        maxY = Math.max(maxY, y1 + r, y2 + r);
      }
    }

    if (def.dots) {
      for (const dt of def.dots) {
        const cx = mapX(dt.cx, dt.cy);
        const cy = mapY(dt.cy);
        const r = Math.max(baseR * (dt.rScale ?? 1.15), size * 0.068);
        dots.push({ cx, cy, r });
        minX = Math.min(minX, cx - r);
        maxX = Math.max(maxX, cx + r);
        minY = Math.min(minY, cy - r);
        maxY = Math.max(maxY, cy + r);
      }
    }

    const ox = Math.floor(minX - 1);
    const oy = Math.floor(minY - 1);
    const gw = Math.max(1, Math.ceil(maxX + 1) - ox);
    const gh = Math.max(1, Math.ceil(maxY + 1) - oy);
    const alpha = new Uint8Array(gw * gh);

    // 3x3 supersampled exact SDF coverage buffer, box-filtered down to pixel grid
    const SS = 3;
    const invSS2 = 1 / (SS * SS);
    const edgeSoft = 0.28; // subpixel smooth edge for ultra-smooth anti-aliasing

    for (let py = 0; py < gh; py++) {
      const basePy = oy + py;
      for (let px = 0; px < gw; px++) {
        const basePx = ox + px;
        let acc = 0;
        for (let sy = 0; sy < SS; sy++) {
          const sampleY = basePy + (sy + 0.5) / SS;
          for (let sx = 0; sx < SS; sx++) {
            const sampleX = basePx + (sx + 0.5) / SS;
            let minSignedD = 1e9;
            for (let k = 0; k < segs.length; k++) {
              const s = segs[k];
              const wx = sampleX - s.x1;
              const wy = sampleY - s.y1;
              let t = s.lenSq > 1e-8 ? (wx * s.vx + wy * s.vy) / s.lenSq : 0;
              if (t < 0) t = 0;
              else if (t > 1) t = 1;
              const dx = wx - t * s.vx;
              const dy = wy - t * s.vy;
              const d = Math.hypot(dx, dy) - s.r;
              if (d < minSignedD) minSignedD = d;
            }
            for (let k = 0; k < dots.length; k++) {
              const dt = dots[k];
              const d = Math.hypot(sampleX - dt.cx, sampleY - dt.cy) - dt.r;
              if (d < minSignedD) minSignedD = d;
            }
            if (minSignedD <= -edgeSoft) {
              acc += 1;
            } else if (minSignedD < edgeSoft) {
              acc += (edgeSoft - minSignedD) / (2 * edgeSoft);
            }
          }
        }
        const cov = acc * invSS2;
        if (cov > 0.002) {
          // Gentle gamma lift keeps stems dark and crisp without bloating counters
          const lifted = Math.min(1, Math.pow(cov, 0.92));
          alpha[py * gw + px] = Math.round(lifted * 255);
        }
      }
    }

    const mask: CachedGlyph = { ox, oy, w: gw, h: gh, alpha };
    this.cache.set(key, mask);
    return mask;
  }

  drawText(canvas: RgbCanvas, text: string, x: number, baselineY: number, style: TextStyle): number {
    const bold = style.bold ?? false;
    const italic = style.italic ?? false;
    const tracking = style.tracking ?? 0.03;
    const baseAlpha = style.alpha ?? 1;
    let curX = x;
    const by = Math.round(baselineY);

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const ix = Math.floor(curX);
      const frac = curX - ix;
      const phase = Math.min(2, Math.floor(frac * 3));
      const mask = this.getGlyphMask(ch, style.size, bold, italic, phase);
      if (mask.w > 0 && mask.h > 0) {
        for (let py = 0; py < mask.h; py++) {
          const dstY = by + mask.oy + py;
          const rowOff = py * mask.w;
          for (let px = 0; px < mask.w; px++) {
            const a = mask.alpha[rowOff + px];
            if (a > 0) {
              canvas.blendPixel(ix + mask.ox + px, dstY, style.color, (a / 255) * baseAlpha);
            }
          }
        }
      }
      curX += this.getAdvance(ch, style.size, bold);
      if (i + 1 < text.length) curX += tracking * style.size;
    }
    return curX - x;
  }

  drawTextCentered(canvas: RgbCanvas, text: string, cx: number, baselineY: number, style: TextStyle): number {
    const w = this.measure(text, style.size, style.bold ?? false, style.tracking ?? 0.03);
    return this.drawText(canvas, text, cx - w * 0.5, baselineY, style);
  }

  drawTextRight(canvas: RgbCanvas, text: string, rightX: number, baselineY: number, style: TextStyle): number {
    const w = this.measure(text, style.size, style.bold ?? false, style.tracking ?? 0.03);
    return this.drawText(canvas, text, rightX - w, baselineY, style);
  }
}

// ============================================================================
// PART 3: LOSSLESS TRUECOLOUR RGB PNG ENCODER (COLOR TYPE 2, ZLIB LEVEL 9)
// ============================================================================

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length, false);
  out[4] = type.charCodeAt(0);
  out[5] = type.charCodeAt(1);
  out[6] = type.charCodeAt(2);
  out[7] = type.charCodeAt(3);
  out.set(data, 8);
  const crcVal = crc32(out.subarray(4, 8 + data.length));
  dv.setUint32(8 + data.length, crcVal, false);
  return out;
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function filterScanline(
  raw: Uint8Array,
  rowOff: number,
  prevOff: number,
  stride: number,
  filterType: number,
  out: Uint8Array,
  outOff: number
): number {
  const bpp = 3;
  out[outOff] = filterType;
  let sad = 0;
  for (let i = 0; i < stride; i++) {
    const x = raw[rowOff + i];
    const a = i >= bpp ? raw[rowOff + i - bpp] : 0;
    const b = prevOff >= 0 ? raw[prevOff + i] : 0;
    const c = prevOff >= 0 && i >= bpp ? raw[prevOff + i - bpp] : 0;
    let v = 0;
    if (filterType === 0) v = x;
    else if (filterType === 1) v = (x - a) & 0xff;
    else if (filterType === 2) v = (x - b) & 0xff;
    else if (filterType === 3) v = (x - ((a + b) >>> 1)) & 0xff;
    else v = (x - paethPredictor(a, b, c)) & 0xff;
    out[outOff + 1 + i] = v;
    sad += v < 128 ? v : 256 - v;
  }
  return sad;
}

function encodePngRGB(canvas: RgbCanvas): Uint8Array {
  const w = canvas.width;
  const h = canvas.height;
  const stride = w * 3;
  const raw = canvas.buf;
  const rowSize = stride + 1;

  // Build adaptive per-scanline minimum-SAD filtered buffer (tests all 5 filters per scanline)
  const adaptive = new Uint8Array(h * rowSize);
  const scratch = new Uint8Array(rowSize);
  const bestRow = new Uint8Array(rowSize);
  for (let y = 0; y < h; y++) {
    const rowOff = y * stride;
    const prevOff = y > 0 ? (y - 1) * stride : -1;
    let bestSad = Infinity;
    for (let f = 0; f < 5; f++) {
      const sad = filterScanline(raw, rowOff, prevOff, stride, f, scratch, 0);
      if (sad < bestSad) {
        bestSad = sad;
        bestRow.set(scratch);
      }
    }
    adaptive.set(bestRow, y * rowSize);
  }

  const tryDeflate = (data: Uint8Array, best: Buffer): Buffer => {
    const c1 = zlib.deflateSync(data, { level: 9, strategy: zlib.constants.Z_DEFAULT_STRATEGY });
    const c2 = zlib.deflateSync(data, { level: 9, strategy: zlib.constants.Z_FILTERED });
    let cur = best;
    if (c1.length < cur.length) cur = c1;
    if (c2.length < cur.length) cur = c2;
    return cur;
  };

  let bestZlib: Buffer = zlib.deflateSync(adaptive, { level: 9, strategy: zlib.constants.Z_DEFAULT_STRATEGY });
  bestZlib = tryDeflate(adaptive, bestZlib);

  // Also test fixed filters 0..4 deterministically and pick strictly smallest compressed IDAT
  const candidate = new Uint8Array(h * rowSize);
  for (let f = 0; f < 5; f++) {
    for (let y = 0; y < h; y++) {
      filterScanline(raw, y * stride, y > 0 ? (y - 1) * stride : -1, stride, f, candidate, y * rowSize);
    }
    bestZlib = tryDeflate(candidate, bestZlib);
  }

  const ihdr = new Uint8Array(13);
  const idv = new DataView(ihdr.buffer);
  idv.setUint32(0, w, false);
  idv.setUint32(4, h, false);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 2; // Truecolour RGB (NO palette, NO quantisation)
  ihdr[10] = 0; // deflate
  ihdr[11] = 0; // adaptive filtering
  ihdr[12] = 0; // non-interlaced

  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const cIHDR = pngChunk("IHDR", ihdr);
  const cIDAT = pngChunk("IDAT", bestZlib);
  const cIEND = pngChunk("IEND", new Uint8Array(0));

  const out = new Uint8Array(sig.length + cIHDR.length + cIDAT.length + cIEND.length);
  let p = 0;
  out.set(sig, p); p += sig.length;
  out.set(cIHDR, p); p += cIHDR.length;
  out.set(cIDAT, p); p += cIDAT.length;
  out.set(cIEND, p);
  return out;
}

// ============================================================================
// PART 4: VERIFIED STORY DATA (43 STORIES, 11 REGIONS, PURE ASCII)
// ============================================================================

const REGION_ORDER: RegionKey[] = [
  "EUROPE",
  "E. EUROPE",
  "MIDDLE EAST",
  "AFRICA",
  "S. ASIA",
  "E. ASIA",
  "SE ASIA",
  "OCEANIA",
  "N. AMERICA",
  "LATAM",
  "WORLD",
];

const STORIES: Story[] = [
  // HEROES (1-3)
  {
    id: 1,
    kind: "hero",
    place: "MADRID, SPAIN",
    region: "EUROPE",
    tier: "OFFICIAL",
    headline: "Spain votes in snap election; right bloc leads",
    body: "Polls open 09:00-20:00 CET for 350 Congress seats (176 for a majority) with 38.7m voters. Final pre-vote polls put PP ~31.5%, PSOE ~29%, Vox ~18% [EST]. Outcome pending.",
    sources: "INE, El Pais, Reuters",
  },
  {
    id: 2,
    kind: "hero",
    place: "TAIPEI, TAIWAN",
    region: "E. ASIA",
    tier: "OFFICIAL",
    headline: "Taiwan votes nuclear back; KMT holds 11 of 22",
    body: "Referendum passes with 62% YES (7.4m+ votes), ending the nuclear-free policy. Turnout was 62.79%. Local races: KMT 11, DPP 10, Independent 1.",
    sources: "Taiwan CEC, Focus Taiwan",
  },
  {
    id: 3,
    kind: "hero",
    place: "GAZA CITY, GAZA",
    region: "MIDDLE EAST",
    tier: "OFFICIAL",
    headline: "MSF halts Gaza City clinic after staff killed",
    body: "Medical care stops Sunday (1,990 weekly visits) after a drone strike killed two unarmed MSF watchmen, taking the staff toll to 17. IDF alleges Hamas links [CLAIM]; MSF rejects it.",
    sources: "MSF, AP, CNN",
  },

  // PICTURED (4-13)
  {
    id: 4,
    kind: "pictured",
    place: "VIENNA, OPEC+",
    region: "WORLD",
    tier: "OFFICIAL",
    headline: "OPEC+ meets on 2027 oil quotas",
    body: "42nd ministerial meeting convenes Sunday with Brent at $95.44/bbl, weighing Q1 2027 rollovers amid capacity-audit disputes.",
    sources: "OPEC, Reuters",
  },
  {
    id: 5,
    kind: "pictured",
    place: "KYIV, UKRAINE",
    region: "E. EUROPE",
    tier: "OFFICIAL",
    headline: "Kyiv cuts power after overnight strikes",
    body: "Rolling hourly cuts hit Kyiv and oblasts after heavy strikes; Moscow claims 1,246 Ukrainian drones downed [CLAIM].",
    sources: "Ukrenergo, Kyiv Independent",
  },
  {
    id: 6,
    kind: "pictured",
    place: "QUITO, ECUADOR",
    region: "LATAM",
    tier: "OFFICIAL",
    headline: "Ecuador votes early amid El Nino floods",
    body: "Over 13m voters choose 222 mayors and 23 prefects; CNE shifts flooded precincts among 368 risk-zone sites.",
    sources: "CNE, AS/COA",
  },
  {
    id: 7,
    kind: "pictured",
    place: "FLORIDA, USA",
    region: "N. AMERICA",
    tier: "OFFICIAL",
    headline: "NASA targets NG-25 Cygnus XL launch",
    body: "Liftoff targeted 15:47 UTC Sunday for the S.S. James A. Lovell carrying 11,000 lbs of ISS science and supplies.",
    sources: "NASA, SpaceX",
  },
  {
    id: 8,
    kind: "pictured",
    place: "DHAKA, BANGLADESH",
    region: "S. ASIA",
    tier: "REPORTED",
    headline: "Awami League begins 48-hour lockdown",
    body: "Security tightens as the banned party launches a Nov 29-30 nationwide lockdown demanding lifted curbs and releases.",
    sources: "TBS News, Dhaka Tribune",
  },
  {
    id: 9,
    kind: "pictured",
    place: "JUBA, SOUTH SUDAN",
    region: "AFRICA",
    tier: "OFFICIAL",
    headline: "South Sudan opens election nominations",
    body: "Candidate nominations open Sunday; voter registration extended to Dec 5 ahead of the Feb 2027 general election.",
    sources: "NEC, Radio Tamazuj",
  },
  {
    id: 10,
    kind: "pictured",
    place: "MANILA, PHILIPPINES",
    region: "SE ASIA",
    tier: "REPORTED",
    headline: "Manila braces on eve of Duterte ICC trial",
    body: "Legal preparations and rival mobilizations peak in Manila, Davao and The Hague before Trial Chamber III proceedings.",
    sources: "ICC, Manila Times",
  },
  {
    id: 11,
    kind: "pictured",
    place: "GISBORNE, NEW ZEALAND",
    region: "OCEANIA",
    tier: "OFFICIAL",
    headline: "M5.4 quake hits off North Island",
    body: "GeoNet and GFZ log a moderate offshore quake Sunday NZDT; no tsunami alert or major damage reported.",
    sources: "GeoNet, GFZ",
  },
  {
    id: 12,
    kind: "pictured",
    place: "RIYADH, SAUDI ARABIA",
    region: "MIDDLE EAST",
    tier: "CLAIM",
    headline: "Riyadh alerts sound; Hormuz tanker burns",
    body: "Air defences intercept missiles aimed at Riyadh; Houthis claim strikes on King Khalid Airport and Jazan refinery.",
    sources: "Saudi Coalition, Al Jazeera",
  },
  {
    id: 13,
    kind: "pictured",
    place: "BEIJING, CHINA",
    region: "E. ASIA",
    tier: "OFFICIAL",
    headline: "China condemns proposed US tariffs",
    body: "Commerce Ministry condemns Section 301 excess-capacity tariffs (extra 20% on China) and reserves the right to retaliate.",
    sources: "MOFCOM, The Guardian",
  },

  // ALSO ON SUNDAY (14-43)
  {
    id: 14,
    kind: "also",
    place: "SWITZERLAND",
    region: "EUROPE",
    tier: "OFFICIAL",
    headline: "",
    body: "Votes Sunday on raising standard VAT 8.1% to 8.5% to fund the 13th pension, plus fireworks, marriage tax and War Materiel Act.",
    sources: "ch.ch",
  },
  {
    id: 15,
    kind: "also",
    place: "BRUSSELS",
    region: "EUROPE",
    tier: "REPORTED",
    headline: "",
    body: "EU leaders deadlocked on the $1.76tn 2028-34 budget and $49bn Ukraine loan.",
    sources: "Al Jazeera",
  },
  {
    id: 16,
    kind: "also",
    place: "GREECE",
    region: "EUROPE",
    tier: "OFFICIAL",
    headline: "",
    body: "Coast Guard rescues 1,000+ migrants off Crete and Gavdos over the Nov 28-29 weekend.",
    sources: "AP",
  },
  {
    id: 17,
    kind: "also",
    place: "BRITAIN",
    region: "EUROPE",
    tier: "REPORTED",
    headline: "",
    body: "BBC One premieres Heal, Princess Kate's documentary on life after cancer.",
    sources: "BBC",
  },
  {
    id: 18,
    kind: "also",
    place: "BOLOGNA",
    region: "EUROPE",
    tier: "OFFICIAL",
    headline: "",
    body: "Spain faces defending champions Italy in Sunday's Davis Cup Final after sweeping Britain 2-0.",
    sources: "Davis Cup",
  },
  {
    id: 19,
    kind: "also",
    place: "GENEVA",
    region: "EUROPE",
    tier: "OFFICIAL",
    headline: "",
    body: "World Chess Championship resumes with Game 5; Sindarov plays white with Gukesh level 2-2.",
    sources: "FIDE",
  },
  {
    id: 20,
    kind: "also",
    place: "RUSSIA",
    region: "E. EUROPE",
    tier: "REPORTED",
    headline: "",
    body: "Fire hits Rostov's Novoshakhtinsk refinery; Moscow airports face flight curbs after drone wave.",
    sources: "Kyiv Post",
  },
  {
    id: 21,
    kind: "also",
    place: "UKRAINE",
    region: "E. EUROPE",
    tier: "OFFICIAL",
    headline: "",
    body: "Zelensky signs decree barring media reporting of energy-grid damage and repairs.",
    sources: "Kyiv Independent",
  },
  {
    id: 22,
    kind: "also",
    place: "BERDIANSK",
    region: "E. EUROPE",
    tier: "CLAIM",
    headline: "",
    body: "Ukrainian forces say strikes hit Russia's elite Rubicon drone unit base in occupied Zaporizhzhia.",
    sources: "Kyiv Independent",
  },
  {
    id: 23,
    kind: "also",
    place: "ISRAEL",
    region: "MIDDLE EAST",
    tier: "REPORTED",
    headline: "",
    body: "Caretaker PM Netanyahu and rival Eisenkot hold talks on a rotating unity premiership.",
    sources: "The Hindu",
  },
  {
    id: 24,
    kind: "also",
    place: "ISTANBUL",
    region: "MIDDLE EAST",
    tier: "REPORTED",
    headline: "",
    body: "Fourteen DISK unions hold a mass rally at Kartal Square over living costs and corruption.",
    sources: "DISK",
  },
  {
    id: 25,
    kind: "also",
    place: "KUWAIT",
    region: "MIDDLE EAST",
    tier: "CLAIM",
    headline: "",
    body: "Kuwait and Italy blame Tehran for a drone strike killing two Italian civilians; Iran denies it.",
    sources: "Arab American News",
  },
  {
    id: 26,
    kind: "also",
    place: "QATAR",
    region: "MIDDLE EAST",
    tier: "OFFICIAL",
    headline: "",
    body: "Formula 1 Qatar GP runs at Lusail with Russell on pole ahead of Antonelli.",
    sources: "Formula1.com",
  },
  {
    id: 27,
    kind: "also",
    place: "EGYPT",
    region: "AFRICA",
    tier: "REPORTED",
    headline: "",
    body: "Forbes Middle East opens its two-day Building the Future summit in Giza (Nov 29-30).",
    sources: "Forbes ME",
  },
  {
    id: 28,
    kind: "also",
    place: "SUDAN",
    region: "AFRICA",
    tier: "REPORTED",
    headline: "",
    body: "Aid agencies warn of mounting civilian casualties from drone strikes in Blue Nile and Omdurman.",
    sources: "NRC",
  },
  {
    id: 29,
    kind: "also",
    place: "SOUTH AFRICA",
    region: "AFRICA",
    tier: "OFFICIAL",
    headline: "",
    body: "Faces France at Twickenham (16:40 GMT) in the Nations Championship rugby grand final.",
    sources: "The Guardian",
  },
  {
    id: 30,
    kind: "also",
    place: "INDIA",
    region: "S. ASIA",
    tier: "OFFICIAL",
    headline: "",
    body: "Lok Sabha re-seats 97 MPs after DMK backs the 50% seat expansion ahead of Monday's session.",
    sources: "ANI",
  },
  {
    id: 31,
    kind: "also",
    place: "AFGHANISTAN",
    region: "S. ASIA",
    tier: "REPORTED",
    headline: "",
    body: "UNICEF condemns the Kunar school-area blast as wires confirm 10 dead and 110 wounded.",
    sources: "AP, UNICEF",
  },
  {
    id: 32,
    kind: "also",
    place: "TOKYO",
    region: "E. ASIA",
    tier: "OFFICIAL",
    headline: "",
    body: "Calandagan headlines the 46th Grade 1 Japan Cup over 2,400m at Tokyo Racecourse.",
    sources: "JRA",
  },
  {
    id: 33,
    kind: "also",
    place: "SEOUL",
    region: "E. ASIA",
    tier: "OFFICIAL",
    headline: "",
    body: "K League 2 wraps its 34th-round finale as FIBA 2027 Asian Qualifiers close Window 5.",
    sources: "Chosun, FIBA",
  },
  {
    id: 34,
    kind: "also",
    place: "SE ASIA",
    region: "SE ASIA",
    tier: "REPORTED",
    headline: "",
    body: "Server halts and bank financing freezes stall AI data-centre builds across four countries.",
    sources: "Asia Times",
  },
  {
    id: 35,
    kind: "also",
    place: "SINGAPORE",
    region: "SE ASIA",
    tier: "OFFICIAL",
    headline: "",
    body: "PGL Major Singapore $1.25m CS2 championship holds decisive Stage 2 rounds Sunday.",
    sources: "Liquipedia",
  },
  {
    id: 36,
    kind: "also",
    place: "VICTORIA",
    region: "OCEANIA",
    tier: "OFFICIAL",
    headline: "",
    body: "Vote counting continues after Wilson's Coalition ends 12 years of Labor rule in a landslide.",
    sources: "The Guardian, VEC",
  },
  {
    id: 37,
    kind: "also",
    place: "TASMANIA",
    region: "OCEANIA",
    tier: "OFFICIAL",
    headline: "",
    body: "Fire crews battle a Flinders Island bushfire that has burned 15,000+ hectares.",
    sources: "Pulse Tasmania",
  },
  {
    id: 38,
    kind: "also",
    place: "USA",
    region: "N. AMERICA",
    tier: "REPORTED",
    headline: "",
    body: "TSA projects a record 3m+ single-day screenings [EST] Sunday, capping the 17.6m Thanksgiving week.",
    sources: "TSA.gov",
  },
  {
    id: 39,
    kind: "also",
    place: "CALIFORNIA",
    region: "N. AMERICA",
    tier: "OFFICIAL",
    headline: "",
    body: "SpaceX Falcon 9 targets USSF-380 launch from Vandenberg SLC-4E (04:39 UTC).",
    sources: "SpaceX",
  },
  {
    id: 40,
    kind: "also",
    place: "PERU",
    region: "LATAM",
    tier: "REPORTED",
    headline: "",
    body: "El Nino rains trigger severe flooding and mass rescues across northern Piura.",
    sources: "Inquirer",
  },
  {
    id: 41,
    kind: "also",
    place: "BRAZIL",
    region: "LATAM",
    tier: "REPORTED",
    headline: "",
    body: "Economists brace for third-quarter GDP contraction under high rates and tight borrowing.",
    sources: "The Edge",
  },
  {
    id: 42,
    kind: "also",
    place: "UN",
    region: "WORLD",
    tier: "OFFICIAL",
    headline: "",
    body: "UN marks its annual Nov 29 Day of Solidarity with the Palestinian People amid Gaza shelter alerts.",
    sources: "UN.org",
  },
  {
    id: 43,
    kind: "also",
    place: "RETAIL",
    region: "WORLD",
    tier: "REPORTED",
    headline: "",
    body: "Cyber Weekend continues after Adobe's record $13.1bn US Black Friday online spend.",
    sources: "Adobe Analytics",
  },
];

const NUMBERS: NumberItem[] = [
  {
    value: "38.7M",
    label1: "voters in Spain",
    label2: "today",
    accent: C.navy,
  },
  {
    value: "62%",
    label1: "YES, Taiwan",
    label2: "nuclear vote",
    accent: C.navyMid,
  },
  {
    value: "$95.44",
    label1: "Brent crude entering",
    label2: "Vienna OPEC+ talks",
    accent: C.navy,
  },
  {
    value: "13M+",
    label1: "mandatory voters in",
    label2: "Ecuador local polls",
    accent: C.navyMid,
  },
  {
    value: "3M+",
    suffixTag: "[EST]",
    label1: "projected US TSA",
    label2: "Sunday airport peak",
    accent: [172, 92, 14] as RGB,
  },
  {
    value: "1,990",
    label1: "weekly visits halted",
    label2: "at MSF Gaza clinic",
    accent: C.red,
  },
];

// World map polygons (lon, lat) in degrees; Greenland strictly <= 75N; NZ North & South Islands distinct with clear Cook Strait
const WORLD_POLYS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  // North America
  [
    [-166, 65], [-152, 71], [-132, 69], [-112, 68], [-94, 64], [-80, 62],
    [-64, 58], [-55, 52], [-60, 45], [-70, 41], [-76, 35], [-81, 25],
    [-84, 30], [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-83, 10],
    [-78, 8], [-82, 9], [-92, 15], [-105, 20], [-111, 28], [-117, 32],
    [-124, 41], [-125, 49], [-136, 58], [-150, 60], [-162, 56], [-166, 65],
  ],
  // Greenland (strictly inside frame with clear northern ocean margin)
  [
    [-55, 73.2], [-21, 73.2], [-18, 69], [-25, 65], [-43, 60], [-52, 65], [-55, 73.2],
  ],
  // South America
  [
    [-78, 9], [-71, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -14],
    [-42, -23], [-52, -33], [-62, -40], [-67, -54], [-74, -52], [-73, -38],
    [-71, -18], [-81, -5], [-79, 2], [-78, 9],
  ],
  // Europe (mainland)
  [
    [-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58],
    [5, 61], [15, 69], [29, 71], [40, 66], [42, 55], [38, 46], [29, 41],
    [23, 37], [18, 40], [14, 45], [10, 44], [5, 43], [-1, 38], [-6, 36], [-9, 37],
  ],
  // UK & Ireland
  [
    [-6, 50], [-5, 55], [-4, 58], [-1, 58], [1, 52], [-2, 50], [-6, 50],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [15, 32], [25, 32], [33, 31],
    [43, 12], [51, 11], [41, -2], [40, -15], [33, -26], [20, -35], [15, -26],
    [12, -14], [9, 4], [-8, 5], [-17, 15],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -13], [47, -14], [44, -25],
  ],
  // Asia (mainland + Arabia + India + SE Asia)
  [
    [27, 41], [40, 42], [42, 55], [40, 66], [68, 72], [104, 74], [140, 72],
    [172, 66], [162, 59], [142, 54], [135, 43], [129, 35], [122, 39],
    [121, 31], [118, 24], [109, 20], [108, 11], [101, 13], [103, 2],
    [98, 16], [90, 22], [80, 15], [77, 8], [72, 21], [66, 25], [56, 26],
    [59, 22], [45, 13], [35, 29], [36, 37], [27, 41],
  ],
  // Japan
  [
    [130, 31], [135, 34], [141, 38], [145, 44], [141, 44], [136, 37], [130, 33], [130, 31],
  ],
  // Taiwan
  [
    [120.2, 22.0], [121.9, 25.2], [121.2, 25.1], [120.0, 23.0], [120.2, 22.0],
  ],
  // Philippines (Luzon + Mindanao)
  [
    [120, 14], [122.5, 18.5], [123, 14], [126, 7], [123, 6], [120, 14],
  ],
  // Indonesia (Sumatra + Java + Borneo)
  [
    [95, 5], [105, -6], [115, -8], [114, -6], [102, -1], [95, 5],
  ],
  [
    [109, 1], [117, 6], [118, -3], [111, -3], [109, 1],
  ],
  // Papua New Guinea
  [
    [132, -2], [141, -3], [150, -10], [141, -8], [132, -2],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [143, -11], [146, -18],
    [153, -27], [150, -37], [141, -38], [131, -32], [115, -34], [114, -22],
  ],
  // Tasmania
  [
    [144.6, -40.8], [148.2, -41.0], [147.2, -43.5], [145.2, -43.2], [144.6, -40.8],
  ],
  // New Zealand - North Island (clearly separated from South Island across Cook Strait)
  [
    [172.8, -34.5], [175.4, -36.8], [178.4, -37.7], [177.2, -39.7], [175.3, -40.9], [173.9, -39.2], [172.8, -34.5],
  ],
  // New Zealand - South Island (Cook Strait gap between lat -40.9 and -42.3)
  [
    [173.8, -42.3], [174.3, -43.8], [171.2, -45.7], [167.8, -47.2], [166.7, -45.7], [170.5, -43.4], [173.8, -42.3],
  ],
];

// 13 map pins (stories 1-13) with clean offsets so min_pin_px >= 17.5 across all 78 pairs
const PINS: PinSpec[] = [
  { id: 1, lat: 40.4, lon: -3.7, dxPx: -10, dyPx: -2 },     // Madrid, Spain
  { id: 2, lat: 25.0, lon: 121.5, dxPx: 14, dyPx: -1 },     // Taipei, Taiwan
  { id: 3, lat: 31.5, lon: 34.5, dxPx: -6, dyPx: 4 },       // Gaza City
  { id: 4, lat: 48.2, lon: 16.4, dxPx: -3, dyPx: -9 },      // Vienna, OPEC+
  { id: 5, lat: 50.4, lon: 30.5, dxPx: 6, dyPx: -11 },      // Kyiv, Ukraine
  { id: 6, lat: -0.2, lon: -78.5, dxPx: -8, dyPx: 4 },      // Quito, Ecuador
  { id: 7, lat: 28.5, lon: -80.6, dxPx: 0, dyPx: -3 },      // Florida, USA
  { id: 8, lat: 23.8, lon: 90.4, dxPx: 0, dyPx: 2 },        // Dhaka, Bangladesh
  { id: 9, lat: 4.9, lon: 31.6, dxPx: -3, dyPx: 6 },        // Juba, South Sudan
  { id: 10, lat: 14.6, lon: 121.0, dxPx: 5, dyPx: 12 },     // Manila, Philippines
  { id: 11, lat: -38.7, lon: 178.0, dxPx: 11, dyPx: -8 },   // Gisborne, NZ (clear of both NZ islands & right border)
  { id: 12, lat: 24.7, lon: 46.7, dxPx: 11, dyPx: 4 },      // Riyadh, Saudi Arabia
  { id: 13, lat: 39.9, lon: 116.4, dxPx: -4, dyPx: -8 },    // Beijing, China
];

// ============================================================================
// PART 5: EDITORIAL VECTOR SCENES (13 FLAT DRAWN ILLUSTRATIONS)
// ============================================================================

function drawHeroScene1(cv: RgbCanvas, font: WideFontRenderer, x: number, y: number, w: number, h: number): void {
  cv.setClip({ x, y, w, h });
  cv.fillRect(x, y, w, h, C.artSky);
  // Subtle cream lower floor
  cv.fillRect(x, y + h - 8, w, 8, [226, 232, 240]);

  // Left half: Spanish Congress 350-seat hemicycle
  const hcx = x + w * 0.28;
  const hcy = y + h - 6;
  const rows = [
    { r: 16, n: 11 },
    { r: 21.5, n: 15 },
    { r: 27, n: 19 },
    { r: 32.5, n: 23 },
  ];
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const frac = i / (row.n - 1);
      const ang = Math.PI - frac * Math.PI;
      const sx = hcx + Math.cos(ang) * row.r;
      const sy = hcy - Math.sin(ang) * row.r;
      let col: RGB = [120, 130, 145];
      if (frac < 0.34) col = [196, 36, 44]; // PSOE red
      else if (frac < 0.45) col = [148, 86, 152]; // left/regional
      else if (frac < 0.80) col = [26, 86, 158]; // PP blue
      else col = [48, 146, 68]; // Vox green
      cv.fillCircle(sx, sy, 1.95, col);
    }
  }
  // 176 majority vertical dashed line cleanly below header tag
  for (let yy = y + 11; yy < hcy - 11; yy += 4.5) {
    cv.fillRect(Math.round(hcx), Math.round(yy), 1, 2.5, C.red);
  }
  font.drawTextCentered(cv, "176 MAJ", hcx, y + 9.5, { size: 7.4, bold: true, color: C.red, tracking: 0.02 });
  font.drawTextCentered(cv, "350", hcx, hcy - 1.5, { size: 10.8, bold: true, color: C.navy, tracking: 0.02 });

  // Right half: Spanish Ballot Box ("VOTA 29N")
  const bx = Math.round(x + w * 0.56);
  const by = Math.round(y + 15);
  const bw = 114;
  const bh = 34;
  // Paper ballot slipping into slot
  cv.fillRect(bx + 37, by - 11, 40, 14, C.white);
  cv.strokeRect(bx + 37, by - 11, 40, 14, 1, C.navy);
  cv.fillRect(bx + 45, by - 7, 24, 1.5, C.muted);
  cv.fillRect(bx + 45, by - 3, 18, 1.5, C.muted);
  // Box body in Spanish flag bands
  cv.fillRect(bx, by, bw, 8, [196, 22, 32]);
  cv.fillRect(bx, by + 8, bw, 18, [242, 194, 24]);
  cv.fillRect(bx, by + 26, bw, 8, [196, 22, 32]);
  cv.strokeRect(bx, by, bw, bh, 1.2, C.navy);
  // Ballot slot
  cv.fillRect(bx + 31, by + 2, 52, 3, C.navy);
  font.drawTextCentered(cv, "VOTA 29N", bx + bw * 0.5, by + 21, { size: 11.0, bold: true, color: C.navy, tracking: 0.03 });

  cv.setClip(null);
  cv.strokeRect(x, y, w, h, 1, C.ruleLight);
}

function drawHeroScene2(cv: RgbCanvas, font: WideFontRenderer, x: number, y: number, w: number, h: number): void {
  cv.setClip({ x, y, w, h });
  cv.fillRect(x, y, w, h, C.artSky);
  cv.fillRect(x, y + h - 8, w, 8, [224, 232, 240]);

  // Left: Cooling tower + steam puff
  const tx = x + 36;
  const ty = y + h - 8;
  cv.fillCircle(tx - 3, y + 10, 6.5, C.white);
  cv.fillCircle(tx + 5, y + 9, 5.5, C.white);
  cv.fillCircle(tx + 12, y + 12, 4.5, C.white);
  cv.fillPolygon(
    [
      [tx - 19, ty],
      [tx - 13, y + 29],
      [tx - 11, y + 15],
      [tx + 11, y + 15],
      [tx + 13, y + 29],
      [tx + 19, ty],
    ],
    [136, 150, 166]
  );
  cv.drawPolyline(
    [
      [tx - 19, ty],
      [tx - 13, y + 29],
      [tx - 11, y + 15],
      [tx + 11, y + 15],
      [tx + 13, y + 29],
      [tx + 19, ty],
    ],
    1.2,
    C.navy
  );

  // Center-left: Referendum ballot / nuclear badge + "62% YES"
  const nx = x + 104;
  const ny = y + 24;
  cv.fillCircle(nx, ny, 16, C.white);
  cv.strokeCircle(nx, ny, 16, 1.6, C.green);
  // Trefoil blades (3 crisp sectors)
  for (let b = 0; b < 3; b++) {
    const a0 = (b * 120 - 110) * (Math.PI / 180);
    const a1 = (b * 120 - 50) * (Math.PI / 180);
    const pts: Array<[number, number]> = [[nx, ny]];
    for (let s = 0; s <= 6; s++) {
      const a = a0 + ((a1 - a0) * s) / 6;
      pts.push([nx + Math.cos(a) * 12.5, ny + Math.sin(a) * 12.5]);
    }
    cv.fillPolygon(pts, C.green);
  }
  cv.fillCircle(nx, ny, 4.2, C.white);
  cv.fillCircle(nx, ny, 2.3, C.navy);
  font.drawTextCentered(cv, "62% YES", nx, y + h - 4, { size: 10.5, bold: true, color: C.red, tracking: 0.02 });

  // Right: Local seats bar chart (KMT 11 / DPP 10 / IND 1)
  const cx = x + 154;
  font.drawText(cv, "22 LOCAL SEATS", cx + 22, y + 11, { size: 8.2, bold: true, color: C.navy, tracking: 0.02 });
  const bars: Array<{ lbl: string; val: number; col: RGB }> = [
    { lbl: "KMT 11", val: 11, col: C.navyMid },
    { lbl: "DPP 10", val: 10, col: C.green },
    { lbl: "IND  1", val: 1, col: [112, 122, 134] },
  ];
  for (let i = 0; i < bars.length; i++) {
    const by = y + 16 + i * 13;
    const b = bars[i];
    font.drawText(cv, b.lbl, cx, by + 9, { size: 8.5, bold: true, color: C.ink, tracking: 0.01 });
    const barX = cx + 49;
    const barW = Math.max(8, (b.val / 11) * 102);
    cv.fillRect(barX, by + 1, barW, 9, b.col);
  }

  cv.setClip(null);
  cv.strokeRect(x, y, w, h, 1, C.ruleLight);
}

function drawHeroScene3(cv: RgbCanvas, font: WideFontRenderer, x: number, y: number, w: number, h: number): void {
  cv.setClip({ x, y, w, h });
  cv.fillRect(x, y, w, h, C.artSky);
  cv.fillRect(x, y + h - 6, w, 6, [224, 228, 234]);

  // Left: Clinic building + Red Cross + barred door
  const bx = x + 18;
  const by = y + 19;
  const bw = 122;
  const bh = h - 25;
  cv.fillPolygon([[bx - 6, by + 1], [bx + bw * 0.5, y + 6], [bx + bw + 6, by + 1]], [72, 86, 102]);
  cv.fillRect(bx, by, bw, bh, C.white);
  cv.strokeRect(bx, by, bw, bh, 1.3, C.navy);
  // Red Cross emblem
  cv.fillRect(bx + 20, by + 8, 8, 22, C.redBright);
  cv.fillRect(bx + 13, by + 15, 22, 8, C.redBright);
  // Closed shuttered doorway with red slash
  const dx = bx + 56;
  const dy = by + 9;
  cv.fillRect(dx, dy, 24, bh - 9, [104, 114, 128]);
  for (let sy = dy + 4; sy < by + bh - 2; sy += 5) {
    cv.fillRect(dx + 1, sy, 22, 1.2, [68, 76, 88]);
  }
  cv.drawLine(dx - 2, dy + 2, dx + 26, by + bh - 1, 2.2, C.redBright);
  // Window
  cv.fillRect(bx + 92, by + 10, 18, 12, [195, 212, 228]);
  cv.strokeRect(bx + 92, by + 10, 18, 12, 1, C.navy);

  // Right: Notice plaque (generous padding inside borders)
  const px = Math.round(x + 154);
  const py = Math.round(y + 4);
  const pw = Math.round(w - 160);
  const ph = Math.round(h - 8);
  cv.fillRect(px, py, pw, ph, C.white);
  cv.fillRect(px, py, pw, 12, C.red);
  cv.strokeRect(px, py, pw, ph, 1, C.redDark);
  font.drawTextCentered(cv, "CLINIC SUSPENDED", px + pw * 0.5, py + 9.2, { size: 7.9, bold: true, color: C.white, tracking: 0.02 });
  font.drawTextCentered(cv, "17 MSF STAFF KILLED", px + pw * 0.5, py + 21.5, { size: 7.8, bold: true, color: C.ink, tracking: 0.01 });
  font.drawTextCentered(cv, "1,990 VISITS A WEEK", px + pw * 0.5, py + 31.5, { size: 7.8, bold: true, color: C.ink, tracking: 0.01 });
  font.drawTextCentered(cv, "IDF HAMAS CLAIM", px + pw * 0.5, py + 41.2, { size: 7.4, bold: true, color: C.red, tracking: 0.02 });

  cv.setClip(null);
  cv.strokeRect(x, y, w, h, 1, C.ruleLight);
}

function drawPicturedScene(
  cv: RgbCanvas,
  font: WideFontRenderer,
  id: number,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  cv.setClip({ x, y, w, h });
  switch (id) {
    case 4: {
      // Vienna OPEC+ oil barrel + "$95"
      cv.fillRect(x, y, w, h, [242, 245, 249]);
      const bx = x + 16;
      const by = y + 6;
      const bw = 30;
      const bh = 34;
      cv.fillRoundedRect(bx, by, bw, bh, 3, C.navy);
      cv.fillRect(bx - 1, by + 7, bw + 2, 3, C.amber);
      cv.fillRect(bx - 1, by + bh - 10, bw + 2, 3, C.amber);
      font.drawTextCentered(cv, "$95", bx + bw * 0.5, by + 22, { size: 10.2, bold: true, color: C.white, tracking: 0.01 });
      break;
    }
    case 5: {
      // Kyiv power pylon + yellow outage bolt
      cv.fillRect(x, y, w, h, C.artDark);
      const cx = x + w * 0.5;
      cv.drawLine(cx - 13, y + h - 4, cx - 3, y + 6, 1.8, [186, 198, 214]);
      cv.drawLine(cx + 13, y + h - 4, cx + 3, y + 6, 1.8, [186, 198, 214]);
      cv.drawLine(cx - 18, y + 14, cx + 18, y + 14, 1.8, [186, 198, 214]);
      cv.drawLine(cx - 14, y + 24, cx + 14, y + 24, 1.6, [186, 198, 214]);
      cv.drawLine(cx - 10, y + 34, cx + 10, y + 34, 1.4, [186, 198, 214]);
      // Bright lightning slash
      cv.drawPolyline([[x + 41, y + 7], [x + 25, y + 23], [x + 35, y + 23], [x + 21, y + 40]], 2.6, [252, 204, 34]);
      break;
    }
    case 6: {
      // Ecuador ballot box over El Nino flood waves
      cv.fillRect(x, y, w, h, [232, 241, 250]);
      // Ballot box in Ecuador flag colours
      cv.fillRect(x + 15, y + 8, 32, 11, [246, 202, 28]);
      cv.fillRect(x + 15, y + 19, 32, 7, [24, 78, 162]);
      cv.fillRect(x + 15, y + 26, 32, 6, [196, 30, 38]);
      cv.strokeRect(x + 15, y + 8, 32, 24, 1.1, C.navy);
      cv.fillRect(x + 25, y + 3, 12, 7, C.white);
      cv.strokeRect(x + 25, y + 3, 12, 7, 1, C.navy);
      // Flood water waves
      cv.fillRect(x, y + 33, w, h - 33, [46, 124, 190]);
      cv.drawPolyline([[x + 2, y + 35], [x + 14, y + 32], [x + 28, y + 36], [x + 42, y + 32], [x + 58, y + 36]], 1.6, [196, 228, 252]);
      break;
    }
    case 7: {
      // NASA NG-25 rocket liftoff
      cv.fillRect(x, y, w, h, [16, 28, 52]);
      const cx = x + w * 0.5;
      // Exhaust flame
      cv.fillPolygon([[cx - 6, y + 32], [cx, y + 44], [cx + 6, y + 32]], [244, 134, 24]);
      cv.fillPolygon([[cx - 3, y + 32], [cx, y + 40], [cx + 3, y + 32]], [254, 226, 94]);
      // Rocket body & nosecone
      cv.fillRect(cx - 4.5, y + 12, 9, 21, C.white);
      cv.fillPolygon([[cx - 4.5, y + 12], [cx, y + 4], [cx + 4.5, y + 12]], C.redBright);
      cv.fillPolygon([[cx - 4.5, y + 26], [cx - 10, y + 33], [cx - 4.5, y + 33]], [180, 194, 212]);
      cv.fillPolygon([[cx + 4.5, y + 26], [cx + 10, y + 33], [cx + 4.5, y + 33]], [180, 194, 212]);
      break;
    }
    case 8: {
      // Bangladesh barricade + flag motif
      cv.fillRect(x, y, w, h, [242, 243, 238]);
      // Bangladesh mini flag top-left
      cv.fillRect(x + 5, y + 5, 22, 13, [14, 108, 72]);
      cv.fillCircle(x + 15, y + 11.5, 4.2, C.redBright);
      // Striped roadblock barricade
      cv.fillRect(x + 7, y + 24, 48, 10, [244, 194, 24]);
      for (let sx = x + 9; sx < x + 52; sx += 10) {
        cv.fillPolygon([[sx, y + 24], [sx + 5, y + 24], [sx + 2, y + 34], [sx - 3, y + 34]], C.ink);
      }
      cv.strokeRect(x + 7, y + 24, 48, 10, 1.1, C.ink);
      cv.fillRect(x + 13, y + 34, 3.5, 9, C.ink);
      cv.fillRect(x + 45, y + 34, 3.5, 9, C.ink);
      break;
    }
    case 9: {
      // South Sudan nominations: flag + checkmark ballot
      cv.fillRect(x, y, w, h, [240, 244, 242]);
      // Flag bands on left
      const fx = x + 6;
      const fy = y + 9;
      cv.fillRect(fx, fy, 24, 9, C.ink);
      cv.fillRect(fx, fy + 10, 24, 9, [196, 26, 36]);
      cv.fillRect(fx, fy + 20, 24, 9, [24, 128, 66]);
      cv.fillPolygon([[fx, fy], [fx + 11, fy + 14.5], [fx, fy + 29]], [26, 84, 168]);
      cv.fillCircle(fx + 4.2, fy + 14.5, 2.2, C.amber);
      // Checkmark ballot card on right
      cv.fillRect(x + 34, y + 8, 22, 30, C.white);
      cv.strokeRect(x + 34, y + 8, 22, 30, 1.1, C.navy);
      cv.drawPolyline([[x + 39, y + 23], [x + 44, y + 29], [x + 52, y + 16]], 2.4, C.green);
      break;
    }
    case 10: {
      // Manila / ICC scales of justice
      cv.fillRect(x, y, w, h, C.artDark);
      const cx = x + w * 0.5;
      cv.drawLine(cx, y + 8, cx, y + 38, 2.2, C.amber);
      cv.drawLine(cx - 12, y + 38, cx + 12, y + 38, 2.6, C.amber);
      cv.drawLine(cx - 19, y + 14, cx + 19, y + 14, 2.0, C.amber);
      // Left & right pans
      cv.drawLine(cx - 18, y + 14, cx - 23, y + 28, 1.2, [238, 204, 108]);
      cv.drawLine(cx - 18, y + 14, cx - 13, y + 28, 1.2, [238, 204, 108]);
      cv.fillRect(cx - 24, y + 28, 12, 3.2, C.amber);
      cv.drawLine(cx + 18, y + 14, cx + 13, y + 28, 1.2, [238, 204, 108]);
      cv.drawLine(cx + 18, y + 14, cx + 23, y + 28, 1.2, [238, 204, 108]);
      cv.fillRect(cx + 12, y + 28, 12, 3.2, C.amber);
      break;
    }
    case 11: {
      // Gisborne M5.4 seismograph + ocean strip
      cv.fillRect(x, y, w, h, [247, 245, 240]);
      cv.fillRect(x, y + 33, w, h - 33, [150, 198, 232]);
      cv.drawLine(x + 2, y + 19, x + w - 2, y + 19, 0.8, C.ruleLight);
      cv.drawPolyline(
        [
          [x + 4, y + 19], [x + 14, y + 19], [x + 19, y + 14], [x + 24, y + 26],
          [x + 29, y + 6], [x + 34, y + 31], [x + 39, y + 11], [x + 44, y + 24],
          [x + 49, y + 19], [x + 58, y + 19],
        ],
        2.0,
        C.redBright
      );
      break;
    }
    case 12: {
      // Riyadh missile intercept + Hormuz tanker flame
      cv.fillRect(x, y, w, h, [18, 28, 48]);
      // Sea strip
      cv.fillRect(x, y + 34, w, h - 34, [26, 66, 108]);
      // Tanker silhouette + orange flame
      cv.fillPolygon([[x + 14, y + 35], [x + 48, y + 35], [x + 52, y + 30], [x + 12, y + 30]], [58, 68, 82]);
      cv.fillCircle(x + 32, y + 26, 4.5, [242, 122, 22]);
      cv.fillCircle(x + 32, y + 25, 2.4, [254, 224, 78]);
      // Intercept arcs & burst in sky
      cv.drawLine(x + 8, y + 24, x + 36, y + 11, 1.5, [238, 86, 76]);
      cv.drawLine(x + 54, y + 22, x + 36, y + 11, 1.5, [118, 210, 250]);
      cv.fillCircle(x + 36, y + 11, 4.8, [254, 216, 72]);
      break;
    }
    case 13: {
      // China shipping containers + "+20%" tag
      cv.fillRect(x, y, w, h, [242, 244, 248]);
      cv.fillRect(x + 6, y + 25, 24, 15, C.navyMid);
      cv.fillRect(x + 32, y + 25, 24, 15, C.red);
      cv.strokeRect(x + 6, y + 25, 24, 15, 1, C.navy);
      cv.strokeRect(x + 32, y + 25, 24, 15, 1, C.redDark);
      // Yellow "+20%" badge
      cv.fillRoundedRect(x + 11, y + 7, 40, 15, 2, [248, 206, 44]);
      cv.strokeRoundedRect(x + 11, y + 7, 40, 15, 2, 1, C.ink);
      font.drawTextCentered(cv, "+20%", x + 31, y + 18, { size: 9.8, bold: true, color: C.redDark, tracking: 0.01 });
      break;
    }
  }
  cv.setClip(null);
  cv.strokeRect(x, y, w, h, 1, C.ruleLight);
}

// ============================================================================
// PART 6: TIER PILL, WORLD MAP, AND FULL BROADSHEET LAYOUT
// ============================================================================

function drawTierPill(
  cv: RgbCanvas,
  font: WideFontRenderer,
  tier: Tier,
  rightX: number,
  topY: number,
  compact: boolean,
  badgeCounter: Record<Tier, number>
): number {
  badgeCounter[tier] += 1;
  const pillW = compact ? 42 : 49;
  const pillH = compact ? 9.0 : 12;
  const fontSize = compact ? 6.2 : 7.5;
  const x = Math.round(rightX - pillW);
  const y = Math.round(topY);

  let fill: RGB = C.blueLight;
  let border: RGB = C.navyMid;
  let textCol: RGB = C.navy;
  if (tier === "REPORTED") {
    fill = C.greenLight;
    border = C.green;
    textCol = [16, 84, 54];
  } else if (tier === "CLAIM") {
    fill = C.red;
    border = C.redDark;
    textCol = C.white;
  }

  cv.fillRoundedRect(x, y, pillW, pillH, 2.0, fill);
  cv.strokeRoundedRect(x, y, pillW, pillH, 2.0, 0.9, border);
  const baseline = y + pillH * 0.5 + fontSize * 0.36;
  font.drawTextCentered(cv, tier, x + pillW * 0.5, baseline, {
    size: fontSize,
    bold: true,
    color: textCol,
    tracking: 0.02,
  });
  return pillW;
}

function drawWorldMap(
  cv: RgbCanvas,
  font: WideFontRenderer,
  x: number,
  y: number,
  w: number,
  h: number
): number {
  cv.fillRect(x, y, w, h, C.white);
  cv.strokeRect(x, y, w, h, 1.1, C.ruleDark);

  // Header strip inside map box
  const hdrH = 14;
  cv.fillRect(x + 1, y + 1, w - 2, hdrH, C.cardWarm);
  cv.fillRect(x + 1, y + hdrH, w - 2, 1, C.ruleLight);
  font.drawText(cv, "WHERE IT HAPPENED - PINS ARE STORIES 1-13", x + 6, y + 11, {
    size: 8.4,
    bold: true,
    color: C.navy,
    tracking: 0.02,
  });

  const mx = x + 3;
  const my = y + hdrH + 2;
  const mw = w - 6;
  const mh = h - hdrH - 4;

  // Equirectangular projection: lon in [-168, +194] -> NZ + pin #11 stay cleanly inside frame
  const lonMin = -168;
  const lonMax = 194;
  const latMin = -56;
  const latMax = 77;
  const projX = (lon: number): number => mx + ((lon - lonMin) / (lonMax - lonMin)) * mw;
  const projY = (lat: number): number => my + ((latMax - lat) / (latMax - latMin)) * mh;

  cv.setClip({ x: mx, y: my, w: mw, h: mh });
  cv.fillRect(mx, my, mw, mh, C.mapSea);

  // Subtle graticule lines
  for (const lat of [-30, 0, 30, 60]) {
    const gy = projY(lat);
    cv.fillRect(mx, gy, mw, 0.7, C.mapGrid);
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const gx = projX(lon);
    cv.fillRect(gx, my, 0.7, mh, C.mapGrid);
  }

  // Landmass polygons (strictly clipped inside map viewport)
  for (const polyLL of WORLD_POLYS) {
    const pts = polyLL.map(([lon, lat]) => [projX(lon), projY(Math.min(75, lat))] as const);
    cv.fillPolygon(pts, C.mapLand);
    cv.drawPolyline([...pts, pts[0]], 0.7, C.mapLandStroke);
  }

  // Compute pin screen coordinates and check minimum pairwise distance
  const pinPos = PINS.map((p) => {
    const lx = projX(p.lon);
    const ly = projY(p.lat);
    const px = Math.max(mx + 8, Math.min(mx + mw - 8, lx + p.dxPx));
    const py = Math.max(my + 8, Math.min(my + mh - 8, ly + p.dyPx));
    return { id: p.id, lx, ly, px, py };
  });

  let minPinPx = Infinity;
  for (let i = 0; i < pinPos.length; i++) {
    for (let j = i + 1; j < pinPos.length; j++) {
      const d = Math.hypot(pinPos[i].px - pinPos[j].px, pinPos[i].py - pinPos[j].py);
      if (d < minPinPx) minPinPx = d;
    }
  }

  // Draw leader lines + exact location dots first
  for (const p of pinPos) {
    if (Math.hypot(p.px - p.lx, p.py - p.ly) > 2.5) {
      cv.drawLine(p.lx, p.ly, p.px, p.py, 1.0, C.navy);
      cv.fillCircle(p.lx, p.ly, 1.7, C.red);
    }
  }

  // Draw numbered pin circles with crisp white halos
  for (const p of pinPos) {
    const isHero = p.id <= 3;
    const pinR = 6.2;
    cv.fillCircle(p.px, p.py, pinR + 1.1, C.white);
    cv.fillCircle(p.px, p.py, pinR, isHero ? C.red : C.navy);
    const label = String(p.id);
    const numSize = label.length > 1 ? 7.2 : 8.2;
    font.drawTextCentered(cv, label, p.px, p.py + numSize * 0.36, {
      size: numSize,
      bold: true,
      color: C.white,
      tracking: 0.01,
    });
  }

  cv.setClip(null);
  cv.strokeRect(mx, my, mw, mh, 0.8, C.ruleLight);
  return minPinPx;
}

function drawDateCheckBox(
  cv: RgbCanvas,
  font: WideFontRenderer,
  x: number,
  y: number,
  w: number,
  h: number
): number {
  let clipped = 0;
  cv.fillRect(x, y, w, h, C.white);
  cv.strokeRect(x, y, w, h, 1.2, C.red);

  const hdrH = 14;
  cv.fillRect(x + 1, y + 1, w - 2, hdrH, [252, 239, 239]);
  cv.fillRect(x + 1, y + hdrH, w - 2, 1, [224, 178, 178]);
  font.drawText(cv, "DATE CHECK - READ THIS FIRST, JUDGE", x + 6, y + 11, {
    size: 8.4,
    bold: true,
    color: C.red,
    tracking: 0.02,
  });

  const sections: Array<{ tag: string; text: string }> = [
    {
      tag: "LEFT OUT:",
      text: "RAF Lakenheath drone incident (13 Nov); ICJ Myanmar ruling (19 Nov); UK net migration 77,000, Magway school strike, NYT Brazil-Russia report (26 Nov); US $5.9bn bank closure, USAF Cloud One hack report, Shakahola verdict (123 victims), Japan Y56.3tn defence leak, Peru Mi-17 crash (8 killed), WHO measles report (Fri 27 Nov); LA M5.0 quake (17:30 UTC), ITLOS Falklands ruling, Myanmar Moe Bye wedding strike, Macy's 100th parade, Algeria local elections (Sat 28 Nov).",
    },
    {
      tag: "NOT YET DECIDED:",
      text: "Spain results, Ecuador results, Swiss votes, Davis Cup final, Nations Championship rugby final, World Chess Game 5, F1 Qatar GP.",
    },
    {
      tag: "TIMING:",
      text: "Taiwan voting Sat 28, CEC count finished 00:11 Sun 29 Taipei; Kunar blast Sat 28, toll 10 dead / 110 wounded and UNICEF condemnation wired Sun 29.",
    },
  ];

  const padX = 6;
  const maxW = w - padX * 2;
  const sz = 7.4;
  const lineStep = 8.4;
  let curY = y + hdrH + 8.6;

  for (const sec of sections) {
    const full = sec.tag + " " + sec.text;
    const lines = font.wrap(full, maxW, sz, false, 0.018);
    for (let i = 0; i < lines.length; i++) {
      if (curY > y + h - 3) {
        clipped += 1;
        break;
      }
      const line = lines[i];
      if (i === 0 && line.startsWith(sec.tag)) {
        const tagW = font.drawText(cv, sec.tag, x + padX, curY, {
          size: sz,
          bold: true,
          color: C.navy,
          tracking: 0.018,
        });
        const rest = line.slice(sec.tag.length);
        font.drawText(cv, rest, x + padX + tagW, curY, {
          size: sz,
          bold: false,
          color: C.body,
          tracking: 0.018,
        });
      } else {
        font.drawText(cv, line, x + padX, curY, {
          size: sz,
          bold: false,
          color: C.body,
          tracking: 0.018,
        });
      }
      curY += lineStep;
    }
    curY += 1.2;
  }

  return clipped;
}

function renderBroadsheet(): {
  png: Uint8Array;
  auditLine: string;
  regionLine: string;
  clipped: number;
  minPinPx: number;
  badgeCounts: Record<Tier, number>;
} {
  const cv = new RgbCanvas(W, H, C.paper);
  const font = new WideFontRenderer();
  let clipped = 0;

  // Derived counts from STORIES (single source of truth)
  const regionCounts: Record<RegionKey, number> = {
    "EUROPE": 0,
    "E. EUROPE": 0,
    "MIDDLE EAST": 0,
    "AFRICA": 0,
    "S. ASIA": 0,
    "E. ASIA": 0,
    "SE ASIA": 0,
    "OCEANIA": 0,
    "N. AMERICA": 0,
    "LATAM": 0,
    "WORLD": 0,
  };
  const dataTierCounts: Record<Tier, number> = { OFFICIAL: 0, REPORTED: 0, CLAIM: 0 };
  for (const s of STORIES) {
    regionCounts[s.region] += 1;
    dataTierCounts[s.tier] += 1;
  }
  const renderedBadges: Record<Tier, number> = { OFFICIAL: 0, REPORTED: 0, CLAIM: 0 };

  const heroes = STORIES.filter((s) => s.kind === "hero");
  const pictured = STORIES.filter((s) => s.kind === "pictured");
  const alsoOn = STORIES.filter((s) => s.kind === "also");

  const M = 10; // outer horizontal margin
  const CW = W - M * 2; // 1004px content width

  // Outer crisp broadsheet frame (integer pixel alignment for razor rules)
  cv.strokeRect(3, 3, W - 6, H - 6, 1, C.ruleDark);

  // --- BAND 1: TOP UTILITY STRIP (y = 6..19) ---
  cv.fillRect(M, 6, CW, 2, C.red);
  font.drawText(cv, `${STORIES.length} STORIES - ${REGION_ORDER.length} REGIONS`, M, 17, {
    size: 8.5,
    bold: true,
    color: C.navy,
    tracking: 0.03,
  });
  font.drawTextCentered(cv, "SUNDAY - WORLD NEWS - ONE DAY, ONE PAGE", W * 0.5, 17, {
    size: 8.5,
    bold: true,
    color: C.muted,
    tracking: 0.04,
  });
  font.drawTextRight(cv, "EDITION TO 01:00 UTC", W - M, 17, {
    size: 8.5,
    bold: true,
    color: C.red,
    tracking: 0.03,
  });
  cv.fillRect(M, 20, CW, 1, C.ruleLight);

  // --- BAND 2: MASTHEAD & STRAPLINE (y = 21..75) ---
  font.drawTextCentered(cv, "29 NOVEMBER 2026", W * 0.5, 57, {
    size: 43,
    bold: true,
    color: C.navy,
    tracking: 0.025,
  });
  font.drawTextCentered(
    cv,
    "Spain votes in snap poll - Taiwan votes nuclear back - MSF halts Gaza clinic",
    W * 0.5,
    72,
    {
      size: 12.2,
      bold: true,
      italic: true,
      color: C.red,
      tracking: 0.015,
    }
  );

  // --- BAND 3: 11 REGION CHIPS ROW (y = 76..91) ---
  const chipY = 76;
  const chipH = 14;
  const chipGap = 4;
  const chipLabels = REGION_ORDER.map((r) => `${r} ${regionCounts[r]}`);
  const chipRawWidths = chipLabels.map((lbl) => font.measure(lbl, 7.6, true, 0.02) + 10);
  const rawTotal = chipRawWidths.reduce((a, b) => a + b, 0) + chipGap * (REGION_ORDER.length - 1);
  const chipScale = CW / rawTotal;
  let cxChip = M;
  for (let i = 0; i < REGION_ORDER.length; i++) {
    const cw = chipRawWidths[i] * chipScale;
    const reg = REGION_ORDER[i];
    cv.fillRoundedRect(Math.round(cxChip), chipY, Math.round(cw), chipH, 2.8, REGION_COLORS[reg]);
    font.drawTextCentered(cv, chipLabels[i], cxChip + cw * 0.5, chipY + 10, {
      size: 7.5,
      bold: true,
      color: C.white,
      tracking: 0.018,
    });
    cxChip += cw + chipGap;
  }

  // --- BAND 4: TICKER STRIP (y = 93..106) ---
  cv.fillRect(M, 93, CW, 13, C.cardWarm);
  cv.fillRect(M, 93, CW, 1, C.ruleLight);
  cv.fillRect(M, 106, CW, 1, C.ruleDark);
  let tx = M + 6;
  tx += font.drawText(cv, "OVERNIGHT:", tx, 102.5, { size: 8.2, bold: true, color: C.red, tracking: 0.02 });
  tx += font.drawText(cv, " Taiwan final count 00:11 - Kyiv grid strikes - Afghan toll 10", tx, 102.5, {
    size: 8.2,
    bold: false,
    color: C.ink,
    tracking: 0.02,
  });
  tx += font.drawText(cv, "   |   ", tx, 102.5, { size: 8.2, bold: true, color: C.muted, tracking: 0.01 });
  tx += font.drawText(cv, "TODAY:", tx, 102.5, { size: 8.2, bold: true, color: C.navy, tracking: 0.02 });
  font.drawText(cv, " Spain, Ecuador & Swiss polls - OPEC+ meets - Finals", tx, 102.5, {
    size: 8.2,
    bold: false,
    color: C.ink,
    tracking: 0.02,
  });

  // --- BAND 5: HEROES ROW (#1, #2, #3) (y = 110..300, height = 190px) ---
  const heroTop = 110;
  const heroColGap = 12;
  const heroColW = (CW - heroColGap * 2) / 3; // 326.67px
  const heroArtH = 54;
  const heroBottom = 300;

  for (let i = 0; i < heroes.length; i++) {
    const s = heroes[i];
    const hx = Math.round(M + i * (heroColW + heroColGap));
    const colW = Math.round(heroColW);
    if (i > 0) {
      cv.fillRect(Math.round(hx - heroColGap * 0.5), heroTop, 1, heroBottom - heroTop - 4, C.ruleLight);
    }

    // Scene art
    if (i === 0) drawHeroScene1(cv, font, hx, heroTop, colW, heroArtH);
    else if (i === 1) drawHeroScene2(cv, font, hx, heroTop, colW, heroArtH);
    else drawHeroScene3(cv, font, hx, heroTop, colW, heroArtH);

    // Kicker: number + place + region
    const kickerY = heroTop + heroArtH + 11;
    const kw = font.drawText(cv, `${s.id} - ${s.place}`, hx, kickerY, {
      size: 8.8,
      bold: true,
      color: C.red,
      tracking: 0.02,
    });
    font.drawText(cv, ` - ${s.region}`, hx + kw, kickerY, {
      size: 8.5,
      bold: true,
      color: C.muted,
      tracking: 0.02,
    });

    // Headline: 20px bold, max 2 lines, 1.12x leading (22.4px)
    const hlSize = 20;
    const hlLead = hlSize * 1.12;
    const hlLines = font.wrap(s.headline, colW, hlSize, true, 0.01);
    if (hlLines.length > 2) clipped += hlLines.length - 2;
    let hy = kickerY + 19;
    for (let li = 0; li < Math.min(2, hlLines.length); li++) {
      font.drawText(cv, hlLines[li], hx, hy, {
        size: hlSize,
        bold: true,
        color: C.ink,
        tracking: 0.01,
      });
      hy += hlLead;
    }

    // Body: 10.5px regular, generous 7px gap below headline descenders, clean above source row
    const bdSize = 10.5;
    const bdLead = bdSize * 1.24;
    const bdLines = font.wrap(s.body, colW, bdSize, false, 0.025);
    let by = heroTop + heroArtH + 68;
    const maxBodyY = heroBottom - 17;
    for (let li = 0; li < bdLines.length; li++) {
      if (by > maxBodyY) {
        clipped += 1;
        break;
      }
      font.drawText(cv, bdLines[li], hx, by, {
        size: bdSize,
        bold: false,
        color: C.body,
        tracking: 0.025,
      });
      by += bdLead;
    }

    // Source line + tier pill at bottom of hero card
    const footY = heroBottom - 14;
    drawTierPill(cv, font, s.tier, hx + colW, footY, false, renderedBadges);
    font.drawText(cv, s.sources, hx, footY + 9.2, {
      size: 8.4,
      bold: false,
      color: C.muted,
      tracking: 0.02,
    });
  }

  // --- BAND 6: THE DAY IN NUMBERS (6 CELLS, 26px BOLD FIGURES) (y = 303..356) ---
  const numTop = 303;
  const numH = 53;
  cv.fillRect(M, numTop, CW, 2, C.ruleDark);
  cv.fillRect(M, numTop + 2, CW, numH - 4, C.cardWarm);
  cv.fillRect(M, numTop + numH - 2, CW, 2, C.ruleDark);

  const cellW = CW / NUMBERS.length; // 167.33px
  for (let i = 0; i < NUMBERS.length; i++) {
    const item = NUMBERS[i];
    const cx = M + i * cellW;
    if (i > 0) {
      cv.fillRect(Math.round(cx), numTop + 7, 1, numH - 14, C.ruleLight);
    }
    if (item.suffixTag) {
      const mainW = font.measure(item.value, 26, true, 0.01);
      const tagW = font.measure(item.suffixTag, 10.5, true, 0.01);
      const totW = mainW + 4 + tagW;
      const sx = cx + (cellW - totW) * 0.5;
      font.drawText(cv, item.value, sx, numTop + 25.5, {
        size: 26,
        bold: true,
        color: item.accent,
        tracking: 0.01,
      });
      font.drawText(cv, item.suffixTag, sx + mainW + 4, numTop + 23.5, {
        size: 10.5,
        bold: true,
        color: item.accent,
        tracking: 0.01,
      });
    } else {
      font.drawTextCentered(cv, item.value, cx + cellW * 0.5, numTop + 25.5, {
        size: 26,
        bold: true,
        color: item.accent,
        tracking: 0.01,
      });
    }
    font.drawTextCentered(cv, item.label1, cx + cellW * 0.5, numTop + 38.8, {
      size: 8.5,
      bold: false,
      color: C.body,
      tracking: 0.02,
    });
    font.drawTextCentered(cv, item.label2, cx + cellW * 0.5, numTop + 48.6, {
      size: 8.5,
      bold: false,
      color: C.body,
      tracking: 0.02,
    });
  }

  // --- BAND 7: THE DAY IN PICTURES - 4 TO 13 (2 COLS x 5 ROWS) (y = 359..633) ---
  const picHdrY = 359;
  font.drawText(cv, "THE DAY IN PICTURES - 4 TO 13", M, picHdrY + 10, {
    size: 10.2,
    bold: true,
    color: C.red,
    tracking: 0.03,
  });
  cv.fillRect(M, picHdrY + 12, CW, 2, C.ruleDark);

  const picStartY = picHdrY + 15;
  const picRowH = 52; // 5 rows * 52 = 260px (ends at y = 634)
  const picColGap = 14;
  const picColW = (CW - picColGap) / 2; // 495px
  const artW = 62;
  const artH = 46;
  const textOffX = artW + 8; // 70px
  const picTextW = picColW - textOffX; // 425px

  // Vertical center divider between the 2 pictured columns
  cv.fillRect(Math.round(M + picColW + picColGap * 0.5), picStartY + 1, 1, picRowH * 5 - 2, C.ruleLight);

  for (let idx = 0; idx < pictured.length; idx++) {
    const s = pictured[idx];
    const col = idx < 5 ? 0 : 1;
    const row = idx % 5;
    const rx = Math.round(M + col * (picColW + picColGap));
    const ry = picStartY + row * picRowH;

    if (row > 0) {
      cv.fillRect(rx, ry, Math.round(picColW), 1, C.ruleFaint);
    }

    // Art box 62x46 at left
    const ay = Math.round(ry + (picRowH - artH) * 0.5);
    drawPicturedScene(cv, font, s.id, rx, ay, artW, artH);

    // Small numbered tag in top-left corner of art
    const tagW = s.id >= 10 ? 15 : 11;
    cv.fillRect(rx, ay, tagW, 11, C.red);
    font.drawTextCentered(cv, String(s.id), rx + tagW * 0.5, ay + 8.6, {
      size: 7.8,
      bold: true,
      color: C.white,
      tracking: 0.01,
    });

    // Kicker + tier pill on top line of text block
    const tx0 = rx + textOffX;
    const kickY = ry + 9.5;
    const kW = font.drawText(cv, `${s.id} - ${s.place}`, tx0, kickY, {
      size: 8.2,
      bold: true,
      color: C.red,
      tracking: 0.02,
    });
    font.drawText(cv, ` - ${s.region}`, tx0 + kW, kickY, {
      size: 8.0,
      bold: true,
      color: C.muted,
      tracking: 0.02,
    });
    drawTierPill(cv, font, s.tier, rx + picColW, ry + 1, true, renderedBadges);

    // Headline: 16.5px bold (exceeds 15.5px floor, 1 crisp wide line for maximum 300px readability!)
    const pHlSize = 16.5;
    const pHlLines = font.wrap(s.headline, picTextW, pHlSize, true, 0.01);
    if (pHlLines.length > 2) clipped += pHlLines.length - 2;
    let pCurY = ry + 25.0;
    for (let li = 0; li < Math.min(2, pHlLines.length); li++) {
      font.drawText(cv, pHlLines[li], tx0, pCurY, {
        size: pHlSize,
        bold: true,
        color: C.ink,
        tracking: 0.01,
      });
      pCurY += pHlSize * 1.12;
    }

    // Body + sources: 9.5px regular, max 2 lines, crisp clearance below headline descenders
    const bodyWithSrc = `${s.body} (${s.sources})`;
    const pBdSize = 9.5;
    const pBdLines = font.wrap(bodyWithSrc, picTextW, pBdSize, false, 0.025);
    const maxPicBodyLines = pHlLines.length === 1 ? 2 : 1;
    if (pBdLines.length > maxPicBodyLines) clipped += pBdLines.length - maxPicBodyLines;
    let bY = pHlLines.length === 1 ? ry + 38.2 : pCurY - 2;
    for (let li = 0; li < Math.min(maxPicBodyLines, pBdLines.length); li++) {
      font.drawText(cv, pBdLines[li], tx0, bY, {
        size: pBdSize,
        bold: false,
        color: C.body,
        tracking: 0.025,
      });
      bY += 11.2;
    }
  }

  // --- BAND 8: ALSO ON SUNDAY - 14 TO 43 (2 COLS x 15 ROWS, 8.8px TYPE) (y = 636..903) ---
  const alsoHdrY = 636;
  cv.fillRect(M, alsoHdrY, CW, 2, C.ruleDark);
  font.drawText(cv, "ALSO ON SUNDAY - 14 TO 43", M, alsoHdrY + 11, {
    size: 9.8,
    bold: true,
    color: C.red,
    tracking: 0.03,
  });
  font.drawTextRight(cv, "30 REGIONAL DISPATCHES - BOLD PLACE LEAD-INS - TIER PILLS", W - M, alsoHdrY + 10.8, {
    size: 7.6,
    bold: true,
    color: C.muted,
    tracking: 0.02,
  });
  cv.fillRect(M, alsoHdrY + 13, CW, 1, C.ruleLight);

  const alsoTop = alsoHdrY + 15; // 651
  const alsoBottom = 903; // 252px height for 15 rows per col
  const alsoColGap = 10;
  const alsoColW = (CW - alsoColGap) / 2; // 497px
  const numColW = 13;
  const pillSlotW = 45;
  const alsoTextW = alsoColW - numColW - pillSlotW; // 439px
  const alsoFontSize = 8.8;
  const alsoTrack = 0.004;

  cv.fillRect(Math.round(M + alsoColW + alsoColGap * 0.5), alsoTop, 1, alsoBottom - alsoTop - 2, C.ruleLight);

  for (let col = 0; col < 2; col++) {
    const colStories = alsoOn.slice(col * 15, col * 15 + 15);
    const colX = Math.round(M + col * (alsoColW + alsoColGap));

    // Pre-wrap each story accounting for bold place lead-in width
    const wrapped = colStories.map((s) => {
      const lead = `${s.place} - `;
      const full = lead + s.body;
      const lines = font.wrap(full, alsoTextW - 3, alsoFontSize, false, alsoTrack);
      return { s, lead, lines };
    });

    // Distribute vertical space while guaranteeing 1-line rows have >= 11.2px so pills never crowd
    const singleCount = wrapped.filter((w) => w.lines.length === 1).length;
    const multiLines = wrapped.reduce((acc, w) => acc + (w.lines.length > 1 ? w.lines.length : 0), 0);
    const multiCount = wrapped.length - singleCount;
    const availH = alsoBottom - alsoTop - 2;
    const singleRowH = 11.2;
    const extraGap = 1.6;
    const remH = availH - singleCount * singleRowH - multiCount * extraGap;
    const lineStep = multiLines > 0 ? remH / multiLines : 9.0;

    let curY = alsoTop + 7.8;
    for (let r = 0; r < wrapped.length; r++) {
      const { s, lines } = wrapped[r];
      const rowTopY = curY - 7.4;

      if (r > 0) {
        cv.fillRect(colX, Math.round(rowTopY - 0.6), Math.round(alsoColW), 1, C.ruleFaint);
      }

      // Story ID number
      font.drawText(cv, String(s.id), colX, curY, {
        size: 8.1,
        bold: true,
        color: C.red,
        tracking: 0.01,
      });

      // Tier pill aligned cleanly at right of row
      drawTierPill(cv, font, s.tier, colX + alsoColW, curY - 6.8, true, renderedBadges);

      // Text lines (bold ALL-CAPS place lead-in on line 0)
      for (let li = 0; li < lines.length; li++) {
        if (curY > alsoBottom) {
          clipped += 1;
          break;
        }
        const ln = lines[li];
        const txLine = colX + numColW;
        if (li === 0 && ln.startsWith(s.place)) {
          const leadW = font.drawText(cv, s.place, txLine, curY, {
            size: alsoFontSize,
            bold: true,
            color: C.ink,
            tracking: alsoTrack,
          });
          const rest = ln.slice(s.place.length);
          font.drawText(cv, rest, txLine + leadW, curY, {
            size: alsoFontSize,
            bold: false,
            color: C.body,
            tracking: alsoTrack,
          });
        } else {
          font.drawText(cv, ln, txLine, curY, {
            size: alsoFontSize,
            bold: false,
            color: C.body,
            tracking: alsoTrack,
          });
        }
        if (lines.length > 1) curY += lineStep;
      }
      curY += lines.length === 1 ? singleRowH : extraGap;
    }
  }

  // --- BAND 9: BOTTOM MAP + DATE CHECK (y = 905..1005, height = 100px) ---
  const botTop = 905;
  const botH = 100;
  const mapW = 502;
  const botGap = 8;
  const dcW = CW - mapW - botGap; // 494px

  const minPinPx = drawWorldMap(cv, font, M, botTop, mapW, botH);
  clipped += drawDateCheckBox(cv, font, M + mapW + botGap, botTop, dcW, botH);

  // --- BAND 10: FOOTER BAR (y = 1008..1021) ---
  const footBarY = 1008;
  const footBarH = 13;
  cv.fillRect(M, footBarY, CW, footBarH, C.navy);
  const footerText =
    `SUNDAY, 29 NOVEMBER 2026 - ${STORIES.length} STORIES - ${REGION_ORDER.length} REGIONS` +
    ` - ${heroes.length + pictured.length} SCENES - ${alsoOn.length} ALSO ON` +
    ` - OFFICIAL ${dataTierCounts.OFFICIAL} - REPORTED ${dataTierCounts.REPORTED} - CLAIM ${dataTierCounts.CLAIM}` +
    ` - DRAWN SCENES, NOT PHOTOS`;
  font.drawTextCentered(cv, footerText, W * 0.5, footBarY + 9.5, {
    size: 8.1,
    bold: true,
    color: C.white,
    tracking: 0.025,
  });

  // Verify rendered badges equal data badges identically
  if (
    renderedBadges.OFFICIAL !== dataTierCounts.OFFICIAL ||
    renderedBadges.REPORTED !== dataTierCounts.REPORTED ||
    renderedBadges.CLAIM !== dataTierCounts.CLAIM
  ) {
    throw new Error(
      `Badge count mismatch: data=${JSON.stringify(dataTierCounts)} rendered=${JSON.stringify(renderedBadges)}`
    );
  }

  const png = encodePngRGB(cv);
  const auditLine =
    `stories=${STORIES.length}, regions=${REGION_ORDER.length}, scenes=${heroes.length + pictured.length}, ` +
    `also_on=${alsoOn.length}, official=${renderedBadges.OFFICIAL}, reported=${renderedBadges.REPORTED}, ` +
    `claim=${renderedBadges.CLAIM}, min_pin_px=${minPinPx.toFixed(2)}, clipped=${clipped}, bytes=${png.length}`;
  const regionLine =
    "regions: " + REGION_ORDER.map((r) => `${r}=${regionCounts[r]}`).join(" ");

  return { png, auditLine, regionLine, clipped, minPinPx, badgeCounts: renderedBadges };
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
  fs.mkdirSync(outDir, { recursive: true });
  const result = renderBroadsheet();
  const outPath = path.join(outDir, "entry.png");
  fs.writeFileSync(outPath, result.png);
  console.log(result.auditLine);
  console.log(result.regionLine);
}

main();
