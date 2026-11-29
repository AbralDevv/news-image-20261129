import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

// ============================================================================
// Broadsheet PNG Renderer for Sunday, 29 November 2026 (news-image-20261129)
// Pure Node 22 TypeScript (stdlib only: node:fs, node:path, node:zlib)
// Deterministic 1024x1024 RGB8 PNG with adaptive scanline filtering.
// ============================================================================

const W = 1024;
const H = 1024;

type RGB = readonly [number, number, number];
type Tier = 'OFFICIAL' | 'REPORTED' | 'CLAIM';
type RegionKey =
  | 'EUROPE'
  | 'E. EUROPE'
  | 'MIDDLE EAST'
  | 'AFRICA'
  | 'S. ASIA'
  | 'E. ASIA'
  | 'SE ASIA'
  | 'OCEANIA'
  | 'N. AMERICA'
  | 'LATAM'
  | 'WORLD';

const REGION_ORDER: readonly RegionKey[] = [
  'EUROPE',
  'E. EUROPE',
  'MIDDLE EAST',
  'AFRICA',
  'S. ASIA',
  'E. ASIA',
  'SE ASIA',
  'OCEANIA',
  'N. AMERICA',
  'LATAM',
  'WORLD',
];

// Editorial colour palette — warm archival broadsheet with disciplined accents
const COL = {
  paper: [250, 248, 242] as RGB,
  paperTint: [242, 238, 228] as RGB,
  cardBg: [255, 254, 250] as RGB,
  ink: [20, 25, 35] as RGB,
  inkBody: [42, 49, 62] as RGB,
  inkMuted: [92, 99, 112] as RGB,
  navy: [23, 52, 98] as RGB,
  navyLight: [232, 239, 249] as RGB,
  crimson: [166, 28, 34] as RGB,
  crimsonDark: [128, 18, 24] as RGB,
  crimsonLight: [251, 236, 236] as RGB,
  teal: [24, 106, 86] as RGB,
  tealLight: [232, 245, 241] as RGB,
  amber: [176, 102, 16] as RGB,
  amberLight: [253, 244, 228] as RGB,
  ruleDark: [36, 44, 58] as RGB,
  ruleMid: [184, 178, 166] as RGB,
  ruleLight: [218, 212, 200] as RGB,
  ocean: [228, 239, 248] as RGB,
  land: [145, 168, 189] as RGB,
  landStroke: [112, 136, 158] as RGB,
  white: [255, 255, 255] as RGB,
  skyBlue: [215, 232, 247] as RGB,
  gold: [222, 172, 34] as RGB,
  green: [46, 134, 86] as RGB,
  slate: [72, 86, 104] as RGB,
  nightSky: [26, 37, 58] as RGB,
  orange: [218, 104, 34] as RGB,
};

// ----------------------------------------------------------------------------
// Canvas & Anti-Aliased Vector Primitives
// ----------------------------------------------------------------------------

class Surface {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8Array;
  clipCount = 0;

  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      const o = i * 3;
      this.data[o] = bg[0];
      this.data[o + 1] = bg[1];
      this.data[o + 2] = bg[2];
    }
  }

  blendPx(x: number, y: number, c: RGB, a: number): void {
    if (a <= 0.002) return;
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const o = (iy * this.w + ix) * 3;
    if (a >= 0.998) {
      this.data[o] = c[0];
      this.data[o + 1] = c[1];
      this.data[o + 2] = c[2];
      return;
    }
    const inv = 1 - a;
    this.data[o] = (this.data[o] * inv + c[0] * a + 0.5) | 0;
    this.data[o + 1] = (this.data[o + 1] * inv + c[1] * a + 0.5) | 0;
    this.data[o + 2] = (this.data[o + 2] * inv + c[2] * a + 0.5) | 0;
  }

  fillRect(x: number, y: number, w: number, h: number, c: RGB, alpha = 1): void {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.w, Math.ceil(x + w));
    const y1 = Math.min(this.h, Math.ceil(y + h));
    for (let py = y0; py < y1; py++) {
      const cy = Math.min(py + 1, y + h) - Math.max(py, y);
      if (cy <= 0) continue;
      for (let px = x0; px < x1; px++) {
        const cx = Math.min(px + 1, x + w) - Math.max(px, x);
        if (cx <= 0) continue;
        this.blendPx(px, py, c, alpha * cx * cy);
      }
    }
  }

  strokeRect(x: number, y: number, w: number, h: number, t: number, c: RGB, alpha = 1): void {
    this.fillRect(x, y, w, t, c, alpha);
    this.fillRect(x, y + h - t, w, t, c, alpha);
    this.fillRect(x, y + t, t, Math.max(0, h - 2 * t), c, alpha);
    this.fillRect(x + w - t, y + t, t, Math.max(0, h - 2 * t), c, alpha);
  }

  fillRoundRect(x: number, y: number, w: number, h: number, r: number, c: RGB, alpha = 1): void {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    const x0 = Math.max(0, Math.floor(x - 1));
    const y0 = Math.max(0, Math.floor(y - 1));
    const x1 = Math.min(this.w - 1, Math.ceil(x + w + 1));
    const y1 = Math.min(this.h - 1, Math.ceil(y + h + 1));
    const cx0 = x + rr;
    const cy0 = y + rr;
    const cx1 = x + w - rr;
    const cy1 = y + h - rr;
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5;
      const dy = sy < cy0 ? cy0 - sy : sy > cy1 ? sy - cy1 : 0;
      for (let px = x0; px <= x1; px++) {
        const sx = px + 0.5;
        const dx = sx < cx0 ? cx0 - sx : sx > cx1 ? sx - cx1 : 0;
        const d =
          dx > 0 && dy > 0
            ? Math.hypot(dx, dy) - rr
            : Math.max(x - sx, sx - (x + w), y - sy, sy - (y + h));
        const cov = Math.max(0, Math.min(1, 0.5 - d));
        if (cov > 0) this.blendPx(px, py, c, alpha * cov);
      }
    }
  }

  strokeRoundRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    t: number,
    c: RGB,
    alpha = 1
  ): void {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    const halfT = t * 0.5;
    const x0 = Math.max(0, Math.floor(x - halfT - 1));
    const y0 = Math.max(0, Math.floor(y - halfT - 1));
    const x1 = Math.min(this.w - 1, Math.ceil(x + w + halfT + 1));
    const y1 = Math.min(this.h - 1, Math.ceil(y + h + halfT + 1));
    const cx0 = x + rr;
    const cy0 = y + rr;
    const cx1 = x + w - rr;
    const cy1 = y + h - rr;
    for (let py = y0; py <= y1; py++) {
      const sy = py + 0.5;
      const dy = sy < cy0 ? cy0 - sy : sy > cy1 ? sy - cy1 : 0;
      for (let px = x0; px <= x1; px++) {
        const sx = px + 0.5;
        const dx = sx < cx0 ? cx0 - sx : sx > cx1 ? sx - cx1 : 0;
        const sd =
          dx > 0 && dy > 0
            ? Math.hypot(dx, dy) - rr
            : Math.max(x - sx, sx - (x + w), y - sy, sy - (y + h));
        const cov = Math.max(0, Math.min(1, halfT + 0.5 - Math.abs(sd + halfT)));
        if (cov > 0) this.blendPx(px, py, c, alpha * cov);
      }
    }
  }

  fillCircle(cx: number, cy: number, r: number, c: RGB, alpha = 1): void {
    const x0 = Math.max(0, Math.floor(cx - r - 1));
    const y0 = Math.max(0, Math.floor(cy - r - 1));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + r + 1));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + r + 1));
    for (let py = y0; py <= y1; py++) {
      const dy = py + 0.5 - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px + 0.5 - cx;
        const d = Math.hypot(dx, dy) - r;
        const cov = Math.max(0, Math.min(1, 0.5 - d));
        if (cov > 0) this.blendPx(px, py, c, alpha * cov);
      }
    }
  }

  strokeCircle(cx: number, cy: number, r: number, t: number, c: RGB, alpha = 1): void {
    const hr = t * 0.5;
    const outer = r + hr + 1;
    const x0 = Math.max(0, Math.floor(cx - outer));
    const y0 = Math.max(0, Math.floor(cy - outer));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + outer));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + outer));
    for (let py = y0; py <= y1; py++) {
      const dy = py + 0.5 - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px + 0.5 - cx;
        const d = Math.abs(Math.hypot(dx, dy) - r) - hr;
        const cov = Math.max(0, Math.min(1, 0.5 - d));
        if (cov > 0) this.blendPx(px, py, c, alpha * cov);
      }
    }
  }

  drawSegment(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    c: RGB,
    alpha = 1,
    inkBoost = 1.0
  ): void {
    const r = width * 0.5;
    const pad = r + 1.1;
    const minX = Math.max(0, Math.floor(Math.min(x1, x2) - pad));
    const maxX = Math.min(this.w - 1, Math.ceil(Math.max(x1, x2) + pad));
    const minY = Math.max(0, Math.floor(Math.min(y1, y2) - pad));
    const maxY = Math.min(this.h - 1, Math.ceil(Math.max(y1, y2) + pad));
    const vx = x2 - x1;
    const vy = y2 - y1;
    const len2 = vx * vx + vy * vy;

    for (let py = minY; py <= maxY; py++) {
      const sy = py + 0.5;
      for (let px = minX; px <= maxX; px++) {
        const sx = px + 0.5;
        let t = 0;
        if (len2 > 1e-6) {
          t = ((sx - x1) * vx + (sy - y1) * vy) / len2;
          if (t < 0) t = 0;
          else if (t > 1) t = 1;
        }
        const dx = sx - (x1 + t * vx);
        const dy = sy - (y1 + t * vy);
        const d = Math.hypot(dx, dy) - r;
        let cov = 0.55 - d;
        if (cov <= 0) continue;
        if (cov > 1) cov = 1;
        if (inkBoost !== 1.0 && cov < 1) {
          cov = Math.min(1, Math.pow(cov, 1 / inkBoost));
        }
        this.blendPx(px, py, c, alpha * cov);
      }
    }
  }

  drawDashedLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    dash: number,
    gap: number,
    c: RGB,
    alpha = 1
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return;
    const ux = dx / len;
    const uy = dy / len;
    let pos = 0;
    while (pos < len) {
      const end = Math.min(len, pos + dash);
      this.drawSegment(x1 + ux * pos, y1 + uy * pos, x1 + ux * end, y1 + uy * end, width, c, alpha);
      pos += dash + gap;
    }
  }

  // 4x4 supersampled scanline polygon fill (crisp edges for maps & flat art)
  fillPolygon(pts: ReadonlyArray<readonly [number, number]>, c: RGB, alpha = 1): void {
    const n = pts.length;
    if (n < 3) return;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      const [px, py] = pts[i];
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    }
    const ix0 = Math.max(0, Math.floor(minX));
    const ix1 = Math.min(this.w - 1, Math.ceil(maxX));
    const iy0 = Math.max(0, Math.floor(minY));
    const iy1 = Math.min(this.h - 1, Math.ceil(maxY));
    if (ix0 > ix1 || iy0 > iy1) return;

    const sub = 4;
    const invSub = 1 / sub;
    const wSpan = ix1 - ix0 + 1;
    const rowCov = new Float32Array(wSpan);
    const xs: number[] = [];

    for (let py = iy0; py <= iy1; py++) {
      rowCov.fill(0);
      for (let sy = 0; sy < sub; sy++) {
        const y = py + (sy + 0.5) * invSub;
        xs.length = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xA, yA] = pts[j];
          const [xB, yB] = pts[i];
          if ((yA <= y && yB > y) || (yB <= y && yA > y)) {
            xs.push(xA + ((y - yA) * (xB - xA)) / (yB - yA));
          }
        }
        if (xs.length < 2) continue;
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const a = Math.max(ix0, xs[k]);
          const b = Math.min(ix1 + 1, xs[k + 1]);
          if (b <= a) continue;
          const p0 = Math.floor(a);
          const p1 = Math.floor(b);
          for (let px = p0; px <= p1 && px <= ix1; px++) {
            const overlap = Math.min(px + 1, b) - Math.max(px, a);
            if (overlap > 0) rowCov[px - ix0] += overlap * invSub;
          }
        }
      }
      for (let i = 0; i < wSpan; i++) {
        const cov = rowCov[i];
        if (cov > 0.004) this.blendPx(ix0 + i, py, c, alpha * Math.min(1, cov));
      }
    }
  }

  strokePolygon(
    pts: ReadonlyArray<readonly [number, number]>,
    width: number,
    c: RGB,
    alpha = 1,
    closed = true
  ): void {
    const n = pts.length;
    if (n < 2) return;
    const limit = closed ? n : n - 1;
    for (let i = 0; i < limit; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      this.drawSegment(a[0], a[1], b[0], b[1], width, c, alpha);
    }
  }
}

