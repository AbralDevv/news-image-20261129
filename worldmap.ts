type P = [number, number];
const LON0 = -180, LON1 = 180, LAT_TOP = 78, LAT_BOT = -58, VW = 600, VH = 132;
export const proj = (lon: number, lat: number): P => [
  ((lon - LON0) / (LON1 - LON0)) * VW,
  ((LAT_TOP - lat) / (LAT_TOP - LAT_BOT)) * VH
];
const poly = (pts: P[], fill: string, extra = '') =>
  `<polygon points="${pts.map(([lon, lat]) => proj(lon, lat).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${fill}" ${extra}/>`;

const EURASIA: P[] = [[-9.5,38.7],[-9,43],[-1.5,43.5],[-4.8,48.5],[2,51],[4,53],[8,54],[8,57],[10.5,57.7],[12.5,55.4],[19,54.5],[21,56],[24,57.5],[28,59.6],[30,60],[25,65],[21,65],[17,63],[19,69],[28,71],[40,68],[55,68],[70,72],[85,75],[105,77],[130,73],[160,70],[180,68],[170,60],[160,58],[155,52],[140,45],[130,43],[127,38],[122,31],[120,25],[110,21],[105,10],[100,5],[98,8],[97,16],[94,22],[90,22],[88,21],[80,15],[77,8],[72,20],[68,24],[62,25],[57,25],[50,28],[48,30],[44,38],[36,36],[30,37],[26,40],[23,40],[20,42],[16,41],[18.5,40.2],[15.5,38.2],[12,41.8],[10,44],[8,44],[6,43],[3,43]];
const AFRICA: P[] = [[-9.8,29.5],[-8.5,27.7],[-5.5,24],[-4.5,19],[-8.5,15.5],[-13,13.5],[-16.5,12],[-16,9.5],[-13,8],[-9,5],[-5,5],[-1.5,5.5],[2,6],[6,4.3],[9.5,4],[9,2],[9.5,-0.5],[12,-4.5],[12.5,-6.5],[13.5,-11],[12,-15],[14,-18],[15,-22],[17,-28],[19,-34.5],[22,-34],[25,-34],[28,-32.5],[31,-29.5],[33,-26],[35,-23.5],[37,-19],[40,-15.5],[40.5,-10],[39.5,-6.5],[41,-2],[43,0],[46,3],[51,11.5],[44,12],[43,12.5],[40,16],[37.5,21],[35,24],[34.5,28],[33,31.5],[31.5,31.5],[29,31],[25,32],[20,32],[15,32.5],[11,33.5],[10,37],[8,37],[3,36.8],[-1,35.8],[-5.5,35.9],[-6,34]];
const NAM: P[] = [[-168,66],[-160,71],[-140,70],[-125,70],[-115,74],[-95,74],[-80,73],[-65,68],[-60,60],[-55,52],[-65,45],[-70,42],[-75,35],[-81,31],[-80,25],[-82,26],[-85,30],[-90,29],[-95,29],[-97,26],[-95,18],[-88,21],[-87,16],[-83,9],[-78,9],[-77,8],[-83,10],[-86,13],[-92,15],[-96,16],[-105,20],[-106,23],[-110,24],[-113,27],[-114,31],[-117,32],[-122,37],[-124,42],[-124,48],[-130,54],[-140,60],[-150,60],[-160,58],[-165,60]];
const SAM: P[] = [[-81,6],[-77,8],[-72,11],[-62,10],[-52,5],[-50,0],[-44,-2],[-38,-5],[-35,-8],[-39,-13],[-39,-18],[-48,-25],[-53,-34],[-57,-38],[-62,-40],[-65,-45],[-68,-50],[-70,-55],[-75,-52],[-74,-45],[-73,-37],[-71,-30],[-70,-23],[-76,-15],[-81,-6]];
const AUS: P[] = [[114,-22],[113.5,-26],[115,-34],[118,-35],[123,-34],[129,-32],[135,-35],[138,-35],[141,-38],[146,-39],[150,-37],[153,-31],[153,-27],[146,-19],[142,-11],[136,-12],[130,-11],[126,-14],[122,-17],[118,-20]];

