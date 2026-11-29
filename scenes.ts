// 14 SVG scenes. Each returns inner markup for viewBox 0 0 100 100, preserveAspectRatio none.
type S = (id: string) => string;
const R = (x: number, y: number, w: number, h: number, f: string, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const C = (cx: number, cy: number, r: number, f: string, extra = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${extra}/>`;
const P = (d: string, f: string, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
const L = (x1: number, y1: number, x2: number, y2: number, s: string, w = 1, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" ${extra}/>`;

// 1 SPAIN — gold sky, Congress facade with columns, ballot box, voters
export const spain: S = () =>
  R(0,0,100,100,'#f0b429') + R(0,0,100,30,'#f7cf5e') +
  R(18,22,64,46,'#8c1d2b') + R(15,20,70,5,'#6d1420') +
  P('M18 22 L50 8 L82 22 Z','#a8293c') +
  [0,1,2,3,4,5].map(i => R(22+i*10,29,5,32,'#f6e6c8')).join('') +
  R(18,61,64,6,'#5e1019') + C(50,17,3.4,'#f6e6c8') +
  R(38,70,26,15,'#c9d3dc') + R(38,70,26,3,'#8e9aa6') + R(45,74,12,3,'#8c1d2b') +
  R(44,63,3,7,'#e8e8e8') + R(48,63,3,7,'#e8e8e8') +
  R(6,80,10,20,'#3b2a2a') + C(11,75,3.6,'#3b2a2a') +
  R(84,80,10,20,'#3b2a2a') + C(89,75,3.6,'#3b2a2a') +
  R(26,84,8,16,'#4a3333') + C(30,80,3,'#4a3333') +
  R(66,84,8,16,'#4a3333') + C(70,80,3,'#4a3333');

// 2 TAIWAN — teal sky, Taipei 101 + split island
export const taiwan: S = () =>
  R(0,0,100,100,'#0d6b58') + R(0,56,100,44,'#0a5445') +
  R(0,0,100,56,'#12836c') +
  P('M44 8 L57 14 L57 30 L52 40 L56 52 L50 60 L44 52 L47 40 L42 30 Z','#5fd0b4') +
  R(43,62,14,7,'#5fd0b4') + R(46,72,8,6,'#5fd0b4') +
  R(76,50,5,44,'#e8f4ef') + R(74,36,9,14,'#e8f4ef') + R(77,22,3,14,'#e8f4ef') +
  C(78.5,18,3,'#f2d06b') +
  R(8,64,26,10,'#0a5445') + R(8,64,26,2,'#5fd0b4') +
  P('M20 40 L26 58 L14 58 Z','#f2d06b') +
  C(20,36,4,'#f2d06b');

// 3 HORMUZ — crimson-orange sunset, tanker, mine
export const hormuz: S = () =>
  R(0,0,100,58,'#f26a1b') + R(0,0,100,26,'#c62b12') + C(62,34,15,'#f9a63a') +
  R(0,58,100,42,'#8a2410') + R(0,58,100,3,'#e08b3a') +
  P('M10 66 L78 66 L86 74 L14 74 Z','#2b2f36') + R(18,52,26,14,'#3c424b') +
  R(22,56,5,5,'#f6dd8e') + R(30,56,5,5,'#f6dd8e') + R(38,56,5,5,'#f6dd8e') +
  L(31,52,31,40,'#2b2f36',1.6) + P('M31 40 L40 44 L31 47 Z','#f26a1b') +
  C(76,22,8,'#1c2026') + [0,45,90,135].map(a =>
    `<g transform="rotate(${a} 76 22)">${L(76,12,76,32,'#1c2026',2.4)}${L(66,22,86,22,'#1c2026',2.4)}</g>`).join('') +
  C(76,22,3,'#c62b12') +
  L(0,88,100,88,'#f9a63a',1, 'opacity="0.35"');

// 4 TBILISI — dusk violet, crowd, EU flag, parliament columns
export const tbilisi: S = () =>
  R(0,0,100,100,'#3a2b6b') + R(0,0,100,40,'#54418c') +
  starStrip(4) + flag(6) +
  R(58,18,38,44,'#c9b48a') + [0,1,2,3].map(i => R(61+i*9,22,5,40,'#a8946c')).join('') + R(58,17,38,4,'#8f7c56') +
  R(0,66,100,34,'#241a45') +
  [6,14,22,30,38,46,54,62,70,78,86,94].map((x,i) =>
    C(x,58+((i%3)*2),4.6,'#120d26') + R(x-4.6,62+((i%3)*2),9.2,10,'#120d26')).join('') +
  C(0,0,0,'none');
function starStrip(_: number) { return ''; }
function flag(x: number) {
  const stars = Array.from({length:10},(_,i) => { const a = i*Math.PI/5 - Math.PI/2; return C(+(x+7.5+5*Math.cos(a)).toFixed(2), +(22+5*Math.sin(a)).toFixed(2), 1.1, '#f6c945'); }).join('');
  return R(x,12,15,10,'#1b3d8f') + R(x,12,15,1.4,'#f6c945') + stars;
}

// 5 MOE BYE — fiery explosion over wooden houses
export const moebye: S = () =>
  R(0,0,100,100,'#2b1408') + R(0,66,100,34,'#1a0d05') +
  P('M50 12 L58 34 L70 24 L68 46 L82 44 L70 64 L50 72 L30 64 L18 44 L32 46 L30 24 L42 34 Z','#e8451c') +
  P('M50 26 L56 40 L64 34 L62 50 L50 58 L38 50 L36 34 L44 40 Z','#f9b829') +
  P('M50 38 L54 48 L50 54 L46 48 Z','#fff3b0') +
  R(4,66,16,22,'#5a2a12') + P('M2 66 L12 56 L22 66 Z','#7a3c18') +
  R(26,70,16,18,'#5a2a12') + P('M24 70 L34 60 L44 70 Z','#7a3c18') +
  R(62,70,16,18,'#5a2a12') + P('M60 70 L70 60 L80 70 Z','#7a3c18') +
  R(82,74,14,14,'#5a2a12') + P('M80 74 L89 65 L98 74 Z','#7a3c18') +
  [12,28,44,60,76,92].map(x => C(x,64,1.5,'#f9b829')).join('');

// 6 MELBOURNE — lemon yellow parliament + hemicycle
export const melbourne: S = () =>
  R(0,0,100,100,'#f5e071') + R(0,0,100,44,'#faeaa0') +
  R(22,20,56,32,'#3f3a2e') + R(18,16,64,5,'#2c2820') +
  P('M22 20 L50 8 L78 20 Z','#2c2820') +
  [0,1,2,3,4,5,6].map(i => R(26+i*7.4,26,4,26,'#f5e071')).join('') +
  C(50,50,17,'#2c2820') +
  P('M50 50 L50 33 A17 17 0 0 1 66.5 53 Z','#c62b12') +
  P('M50 50 L66.5 53 A17 17 0 0 1 40 63 Z','#1f5fa8') +
  R(36,72,28,5,'#2c2820') + R(44,64,12,8,'#c62b12') +
  [14,86].map(x => C(x,76,4,'#2c2820')).join('') + R(32,80,36,4,'#2c2820');

// 7 KYIV — deep indigo skyline with domes, drones, beams, flashes
export const kyiv: S = () =>
  R(0,0,100,100,'#161c46') + [0,1,2].map(i => C(16+i*30,14+i*4,1,'#dfe6ff')).join('') +
  L(28,54,8,4,'#9fb0e8',1.2,'opacity="0.5"') + L(62,52,96,8,'#9fb0e8',1.2,'opacity="0.5"') +
  R(0,62,100,38,'#0c1030') +
  [4,14,24,34,44,58,70,82,92].map((x,i) => R(x, 62-(8+(i%3)*7), 8, 8+(i%3)*7, '#1b2350')).join('') +
  R(40,34,5,28,'#1b2350') + P('M42.5 34 L45 26 L47.5 34 Z','#2a3670') +
  R(19,42,18,20,'#1b2350') + P('M19 42 Q28 30 37 42 Z','#2a3670') +
  C(28,30,2.6,'#f2cf6b') + L(28,27,28,32.5,'#f2cf6b',1) + L(26.5,32,26.5,34,'#f2cf6b',1) + L(29.5,32,29.5,34,'#f2cf6b',1) +
  R(68,44,20,18,'#1b2350') + P('M68 44 Q78 34 88 44 Z','#2a3670') + C(78,40,2.2,'#f2cf6b') +
  R(49,74,2,10,'#1b2350') +
  [[22,20,1],[54,26,1],[74,16,1]].map(([x,y],i) =>
    `<g transform="translate(${x} ${y})">${R(-5,-1,10,2,'#0a0d22')}${R(-1,-3,2,6,'#0a0d22')}${C(-5,0,0.8,'#e05a3c')}${C(5,0,0.8,'#e05a3c')}</g>`).join('') +
  C(90,30,2.2,'#ffd166') + C(90,30,5.5,'#ffd166','opacity="0.25"') +
  C(12,42,2,'#ffd166') + C(12,42,5,'#ffd166','opacity="0.22"') +
  R(0,96,100,4,'#0c1030');

// 8 JERUSALEM — sky blue Knesset + rotation emblem
export const jerusalem: S = () =>
  R(0,0,100,100,'#63b6e8') + R(0,64,100,36,'#2f7fbe') +
  R(14,40,50,24,'#f2f0e6') + R(12,36,54,5,'#d8d4c2') +
  [0,1,2,3,4].map(i => R(18+i*9,46,5,18,'#c9c5b2')).join('') +
  C(39,30,8,'#f2f0e6') + C(39,30,5,'#e8e4d4') +
  P('M64 34 L74 26 L84 34 L84 64 L64 64 Z','#f2f0e6') + R(71,48,6,16,'#2f7fbe') +
  C(84,32,9,'#ffffff','opacity="0.65"') +
  P('M80 26 A9 9 0 0 1 91 36','none','stroke="#185a8c" stroke-width="2.4"') +
  P('M88 33 L91.5 37 L86.5 37.5','#185a8c') +
  L(0,72,100,72,'#1d5d8c',1,'opacity="0.4"');

// 9 LOS ANGELES — coral sunset, cracked skyline, palm, seismograph
export const la: S = () =>
  R(0,0,100,62,'#e8557f') + R(0,0,100,30,'#b8305c') + C(24,44,13,'#fba94c') +
  R(0,62,100,38,'#8c1f45') +
  [46,56,64,74,84,92].map((x,i) => R(x, 62-(14+(i%3)*10), 7, 14+(i%3)*10, '#3d1030')).join('') +
  P('M46 62 L52 46 L50 62','none') +
  L(30,62,30,20,'#3d1030',2.4) + [0,1,2,3].map(i =>
    P(`M30 ${22+i*4} Q${38} ${18+i*4} ${44} ${24+i*4} Q36 ${26+i*4} 30 ${22+i*4}`,'#3d1030')).join('') +
  P('M0 74 L14 70 L20 78 L34 72 L46 82 L58 74 L72 84 L86 76 L100 82 L100 100 L0 100 Z','#5e1430') +
  P('M46 82 L50 88 L48 94 L54 100','none','stroke="#2b0a18" stroke-width="2"') +
  P('M0 92 L8 88 L14 92 L22 86 L30 93 L38 88 L46 94 L54 89 L62 95 L70 90 L78 96 L86 91 L94 97 L100 93','none','stroke="#f2cf6b" stroke-width="1.8"');

// 10 KUNAR — olive school, crack, red cross
export const kunar: S = () =>
  R(0,0,100,100,'#7d8f52') + R(0,0,100,34,'#93a567') + R(0,72,100,28,'#5e6d3c') +
  R(20,32,60,40,'#e8e2cc') + R(18,28,64,5,'#4a5530') +
  [0,1,2,3,4].map(i => R(24+i*11,48,7,24,'#4a5530')).join('') +
  P('M26 28 L50 16 L74 28 Z','#4a5530') +
  P('M30 32 L38 44 L33 56 L42 68','none','stroke="#6d7b45" stroke-width="1.6"') +
  P('M66 36 L60 48 L67 58','none','stroke="#6d7b45" stroke-width="1.6"') +
  R(43,24,14,14,'#c0392b') + R(48,26,4,10,'#ffffff') + R(45.5,29,9,4,'#ffffff') +
  [8,18,88].map((x,i) => P(`M${x} 72 L${x+5} 60 L${x+10} 72 Z`,'#4a5530')).join('') +
  C(30,70,3,'#8b3a2a') + C(34,70,2.4,'#8b3a2a');

// 11 PIURA — aqua flood, homes, boat
export const piura: S = () =>
  R(0,0,100,100,'#1a7fa8') + R(0,0,100,30,'#3fa8cc') +
  [0,1,2,3,4,5,6,7].map(i => R(i*13,8+((i%3)*4),9,2,'#bfe6f2')).join('') +
  R(0,46,100,54,'#0e6b90') +
  R(8,34,26,22,'#f0e4c8') + P('M6 34 L21 22 L36 34 Z','#a8442a') + R(14,42,6,8,'#5a4a30') +
  R(64,40,26,18,'#f0e4c8') + P('M62 40 L77 28 L92 40 Z','#a8442a') + R(72,46,6,6,'#5a4a30') +
  R(40,44,18,12,'#e0d2b4') + R(46,46,5,5,'#5a4a30') +
  L(0,58,100,58,'#8fd6ea',1.4,'opacity="0.6"') +
  P('M28 74 L64 74 L58 84 L34 84 Z','#8c3a1e') + L(46,74,46,64,'#8c3a1e',1.6) + P('M46 64 L56 70 L46 72 Z','#f2cf6b') +
  P('M4 90 Q10 86 16 90 T28 90 T40 90','none','stroke="#bfe6f2" stroke-width="1.4"') +
  P('M60 92 Q66 88 72 92 T84 92','none','stroke="#bfe6f2" stroke-width="1.4"');

// 12 BERN — crimson flag + 4 checked ballots
export const bern: S = () =>
  R(0,0,100,100,'#c8102e') + R(0,0,100,100,'#a50c25','opacity="0.35"') +
  R(14,10,32,26,'#c8102e') + R(14,10,32,26,'none','stroke="#ffffff" stroke-width="1.6"') +
  R(27,14,6,18,'#ffffff') + R(21,20,18,6,'#ffffff') +
  [[54,8],[74,8],[54,38],[74,38]].map(([x,y],i) =>
    `<g><rect x="${x}" y="${y}" width="18" height="24" fill="#fbf7ee"/>` +
    `<rect x="${x}" y="${y}" width="18" height="4" fill="#8c1d2b"/>` +
    `<path d="M${x+3} ${y+13} L${x+7} ${y+18} L${x+14} ${y+9}" fill="none" stroke="#1f7a3d" stroke-width="2.4"/></g>`).join('') +
  R(0,70,100,30,'#7a0a1c') + R(0,70,100,1.6,'#f6e6c8') +
  C(50,84,8,'#f6e6c8') + C(50,84,4,'#c8102e');

// 13 KAMCHATKA — violet volcano cone, ash plume, wave, seismograph
export const kamchatka: S = () =>
  R(0,0,100,54,'#8f7fd4') + R(0,0,100,26,'#b3a6e8') +
  P('M14 62 L38 24 L50 34 L60 18 L86 62 Z','#5b4a9e') +
  P('M38 24 L50 34 L44 40 L36 32 Z','#7a68c4') +
  P('M60 18 L50 34 L58 36 Z','#7a68c4') +
  P('M44 22 Q40 10 48 4 Q54 12 52 22 Z','#dcd4f2') +
  P('M50 20 Q52 8 62 6 Q58 16 56 24 Z','#c9bfea') +
  P('M56 24 Q64 16 72 20 Q64 26 58 30 Z','#c9bfea') +
  [[40,14],[46,10],[54,8],[62,12]].map(([x,y]) => C(x,y,1.4,'#f2eefa')).join('') +
  R(0,62,100,38,'#3f3378') +
  P('M0 84 Q10 74 20 84 T40 84 T60 84 T80 84 T100 84 L100 100 L0 100 Z','#2b2258') +
  P('M0 88 Q10 80 20 88 T40 88 T60 88 T80 88 T100 88','none','stroke="#bdb2ec" stroke-width="1.6"') +
  R(0,62,100,2,'#cfc6f0') +
  P('M2 70 L8 66 L12 74 L18 68 L24 76 L30 70 L36 78 L42 72 L48 80 L54 74 L60 82','none','stroke="#f2d06b" stroke-width="1.8"') +
  C(88,70,2,'#f2d06b') + L(88,68,88,72,'#f2d06b',0.8);

// 14 BOLOGNA — royal blue court, Spain + Italy flags
export const bologna: S = () =>
  R(0,0,100,100,'#1b4fa8') + R(0,0,100,100,'#16408c','opacity="0.5"') +
  R(6,8,88,62,'#2b6fd0') + R(6,8,88,62,'none','stroke="#ffffff" stroke-width="1.6"') +
  L(6,39,94,39,'#ffffff',2) + L(50,8,50,39,'#ffffff',1.2) +
  L(34,29,50,12,'#ffffff',1.2) + L(50,29,66,12,'#ffffff',1.2) +
  C(50,52,4,'#f2d06b') + P('M50 56 L50 60','none','stroke="#f2d06b" stroke-width="1.2"') +
  R(14,74,30,18,'#c8102e') + R(14,79,30,8,'#f2c945') +
  R(56,74,30,18,'#008c45') + R(56,74,10,18,'#ffffff') + R(66,74,10,18,'#c8102e') +
  P('M26 66 A6 6 0 0 1 38 66','none','stroke="#f2d06b" stroke-width="2.2"') +
  C(26,68,2,'#f2d06b') + C(38,68,2,'#f2d06b') +
  P('M68 66 A6 6 0 0 1 80 66','none','stroke="#f2d06b" stroke-width="2.2"');

export const SCENES: Record<string, S> = { spain, taiwan, hormuz, tbilisi, moebye, melbourne, kyiv, jerusalem, la, kunar, piura, bern, kamchatka, bologna };