// ----------------------------------------------------------------------------
// Editorial Vector Typography Engine (Proportional Serif + Hinted Sans)
// Coordinate box: y=0 cap-top, y=34 x-height, y=100 baseline, y=126 descender
// Stroke commands: M x y | L x y | Q cx cy x y (smooth quadratic Bezier)
// ----------------------------------------------------------------------------

interface GlyphDef {
  w: number;
  p: string;
  serifs?: ReadonlyArray<readonly [number, number, number]>; // [x, y, halfLen]
}

const GLYPHS: Record<string, GlyphDef> = {
  ' ': { w: 30, p: '' },
  A: {
    w: 72,
    p: 'M 8 100 L 36 4 L 64 100 M 18 68 L 54 68',
    serifs: [[8, 100, 9], [64, 100, 9]],
  },
  B: {
    w: 66,
    p: 'M 14 4 L 14 100 M 14 4 L 40 4 Q 58 4 58 26 Q 58 48 40 49 L 14 49 M 40 49 Q 62 49 62 74 Q 62 100 40 100 L 14 100',
    serifs: [[14, 4, 8], [14, 100, 8]],
  },
  C: {
    w: 68,
    p: 'M 60 22 Q 52 4 36 4 Q 10 4 10 52 Q 10 100 36 100 Q 53 100 61 82',
  },
  D: {
    w: 70,
    p: 'M 14 4 L 14 100 M 14 4 L 35 4 Q 64 4 64 52 Q 64 100 35 100 L 14 100',
    serifs: [[14, 4, 8], [14, 100, 8]],
  },
  E: {
    w: 60,
    p: 'M 14 4 L 14 100 M 14 4 L 54 4 M 14 50 L 48 50 M 14 100 L 55 100',
    serifs: [[14, 4, 7], [14, 100, 7]],
  },
  F: {
    w: 56,
    p: 'M 14 4 L 14 100 M 14 4 L 52 4 M 14 51 L 46 51',
    serifs: [[14, 4, 7], [14, 100, 9]],
  },
  G: {
    w: 72,
    p: 'M 62 22 Q 54 4 37 4 Q 10 4 10 52 Q 10 100 38 100 Q 56 100 63 86 L 63 54 L 40 54',
  },
  H: {
    w: 72,
    p: 'M 14 4 L 14 100 M 58 4 L 58 100 M 14 50 L 58 50',
    serifs: [[14, 4, 8], [14, 100, 8], [58, 4, 8], [58, 100, 8]],
  },
  I: {
    w: 32,
    p: 'M 16 4 L 16 100',
    serifs: [[16, 4, 9], [16, 100, 9]],
  },
  J: {
    w: 52,
    p: 'M 38 4 L 38 76 Q 38 100 22 100 Q 9 100 6 86',
    serifs: [[38, 4, 9]],
  },
  K: {
    w: 66,
    p: 'M 14 4 L 14 100 M 58 4 L 15 55 M 28 42 L 60 100',
    serifs: [[14, 4, 8], [14, 100, 8], [60, 100, 8]],
  },
  L: {
    w: 56,
    p: 'M 14 4 L 14 100 L 52 100',
    serifs: [[14, 4, 8], [14, 100, 7]],
  },
  M: {
    w: 86,
    p: 'M 12 100 L 12 4 L 43 72 L 74 4 L 74 100',
    serifs: [[12, 100, 8], [74, 100, 8], [12, 4, 6], [74, 4, 6]],
  },
  N: {
    w: 72,
    p: 'M 14 100 L 14 4 L 58 100 L 58 4',
    serifs: [[14, 100, 8], [58, 4, 8], [14, 4, 6]],
  },
  O: {
    w: 74,
    p: 'M 37 4 Q 65 4 65 52 Q 65 100 37 100 Q 9 100 9 52 Q 9 4 37 4',
  },
  P: {
    w: 62,
    p: 'M 14 4 L 14 100 M 14 4 L 38 4 Q 58 4 58 29 Q 58 54 38 54 L 14 54',
    serifs: [[14, 4, 8], [14, 100, 9]],
  },
  Q: {
    w: 74,
    p: 'M 37 4 Q 65 4 65 52 Q 65 100 37 100 Q 9 100 9 52 Q 9 4 37 4 M 44 82 L 67 109',
  },
  R: {
    w: 66,
    p: 'M 14 4 L 14 100 M 14 4 L 38 4 Q 58 4 58 28 Q 58 52 38 52 L 14 52 M 36 52 L 59 100',
    serifs: [[14, 4, 8], [14, 100, 8], [59, 100, 8]],
  },
  S: {
    w: 60,
    p: 'M 53 20 Q 48 4 31 4 Q 11 4 11 25 Q 11 44 31 49 Q 55 55 55 77 Q 55 100 31 100 Q 13 100 8 83',
  },
  T: {
    w: 62,
    p: 'M 6 4 L 56 4 M 31 4 L 31 100',
    serifs: [[31, 100, 10]],
  },
  U: {
    w: 70,
    p: 'M 14 4 L 14 68 Q 14 100 35 100 Q 56 100 56 68 L 56 4',
    serifs: [[14, 4, 8], [56, 4, 8]],
  },
  V: {
    w: 68,
    p: 'M 8 4 L 34 100 L 60 4',
    serifs: [[8, 4, 8], [60, 4, 8]],
  },
  W: {
    w: 92,
    p: 'M 8 4 L 24 100 L 46 28 L 68 100 L 84 4',
    serifs: [[8, 4, 7], [84, 4, 7]],
  },
  X: {
    w: 66,
    p: 'M 10 4 L 56 100 M 56 4 L 10 100',
    serifs: [[10, 4, 8], [56, 4, 8], [10, 100, 8], [56, 100, 8]],
  },
  Y: {
    w: 64,
    p: 'M 8 4 L 32 54 L 56 4 M 32 54 L 32 100',
    serifs: [[8, 4, 8], [56, 4, 8], [32, 100, 9]],
  },
  Z: {
    w: 62,
    p: 'M 10 4 L 54 4 L 10 100 L 55 100',
  },
  a: {
    w: 54,
    p: 'M 12 45 Q 20 34 32 34 Q 46 34 46 52 L 46 100 M 46 62 L 26 62 Q 9 62 9 81 Q 9 100 26 100 Q 40 100 46 88',
  },
  b: {
    w: 58,
    p: 'M 12 2 L 12 100 M 12 50 Q 20 34 34 34 Q 51 34 51 67 Q 51 100 34 100 Q 20 100 12 85',
  },
  c: {
    w: 50,
    p: 'M 45 48 Q 40 34 28 34 Q 9 34 9 67 Q 9 100 28 100 Q 41 100 46 86',
  },
  d: {
    w: 58,
    p: 'M 46 2 L 46 100 M 46 50 Q 38 34 24 34 Q 8 34 8 67 Q 8 100 24 100 Q 38 100 46 85',
  },
  e: {
    w: 54,
    p: 'M 10 65 L 47 65 Q 47 34 28 34 Q 9 34 9 67 Q 9 100 29 100 Q 41 100 46 89',
  },
  f: {
    w: 36,
    p: 'M 32 6 Q 16 2 16 22 L 16 100 M 6 36 L 30 36',
  },
  g: {
    w: 56,
    p: 'M 46 35 L 46 102 Q 46 125 27 125 Q 15 125 10 116 M 46 50 Q 38 34 25 34 Q 9 34 9 65 Q 9 96 25 96 Q 38 96 46 82',
  },
  h: {
    w: 56,
    p: 'M 12 2 L 12 100 M 12 52 Q 19 34 33 34 Q 46 34 46 54 L 46 100',
  },
  i: {
    w: 24,
    p: 'M 12 35 L 12 100 M 12 10 L 12 15',
  },
  j: {
    w: 26,
    p: 'M 15 35 L 15 105 Q 15 125 4 125 M 15 10 L 15 15',
  },
  k: {
    w: 52,
    p: 'M 12 2 L 12 100 M 45 35 L 14 69 M 23 59 L 47 100',
  },
  l: {
    w: 24,
    p: 'M 12 2 L 12 100',
  },
  m: {
    w: 82,
    p: 'M 10 35 L 10 100 M 10 50 Q 17 34 29 34 Q 41 34 41 52 L 41 100 M 41 50 Q 48 34 60 34 Q 72 34 72 52 L 72 100',
  },
  n: {
    w: 56,
    p: 'M 12 35 L 12 100 M 12 52 Q 19 34 33 34 Q 46 34 46 54 L 46 100',
  },
  o: {
    w: 56,
    p: 'M 28 34 Q 48 34 48 67 Q 48 100 28 100 Q 8 100 8 67 Q 8 34 28 34',
  },
  p: {
    w: 58,
    p: 'M 12 35 L 12 125 M 12 50 Q 20 34 34 34 Q 51 34 51 67 Q 51 100 34 100 Q 20 100 12 85',
  },
  q: {
    w: 58,
    p: 'M 46 35 L 46 125 M 46 50 Q 38 34 24 34 Q 8 34 8 67 Q 8 100 24 100 Q 38 100 46 85',
  },
  r: {
    w: 38,
    p: 'M 12 35 L 12 100 M 12 54 Q 19 34 34 35',
  },
  s: {
    w: 48,
    p: 'M 42 46 Q 38 34 24 34 Q 9 34 9 49 Q 9 63 25 66 Q 43 70 43 85 Q 43 100 24 100 Q 11 100 7 89',
  },
  t: {
    w: 36,
    p: 'M 16 12 L 16 86 Q 16 100 28 100 L 32 99 M 5 36 L 30 36',
  },
  u: {
    w: 56,
    p: 'M 11 35 L 11 78 Q 11 100 26 100 Q 38 100 45 84 M 45 35 L 45 100',
  },
  v: {
    w: 52,
    p: 'M 7 35 L 26 100 L 45 35',
  },
  w: {
    w: 76,
    p: 'M 6 35 L 21 100 L 38 46 L 55 100 L 70 35',
  },
  x: {
    w: 50,
    p: 'M 8 35 L 42 100 M 42 35 L 8 100',
  },
  y: {
    w: 52,
    p: 'M 7 35 L 26 98 M 45 35 L 20 119 Q 15 125 8 124',
  },
  z: {
    w: 48,
    p: 'M 8 35 L 42 35 L 8 100 L 43 100',
  },
  '0': {
    w: 58,
    p: 'M 29 4 Q 51 4 51 52 Q 51 100 29 100 Q 7 100 7 52 Q 7 4 29 4',
  },
  '1': {
    w: 44,
    p: 'M 12 20 L 26 4 L 26 100 M 10 100 L 40 100',
  },
  '2': {
    w: 56,
    p: 'M 9 26 Q 12 4 30 4 Q 49 4 49 26 Q 49 46 28 66 L 8 100 L 51 100',
  },
  '3': {
    w: 56,
    p: 'M 10 20 Q 15 4 30 4 Q 48 4 48 25 Q 48 46 29 49 L 22 49 M 29 49 Q 51 51 51 75 Q 51 100 29 100 Q 13 100 8 85',
  },
  '4': {
    w: 58,
    p: 'M 42 100 L 42 4 L 7 69 L 53 69',
  },
  '5': {
    w: 56,
    p: 'M 48 4 L 13 4 L 10 47 Q 18 39 30 39 Q 50 39 50 69 Q 50 100 28 100 Q 13 100 8 87',
  },
  '6': {
    w: 58,
    p: 'M 48 16 Q 41 4 29 4 Q 9 4 9 56 Q 9 100 30 100 Q 50 100 50 71 Q 50 43 30 43 Q 15 43 9 59',
  },
  '7': {
    w: 54,
    p: 'M 7 4 L 49 4 L 21 100',
  },
  '8': {
    w: 58,
    p: 'M 29 48 Q 11 48 11 26 Q 11 4 29 4 Q 47 4 47 26 Q 47 48 29 48 Q 50 48 50 74 Q 50 100 29 100 Q 8 100 8 74 Q 8 48 29 48',
  },
  '9': {
    w: 58,
    p: 'M 10 88 Q 17 100 29 100 Q 49 100 49 48 Q 49 4 28 4 Q 8 4 8 33 Q 8 61 28 61 Q 43 61 49 45',
  },
  '.': { w: 22, p: 'M 11 92 L 11 99' },
  ',': { w: 24, p: 'M 12 91 L 12 99 L 7 112' },
  ':': { w: 24, p: 'M 12 42 L 12 48 M 12 92 L 12 99' },
  ';': { w: 24, p: 'M 12 42 L 12 48 M 12 91 L 12 99 L 7 112' },
  '!': { w: 24, p: 'M 12 4 L 12 72 M 12 92 L 12 99' },
  '?': { w: 50, p: 'M 10 24 Q 12 4 27 4 Q 43 4 43 23 Q 43 40 26 52 L 26 70 M 26 92 L 26 99' },
  '-': { w: 34, p: 'M 7 58 L 27 58' },
  '–': { w: 46, p: 'M 6 58 L 40 58' },
  '—': { w: 66, p: 'M 5 58 L 61 58' },
  '/': { w: 38, p: 'M 30 4 L 8 102' },
  '(': { w: 30, p: 'M 24 2 Q 8 32 8 54 Q 8 78 24 108' },
  ')': { w: 30, p: 'M 6 2 Q 22 32 22 54 Q 22 78 6 108' },
  '[': { w: 30, p: 'M 24 2 L 9 2 L 9 108 L 24 108' },
  ']': { w: 30, p: 'M 6 2 L 21 2 L 21 108 L 6 108' },
  "'": { w: 20, p: 'M 10 4 L 10 28' },
  '"': { w: 34, p: 'M 10 4 L 10 28 M 24 4 L 24 28' },
  '+': { w: 52, p: 'M 26 24 L 26 84 M 7 54 L 45 54' },
  '%': {
    w: 72,
    p: 'M 60 6 L 12 98 M 20 8 Q 30 8 30 22 Q 30 36 20 36 Q 10 36 10 22 Q 10 8 20 8 M 52 68 Q 62 68 62 82 Q 62 96 52 96 Q 42 96 42 82 Q 42 68 52 68',
  },
  '$': {
    w: 58,
    p: 'M 49 22 Q 44 8 29 8 Q 11 8 11 27 Q 11 45 29 49 Q 51 54 51 74 Q 51 95 29 95 Q 13 95 8 81 M 29 0 L 29 106',
  },
  '¥': {
    w: 60,
    p: 'M 9 4 L 30 46 L 51 4 M 30 46 L 30 100 M 11 56 L 49 56 M 11 74 L 49 74',
  },
  '€': {
    w: 60,
    p: 'M 54 20 Q 47 4 33 4 Q 14 4 14 52 Q 14 100 33 100 Q 48 100 54 84 M 6 42 L 42 42 M 6 62 L 40 62',
  },
  '&': {
    w: 66,
    p: 'M 58 98 L 19 42 Q 12 31 12 21 Q 12 6 26 6 Q 39 6 39 20 Q 39 33 24 46 Q 9 59 9 76 Q 9 100 28 100 Q 45 100 56 64',
  },
  '·': { w: 28, p: 'M 14 50 L 14 58' },
  '|': { w: 26, p: 'M 13 4 L 13 104' },
  '~': { w: 50, p: 'M 6 58 Q 16 40 26 56 Q 36 72 45 52' },
  '=': { w: 50, p: 'M 8 42 L 42 42 M 8 68 L 42 68' },
};