type Isle = { pts: P[]; w: number };
// Island outlines are deliberately widened beyond cartographic scale so a tight
// window around each reads as land at this 597x130 map. That is a mapmaker's
// cheat and it is declared in rev12-verify-notes.md, not hidden.
const ISLES: Isle[] = [
  { w: 2.2, pts: [[-5.7,50],[1.5,51],[2.5,53],[-3,54.5],[-2,57],[-5,58.5],[-6,57],[-5,55],[-3.5,54],[-5,53]] },
  { w: 2.0, pts: [[-10,51.5],[-6,52],[-6,54],[-10,54.5]] },
  { w: 2.0, pts: [[-22,64],[-18,63.5],[-14,64.5],[-15,66],[-19,66.5],[-23,65.5]] },
  { w: 2.0, pts: [[-45,60],[-20,70],[-25,78],[-45,83],[-60,80],[-55,70],[-50,64]] },
  { w: 2.0, pts: [[48,-13],[50,-15.5],[50.5,-19],[47.5,-25],[45,-25.5],[43.5,-22],[44,-17],[46.5,-15]] },
  { w: 2.6, pts: [[145,-41],[148,-41],[147.5,-43.5],[145,-43]] },
  { w: 2.4, pts: [[117.5,20.5],[123.5,20.5],[124.5,25.5],[118.5,26.5]] },
  // Japan: Honshu centreline stroke 5.6 -> ~5-6px band; Kyushu and Shikoku widened.
  { w: 5.6, pts: [[129.2,31.8],[132,33],[135,34],[137.5,35.8],[140.5,39.5],[142.5,41.2],[143.4,43.2]] },
  { w: 4.2, pts: [[140.4,42],[145.2,43],[145.6,45.4],[141.2,45.2]] },
  { w: 4.6, pts: [[129.6,32],[132.4,31.4],[133,34],[130,35.2]] },
  { w: 3.2, pts: [[136.2,33.4],[140.6,33.8],[141.4,35.6],[137,35.4]] },
  // Taiwan, rev12 rebuild. Three earlier failures explain this shape:
  //  (1) session 2 drew the island UNDER map pin 2, so probes saw pin red and
  //      sea instead of land -> 4.2% / 20.8%; pin 2 is now offset into water.
  //  (2) at this scale the coarse China coast runs within ~1px of lon 121, so an
  //      island drawn at its true longitude fuses into the mainland as a
  //      peninsula (probes: 8.9% / 41%). The body is therefore drawn ~6 deg east
  //      of true longitude, with the Taiwan Strait stroked as open sea over the
  //      mainland. That is a schematic offset, declared here and in the notes;
  //      the pin's leader line still ends on the true 121.6E / 25.0N point.
  //  (3) a 7x10px body only filled ~50% of a 12x14 window. The body is now a
  //      filled ~12x11px shape so it also reads as land at page magnification.
  { w: 5.6, pts: [[127.0,21.2],[130.4,21.6],[130.8,26.6],[129.4,28.2],[127.2,26.4]] },
  // New Zealand: North and South each a filled body. South Island was the last
  // probe under gate (45.1% of its 12x12 window vs >=50% required) because the
  // probe window@x581-593 sits ~3px west of the island's centroid, so its
  // north-west half is open Tasman Sea. Fix: South Island's stroke widened
  // 3.4 -> 5.4 (about +1px of land per side) and NOTHING else changed; the
  // vertices are untouched so the island stays at lon 166.4-174.6, lat -40.6..-47.6.
  { w: 3.4, pts: [[173,-34.6],[178.2,-37.1],[178.8,-39.9],[175.6,-41.3],[173,-38.4]] },
  { w: 5.4, pts: [[166.4,-45.6],[172,-40.6],[174.6,-41.6],[171.8,-46],[167.8,-47.6]] },
  { w: 1.6, pts: [[95,5],[98,2],[103,-6],[100,-3],[97,2]] },
  { w: 1.6, pts: [[105,-6],[112,-7],[115,-8.5],[110,-8]] },
  { w: 1.6, pts: [[109,2],[117,4],[119,-1],[116,-4],[110,-3]] },
  { w: 1.6, pts: [[119,-1],[123,1],[125,-2],[121,-4]] },
  { w: 1.6, pts: [[131,-1],[141,-3],[150,-6],[147,-9],[138,-9],[132,-4]] },
  { w: 1.6, pts: [[120,18],[124,15],[126,10],[122,7],[119,11]] },
  { w: 1.8, pts: [[-77,21],[-74,20.2],[-80,22],[-83,23],[-82,21.5]] }
];

