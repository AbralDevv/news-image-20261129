type P = { w: number; h: number };
const H = (b: string) => `<svg viewBox="0 0 100 60" preserveAspectRatio="none" width="100%" height="100%">${b}</svg>`;
const sky = (c: string) => `<rect width="100" height="60" fill="${c}"/>`;
const sun = (x: number, y: number, r: number, c: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const box = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const poly = (pts: string, c: string) => `<polygon points="${pts}" fill="${c}"/>`;
const line = (x1: number, y1: number, x2: number, y2: number, c: string, w = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const circ = (x: number, y: number, r: number, c: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path = (d: string, c: string, w = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;

const spain = () => H(
  sky('#c8102e')
  + box(0, 0, 100, 22, '#e8b93b')
  + box(0, 22, 100, 38, '#c8102e')
  // congress facade with columns
  + box(10, 24, 80, 26, '#f3e2bd')
  + poly('6,24 94,24 86,15 14,15', '#d9b46a')
  + poly('14,15 86,15 78,9 22,9', '#b8964f')
  + [16, 24, 32, 40, 48, 56].map(x => box(x, 27, 4, 23, '#e8cf9a')).join('')
  + box(36, 46, 28, 4, '#a8352d')
  // ballot box
  + box(40, 40, 22, 14, '#8c1d1d')
  + box(40, 40, 22, 3, '#5d1010')
  + poly('46,39 50,30 58,33 54,40', '#faf6ec')
  // voters
  + circ(20, 47, 3.2, '#3d2418') + box(17, 50, 6, 9, '#3d2418')
  + circ(80, 47, 3.2, '#3d2418') + box(77, 50, 6, 9, '#3d2418')
  + circ(68, 49, 3, '#4a2c1c') + box(65, 52, 6, 8, '#4a2c1c')
);
const taiwan = () => H(
  sky('#0f3d4a')
  + box(0, 40, 100, 20, '#0b2f39')
  // taipei 101
  + box(20, 10, 10, 34, '#1f7a8c') + box(23, 2, 4, 9, '#2fa3b8')
  + [16, 22, 28, 34, 40].map(y => box(18, y, 14, 2, '#7fd8e2')).join('')
  // split island map
  + poly('46,16 74,10 88,20 80,34 62,44 46,36', '#2fa3b8')
  + poly('46,16 60,20 62,44 46,36', '#12444f')
  + circ(60, 26, 4, '#f2e2a8')
  + sun(86, 12, 5, '#f2d06b')
);
const hormuz = () => H(
  sky('#f0662b')
  + box(0, 0, 100, 18, '#c1442a')
  + sun(72, 22, 9, '#ffd27a')
  + box(0, 34, 100, 26, '#8a2f22')
  + [40, 46, 52, 58, 64].map(y => line(0, y, 100, y, '#a8452c', 1)).join('')
  // tanker
  + poly('8,44 62,44 56,52 14,52', '#26201c') + box(20, 36, 28, 8, '#3b322b') + box(50, 33, 8, 11, '#d9c06a')
  + circ(24, 39, 1.6, '#f2e2a8') + circ(32, 39, 1.6, '#f2e2a8')
  // mines
  + circ(74, 46, 4.4, '#1a1614') + [0, 60, 120, 180, 240, 300].map(a => line(74, 46, 74 + 7 * Math.cos(a * Math.PI / 180), 46 + 7 * Math.sin(a * Math.PI / 180), '#1a1614', 1.4)).join('')
  + circ(30, 55, 3, '#1a1614')
);
const tbilisi = () => H(
  sky('#3b2a6b')
  + box(0, 0, 100, 26, '#4b3585')
  + sun(78, 16, 7, '#f0d9a0')
  + box(0, 44, 100, 16, '#241a44')
  + box(6, 26, 40, 20, '#c9b9a6') + [10, 18, 26, 34].map(x => box(x, 30, 4, 12, '#7a6a5c')).join('')
  + poly('4,26 48,26 44,20 8,20', '#a8977f')
  + [10, 22, 34, 46, 58, 70, 84, 94].map(x => (circ(x, 44, 3, '#1b1236') + box(x - 3, 46, 6, 12, '#1b1236'))).join('')
  // EU flag
  + box(62, 30, 20, 13, '#123a8a')
  + [0, 45, 90, 135, 180, 225, 270, 315].map(a => circ(72 + 3.2 * Math.cos((a - 90) * Math.PI / 180), 36.5 + 3.2 * Math.sin((a - 90) * Math.PI / 180), 0.9, '#f6d34a')).join('')
);
const moebye = () => H(
  sky('#f2a03c')
  + box(0, 30, 100, 30, '#8a4a1e')
  + poly('0,34 20,18 34,30 48,12 62,28 78,16 100,32 100,60 0,60', '#6b3413')
  + poly('36,42 58,24 72,44 52,52', '#ffe08a')
  + poly('44,44 56,32 66,44 54,50', '#fff3c4')
  + box(18, 44, 16, 14, '#3b2110') + poly('14,44 38,44 34,36 18,36', '#d9691f')
  + [22, 30, 42, 62, 76, 84].map(x => line(x, 26, x + 4, 14, '#ffd08a', 1.6)).join('')
  + poly('62,46 78,40 84,50 66,56', '#c2401a')
);
const melbourne = () => H(
  sky('#f6d34a')
  + box(0, 0, 100, 60, '#eec52e')
  + box(8, 20, 84, 24, '#faf3d4')
  + poly('4,20 96,20 88,12 12,12', '#c9a11a')
  + [14, 24, 34, 44, 54, 64, 74, 84].map(x => box(x, 22, 4, 20, '#d9b62b')).join('')
  // hemicycle
  + path('M30 44 A22 22 0 0 1 74 44', '#3b3a33', 3)
  + [0, 1, 2, 3, 4, 5, 6, 7].map(i => circ(34 + i * 5.4, 40, 2.2, i < 5 ? '#1d4f8f' : '#8c1d1d')).join('')
  + box(0, 50, 100, 10, '#c9a11a')
  + box(40, 52, 20, 7, '#8c1d1d')
);
const kyiv = () => H(
  sky('#141c3a')
  + box(0, 0, 100, 60, '#141c3a')
  + sun(16, 12, 5, '#c7d2ee')
  + poly('30,8 34,8 32,0 31,0', '#c7d2ee')
  + sun(50, 26, 6, '#3d5aa8')
  + box(0, 40, 100, 20, '#0c1128')
  // domes
  + poly('10,40 16,30 22,40', '#d8b64a') + box(12, 40, 8, 12, '#2b3466') + line(16, 30, 16, 25, '#d8b64a', 1)
  + poly('26,40 31,32 36,40', '#d8b64a') + box(28, 40, 6, 12, '#2b3466')
  + box(46, 20, 6, 26, '#2b3466') + poly('44,20 52,20 53,14 47,14', '#d8b64a')
  + box(60, 30, 22, 16, '#2b3466') + [62, 68, 74, 80].map(x => box(x, 33, 3, 6, '#8ea4d8')).join('')
  // drones + beams + flashes
  + [18, 34, 56, 72, 86].map((x, i) => (line(x, 16 + i * 3, x + 4, 16 + i * 3, '#e8eef8', 1.2) + line(x + 4, 16 + i * 3, x + 2, 18 + i * 3, '#e8eef8', 1.2))).join('')
  + line(20, 40, 6, 2, '#7f8fc4', 1.6) + line(20, 40, 36, 2, '#7f8fc4', 1.6) + line(70, 44, 90, 4, '#7f8fc4', 1.4)
  + circ(58, 30, 2.6, '#ffd76a') + circ(28, 36, 2, '#ffd76a')
);
const jerusalem = () => H(
  sky('#79b7e8')
  + box(0, 0, 100, 60, '#8dc3ee')
  + box(0, 42, 100, 18, '#d8c9a8')
  // knesset block
  + box(16, 22, 60, 22, '#f4f1e6') + poly('12,22 80,22 74,14 18,14', '#dcd6c4')
  + [20, 30, 40, 50, 60, 70].map(x => box(x, 25, 5, 19, '#b9b2a0')).join('')
  + box(44, 46, 12, 9, '#9c8f7a')
  // rotation emblem
  + path('M84 24 A12 12 0 0 1 84 46', '#1d4f8f', 2.6) + poly('82,27 89,24 85,31', '#1d4f8f')
  + path('M84 46 A12 12 0 0 1 84 24', '#8c1d1d', 2.6) + poly('86,43 79,46 83,39', '#8c1d1d')
  + circ(84, 35, 3, '#f4f1e6')
  + sun(90, 10, 5, '#f6e08a')
);
const laquake = () => H(
  sky('#f2687a')
  + box(0, 0, 100, 26, '#e8556f')
  + sun(24, 22, 9, '#ffd6a0')
  + box(0, 24, 100, 20, '#b83a55')
  // skyline
  + [10, 20, 34, 52, 66].map((x, i) => poly(`${x},44 ${x + 3},${30 - i * 2} ${x + 8},${34 - i} ${x + 12},44`, '#6a2038')).join('')
  + path('M46 44 l3 -8 l3 8 l3 -8 l3 8', '#f4e0d0', 1.4)
  + line(0, 48, 100, 48, '#4a1526', 2)
  + path('M0 54 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4', '#4a1526', 1.8)
  // palm
  + line(88, 46, 88, 24, '#4a2030', 2) + poly('88,24 96,18 94,28', '#2f6b3a') + poly('88,24 80,18 82,28', '#2f6b3a') + poly('88,24 84,14 90,16', '#2f6b3a')
  + box(0, 52, 100, 8, '#8a2a40')
);
const kunar = () => H(
  sky('#8f9a4a')
  + box(0, 34, 100, 26, '#6f7a34')
  + poly('0,36 18,24 36,34 54,22 74,34 100,26 100,60 0,60', '#5d6a2a')
  // school
  + box(22, 30, 44, 20, '#cfc59a') + poly('20,30 70,30 62,22 28,22', '#a89d72')
  + [28, 38, 48, 58].map(x => box(x, 34, 6, 8, '#7a6f4a')).join('')
  + path('M36 30 l4 -8 l5 6 l3 -9', '#3b3a22', 1.6)
  + path('M66 44 l-4 8 l3 -6', '#3b3a22', 1.4)
  // red cross
  + box(76, 22, 18, 18, '#f2efe2') + box(83, 24, 4, 14, '#c8102e') + box(78, 29, 14, 4, '#c8102e')
  + path('M0 50 l8 -3 l8 3 l8 -3 l8 3 l8 -3 l8 3 l8 -3 l8 3 l8 -3 l8 3 l8 -3', '#4a5220', 1.4)
);
const piura = () => H(
  sky('#41b7c9')
  + box(0, 0, 100, 22, '#2f9db2')
  + box(0, 22, 100, 38, '#7fd3d9')
  + [12, 34, 56, 78].map((x, i) => (box(x, 26 + (i % 2) * 4, 16, 14, '#f2e6c8') + poly(`${x - 2},${26 + (i % 2) * 4} ${x + 8},${18 + (i % 2) * 4} ${x + 18},${26 + (i % 2) * 4}`, '#b8562f') + box(x + 3, 33 + (i % 2) * 4, 4, 5, '#5a4030'))).join('')
  + box(0, 42, 100, 18, '#3f9aa8')
  + [6, 22, 40, 58, 76, 92].map(x => path(`M${x} 46 l6 -3 l6 3`, '#cfeef2', 1.6)).join('')
  // boat
  + poly('66,46 86,46 82,52 70,52', '#7a4a2a') + line(76, 46, 76, 32, '#5a3420', 1.6) + poly('76,33 76,44 88,44', '#f2e6c8')
  + line(10, 55, 90, 55, '#2b7f8c', 1.6)
);
const bern = () => H(
  sky('#d81e2e')
  + box(0, 0, 100, 60, '#c8102e')
  + box(14, 12, 26, 26, '#f6f1e4')
  + box(23, 16, 8, 18, '#c8102e') + box(18, 22, 18, 7, '#c8102e')
  + box(10, 40, 80, 14, '#8c1018')
  + [0, 1, 2, 3].map(i => (box(14 + i * 19, 42, 14, 11, '#f6f1e4') + path(`M${17 + i * 19} 47 l3 3 l5 -6`, '#127a5a', 1.8))).join('')
  + circless()
);
const circless = () => '';
const kamchatka = () => H(
  sky('#6b5aa8')
  + box(0, 0, 100, 24, '#7f6bbd')
  + sun(80, 14, 6, '#d8c8f0')
  + poly('0,52 24,20 40,52', '#4a3f7a') + poly('20,52 38,16 58,52', '#3d3468')
  + poly('30,26 38,16 46,26 38,24', '#a89ad8')
  + path('M38 18 q6 -10 2 -16 q8 6 4 16', '#cfc4ea', 2.4)
  + box(0, 50, 100, 10, '#2b2550')
  + path('M0 54 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4', '#b9aee0', 1.6)
);
const bologna = () => H(
  sky('#1f5fb0')
  + box(0, 0, 100, 60, '#1f5fb0')
  + box(0, 30, 100, 30, '#c9582a')
  + line(0, 38, 100, 38, '#f2efe2', 2) + line(0, 46, 100, 46, '#f2efe2', 2) + line(50, 30, 50, 60, '#f2efe2', 2)
  + box(50, 30, 50, 30, '#2a6bbf') + line(50, 30, 100, 60, '#f2efe2', 1.4)
  // spain flag
  + box(6, 8, 22, 14, '#f2efe2') + box(6, 12, 22, 6, '#c8102e') + box(10, 13, 4, 4, '#d8a63c')
  // italy flag
  + box(72, 8, 22, 14, '#f2efe2') + box(72, 8, 7, 14, '#127a5a') + box(87, 8, 7, 14, '#c8102e')
  + circ(50, 22, 6, '#f2d06b')
);
const valencia = () => H(
  sky('#f2b21c')
  + box(0, 0, 100, 60, '#f2b21c')
  + box(0, 34, 100, 26, '#5a5a5a')
  + path('M0 44 q25 -14 50 0 q25 14 50 0', '#3d3d3d', 10)
  + path('M0 44 q25 -14 50 0 q25 14 50 0', '#8a8a8a', 1.4)
  // grandstand
  + box(0, 22, 100, 12, '#c8102e') + [4, 14, 24, 34, 44, 54, 64, 74, 84, 94].map(x => circ(x, 28, 1.8, '#f2efe2')).join('')
  // checkered flag
  + line(84, 6, 84, 24, '#3d3d3d', 1.6)
  + [[78, 6], [84, 6], [78, 10], [84, 10], [78, 14], [84, 14]].map(([x, y], i) => box(x, y, 6, 4, i % 2 === 0 ? '#1a1a1a' : '#f6f2e6')).join('')
  + [[84, 10], [78, 14], [84, 14], [78, 6], [84, 6], [78, 10]].map(([x, y], i) => box(x, y, 6, 4, i % 2 === 0 ? '#f6f2e6' : '#1a1a1a')).join('')
  // bikes
  + [[26, 40, 20], [62, 44, 22]].map(([x, y, w]) => (
    path(`M${x} ${y} l${w * 0.3} -10 l${w * 0.4} 2 l${w * 0.3} -2`, '#e83a1a', 4)
    + circ(x, y, 4.4, '#1a1a1a') + circ(x + w, y, 4.4, '#1a1a1a') + circ(x, y, 1.8, '#bdbdbd') + circ(x + w, y, 1.8, '#bdbdbd')
    + poly(`${x} ${y - 1} ${x + w * 0.3} ${y - 12} ${x + w * 0.5} ${y - 10}`, '#f6f2e6')
    + circ(x + w * 0.35, y - 13, 2.4, '#2a2a2a'))).join('')
);
export const scenes: Record<string, (p: P) => string> = {
  spain, taiwan, hormuz, tbilisi, moebye, melbourne, kyiv, jerusalem, laquake, kunar, piura, bern, kamchatka, bologna, valencia,
};
export const palette: Record<string, string> = {
  spain: '#c8102e', taiwan: '#1f7a8c', hormuz: '#f0662b', tbilisi: '#3b2a6b', moebye: '#f2a03c', melbourne: '#eec52e',
  kyiv: '#141c3a', jerusalem: '#8dc3ee', laquake: '#f2687a', kunar: '#8f9a4a', piura: '#41b7c9', bern: '#c8102e',
  kamchatka: '#6b5aa8', bologna: '#1f5fb0', valencia: '#f2b21c',
};