const KERNING: Record<string, number> = {
  AV: -8, VA: -8, AW: -6, WA: -6, AT: -6, TA: -6,
  To: -6, Tr: -4, Te: -5, Ta: -5, Ty: -5, Tu: -4,
  We: -4, Wo: -4, Wa: -4, Yo: -6, Ya: -6, Ye: -5,
  LT: -6, LY: -6, LV: -6, LW: -5, 'P.': -9, 'F.': -8, 'T.': -7,
  'V.': -8, 'W.': -6, 'Y.': -7, '7.': -6, '29': -2,
  OV: -3, VO: -3, NO: -1, EM: -1, '20': -2,
};

interface ParsedStroke {
  pts: Array<readonly [number, number]>;
}

const PARSED_CACHE = new Map<string, ParsedStroke[]>();

function parseGlyphPath(path: string): ParsedStroke[] {
  const cached = PARSED_CACHE.get(path);
  if (cached) return cached;
  const strokes: ParsedStroke[] = [];
  if (!path) {
    PARSED_CACHE.set(path, strokes);
    return strokes;
  }
  const toks = path.trim().split(/\s+/);
  let i = 0;
  let cur: Array<readonly [number, number]> = [];
  let cx = 0;
  let cy = 0;

  while (i < toks.length) {
    const cmd = toks[i++];
    if (cmd === 'M') {
      if (cur.length >= 2) strokes.push({ pts: cur });
      cx = Number(toks[i++]);
      cy = Number(toks[i++]);
      cur = [[cx, cy]];
    } else if (cmd === 'L') {
      const nx = Number(toks[i++]);
      const ny = Number(toks[i++]);
      if (cur.length === 0) cur.push([cx, cy]);
      cur.push([nx, ny]);
      cx = nx;
      cy = ny;
    } else if (cmd === 'Q') {
      const qx = Number(toks[i++]);
      const qy = Number(toks[i++]);
      const nx = Number(toks[i++]);
      const ny = Number(toks[i++]);
      const steps = 10;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const it = 1 - t;
        const px = it * it * cx + 2 * it * t * qx + t * t * nx;
        const py = it * it * cy + 2 * it * t * qy + t * t * ny;
        cur.push([px, py]);
      }
      cx = nx;
      cy = ny;
    }
  }
  if (cur.length >= 2) strokes.push({ pts: cur });
  PARSED_CACHE.set(path, strokes);
  return strokes;
}

interface TextStyle {
  size: number;
  color: RGB;
  bold?: boolean;
  serif?: boolean;
  tracking?: number; // extra em units in 0..100 scale
  alpha?: number;
}

function measureText(text: string, style: TextStyle): number {
  const scale = style.size / 100;
  const track = style.tracking ?? (style.bold ? 4.4 : 3.2);
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const g = GLYPHS[ch] ?? GLYPHS[' '];
    width += g.w;
    if (i + 1 < text.length) {
      const pair = ch + text[i + 1];
      width += track + (KERNING[pair] ?? 0);
    }
  }
  return width * scale;
}

function drawText(
  s: Surface,
  text: string,
  x: number,
  yTop: number,
  style: TextStyle,
  align: 'left' | 'center' | 'right' = 'left',
  maxWidth?: number
): number {
  const totalW = measureText(text, style);
  if (maxWidth !== undefined && totalW > maxWidth + 0.6) {
    s.clipCount++;
  }
  let penX = x;
  if (align === 'center') penX = x - totalW * 0.5;
  else if (align === 'right') penX = x - totalW;

  const scale = style.size / 100;
  const track = style.tracking ?? (style.bold ? 4.4 : 3.2);
  const alpha = style.alpha ?? 1;
  const hint = style.size <= 13.5;

  // Calibrated optical stroke thickness: crisp open counters at 7-9px, commanding weight at 15-50px
  const baseWeight = style.bold
    ? Math.max(0.86, style.size * (style.serif ? 0.128 : 0.108))
    : Math.max(0.62, style.size * 0.078);
  const inkBoost = style.size <= 10 ? 1.12 : 1.16;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const g = GLYPHS[ch] ?? GLYPHS[' '];
    const strokes = parseGlyphPath(g.p);
    const gx0 = hint ? Math.round(penX * 2) * 0.5 : penX;

    for (const st of strokes) {
      const pts = st.pts;
      for (let k = 0; k + 1 < pts.length; k++) {
        let x1 = gx0 + pts[k][0] * scale;
        let y1 = yTop + pts[k][1] * scale;
        let x2 = gx0 + pts[k + 1][0] * scale;
        let y2 = yTop + pts[k + 1][1] * scale;

        const dx = Math.abs(x2 - x1);
        const dy = Math.abs(y2 - y1);

        // Grid-snap purely vertical or horizontal stems for crisp micro-typography
        if (hint) {
          if (dx < 0.12 && dy > 0.6) {
            const sx = Math.round(x1);
            x1 = sx;
            x2 = sx;
          } else if (dy < 0.12 && dx > 0.6) {
            const sy = Math.round(y1);
            y1 = sy;
            y2 = sy;
          }
        }

        // Optical contrast for display serif headlines (vertical stems richer than hairlines)
        let segW = baseWeight;
        if (style.serif && style.size >= 13) {
          const len = Math.hypot(dx, dy);
          if (len > 0.01) {
            const vertRatio = dy / len;
            segW = baseWeight * (0.68 + 0.52 * vertRatio);
          }
        }
        s.drawSegment(x1, y1, x2, y2, segW, style.color, alpha, inkBoost);
      }
    }

    // Subtle crisp newspaper serifs on display serif characters
    if (style.serif && style.size >= 14 && g.serifs) {
      const serifW = Math.max(0.85, baseWeight * 0.52);
      for (const [sx, sy, halfLen] of g.serifs) {
        const px = gx0 + sx * scale;
        const py = yTop + sy * scale;
        const hl = halfLen * scale;
        s.drawSegment(px - hl, py, px + hl, py, serifW, style.color, alpha, 1.15);
      }
    }

    let adv = g.w;
    if (i + 1 < text.length) {
      const pair = ch + text[i + 1];
      adv += track + (KERNING[pair] ?? 0);
    }
    penX += adv * scale;
  }
  return totalW;
}