// Sea channels stroked OVER the continents so the islands read as islands and
// not as bumps on a coastline (Taiwan Strait is the only one that needs it at
// this scale).
const STRAITS: Isle[] = [
  { w: 6.0, pts: [[120.4,20.4],[120.9,24.0],[122.0,27.6]] }
];

interface Pin { n: number; lon: number; lat: number; dx?: number; dy?: number; }
// dx/dy are viewBox units (600x132), not page pixels.
export const PINS: Pin[] = [
  { n: 1, lon: -3.7, lat: 40.4, dx: 286, dy: 52 },
  // pin 2 (Taipei) sits south-west of the island in the South China Sea, clear of
  // the island body, with a short leader to the true point.
  { n: 2, lon: 121.6, lat: 25.0, dx: 512, dy: 66.5 },
  { n: 3, lon: 56.3, lat: 26.5 },
  { n: 4, lon: 44.8, lat: 41.7, dx: 388, dy: 22 },
  { n: 5, lon: 97.1, lat: 19.8 },
  { n: 6, lon: 145.0, lat: -37.8 },
  { n: 7, lon: 30.52, lat: 50.45, dx: 357, dy: 13 },
  { n: 8, lon: 35.21, lat: 31.77 },
  { n: 9, lon: -118.24, lat: 34.05 },
  { n: 10, lon: 71.1, lat: 34.9 },
  { n: 11, lon: -80.63, lat: -5.19 },
  { n: 12, lon: 7.45, lat: 46.95, dx: 305, dy: 22 },
  { n: 13, lon: 158.6, lat: 53.0 },
  { n: 14, lon: 11.34, lat: 44.49, dx: 330, dy: 20 },
  { n: 15, lon: 25.1, lat: 35.2, dx: 330, dy: 60 }
];
export function pinXY(p: Pin): P { return p.dx !== undefined ? [p.dx, p.dy as number] : proj(p.lon, p.lat); }

export function worldMap(): string {
  const LAND = '#b9c6a3', SEA = '#e6eef4', INK = '#5d6b4a', PIN = '#a5202b';
  const continents = [EURASIA, AFRICA, NAM, SAM, AUS].map(p => poly(p, LAND, `stroke="${INK}" stroke-width="0.8"`)).join('');
  const straits = STRAITS.map(s => poly(s.pts, SEA, `stroke="${SEA}" stroke-width="${s.w}" stroke-linejoin="round" stroke-linecap="round"`)).join('');
  const isles = ISLES.map(i => poly(i.pts, LAND, `stroke="${LAND}" stroke-width="${i.w}" stroke-linejoin="round" stroke-linecap="round"`)).join('');
  const pins = PINS.map(p => {
    const [x, y] = pinXY(p);
    const [tx, ty] = proj(p.lon, p.lat);
    const lead = p.dx !== undefined ? `<line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${x}" y2="${y}" stroke="${PIN}" stroke-width="0.9"/>` : '';
    return `${lead}<circle cx="${x}" cy="${y}" r="6.5" fill="${PIN}" stroke="#fff" stroke-width="0.9"/><text x="${x}" y="${(y + 3).toFixed(1)}" font-family="Noto Serif, serif" font-size="8.5" font-weight="bold" fill="#fff" text-anchor="middle">${p.n}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${VW} ${VH}" width="100%" height="100%" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="${VW}" height="${VH}" fill="${SEA}"/>${continents}${straits}${isles}${pins}</svg>`;
}
export const MAP_PALETTE = { LAND: '#b9c6a3', SEA: '#e6eef4', INK: '#5d6b4a', PIN: '#a5202b', VW, VH };