function wrapText(text: string, style: TextStyle, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    if (measureText(candidate, style) <= maxWidth || !cur) {
      cur = candidate;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawWrapped(
  s: Surface,
  text: string,
  x: number,
  yTop: number,
  maxWidth: number,
  lineHeight: number,
  style: TextStyle,
  maxLines?: number
): number {
  const lines = wrapText(text, style, maxWidth);
  if (maxLines !== undefined && lines.length > maxLines) {
    s.clipCount += lines.length - maxLines;
  }
  const count = maxLines !== undefined ? Math.min(lines.length, maxLines) : lines.length;
  for (let i = 0; i < count; i++) {
    drawText(s, lines[i], x, yTop + i * lineHeight, style, 'left', maxWidth);
  }
  return count;
}

function drawTierPill(
  s: Surface,
  tier: Tier,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const isClaim = tier === 'CLAIM';
  const isOfficial = tier === 'OFFICIAL';
  const fill = isClaim ? COL.crimson : isOfficial ? COL.navyLight : COL.tealLight;
  const border = isClaim ? COL.crimsonDark : isOfficial ? COL.navy : COL.teal;
  const txtCol = isClaim ? COL.white : isOfficial ? COL.navy : COL.teal;

  s.fillRoundRect(x, y, w, h, 2.2, fill);
  if (!isClaim) s.strokeRoundRect(x, y, w, h, 2.2, 0.9, border);

  const fontSize = h >= 11 ? 6.5 : 5.7;
  drawText(
    s,
    tier,
    x + w * 0.5,
    y + (h - fontSize) * 0.5 + 0.2,
    { size: fontSize, color: txtCol, bold: true, tracking: 3.4 },
    'center',
    w - 2
  );
}

// ----------------------------------------------------------------------------
// Verified Story Data — Sunday, 29 November 2026 (43 Stories, 11 Regions)
// ----------------------------------------------------------------------------

interface HeroStory {
  id: number;
  region: RegionKey;
  place: string;
  headline: string;
  body: string;
  tier: Tier;
  source: string;
  lat: number;
  lon: number;
  art: 'spain' | 'taiwan' | 'gaza';
}

interface PicturedStory {
  id: number;
  region: RegionKey;
  place: string;
  headline: string;
  detail: string;
  tier: Tier;
  source: string;
  lat: number;
  lon: number;
  art:
    | 'opec'
    | 'ukraine'
    | 'ecuador'
    | 'nasa'
    | 'bangladesh'
    | 'ssudan'
    | 'philippines'
    | 'nz'
    | 'riyadh'
    | 'china';
}

interface BriefStory {
  id: number;
  region: RegionKey;
  leadPlace: string;
  text: string;
  tier: Tier;
}

const HEROES: readonly HeroStory[] = [
  {
    id: 1,
    region: 'EUROPE',
    place: 'MADRID · SPAIN',
    headline: 'Spain votes in snap election; right bloc leads',
    body: 'Polls open 09:00-20:00 CET for 350 Congress seats (176 majority) with 38.7m voters after housing deadlock. Final polls put PP ~31.5%, PSOE ~29%, Vox ~18% [EST].',
    tier: 'OFFICIAL',
    source: 'INE · El Pais · Reuters',
    lat: 40.4,
    lon: -3.7,
    art: 'spain',
  },
  {
    id: 2,
    region: 'E. ASIA',
    place: 'TAIPEI · TAIWAN',
    headline: 'Taiwan votes nuclear back as KMT holds 11',
    body: 'CEC tallies finished 00:11 Sun 29 Taipei show 62% YES (7.4m+ votes; 62.79% turnout) ending nuclear-free policy. KMT holds Taipei (11 posts); DPP rises to 10.',
    tier: 'OFFICIAL',
    source: 'Taiwan CEC · Focus Taiwan',
    lat: 25.0,
    lon: 121.5,
    art: 'taiwan',
  },
  {
    id: 3,
    region: 'MIDDLE EAST',
    place: 'GAZA CITY · GAZA',
    headline: 'MSF halts Gaza City clinic after staff killed',
    body: 'Medical care stops Sunday (1,990 weekly visits) after a drone strike killed two unarmed MSF watchmen, taking staff toll to 17. IDF alleges Hamas ties [CLAIM].',
    tier: 'OFFICIAL',
    source: 'MSF · AP · IDF [CLAIM]',
    lat: 31.5,
    lon: 34.5,
    art: 'gaza',
  },
];

const NUMBERS: ReadonlyArray<{ val: string; line1: string; line2: string; accent?: RGB }> = [
  { val: '38.7M', line1: 'eligible voters in', line2: "Spain's 29N snap poll" },
  { val: '62%', line1: 'YES in Taiwan nuclear', line2: 'referendum (7.4m+)' },
  { val: '$95.44', line1: 'Brent crude entering', line2: 'Vienna OPEC+ talks' },
  { val: '13M+', line1: 'mandatory voters in', line2: 'Ecuador local polls' },
  { val: '3M+', line1: 'projected US TSA [EST]', line2: 'Sunday airport peak', accent: COL.amber },
  { val: '1,990', line1: 'weekly visits halted', line2: 'at MSF Gaza clinic', accent: COL.crimson },
];

const PICTURED: readonly PicturedStory[] = [
  {
    id: 4,
    region: 'WORLD',
    place: 'VIENNA · OPEC+',
    headline: 'OPEC+ meets on 2027 oil output quotas',
    detail: '42nd Ministerial weighs Q1 2027 rollovers with Brent at $95.44 amid quota disputes.',
    tier: 'OFFICIAL',
    source: 'OPEC · Reuters',
    lat: 48.2,
    lon: 16.4,
    art: 'opec',
  },
  {
    id: 5,
    region: 'E. EUROPE',
    place: 'KYIV · UKRAINE',
    headline: 'Ukrenergo sets Sunday grid blackouts',
    detail: 'Rolling hourly cuts hit Kyiv & oblasts after strikes; Moscow claims 1,246 drones [CLAIM].',
    tier: 'OFFICIAL',
    source: 'Ukrenergo · Kyiv Ind.',
    lat: 50.4,
    lon: 30.5,
    art: 'ukraine',
  },
  {
    id: 6,
    region: 'LATAM',
    place: 'QUITO · ECUADOR',
    headline: 'Ecuador votes early amid El Nino flood risk',
    detail: '13m+ voters choose 222 mayors, 23 prefects & CPCCS; CNE shifts flooded risk-zone sites.',
    tier: 'OFFICIAL',
    source: 'CNE · AS/COA',
    lat: -0.2,
    lon: -78.5,
    art: 'ecuador',
  },
  {
    id: 7,
    region: 'N. AMERICA',
    place: 'FLORIDA · USA',
    headline: 'NASA targets NG-25 Cygnus XL cargo launch',
    detail: 'Falcon 9 aims for 15:47 UTC liftoff carrying 11,000 lbs of ISS cargo aboard S.S. Lovell.',
    tier: 'OFFICIAL',
    source: 'NASA · SpaceX',
    lat: 28.4,
    lon: -80.6,
    art: 'nasa',
  },
  {
    id: 8,
    region: 'S. ASIA',
    place: 'DHAKA · BANGLADESH',
    headline: 'Awami League 48-hour lockdown begins',
    detail: 'Police tighten security across districts as the banned party calls a Nov 29-30 shutdown.',
    tier: 'REPORTED',
    source: 'TBS · Dhaka Trib.',
    lat: 23.8,
    lon: 90.4,
    art: 'bangladesh',
  },
  {
    id: 9,
    region: 'AFRICA',
    place: 'JUBA · SOUTH SUDAN',
    headline: 'South Sudan opens election nominations',
    detail: 'Electoral body opens candidate filings Sunday; voter sign-up extended to Dec 5.',
    tier: 'OFFICIAL',
    source: 'NEC · Tamazuj',
    lat: 4.8,
    lon: 31.6,
    art: 'ssudan',
  },
  {
    id: 10,
    region: 'SE ASIA',
    place: 'MANILA · PHILIPPINES',
    headline: 'Preparations peak on eve of Duterte ICC trial',
    detail: 'Legal teams & rival crowds rally in Manila, Davao & The Hague before Trial Chamber III.',
    tier: 'REPORTED',
    source: 'ICC · Manila Times',
    lat: 14.6,
    lon: 121.0,
    art: 'philippines',
  },
  {
    id: 11,
    region: 'OCEANIA',
    place: 'GISBORNE · NEW ZEALAND',
    headline: 'M5.4 quake hits off North Island East Coast',
    detail: 'GeoNet & GFZ log moderate offshore tremor Sun NZDT; no tsunami alert or damage.',
    tier: 'OFFICIAL',
    source: 'GeoNet · GFZ',
    lat: -38.7,
    lon: 178.0,
    art: 'nz',
  },
  {
    id: 12,
    region: 'MIDDLE EAST',
    place: 'RIYADH · SAUDI ARABIA',
    headline: 'Riyadh alerts sound; Hormuz tanker burns',
    detail: 'Defences down missiles; Houthis claim airport & Jazan hits; tanker burns off Hormuz.',
    tier: 'CLAIM',
    source: 'Coalition · Al Jazeera',
    lat: 24.7,
    lon: 46.7,
    art: 'riyadh',
  },
  {
    id: 13,
    region: 'E. ASIA',
    place: 'BEIJING · CHINA',
    headline: 'China condemns proposed 20% US tariff hike',
    detail: 'Beijing warns of retaliation against Section 301 excess-capacity duties on 14 partners.',
    tier: 'OFFICIAL',
    source: 'MOFCOM · Guardian',
    lat: 39.9,
    lon: 116.4,
    art: 'china',
  },
];

const ALSO_ON: readonly BriefStory[] = [
  // Left column (14-28: 15 items)
  { id: 14, region: 'EUROPE', leadPlace: 'SWITZERLAND', text: 'Votes on VAT rise (8.1% to 8.5%) for pensions, fireworks, tax & arms.', tier: 'OFFICIAL' },
  { id: 15, region: 'EUROPE', leadPlace: 'BRUSSELS', text: 'EU leaders stay deadlocked on $1.76tn 2028-34 budget & $49bn Ukraine loan.', tier: 'REPORTED' },
  { id: 16, region: 'EUROPE', leadPlace: 'GREECE', text: 'Coast Guard rescues 1,000+ migrants off Crete & Gavdos; bodies found.', tier: 'OFFICIAL' },
  { id: 17, region: 'EUROPE', leadPlace: 'BRITAIN', text: "BBC One premieres Heal, Princess Kate's cancer-recovery documentary.", tier: 'OFFICIAL' },
  { id: 18, region: 'EUROPE', leadPlace: 'BOLOGNA', text: 'Spain faces defending champions Italy in Sunday Davis Cup Final.', tier: 'OFFICIAL' },
  { id: 19, region: 'EUROPE', leadPlace: 'GENEVA', text: 'World Chess Game 5: Sindarov plays white with Gukesh tied 2-2.', tier: 'OFFICIAL' },
  { id: 20, region: 'E. EUROPE', leadPlace: 'RUSSIA', text: 'Novoshakhtinsk refinery blaze & Moscow flight curbs follow drone wave.', tier: 'REPORTED' },
  { id: 21, region: 'E. EUROPE', leadPlace: 'UKRAINE', text: 'Zelensky signs decree barring public energy-grid damage & repair details.', tier: 'OFFICIAL' },
  { id: 22, region: 'E. EUROPE', leadPlace: 'BERDIANSK', text: "Ukraine says strikes hit Russia's Rubicon drone base in Zaporizhzhia.", tier: 'CLAIM' },
  { id: 23, region: 'MIDDLE EAST', leadPlace: 'ISRAEL', text: 'Netanyahu & rival Eisenkot hold talks on a rotating unity premiership.', tier: 'REPORTED' },
  { id: 24, region: 'MIDDLE EAST', leadPlace: 'ISTANBUL', text: '14 DISK-affiliated unions hold mass Kartal Square cost-of-living rally.', tier: 'OFFICIAL' },
  { id: 25, region: 'MIDDLE EAST', leadPlace: 'KUWAIT', text: 'Kuwait & Italy blame Tehran for deadly drone strike; Iran denies role.', tier: 'CLAIM' },
  { id: 26, region: 'MIDDLE EAST', leadPlace: 'QATAR', text: 'F1 Qatar GP runs at Lusail with Russell on pole ahead of Antonelli.', tier: 'OFFICIAL' },
  { id: 27, region: 'AFRICA', leadPlace: 'EGYPT', text: 'Forbes Middle East opens two-day Building the Future summit in Giza.', tier: 'OFFICIAL' },
  { id: 28, region: 'AFRICA', leadPlace: 'SUDAN', text: 'Aid groups warn of rising civilian toll from Blue Nile & Omdurman drones.', tier: 'REPORTED' },
  // Right column (29-43: 15 items)
  { id: 29, region: 'AFRICA', leadPlace: 'SOUTH AFRICA', text: 'Faces France at Twickenham in inaugural Nations Championship rugby final.', tier: 'OFFICIAL' },
  { id: 30, region: 'S. ASIA', leadPlace: 'INDIA', text: 'Lok Sabha re-seats 97 MPs ahead of Mon session on 850-seat house bill.', tier: 'OFFICIAL' },
  { id: 31, region: 'S. ASIA', leadPlace: 'AFGHANISTAN', text: 'UNICEF condemns Kunar school-area depot blast as toll hits 10 dead, 110 hurt.', tier: 'REPORTED' },
  { id: 32, region: 'E. ASIA', leadPlace: 'TOKYO', text: 'Defending winner Calandagan headlines 46th Grade 1 Japan Cup on turf.', tier: 'OFFICIAL' },
  { id: 33, region: 'E. ASIA', leadPlace: 'SEOUL', text: 'K League 2 wraps up season finale as FIBA Asian Qualifiers close Window 5.', tier: 'OFFICIAL' },
  { id: 34, region: 'SE ASIA', leadPlace: 'SE ASIA', text: 'Server halts & bank freezes stall AI data-centre builds across 4 nations.', tier: 'REPORTED' },
  { id: 35, region: 'SE ASIA', leadPlace: 'SINGAPORE', text: 'PGL Major $1.25m Counter-Strike 2 championship holds Stage 2 deciders.', tier: 'OFFICIAL' },
  { id: 36, region: 'OCEANIA', leadPlace: 'VICTORIA', text: "Vote counting continues Sunday after Jess Wilson's Coalition ousts Labor.", tier: 'OFFICIAL' },
  { id: 37, region: 'OCEANIA', leadPlace: 'TASMANIA', text: 'Crews battle lightning-sparked Flinders Island fire across 15,000+ ha.', tier: 'OFFICIAL' },
  { id: 38, region: 'N. AMERICA', leadPlace: 'USA', text: 'TSA forecasts record 3m+ Sunday flyers [EST] capping 17.6m holiday week.', tier: 'OFFICIAL' },
  { id: 39, region: 'N. AMERICA', leadPlace: 'CALIFORNIA', text: 'SpaceX Falcon 9 targets USSF-380 Space Force launch from Vandenberg.', tier: 'OFFICIAL' },
  { id: 40, region: 'LATAM', leadPlace: 'PERU', text: 'Extraordinary El Nino rains trigger flooding & rescues in northern Piura.', tier: 'REPORTED' },
  { id: 41, region: 'LATAM', leadPlace: 'BRAZIL', text: 'Economists brace for Q3 GDP contraction amid high rates & tight credit.', tier: 'REPORTED' },
  { id: 42, region: 'WORLD', leadPlace: 'UN', text: 'Marks International Day of Solidarity with the Palestinian People.', tier: 'OFFICIAL' },
  { id: 43, region: 'WORLD', leadPlace: 'RETAIL', text: 'Cyber Weekend continues after record $13.1bn US Black Friday online sales.', tier: 'REPORTED' },
];

// ----------------------------------------------------------------------------
// Flat Editorial Vector Artwork — 3 Large Hero Scenes (320 x 84 px)
// ----------------------------------------------------------------------------

function drawHeroArt(s: Surface, art: HeroStory['art'], x: number, y: number, w: number, h: number): void {
  if (art === 'spain') {
    s.fillRect(x, y, w, h, [238, 243, 249]);
    // Subtle parliamentary floor line
    s.fillRect(x, y + h - 12, w, 12, [224, 218, 206]);

    // Left: 350-seat Congress hemicycle
    const cx = x + 98;
    const cy = y + h - 9;
    const radii = [51, 41, 31];
    const counts = [21, 17, 13];
    for (let rIdx = 0; rIdx < radii.length; rIdx++) {
      const rad = radii[rIdx];
      const cnt = counts[rIdx];
      for (let i = 0; i < cnt; i++) {
        const frac = i / (cnt - 1);
        const ang = Math.PI + frac * Math.PI;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        // Seat blocs: left PSOE crimson, centre-left slate, right PP navy, far-right Vox green
        const seatCol: RGB =
          frac < 0.34 ? COL.crimson : frac < 0.48 ? COL.slate : frac < 0.80 ? COL.navy : COL.green;
        s.fillCircle(px, py, 3.1, seatCol);
      }
    }
    // 176 majority vertical dashed line cleanly above "350" and below top frame
    s.drawDashedLine(cx, cy - 58, cx, cy - 25, 1.3, 3, 2.5, COL.crimsonDark);
    drawText(s, '176 MAJ', cx + 5, cy - 63, { size: 6.4, color: COL.crimsonDark, bold: true });
    drawText(s, '350', cx, cy - 18, { size: 11, color: COL.ink, bold: true, serif: true }, 'center');

    // Right: Iconic Spanish flag ballot box + falling ballot
    const bx = x + 194;
    const by = y + 26;
    const bw = 104;
    const bh = 48;
    // Ballot paper dropping into top slot
    s.fillRect(bx + 32, y + 6, 40, 24, COL.white);
    s.strokeRect(bx + 32, y + 6, 40, 24, 1.3, COL.ink);
    s.drawSegment(bx + 42, y + 14, bx + 62, y + 14, 1.4, COL.inkMuted);
    s.drawSegment(bx + 42, y + 20, bx + 58, y + 20, 1.4, COL.inkMuted);

    // Spanish flag bands on ballot box
    s.fillRect(bx, by, bw, 13, COL.crimson);
    s.fillRect(bx, by + 13, bw, 22, [242, 198, 28]);
    s.fillRect(bx, by + 35, bw, 13, COL.crimson);
    s.strokeRect(bx, by, bw, bh, 1.4, COL.ink);
    // Slot
    s.fillRect(bx + 26, by + 3, 52, 4, COL.ink);
    drawText(s, 'VOTA 29N', bx + bw * 0.5, by + 19, { size: 10.5, color: COL.crimsonDark, bold: true, serif: true }, 'center');
  } else if (art === 'taiwan') {
    s.fillRect(x, y, w, h, [233, 244, 243]);
    s.fillRect(x, y + h - 12, w, 12, [215, 224, 222]);

    // Left: Nuclear cooling tower + crisp radiation trefoil + "62% YES"
    const tx = x + 56;
    const ty = y + h - 12;
    s.fillPolygon(
      [
        [tx - 26, ty],
        [tx - 17, y + 28],
        [tx - 20, y + 16],
        [tx + 20, y + 16],
        [tx + 17, y + 28],
        [tx + 26, ty],
      ],
      [164, 176, 188]
    );
    s.strokePolygon(
      [
        [tx - 26, ty],
        [tx - 17, y + 28],
        [tx - 20, y + 16],
        [tx + 20, y + 16],
        [tx + 17, y + 28],
        [tx + 26, ty],
      ],
      1.2,
      COL.ink
    );
    // Clean white steam puff
    s.fillCircle(tx - 5, y + 10, 6.5, COL.white);
    s.fillCircle(tx + 7, y + 9, 5.5, COL.white);

    // Atomic trefoil badge
    const rx = x + 134;
    const ry = y + 36;
    s.fillCircle(rx, ry, 21, COL.white);
    s.strokeCircle(rx, ry, 21, 1.6, COL.teal);
    for (let k = 0; k < 3; k++) {
      const a0 = -Math.PI * 0.5 + (k * 2 * Math.PI) / 3;
      const pts: Array<readonly [number, number]> = [[rx, ry]];
      for (let step = -3; step <= 3; step++) {
        const a = a0 + step * 0.14;
        pts.push([rx + Math.cos(a) * 15, ry + Math.sin(a) * 15]);
      }
      s.fillPolygon(pts, COL.teal);
    }
    s.fillCircle(rx, ry, 4.8, COL.white);
    s.fillCircle(rx, ry, 2.8, COL.teal);
    drawText(s, '62% YES', rx, y + 61, { size: 10.5, color: COL.crimsonDark, bold: true }, 'center');

    // Right: Local 22-seat bar chart (KMT 11 / DPP 10 / IND 1)
    const cx0 = x + 186;
    drawText(s, '22 LOCAL POSTS', cx0 + 58, y + 12, { size: 7.4, color: COL.ink, bold: true }, 'center');
    // KMT 11 bar
    drawText(s, 'KMT 11', cx0, y + 28, { size: 7.5, color: COL.navy, bold: true });
    s.fillRect(cx0 + 42, y + 27, 72, 10, COL.navy);
    // DPP 10 bar
    drawText(s, 'DPP 10', cx0, y + 44, { size: 7.5, color: COL.green, bold: true });
    s.fillRect(cx0 + 42, y + 43, 65, 10, COL.green);
    // IND 1 bar
    drawText(s, 'IND  1', cx0, y + 60, { size: 7.5, color: COL.slate, bold: true });
    s.fillRect(cx0 + 42, y + 59, 10, 10, COL.slate);
  } else {
    // Gaza MSF clinic suspended
    s.fillRect(x, y, w, h, [244, 239, 231]);
    s.fillRect(x, y + h - 12, w, 12, [218, 210, 198]);

    // Clinic building left-center
    const bx = x + 28;
    const by = y + 26;
    const bw = 136;
    const bh = 46;
    // Roof
    s.fillPolygon(
      [
        [bx - 8, by],
        [bx + bw * 0.5, y + 9],
        [bx + bw + 8, by],
      ],
      COL.slate
    );
    s.fillRect(bx, by, bw, bh, COL.white);
    s.strokeRect(bx, by, bw, bh, 1.4, COL.ink);

    // Bold medical red cross on left wall
    const mx = bx + 32;
    const my = by + 23;
    s.fillRect(mx - 12, my - 4, 24, 8, COL.crimson);
    s.fillRect(mx - 4, my - 12, 8, 24, COL.crimson);

    // Shuttered clinic entrance door
    const dx = bx + 68;
    const dy = by + 13;
    s.fillRect(dx, dy, 26, 33, [58, 66, 78]);
    for (let sy = dy + 5; sy < dy + 31; sy += 6) {
      s.drawSegment(dx + 2, sy, dx + 24, sy, 1.2, [196, 202, 212]);
    }
    // Red diagonal closure slash over door
    s.drawSegment(dx - 2, dy + 2, dx + 28, dy + 31, 2.4, COL.crimson);

    // Windows
    s.fillRect(bx + 104, by + 14, 20, 16, [212, 226, 238]);
    s.strokeRect(bx + 104, by + 14, 20, 16, 1.0, COL.slate);

    // Right: Crisp facts & claim callout plaque
    const px = x + 178;
    const py = y + 11;
    const pw = 128;
    const ph = 62;
    s.fillRoundRect(px, py, pw, ph, 3, COL.white);
    s.strokeRoundRect(px, py, pw, ph, 3, 1.2, COL.crimson);
    s.fillRect(px, py, pw, 15, COL.crimson);
    drawText(s, 'CLINIC SUSPENDED', px + pw * 0.5, py + 4.2, { size: 6.8, color: COL.white, bold: true, tracking: 3.5 }, 'center');
    drawText(s, '17 MSF STAFF KILLED', px + pw * 0.5, py + 21, { size: 6.8, color: COL.ink, bold: true, tracking: 3.0 }, 'center');
    drawText(s, '1,990 VISITS / WEEK', px + pw * 0.5, py + 33.5, { size: 6.6, color: COL.inkBody, bold: true, tracking: 2.8 }, 'center');
    s.fillRect(px + 10, py + 44, pw - 20, 0.7, COL.ruleLight);
    drawText(s, 'IDF HAMAS CLAIM', px + pw * 0.5, py + 48.5, { size: 6.4, color: COL.crimsonDark, bold: true, tracking: 3.0 }, 'center');
  }
  s.strokeRect(x, y, w, h, 1.2, COL.ruleDark);
}

// ----------------------------------------------------------------------------
// Flat Editorial Vector Artwork — 10 Secondary Icons (62 x 44 px)
// ----------------------------------------------------------------------------

function drawSceneIcon(
  s: Surface,
  art: PicturedStory['art'],
  pinNum: number,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  if (art === 'opec') {
    s.fillRect(x, y, w, h, [234, 241, 248]);
    // Oil barrel
    s.fillRoundRect(x + 15, y + 6, 32, 33, 4, COL.navy);
    s.fillRect(x + 14, y + 14, 34, 3.5, COL.gold);
    s.fillRect(x + 14, y + 29, 34, 3.5, COL.gold);
    drawText(s, '$95', x + 31, y + 19, { size: 8.5, color: COL.white, bold: true }, 'center');
  } else if (art === 'ukraine') {
    s.fillRect(x, y, w, h, COL.nightSky);
    // Power pylon
    s.drawSegment(x + 28, y + 7, x + 17, y + 40, 1.8, COL.gold);
    s.drawSegment(x + 28, y + 7, x + 39, y + 40, 1.8, COL.gold);
    s.drawSegment(x + 15, y + 16, x + 41, y + 16, 1.8, COL.gold);
    s.drawSegment(x + 19, y + 27, x + 37, y + 27, 1.5, COL.gold);
    // Crimson blackout slash
    s.drawSegment(x + 12, y + 36, x + 46, y + 10, 2.8, COL.crimson);
  } else if (art === 'ecuador') {
    s.fillRect(x, y, w, h, [224, 237, 248]);
    // Rain streaks
    for (let rx = x + 8; rx < x + w - 4; rx += 11) {
      s.drawSegment(rx, y + 5, rx - 4, y + 14, 1.2, [68, 134, 198]);
    }
    // Ballot box in Ecuador colours
    s.fillRect(x + 15, y + 16, 32, 9, [242, 198, 28]);
    s.fillRect(x + 15, y + 25, 32, 6, COL.navy);
    s.fillRect(x + 15, y + 31, 32, 6, COL.crimson);
    s.strokeRect(x + 15, y + 16, 32, 21, 1.1, COL.ink);
    s.fillRect(x + 25, y + 10, 12, 8, COL.white);
    s.strokeRect(x + 25, y + 10, 12, 8, 1.0, COL.ink);
  } else if (art === 'nasa') {
    s.fillRect(x, y, w, h, COL.nightSky);
    s.fillCircle(x + 11, y + 10, 1.2, COL.white);
    s.fillCircle(x + 48, y + 13, 1.2, COL.white);
    s.fillCircle(x + 15, y + 26, 1.0, COL.white);
    // Exhaust plume
    s.fillPolygon(
      [
        [x + 25, y + 32],
        [x + 31, y + 43],
        [x + 37, y + 32],
      ],
      COL.orange
    );
    s.fillPolygon(
      [
        [x + 27, y + 32],
        [x + 31, y + 39],
        [x + 35, y + 32],
      ],
      COL.gold
    );
    // Falcon 9 rocket body + nose fairing
    s.fillRect(x + 27, y + 12, 8, 21, COL.white);
    s.fillPolygon(
      [
        [x + 27, y + 12],
        [x + 31, y + 4],
        [x + 35, y + 12],
      ],
      COL.crimson
    );
    s.fillPolygon([[x + 27, y + 26], [x + 22, y + 33], [x + 27, y + 33]], [186, 196, 210]);
    s.fillPolygon([[x + 35, y + 26], [x + 40, y + 33], [x + 35, y + 33]], [186, 196, 210]);
  } else if (art === 'bangladesh') {
    s.fillRect(x, y, w, h, [246, 240, 230]);
    // Flag emblem top-left
    s.fillRect(x + 6, y + 5, 22, 13, [14, 108, 78]);
    s.fillCircle(x + 16, y + 11.5, 4.2, COL.crimson);
    // Roadblock barricade
    s.fillRect(x + 11, y + 22, 40, 10, COL.gold);
    for (let sx = x + 13; sx < x + 48; sx += 9) {
      s.fillPolygon([[sx, y + 22], [sx + 5, y + 22], [sx + 1, y + 32], [sx - 4, y + 32]], COL.ink);
    }
    s.strokeRect(x + 11, y + 22, 40, 10, 1.1, COL.ink);
    s.fillRect(x + 15, y + 32, 3, 9, COL.slate);
    s.fillRect(x + 44, y + 32, 3, 9, COL.slate);
  } else if (art === 'ssudan') {
    s.fillRect(x, y, w, h, [238, 243, 236]);
    // South Sudan flag stripes on left
    s.fillRect(x + 5, y + 8, 20, 6, COL.ink);
    s.fillRect(x + 5, y + 16, 20, 6, COL.crimson);
    s.fillRect(x + 5, y + 24, 20, 6, COL.green);
    s.fillPolygon([[x + 5, y + 8], [x + 15, y + 19], [x + 5, y + 30]], COL.navy);
    // Nomination paper with checkmark
    s.fillRect(x + 30, y + 9, 22, 27, COL.white);
    s.strokeRect(x + 30, y + 9, 22, 27, 1.2, COL.ink);
    s.drawSegment(x + 35, y + 23, x + 39, y + 28, 2.2, COL.teal);
    s.drawSegment(x + 39, y + 28, x + 47, y + 17, 2.2, COL.teal);
  } else if (art === 'philippines') {
    s.fillRect(x, y, w, h, [36, 46, 66]);
    // Scales of Justice (ICC)
    s.fillRect(x + 29, y + 10, 4, 26, COL.gold);
    s.fillRect(x + 18, y + 36, 26, 3.5, COL.gold);
    s.drawSegment(x + 13, y + 14, x + 49, y + 14, 2.0, COL.gold);
    s.drawSegment(x + 15, y + 14, x + 11, y + 26, 1.1, COL.white);
    s.drawSegment(x + 15, y + 14, x + 19, y + 26, 1.1, COL.white);
    s.fillPolygon([[x + 9, y + 26], [x + 21, y + 26], [x + 15, y + 31]], COL.gold);
    s.drawSegment(x + 47, y + 14, x + 43, y + 26, 1.1, COL.white);
    s.drawSegment(x + 47, y + 14, x + 51, y + 26, 1.1, COL.white);
    s.fillPolygon([[x + 41, y + 26], [x + 53, y + 26], [x + 47, y + 31]], COL.gold);
  } else if (art === 'nz') {
    s.fillRect(x, y, w, h, [238, 243, 248]);
    // Grid lines
    s.fillRect(x, y + 22, w, 1, [202, 214, 226]);
    // Ocean band
    s.fillRect(x, y + 34, w, 10, [132, 174, 208]);
    // Seismograph spike
    const pts: Array<readonly [number, number]> = [
      [x + 4, y + 22],
      [x + 13, y + 22],
      [x + 17, y + 17],
      [x + 21, y + 27],
      [x + 26, y + 7],
      [x + 31, y + 33],
      [x + 36, y + 11],
      [x + 41, y + 28],
      [x + 46, y + 20],
      [x + 57, y + 22],
    ];
    s.strokePolygon(pts, 2.0, COL.crimson, 1, false);
  } else if (art === 'riyadh') {
    s.fillRect(x, y, w, h, COL.nightSky);
    // Missile trajectory + intercept burst
    s.drawSegment(x + 8, y + 28, x + 31, y + 13, 2.0, COL.crimson);
    s.fillCircle(x + 32, y + 13, 5.2, COL.gold);
    s.fillCircle(x + 32, y + 13, 2.5, COL.white);
    // Water + burning tanker silhouette
    s.fillRect(x, y + 34, w, 10, [48, 86, 126]);
    s.fillPolygon([[x + 16, y + 34], [x + 48, y + 34], [x + 44, y + 39], [x + 20, y + 39]], [184, 194, 206]);
    s.fillPolygon([[x + 30, y + 34], [x + 34, y + 24], [x + 39, y + 34]], COL.orange);
  } else {
    // China tariffs — shipping containers + upward crimson tariff arrow
    s.fillRect(x, y, w, h, [238, 241, 245]);
    s.fillRect(x + 7, y + 25, 22, 13, COL.navy);
    s.fillRect(x + 31, y + 25, 22, 13, COL.crimson);
    s.fillRect(x + 18, y + 12, 24, 12, COL.gold);
    s.strokeRect(x + 7, y + 25, 22, 13, 1.0, COL.ink);
    s.strokeRect(x + 31, y + 25, 22, 13, 1.0, COL.ink);
    s.strokeRect(x + 18, y + 12, 24, 12, 1.0, COL.ink);
    // Tariff percentage tag
    drawText(s, '+20%', x + 30, y + 15, { size: 7.2, color: COL.crimsonDark, bold: true }, 'center');
  }

  // Crisp frame + numbered pin badge top-right
  s.strokeRect(x, y, w, h, 1.1, COL.ruleDark);
  const bx = x + w - 13;
  const by = y + 1;
  s.fillRect(bx, by, 12, 11, COL.crimson);
  drawText(s, String(pinNum), bx + 6, by + 2.2, { size: 6.8, color: COL.white, bold: true }, 'center');
}

// ----------------------------------------------------------------------------
// World Map with 13 Non-Overlapping Pins (NZ North & South Islands Distinct!)
// ----------------------------------------------------------------------------

const CONTINENTS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  // North America
  [
    [-166, 65], [-145, 70], [-125, 70], [-95, 68], [-80, 62], [-64, 59], [-55, 52],
    [-66, 44], [-75, 36], [-80, 26], [-83, 29], [-90, 29], [-97, 26], [-97, 19],
    [-87, 21], [-83, 10], [-78, 8], [-85, 11], [-94, 15], [-105, 20], [-112, 31],
    [-117, 33], [-124, 41], [-125, 49], [-136, 58], [-152, 60], [-164, 55],
  ],
  // Greenland (kept within northern projection bound <= 77N)
  [[-52, 60], [-42, 60], [-20, 70], [-22, 77], [-45, 77], [-60, 74], [-54, 67]],
  // Cuba
  [[-84, 22], [-74, 20], [-75, 21], [-83, 23]],
  // South America
  [
    [-78, 9], [-71, 11], [-62, 10], [-50, 1], [-35, -6], [-38, -14], [-42, -23],
    [-53, -34], [-65, -42], [-68, -54], [-74, -52], [-73, -38], [-71, -18],
    [-81, -5], [-79, 2],
  ],
  // Europe + Iberia + Italy + Balkans + Scandinavia
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 61],
    [14, 68], [28, 71], [40, 67], [46, 58], [46, 47], [38, 45], [29, 41], [23, 37],
    [16, 38], [13, 45], [8, 44], [3, 42], [-5, 36],
  ],
  // Great Britain & Ireland
  [[-6, 50], [1, 51], [1, 55], [-2, 58], [-5, 58], [-5, 53]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 55]],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 35], [10, 37], [15, 32], [32, 31], [38, 22], [43, 12],
    [51, 11], [41, -2], [40, -15], [35, -24], [28, -33], [19, -35], [14, -22],
    [12, -6], [9, 4], [2, 6], [-8, 5], [-16, 11],
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [48, -13], [44, -20]],
  // Asia + Arabian Peninsula + India + SE Asia + Siberia
  [
    [35, 37], [40, 42], [48, 46], [56, 58], [68, 72], [105, 76], [140, 73], [175, 66],
    [162, 60], [142, 54], [135, 43], [128, 35], [121, 39], [122, 31], [116, 22],
    [108, 21], [109, 12], [103, 2], [98, 10], [97, 16], [90, 22], [84, 18], [78, 8],
    [72, 20], [67, 25], [56, 26], [59, 22], [52, 16], [44, 13], [39, 21], [35, 29],
  ],
  // Taiwan
  [[120.2, 22.0], [121.8, 22.8], [121.9, 25.3], [120.4, 24.4]],
  // Japan
  [[130, 31], [136, 34], [141, 36], [142, 41], [145, 44], [140, 43], [137, 37], [131, 34]],
  // Philippines
  [[120, 18], [123, 15], [126, 7], [122, 7], [120, 14]],
  // Sumatra + Java + Borneo + Sulawesi
  [[95, 5], [105, -6], [103, -6], [95, 2]],
  [[106, -6], [115, -8], [114, -9], [106, -7]],
  [[109, 2], [118, 5], [117, -3], [110, -3]],
  // New Guinea
  [[132, -1], [141, -3], [150, -10], [144, -9], [136, -5]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -18],
    [153, -27], [150, -37], [141, -38], [135, -34], [124, -34], [115, -34], [113, -26],
  ],
  // Tasmania
  [[145, -41], [148, -41], [147, -43.5], [145, -43]],
  // New Zealand — North Island (explicitly separated across Cook Strait!)
  [[172.8, -34.2], [175.0, -36.1], [178.5, -37.5], [177.4, -39.3], [175.3, -40.7], [174.1, -38.8], [173.4, -35.5]],
  // New Zealand — South Island (distinct Cook Strait channel visible at 1x and 6x!)
  [[171.6, -42.1], [173.5, -42.9], [170.5, -45.7], [167.6, -47.6], [165.8, -46.8], [169.0, -44.2], [170.8, -42.7]],
];

function drawWorldMap(
  s: Surface,
  x: number,
  y: number,
  w: number,
  h: number,
  pins: ReadonlyArray<{ id: number; lat: number; lon: number }>
): number {
  s.fillRect(x, y, w, h, COL.ocean);

  // Subtle equirectangular graticule
  const lonMin = -172;
  const lonMax = 198; // extra east margin so NZ & Pin #11 sit cleanly inside frame
  const latMin = -57;
  const latMax = 80;

  const proj = (lon: number, lat: number): [number, number] => {
    const px = x + ((lon - lonMin) / (lonMax - lonMin)) * w;
    const py = y + ((latMax - lat) / (latMax - latMin)) * h;
    return [px, py];
  };

  for (const lat of [-30, 0, 30, 60]) {
    const [, py] = proj(0, lat);
    s.fillRect(x, py, w, 0.7, [210, 224, 236]);
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const [px] = proj(lon, 0);
    s.fillRect(px, y, 0.7, h, [210, 224, 236]);
  }

  for (const poly of CONTINENTS) {
    const pts = poly.map(([lon, lat]) => proj(lon, lat));
    s.fillPolygon(pts, COL.land);
    s.strokePolygon(pts, 0.7, COL.landStroke);
  }

  // Compute pin screen positions with clean short leader offsets where East/SE Asia & NZ cluster
  const placed: Array<{ id: number; px: number; py: number; tx?: number; ty?: number }> = pins.map((p) => {
    const [px, py] = proj(p.lon, p.lat);
    if (p.id === 11) {
      // New Zealand: offset cleanly northeast into open ocean so both NZ islands stay 100% clear
      return { id: p.id, px: px + 11, py: py - 11, tx: px, ty: py };
    }
    if (p.id === 2) {
      // Taipei: offset slightly east-northeast into Pacific to separate cleanly from #10 Manila & #13 Beijing
      return { id: p.id, px: px + 13, py: py - 2, tx: px, ty: py };
    }
    if (p.id === 10) {
      // Manila: offset slightly south-southwest to maximize spacing from #2 Taipei
      return { id: p.id, px: px - 2, py: py + 6, tx: px, ty: py };
    }
    if (p.id === 13) {
      // Beijing: slight northwest nudge to leave open ocean between #13 and #2
      return { id: p.id, px: px - 5, py: py - 3, tx: px, ty: py };
    }
    if (p.id === 3) {
      // Gaza: slight southwest nudge so #3 stays well clear of #5 Kyiv and #12 Riyadh
      return { id: p.id, px: px - 4, py: py + 2.5, tx: px, ty: py };
    }
    if (p.id === 5) {
      // Kyiv: slight north nudge so #5 and #3 have >= 15px clearance
      return { id: p.id, px: px, py: py - 2.5, tx: px, ty: py };
    }
    if (p.id === 12) {
      // Riyadh: slight east nudge so #3 and #12 stay wide apart
      return { id: p.id, px: px + 4.5, py: py + 2.5, tx: px, ty: py };
    }
    return { id: p.id, px, py };
  });

  // Measure minimum pairwise pin spacing
  let minPinPx = Infinity;
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const d = Math.hypot(placed[i].px - placed[j].px, placed[i].py - placed[j].py);
      if (d < minPinPx) minPinPx = d;
    }
  }

  // Draw leader lines first
  for (const p of placed) {
    if (p.tx !== undefined && p.ty !== undefined) {
      s.drawSegment(p.tx, p.ty, p.px, p.py, 1.15, COL.crimsonDark);
      s.fillCircle(p.tx, p.ty, 1.8, COL.crimsonDark);
    }
  }

  // Draw numbered crimson pins with crisp white halo
  for (const p of placed) {
    s.fillCircle(p.px, p.py, 6.8, COL.white);
    s.fillCircle(p.px, p.py, 5.8, COL.crimson);
    const label = String(p.id);
    const fsz = label.length > 1 ? 5.6 : 6.4;
    const track = label === '11' ? 14.0 : label.length > 1 ? 8.5 : 4.0;
    drawText(s, label, p.px, p.py - fsz * 0.5, { size: fsz, color: COL.white, bold: true, tracking: track }, 'center');
  }

  // Subtle title strip inside top-left of map
  s.fillRect(x + 1, y + 1, 148, 13, [242, 247, 251], 0.94);
  drawText(s, 'WHERE IT HAPPENED — PINS 1-13', x + 6, y + 4, { size: 6.7, color: COL.ink, bold: true, tracking: 3.0 });
  s.strokeRect(x, y, w, h, 1.1, COL.ruleDark);

  return minPinPx;
}

// ----------------------------------------------------------------------------
// Lossless RGB8 PNG Encoder with Per-Scanline Adaptive Filtering
// ----------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, payload: Uint8Array): Buffer {
  const len = payload.length;
  const out = Buffer.allocUnsafe(len + 12);
  out.writeUInt32BE(len, 0);
  out.write(type, 4, 4, 'ascii');
  out.set(payload, 8);
  out.writeUInt32BE(crc32(out.subarray(4, len + 8)), len + 8);
  return out;
}

// ----------------------------------------------------------------------------
// Deterministic 256-Color Indexed PNG Encoder (PLTE + Adaptive Filtering)
// Preserves exact flat broadsheet colours + smooth AA transitions at ~180 KB.
// ----------------------------------------------------------------------------

interface ColorEntry {
  r: number;
  g: number;
  b: number;
  count: number;
}

function buildPalette256(data: Uint8Array): { palette: Uint8Array; indices: Uint8Array } {
  const nPx = data.length / 3;
  // 1. Collect exact colour histogram (5-bit/6-bit/5-bit or exact 24-bit map)
  const exactMap = new Map<number, number>();
  for (let i = 0; i < data.length; i += 3) {
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    exactMap.set(key, (exactMap.get(key) ?? 0) + 1);
  }

  const allColors: ColorEntry[] = [];
  for (const [key, count] of exactMap.entries()) {
    allColors.push({
      r: (key >>> 16) & 0xff,
      g: (key >>> 8) & 0xff,
      b: key & 0xff,
      count,
    });
  }
  // Sort deterministically by descending frequency, then key
  allColors.sort((a, b) => b.count - a.count || a.r - b.r || a.g - b.g || a.b - b.b);

  const pal: Array<readonly [number, number, number]> = [];
  if (allColors.length <= 256) {
    for (const c of allColors) pal.push([c.r, c.g, c.b]);
  } else {
    // Keep top 48 dominant flat broadsheet & art colours 100% exact
    const exactKeep = 48;
    for (let i = 0; i < exactKeep; i++) {
      const c = allColors[i];
      pal.push([c.r, c.g, c.b]);
    }

    // Median-cut remaining AA transition colours into 208 buckets
    const targetBuckets = 256 - exactKeep;
    const boxes: ColorEntry[][] = [allColors.slice(exactKeep)];

    const boxSpan = (box: ColorEntry[]): { span: number; axis: 0 | 1 | 2; weight: number } => {
      let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0, weight = 0;
      for (const c of box) {
        if (c.r < minR) minR = c.r;
        if (c.r > maxR) maxR = c.r;
        if (c.g < minG) minG = c.g;
        if (c.g > maxG) maxG = c.g;
        if (c.b < minB) minB = c.b;
        if (c.b > maxB) maxB = c.b;
        weight += c.count;
      }
      const sr = maxR - minR;
      const sg = maxG - minG;
      const sb = maxB - minB;
      if (sr >= sg && sr >= sb) return { span: sr, axis: 0, weight };
      if (sg >= sr && sg >= sb) return { span: sg, axis: 1, weight };
      return { span: sb, axis: 2, weight };
    };

    while (boxes.length < targetBuckets) {
      let bestIdx = -1;
      let bestScore = -1;
      let bestAxis: 0 | 1 | 2 = 0;
      for (let i = 0; i < boxes.length; i++) {
        if (boxes[i].length < 2) continue;
        const info = boxSpan(boxes[i]);
        const score = info.span * Math.log2(info.weight + 2);
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
          bestAxis = info.axis;
        }
      }
      if (bestIdx < 0 || bestScore <= 0) break;
      const box = boxes[bestIdx];
      box.sort((a, b) =>
        bestAxis === 0
          ? a.r - b.r || a.g - b.g || a.b - b.b
          : bestAxis === 1
            ? a.g - b.g || a.r - b.r || a.b - b.b
            : a.b - b.b || a.r - b.r || a.g - b.g
      );
      let totalW = 0;
      for (const c of box) totalW += c.count;
      let acc = 0;
      let split = 1;
      for (let i = 0; i < box.length - 1; i++) {
        acc += box[i].count;
        split = i + 1;
        if (acc >= totalW * 0.5) break;
      }
      boxes.splice(bestIdx, 1, box.slice(0, split), box.slice(split));
    }

    for (const box of boxes) {
      let sr = 0, sg = 0, sb = 0, sw = 0;
      for (const c of box) {
        sr += c.r * c.count;
        sg += c.g * c.count;
        sb += c.b * c.count;
        sw += c.count;
      }
      pal.push([Math.round(sr / sw), Math.round(sg / sw), Math.round(sb / sw)]);
    }
  }

  // Pack PLTE buffer
  const palette = new Uint8Array(pal.length * 3);
  for (let i = 0; i < pal.length; i++) {
    palette[i * 3] = pal[i][0];
    palette[i * 3 + 1] = pal[i][1];
    palette[i * 3 + 2] = pal[i][2];
  }

  // Map every unique RGB key to nearest palette index (cached per unique colour -> super fast!)
  const keyToIdx = new Map<number, number>();
  for (let i = 0; i < pal.length; i++) {
    const k = (pal[i][0] << 16) | (pal[i][1] << 8) | pal[i][2];
    if (!keyToIdx.has(k)) keyToIdx.set(k, i);
  }
  for (const key of exactMap.keys()) {
    if (keyToIdx.has(key)) continue;
    const r = (key >>> 16) & 0xff;
    const g = (key >>> 8) & 0xff;
    const b = key & 0xff;
    let bestI = 0;
    let bestD = Infinity;
    for (let i = 0; i < pal.length; i++) {
      const dr = r - pal[i][0];
      const dg = g - pal[i][1];
      const db = b - pal[i][2];
      // Perceptual luminance-weighted Euclidean distance
      const d = dr * dr * 3 + dg * dg * 4 + db * db * 2;
      if (d < bestD) {
        bestD = d;
        bestI = i;
      }
    }
    keyToIdx.set(key, bestI);
  }

  const indices = new Uint8Array(nPx);
  for (let p = 0; p < nPx; p++) {
    const o = p * 3;
    const key = (data[o] << 16) | (data[o + 1] << 8) | data[o + 2];
    indices[p] = keyToIdx.get(key) ?? 0;
  }

  return { palette, indices };
}

function encodePng(s: Surface): Buffer {
  const { palette, indices } = buildPalette256(s.data);
  const stride = s.w;
  const raw = Buffer.allocUnsafe(s.h * (stride + 1));

  // For indexed PNGs, filter None (0) or Up (2) compresses far better than Paeth on palette indices
  for (let y = 0; y < s.h; y++) {
    const rowStart = y * stride;
    const prevStart = (y - 1) * stride;
    const outPos = y * (stride + 1);
    raw[outPos] = 0;
    if (y === 0) {
      raw.set(indices.subarray(rowStart, rowStart + stride), outPos + 1);
    } else {
      // Pick between None (0) and Sub (1) and Up (2) by exact run continuity heuristic
      let eqNone = 0;
      let eqUp = 0;
      for (let i = 0; i < stride; i++) {
        const cur = indices[rowStart + i];
        if (i > 0 && cur === indices[rowStart + i - 1]) eqNone++;
        if (cur === indices[prevStart + i]) eqUp++;
      }
      if (eqUp > eqNone) {
        raw[outPos] = 2;
        for (let i = 0; i < stride; i++) {
          raw[outPos + 1 + i] = (indices[rowStart + i] - indices[prevStart + i]) & 0xff;
        }
      } else {
        raw[outPos] = 0;
        raw.set(indices.subarray(rowStart, rowStart + stride), outPos + 1);
      }
    }
  }

  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(s.w, 0);
  ihdr.writeUInt32BE(s.h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 3; // Indexed-color (PLTE)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = deflateSync(raw, { level: 9, memLevel: 9 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('PLTE', palette),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ----------------------------------------------------------------------------
// Main Broadsheet Composition
// ----------------------------------------------------------------------------

function renderBroadsheet(): void {
  const s = new Surface(W, H, COL.paper);

  // Tally exact counts from the rendered arrays (single source of truth!)
  const regionCounts = new Map<RegionKey, number>();
  for (const r of REGION_ORDER) regionCounts.set(r, 0);
  const tierCounts: Record<Tier, number> = { OFFICIAL: 0, REPORTED: 0, CLAIM: 0 };

  const countStory = (region: RegionKey, tier: Tier) => {
    regionCounts.set(region, (regionCounts.get(region) ?? 0) + 1);
    tierCounts[tier]++;
  };
  for (const h of HEROES) countStory(h.region, h.tier);
  for (const p of PICTURED) countStory(p.region, p.tier);
  for (const b of ALSO_ON) countStory(b.region, b.tier);

  const totalStories = HEROES.length + PICTURED.length + ALSO_ON.length;
  const totalScenes = HEROES.length + PICTURED.length;

  // Outer editorial frame
  s.strokeRect(4, 4, W - 8, H - 8, 2.0, COL.navy);
  s.fillRect(14, 11, W - 28, 3.5, COL.crimson);

  // ---------------- 1. MASTHEAD (y = 16..113) ----------------
  drawText(s, `${totalStories} STORIES · 11 REGIONS`, 18, 20, {
    size: 7.4,
    color: COL.inkMuted,
    bold: true,
    tracking: 4,
  });
  drawText(s, 'SUNDAY · WORLD NEWS · ONE DAY, ONE PAGE', W * 0.5, 20, {
    size: 8.6,
    color: COL.ink,
    bold: true,
    tracking: 8,
  }, 'center');
  drawText(s, 'EDITION TO 01:00 UTC', W - 18, 20, {
    size: 7.4,
    color: COL.crimsonDark,
    bold: true,
    tracking: 4,
  }, 'right');

  // Giant bold serif date masthead
  drawText(
    s,
    '29 NOVEMBER 2026',
    W * 0.5,
    33,
    { size: 49, color: COL.navy, bold: true, serif: true, tracking: 4.5 },
    'center',
    W - 40
  );

  // Crimson strapline naming the 3 hero leads
  drawText(
    s,
    'Spain votes in snap poll  ·  Taiwan votes nuclear back  ·  MSF halts Gaza clinic',
    W * 0.5,
    90,
    { size: 13.5, color: COL.crimson, bold: true, serif: true, tracking: 2.5 },
    'center',
    W - 36
  );
  s.fillRect(18, 109, W - 36, 1.3, COL.ruleDark);

  // ---------------- 2. REGION PILLS + TIMING STRIP (y = 113..149) ----------------
  const pillY = 114;
  const pillH = 16;
  const pillLabels = REGION_ORDER.map((r) => `${r} ${regionCounts.get(r) ?? 0}`);
  const pillFont: TextStyle = { size: 7.0, color: COL.ink, bold: true, tracking: 2.2 };
  const pillWidths = pillLabels.map((lbl) => Math.ceil(measureText(lbl, pillFont)) + 11);
  const sumPillW = pillWidths.reduce((a, b) => a + b, 0);
  const pillGap = (W - 36 - sumPillW) / (pillLabels.length - 1);
  let px = 18;
  for (let i = 0; i < pillLabels.length; i++) {
    const pw = pillWidths[i];
    s.fillRoundRect(px, pillY, pw, pillH, 2.5, COL.cardBg);
    s.strokeRoundRect(px, pillY, pw, pillH, 2.5, 0.9, COL.ruleDark);
    drawText(s, pillLabels[i], px + pw * 0.5, pillY + 4.4, pillFont, 'center', pw - 4);
    px += pw + pillGap;
  }

  // Edition timing strip (transparently framing overnight vs today)
  drawText(
    s,
    'OVERNIGHT — Taiwan final count (00:11) · Ukraine grid strikes · Afghan toll 10   |   TODAY — Spain, Ecuador & Swiss polls · OPEC+ · MSF halt · Finals',
    W * 0.5,
    136,
    { size: 7.4, color: COL.inkMuted, bold: false, tracking: 1.6 },
    'center',
    W - 36
  );
  s.fillRect(18, 148, W - 36, 0.9, COL.ruleMid);

  // ---------------- 3. THREE BIG HEROES (y = 152..357) ----------------
  const heroY = 153;
  const heroColW = 320;
  const heroGap = 14;
  for (let i = 0; i < HEROES.length; i++) {
    const h = HEROES[i];
    const hx = 18 + i * (heroColW + heroGap);

    // Subtle vertical divider between heroes
    if (i > 0) {
      s.fillRect(hx - heroGap * 0.5, heroY, 0.8, 202, COL.ruleLight);
    }

    // Hero artwork box (320 x 84 px)
    drawHeroArt(s, h.art, hx, heroY, heroColW, 84);

    // Eyebrow
    drawText(s, `${h.id} · ${h.place}`, hx, heroY + 89.5, {
      size: 7.8,
      color: COL.crimson,
      bold: true,
      tracking: 3.6,
    }, 'left', heroColW);

    // Bold Serif Headline (commanding 15px, up to 2 lines)
    const hlLines = drawWrapped(s, h.headline, hx, heroY + 101.5, heroColW, 17.0, {
      size: 14.8,
      color: COL.ink,
      bold: true,
      serif: true,
      tracking: 2.8,
    }, 2);

    // Crisp body text below headline
    const bodyY = heroY + 101.5 + hlLines * 17.0 + 5.0;
    drawWrapped(s, h.body, hx, bodyY, heroColW, 12.2, {
      size: 9.0,
      color: COL.inkBody,
      tracking: 2.4,
    }, 4);

    // Tier pill + source credit aligned neatly at bottom of hero card
    drawTierPill(s, h.tier, hx, heroY + 186, 48, 13);
    drawText(s, h.source, hx + 54, heroY + 188.8, {
      size: 7.3,
      color: COL.inkMuted,
      tracking: 2.6,
    }, 'left', heroColW - 54);
  }

  // ---------------- 4. THE DAY IN NUMBERS (y = 360..418) ----------------
  const numY = 360;
  const numH = 58;
  s.fillRect(18, numY, W - 36, numH, COL.paperTint);
  s.fillRect(18, numY, W - 36, 1.1, COL.ruleDark);
  s.fillRect(18, numY + numH, W - 36, 1.1, COL.ruleDark);

  drawText(s, 'THE DAY IN NUMBERS', 25, numY + 4.5, {
    size: 7.4,
    color: COL.crimson,
    bold: true,
    tracking: 4.0,
  });

  const numColW = (W - 36) / NUMBERS.length;
  for (let i = 0; i < NUMBERS.length; i++) {
    const item = NUMBERS[i];
    const nx = 18 + i * numColW;
    if (i > 0) {
      s.fillRect(nx, numY + 15, 0.8, numH - 20, COL.ruleMid);
    }
    drawText(
      s,
      item.val,
      nx + 8,
      numY + 15.5,
      { size: 17.2, color: item.accent ?? COL.navy, bold: true, serif: true, tracking: 2.8 },
      'left',
      numColW - 14
    );
    drawText(s, item.line1, nx + 8, numY + 37.5, { size: 7.2, color: COL.inkBody, tracking: 2.4 }, 'left', numColW - 12);
    drawText(s, item.line2, nx + 8, numY + 47.0, { size: 7.2, color: COL.inkBody, tracking: 2.4 }, 'left', numColW - 12);
  }

  // ---------------- 5. THE DAY IN PICTURES — 4 TO 13 (y = 423..680) ----------------
  const picHeaderY = 424;
  drawText(s, 'THE DAY IN PICTURES — 4 TO 13', 18, picHeaderY, {
    size: 8.8,
    color: COL.crimson,
    bold: true,
    tracking: 3.8,
  });
  s.fillRect(18, picHeaderY + 12, W - 36, 1.0, COL.ruleDark);

  const picStartY = 440;
  const picRowH = 47.6;
  const picColW = 486;
  const picRightX = 520;
  const iconW = 64;
  const iconH = 42;

  // Vertical divider between left & right picture columns
  s.fillRect(512, picStartY, 0.8, 5 * picRowH - 5, COL.ruleLight);

  for (let idx = 0; idx < PICTURED.length; idx++) {
    const p = PICTURED[idx];
    const col = idx < 5 ? 0 : 1;
    const row = idx < 5 ? idx : idx - 5;
    const rx = col === 0 ? 18 : picRightX;
    const ry = picStartY + row * picRowH;

    if (row > 0) {
      s.fillRect(rx, ry - 2.8, picColW, 0.7, COL.ruleLight);
    }

    drawSceneIcon(s, p.art, p.id, rx, ry, iconW, iconH);

    const tx = rx + iconW + 8;
    const tw = picColW - iconW - 8;

    // Eyebrow + right-aligned tier pill
    drawText(s, `${p.id} · ${p.place}`, tx, ry + 0.5, {
      size: 7.1,
      color: COL.crimson,
      bold: true,
      tracking: 3.2,
    }, 'left', tw - 52);
    drawTierPill(s, p.tier, rx + picColW - 46, ry, 46, 10.5);

    // Bold headline (boosted to 11.4px for superior 300px legibility)
    drawText(s, p.headline, tx, ry + 11.0, {
      size: 11.4,
      color: COL.ink,
      bold: true,
      serif: true,
      tracking: 2.4,
    }, 'left', tw);

    // Concise 2-line factual summary + source inline
    const detailWithSrc = `${p.detail} (${p.source})`;
    drawWrapped(s, detailWithSrc, tx, ry + 25.0, tw, 9.8, {
      size: 7.9,
      color: COL.inkBody,
      tracking: 2.1,
    }, 2);
  }

  // ---------------- 6. ALSO ON SUNDAY — 14 TO 43 (y = 683..892) ----------------
  const alsoHeaderY = 684;
  drawText(s, 'ALSO ON SUNDAY — 14 TO 43', 18, alsoHeaderY, {
    size: 8.8,
    color: COL.crimson,
    bold: true,
    tracking: 3.8,
  });
  drawText(s, '30 REGIONAL DISPATCHES · BOLD PLACE LEAD-INS · SYMMETRIC TIER TAGS', W - 18, alsoHeaderY + 1, {
    size: 6.8,
    color: COL.inkMuted,
    tracking: 2.8,
  }, 'right');
  s.fillRect(18, alsoHeaderY + 12, W - 36, 1.0, COL.ruleDark);

  const alsoStartY = 700;
  const alsoRowH = 12.6;
  const alsoColW = 486;
  const alsoRightX = 520;
  const badgeW = 42;
  const badgeGutter = 7;

  s.fillRect(512, alsoStartY, 0.8, 15 * alsoRowH - 2, COL.ruleLight);

  for (let i = 0; i < ALSO_ON.length; i++) {
    const b = ALSO_ON[i];
    const col = i < 15 ? 0 : 1;
    const row = i < 15 ? i : i - 15;
    const bx = col === 0 ? 18 : alsoRightX;
    const by = alsoStartY + row * alsoRowH;

    // Subtle hairline group divider every 5 rows (clean paper background saves PNG bytes & boosts scanability!)
    if (row > 0 && row % 5 === 0) {
      s.fillRect(bx, by - 1.2, alsoColW, 0.7, COL.ruleLight);
    }

    // Story number
    const numStyle: TextStyle = { size: 7.1, color: COL.crimson, bold: true, tracking: 2.4 };
    drawText(s, String(b.id), bx, by + 1.5, numStyle);

    // Bold place lead-in + regular em-dash + summary text
    const placeText = `${b.leadPlace} — `;
    const placeStyle: TextStyle = { size: 7.1, color: COL.ink, bold: true, tracking: 2.4 };
    const placeW = drawText(s, placeText, bx + 15.5, by + 1.5, placeStyle);

    const textMaxW = alsoColW - 15.5 - placeW - badgeW - badgeGutter;
    drawText(
      s,
      b.text,
      bx + 15.5 + placeW,
      by + 1.5,
      { size: 7.1, color: COL.inkBody, tracking: 2.0 },
      'left',
      textMaxW
    );

    // Uniform crisp right-aligned tier pill
    drawTierPill(s, b.tier, bx + alsoColW - badgeW, by + 0.8, badgeW, 9.5);
  }

  // ---------------- 7. WORLD MAP (LEFT) + DATE CHECK (RIGHT) (y = 895..998) ----------------
  const botY = 895;
  const botH = 102;
  const mapPins = [
    ...HEROES.map((h) => ({ id: h.id, lat: h.lat, lon: h.lon })),
    ...PICTURED.map((p) => ({ id: p.id, lat: p.lat, lon: p.lon })),
  ];
  const minPinPx = drawWorldMap(s, 18, botY, 486, botH, mapPins);

  // DATE CHECK box
  const dcX = 518;
  const dcW = 488;
  s.fillRect(dcX, botY, dcW, botH, COL.cardBg);
  s.strokeRect(dcX, botY, dcW, botH, 1.1, COL.ruleDark);
  s.fillRect(dcX + 1, botY + 1, dcW - 2, 14.5, COL.crimsonLight);
  drawText(s, 'DATE CHECK — WHAT WAS LEFT OUT & TIMING NOTES', dcX + 8, botY + 4.3, {
    size: 7.2,
    color: COL.crimsonDark,
    bold: true,
    tracking: 3.2,
  });

  const dcInnerX = dcX + 8;
  const dcInnerW = dcW - 16;
  const dcLabelStyle: TextStyle = { size: 6.6, color: COL.ink, bold: true, tracking: 2.4 };
  const dcBodyStyle: TextStyle = { size: 6.6, color: COL.inkBody, tracking: 2.0 };

  let cy = botY + 19.5;
  drawText(s, 'LEFT OUT (EARLIER DAYS):', dcInnerX, cy, dcLabelStyle);
  const wLo = measureText('LEFT OUT (EARLIER DAYS): ', dcLabelStyle);
  drawText(s, 'RAF Lakenheath (13 Nov) · ICJ Myanmar (19 Nov) · UK migration (26 Nov) ·', dcInnerX + wLo, cy, dcBodyStyle, 'left', dcInnerW - wLo);
  cy += 9.8;
  drawText(s, "US $5.9bn bank & USAF Cloud One hack, Kenya Shakahola verdict, Japan defence leak, Peru crash (Fri 27) ·", dcInnerX, cy, dcBodyStyle, 'left', dcInnerW);
  cy += 9.8;
  drawText(s, "LA M5.0 quake, ITLOS Falklands, Moe Bye airstrike & Macy's parade (Sat 28).", dcInnerX, cy, dcBodyStyle, 'left', dcInnerW);

  cy += 12.2;
  drawText(s, 'NOT YET DECIDED (~01:00 UTC):', dcInnerX, cy, dcLabelStyle);
  const wNyd = measureText('NOT YET DECIDED (~01:00 UTC): ', dcLabelStyle);
  drawText(s, 'Spain, Ecuador & Swiss counts · OPEC+ 2027 quota deal ·', dcInnerX + wNyd, cy, dcBodyStyle, 'left', dcInnerW - wNyd);
  cy += 9.8;
  drawText(s, 'NASA NG-25 & SpaceX USSF-380 launches · Davis Cup, Nations Rugby, World Chess G5 & Qatar GP.', dcInnerX, cy, dcBodyStyle, 'left', dcInnerW);

  cy += 12.2;
  drawText(s, 'TIMING:', dcInnerX, cy, dcLabelStyle);
  const wTim = measureText('TIMING: ', dcLabelStyle);
  drawText(
    s,
    'Taiwan voted Sat 28; CEC finished 18,248 stations 00:11 Sun 29 Taipei. Afghan blast hit',
    dcInnerX + wTim,
    cy,
    dcBodyStyle,
    'left',
    dcInnerW - wTim
  );
  cy += 9.8;
  drawText(
    s,
    'Sat 28; 10-dead toll & UNICEF condemnation broke on Sun 29 international wires.',
    dcInnerX,
    cy,
    dcBodyStyle,
    'left',
    dcInnerW
  );

  // ---------------- 8. FOOTER (y = 1001..1016) ----------------
  s.fillRect(14, 1001, W - 28, 15, COL.navy);
  const footerText =
    `SUNDAY, 29 NOVEMBER 2026 · ${totalStories} STORIES · 11 REGIONS · ${totalScenes} SCENES · ${ALSO_ON.length} ALSO ON · ` +
    `OFFICIAL ${tierCounts.OFFICIAL} · REPORTED ${tierCounts.REPORTED} · CLAIM ${tierCounts.CLAIM} · DRAWN SCENES, NOT PHOTOS`;
  drawText(
    s,
    footerText,
    W * 0.5,
    1005.2,
    { size: 6.5, color: COL.white, bold: true, tracking: 3.0 },
    'center',
    W - 36
  );

  // Encode & write PNG deterministically
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  mkdirSync(outDir, { recursive: true });
  const png = encodePng(s);
  const outPath = join(outDir, 'entry.png');
  writeFileSync(outPath, png);

  // Programmatic audit report on stdout
  const regSummary = REGION_ORDER.map((r) => `${r}=${regionCounts.get(r)}`).join(' ');
  console.log(
    `stories=${totalStories}, regions=${REGION_ORDER.length}, scenes=${totalScenes}, also_on=${ALSO_ON.length}, ` +
      `official=${tierCounts.OFFICIAL}, reported=${tierCounts.REPORTED}, claim=${tierCounts.CLAIM}, ` +
      `min_pin_px=${minPinPx.toFixed(2)}, clipped=${s.clipCount}, bytes=${png.length}`
  );
  console.log(`regions: ${regSummary}`);
}

renderBroadsheet();
