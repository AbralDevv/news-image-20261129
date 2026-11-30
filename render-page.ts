// render-page.ts — rev14 session 3: digest legibility fix (33 -> 24 briefs, font 17px)
import { PICTURED, BRIEF, HEROES, GRID, REGION_ORDER, REGION_NAME, REGION_COLOR, BADGE_COLOR, BADGE_ORDER, EXTRA_PINS, tally } from './stories.ts';
import { heroScene } from './scenes-hero.ts';
import { gridScene } from './scenes.ts';
import { chartSeats, chartTaiwan } from './scenes-chart.ts';
import { mapSvg, pinPositions } from './worldmap.ts';

// 24 brief dipertahankan dari 33 (3 kolom x 8 baris); dibuang: 19,22,28,30,34,36,38,43,44
const KEEP = [16, 17, 18, 20, 21, 23, 24, 25, 26, 27, 29, 31, 32, 33, 35, 37, 39, 40, 41, 42, 45, 46, 47, 48];
const DIGEST = BRIEF.filter((b: any) => KEEP.includes(b.n)).sort((a: any, b: any) => a.n - b.n);

// klausa pendek: kota (bold, dari data) + fakta kunci; hanya pemendekan, tanpa fakta baru
const SHORT: Record<number, string> = {
  16: 'Nuclear vote passes 62%',
  17: 'Verstappen wins from pole',
  18: 'ISS cargo 15:47',
  20: 'Elections amid flood alerts',
  21: 'Coast guard rescues 1,000+',
  23: 'Wildfire out in 7 hours',
  24: 'Luxon in coalition talks',
  25: 'Governor runoff vote',
  26: 'Rial near 3M per dollar',
  27: 'Mike Love dies at 85',
  29: 'Houthi missiles stopped',
  31: 'Bus crash kills 13',
  32: 'Floods hit fifth day',
  33: 'Drones hit oil refinery',
  35: 'Four teens die in crash',
  37: 'Two MSF staff slain',
  39: 'M5.0 quake, no tsunami',
  40: 'Strikes kill 14 civilians',
  41: '11 coal miners killed',
  42: 'Troops sent to Saudi',
  45: 'Systems offline after hack',
  46: 'S&P outlook now negative',
  47: 'Ebola deaths pass 6,000',
  48: 'Turnout 58.55% at close',
};

// tinggi tiap pita; total harus tepat 1024
const R = { top: 12, mast: 72, nums: 30, heroes: 262, regions: 15, utc: 13, grid: 124, dhead: 11, digest: 216, bottom: 132, foot: 13 };
const TOTAL = R.top + R.mast + R.nums + R.heroes + R.regions + R.utc + R.grid + R.grid + R.dhead + R.digest + R.bottom + R.foot;

// tipografi headline pictured: [font-size px, letter-spacing px]
const HL: Record<number, [number, number]> = {
  1: [20.5, 0.3], 2: [17, 0.1], 3: [17.5, -0.2], 4: [15.5, 0.1], 5: [14.5, -0.3],
  6: [15.5, -0.1], 7: [16.25, -0.4], 8: [17.5, -0.1], 9: [17.5, -0.4], 10: [17.5, 0.3],
  11: [14, 0.3], 12: [17.5, 0.2], 13: [17.5, 0.3], 14: [15.5, 0.3], 15: [15.75, 0.1],
};
const GRID_SCALE = 0.72;
const DLINE = 26;

const N = PICTURED.length + DIGEST.length;
const ALL = [...PICTURED, ...DIGEST];
const PINS_ALL = [...PICTURED, ...EXTRA_PINS];
const T = tally() as any;

const count = (field: string): Record<string, number> => {
  const c: Record<string, number> = {};
  for (const s of ALL as any[]) c[s[field]] = (c[s[field]] || 0) + 1;
  return c;
};
const badges = count('badge');
const regions = count('region');
const badgeLine = BADGE_ORDER.filter((b: string) => badges[b]).map((b: string) => badges[b] + ' ' + b).join(' · ');
const q = (v: string) => '\'' + v + '\'';
const badgeLegend = BADGE_ORDER.filter((b: string) => badges[b]).map((b: string) =>
  '<span><i style=' + q('background:' + BADGE_COLOR[b]) + '></i>' + badges[b] + ' ' + b + '</span>').join('');
const regionCells = REGION_ORDER.filter((r: string) => regions[r]).map((r: string) =>
  '<span class=' + q('rg') + '><i style=' + q('background:' + REGION_COLOR[r]) + '></i>' + REGION_NAME[r] + ' ' + regions[r] + '</span>').join('');
const PIN_COUNT = T.pins || PINS_ALL.length;
const REGION_COUNT = REGION_ORDER.filter((r: string) => T.regions[r]).length;

const pill = (b: string) => '<span class=' + q('pill') + ' style=' + q('background:' + BADGE_COLOR[b]) + '>' + b + '</span>';
const reg = (r: string) => '<span class=' + q('reg') + ' style=' + q('color:' + REGION_COLOR[r]) + '>' + REGION_NAME[r] + '</span>';

function heroCard(s: any, first: boolean): string {
  const t = HL[s.n] || [17, 0];
  const chart = s.chart === 'seats350' ? '<div class=' + q('chart') + '>' + chartSeats() + '</div>'
    : s.chart === 'taiwan' ? '<div class=' + q('chart chamt') + '>' + chartTaiwan() + '</div>'
    : s.label ? '<div class=' + q('lab') + '>' + s.label + '</div>' : '';
  return '<div class=' + q('hc heroScene') + ' data-n=' + q(String(s.n)) + '>'
    + '<div class=' + q((first ? 'art0' : 'art') + ' hsvg') + '>' + heroScene(s.scene) + '</div>'
    + '<div class=' + q('meta') + '>' + pill(s.badge) + reg(s.region) + '<span class=' + q('city') + '>' + s.city + '</span></div>'
    + '<div class=' + q('hl') + ' style=' + q('font-size:' + t[0] + 'px;letter-spacing:' + t[1] + 'px') + '>' + s.hl + '</div>' + chart
    + '<div class=' + q('body') + '>' + s.body + '</div>'
    + '<div class=' + q('why') + '><b>WHY IT MATTERS</b> ' + s.why + '</div>'
    + '<div class=' + q('src') + '>' + s.src + '</div></div>';
}

function gridCard(s: any): string {
  const t = HL[s.n] || [17.5, 0];
  const fs = (t[0] * GRID_SCALE).toFixed(2);
  const ls = (t[1] * GRID_SCALE).toFixed(3);
  return '<div class=' + q('gc gridScene') + ' data-n=' + q(String(s.n)) + '>'
    + '<div class=' + q('gart gsvg') + '>' + gridScene(s.scene) + '</div>'
    + '<div class=' + q('gmeta') + '>' + pill(s.badge) + '<span class=' + q('gcity') + '>' + s.city + '</span></div>'
    + '<div class=' + q('ghl') + ' style=' + q('font-size:' + fs + 'px;letter-spacing:' + ls + 'px') + '>' + s.hl + '</div>'
    + '<div class=' + q('gbody') + '>' + s.body + '</div>'
    + '<div class=' + q('gsrc') + '>' + s.src + '</div></div>';
}

function digestHtml(): string {
  return DIGEST.map((b: any) => '<div class=' + q('di') + ' data-n=' + q(String(b.n)) + '>'
    + '<span class=' + q('dn') + ' style=' + q('color:' + REGION_COLOR[b.region]) + '>' + b.n + '</span>'
    + '<span class=' + q('dt') + '><span class=' + q('dc') + '>' + b.city + '</span> ' + (SHORT[b.n] || b.line) + '</span></div>').join('\n');
}

const NOT_TODAY = [
  'Thu 26 Nov Hormuz blasts — the OLD incident, excluded; today’s story is a SEPARATE new mine claim',
  'Russia’s 1,246-drone claim — unverified, excluded',
  'Macy’s parade — Thu 26 Nov, excluded',
  'COP31 — 22 Nov, excluded',
  'Kuwait strike — Thu 26 Nov, excluded',
  'Brentford 4-0 Man Utd — played Sat 28 Nov, excluded',
  'Honduras bus crash — Sat 28 Nov, excluded',
  'Duterte ICC trial — opens Mon 30 Nov, excluded',
];

const UTC = '02:06 LA M5.0 · 03:00 Taiwan final count · 07:30 Ukraine: 101 of 140 drones downed · 08:00 Spain polls open · 14:00 Davis Cup final · 15:47 Cygnus launch · 19:00 Spain polls close · 21:00 Victoria count';
const NUMBERS: [string, string][] = [
  ['186', 'SEATS FOR PP–VOX OF 350'],
  ['140', 'RUSSIAN DRONES OVERNIGHT'],
  ['11', 'DPP COUNTY WINS · KMT KEEPS TAIPEI'],
  ['M6.7', 'QUAKE DEEP OFF KAMCHATKA'],
  ['2–1', 'ITALY BEAT SPAIN · DAVIS CUP'],
];

export function page(): string {
  if (TOTAL !== 1024) throw new Error('rows must total 1024, got ' + TOTAL);
  const numsHtml = NUMBERS.map(([v, l]) => '<div class=' + q('nc') + '><div class=' + q('nv') + '>' + v + '</div><div class=' + q('nl') + '>' + l + '</div></div>').join('');
  const heroCards = HEROES.map((s: any, i: number) => '<div class=' + q('h' + i) + '>' + heroCard(s, i === 0) + '</div>').join('');
  const g1 = GRID.slice(0, 5).map(gridCard).join('');
  const g2 = GRID.slice(5).map(gridCard).join('');
  return '<!doctype html><html><head><meta charset=' + q('utf-8') + '><title>Sunday 29 November 2026</title><style>' + CSS + '</style></head><body><div id=' + q('pg') + '>'
    + '<div class=' + q('top') + '><span>THE WORLD IN ONE DAY — SUNDAY BROADSHEET</span><span class=' + q('r') + '>' + N + ' DATED STORIES · ' + REGION_COUNT + ' REGIONS · ' + PICTURED.length + ' SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</span></div>'
    + '<div class=' + q('mast') + '><div class=' + q('date') + '>Sunday 29 November 2026</div><div class=' + q('deck') + '>Spain’s right wins 186 seats as Sánchez concedes — Taiwan’s final count keeps Taipei blue — Iran claims two tankers mined off Hormuz</div></div>'
    + '<div class=' + q('nums') + '>' + numsHtml + '</div>'
    + '<div class=' + q('heroes') + '>' + heroCards + '</div>'
    + '<div class=' + q('regions') + '><b>COUNTED FROM THIS PAGE</b>' + regionCells + '</div>'
    + '<div class=' + q('utc') + '><b>SUNDAY IN UTC</b><span>' + UTC + '</span></div>'
    + '<div class=' + q('grow') + '>' + g1 + '</div>'
    + '<div class=' + q('grow') + '>' + g2 + '</div>'
    + '<div class=' + q('dhead') + '>THE DAY IN BRIEF — ' + DIGEST.length + ' MORE STORIES</div>'
    + '<div id=' + q('digest') + '>\n' + digestHtml() + '\n</div>'
    + '<div class=' + q('bottom') + '><div id=' + q('mapbox') + '><div class=' + q('maplab') + '>WHERE IT HAPPENED <span>' + PIN_COUNT + ' PINS</span></div>' + mapSvg(PINS_ALL as any, 130) + '</div>'
    + '<div class=' + q('dcbox') + ' id=' + q('datecheck') + '><div class=' + q('dctitle') + '>HOW WE KNOW — DATE CHECK</div>'
    + '<div class=' + q('dc1') + '>' + badgeLegend + '</div>'
    + '<div class=' + q('dc2') + '><b>VOTING:</b> Switzerland’s poll was still open when this page was drawn — Spain’s result is counted above.</div>'
    + '<div class=' + q('dc3') + '><b>NOT TODAY — EXCLUDED:</b> ' + NOT_TODAY.join(' · ') + '</div></div></div>'
    + '<div class=' + q('foot') + '>' + N + ' STORIES · ' + badgeLine + ' · ' + PICTURED.length + ' PICTURED + ' + DIGEST.length + ' IN BRIEF · ' + PIN_COUNT + ' MAP PINS · ' + REGION_COUNT + ' REGIONS</div>'
    + '</div></body></html>';
}

const S1 = 'html,body{margin:0;padding:0;width:1024px;height:1024px;overflow:hidden;background:#f4efe2;color:#1c1a17;font-family:';
const CSS = [
  S1 + q('Noto Serif') + ',Georgia,serif;font-kerning:normal}',
  '#pg{width:1024px;height:1024px;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden}',
  '.top{height:' + R.top + 'px;flex:0 0 ' + R.top + 'px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;box-sizing:border-box;font-size:7.3px;letter-spacing:1.1px;font-weight:700;color:#7a2b1e;border-bottom:.5px solid #b9ab8d;white-space:nowrap;overflow:hidden}',
  '.top .r{color:#5d5445;letter-spacing:.6px;font-weight:400}',
  '.mast{height:' + R.mast + 'px;flex:0 0 ' + R.mast + 'px;padding:2px 12px 0;box-sizing:border-box;border-bottom:1.3px solid #1c1a17;overflow:hidden}',
  '.date{font-size:55px;line-height:59px;font-weight:700;letter-spacing:-.9px;white-space:nowrap}',
  '.deck{font-size:10.3px;font-style:italic;color:#3f382c;line-height:11.4px;white-space:nowrap;overflow:hidden}',
  '.nums{height:' + R.nums + 'px;flex:0 0 ' + R.nums + 'px;display:flex;border-bottom:.6px solid #b9ab8d}',
  '.nc{flex:1 1 0;min-width:0;border-right:.5px solid #cfc3a9;padding:2px 8px 0;box-sizing:border-box;overflow:hidden}',
  '.nc:last-child{border-right:0}',
  '.nv{font-size:17px;font-weight:700;line-height:17.5px;letter-spacing:-.2px}',
  '.nl{font-size:6.8px;letter-spacing:.8px;color:#6a6052;line-height:8.2px;margin-top:1px;white-space:nowrap;overflow:hidden}',
  '.heroes{height:' + R.heroes + 'px;flex:0 0 ' + R.heroes + 'px;display:flex;gap:8px;padding:3px 12px 0;box-sizing:border-box;overflow:hidden}',
  '.hc{border-right:.5px solid #cfc3a9;padding-right:7px;overflow:hidden}',
  '.hc:last-child{border-right:0;padding-right:0}',
  '.h0{width:356px;flex:0 0 356px}',
  '.h1,.h2,.h3{flex:1 1 0;min-width:0}',
  '.hsvg,.gsvg{line-height:0}',
  '.art0 svg{width:100%;height:116px;display:block}',
  '.art svg{width:100%;height:92px;display:block}',
  '.meta{font-size:7.2px;letter-spacing:.45px;margin-top:2px;line-height:8.8px;white-space:nowrap;overflow:hidden}',
  '.pill{color:#fff;padding:0 3px;font-weight:700;letter-spacing:.5px;margin-right:4px}',
  '.reg{font-weight:700;margin-right:3px}',
  '.city{color:#6a6052}',
  '.hl{font-weight:700;line-height:1.08;margin:2px 0 0;overflow:hidden}',
  '.lab{font-size:7.4px;letter-spacing:.9px;color:#7a2b1e;font-weight:700;margin-top:2px;white-space:nowrap;overflow:hidden}',
  '.chart{margin-top:2px;line-height:0;height:44px;overflow:hidden}',
  '.chart svg{width:150px;height:44px;display:block}',
  '.chamt{height:34px}',
  '.chamt svg{width:120px;height:34px;display:block}',
  '.body{font-size:8.5px;line-height:10px;margin-top:2px;color:#2a251c;max-height:30px;overflow:hidden}',
  '.why{font-size:8.1px;line-height:9.5px;margin-top:2px;color:#332d22;max-height:19px;overflow:hidden}',
  '.why b{color:#7a2b1e;letter-spacing:.3px}',
  '.src{font-size:6.7px;line-height:7.9px;margin-top:2px;color:#6a6052;max-height:16px;overflow:hidden}',
  '.regions{height:' + R.regions + 'px;flex:0 0 ' + R.regions + 'px;display:flex;align-items:center;gap:7px;padding:0 12px;box-sizing:border-box;font-size:6.4px;letter-spacing:.5px;color:#4b4335;border-top:.5px solid #cfc3a9;border-bottom:.5px solid #cfc3a9;overflow:hidden;white-space:nowrap}',
  '.regions b{color:#7a2b1e;letter-spacing:.9px;margin-right:2px}',
  '.rg i{display:inline-block;width:4px;height:4px;margin-right:2px;vertical-align:1px}',
  '.utc{height:' + R.utc + 'px;flex:0 0 ' + R.utc + 'px;display:flex;align-items:center;padding:0 12px;box-sizing:border-box;font-size:6.6px;letter-spacing:.1px;color:#3f382c;white-space:nowrap;overflow:hidden;border-bottom:.9px solid #1c1a17}',
  '.utc b{color:#7a2b1e;letter-spacing:.9px;margin-right:6px}',
  '.grow{height:' + R.grid + 'px;flex:0 0 ' + R.grid + 'px;display:flex;gap:8px;padding:3px 12px 0;box-sizing:border-box;overflow:hidden}',
  '.gc{flex:1 1 0;min-width:0;border-right:.5px solid #cfc3a9;padding-right:7px;overflow:hidden}',
  '.gc:last-child{border-right:0;padding-right:0}',
  '.gart svg{width:100%;height:36px;display:block}',
  '.gmeta{font-size:6.7px;margin-top:1px;line-height:8px;white-space:nowrap;overflow:hidden}',
  '.gcity{color:#6a6052;letter-spacing:.25px}',
  '.ghl{font-weight:700;line-height:1.05;margin:1px 0 0;overflow:hidden}',
  '.gbody{font-size:7.2px;line-height:8.5px;margin-top:1px;color:#2a251c;max-height:40px;overflow:hidden}',
  '.gsrc{font-size:5.9px;line-height:7px;margin-top:1px;color:#6a6052;max-height:7px;overflow:hidden}',
  '.dhead{height:' + R.dhead + 'px;flex:0 0 ' + R.dhead + 'px;display:flex;align-items:center;padding:0 12px;box-sizing:border-box;font-size:6.7px;letter-spacing:1.4px;font-weight:700;color:#7a2b1e;border-top:.6px solid #cfc3a9;white-space:nowrap;overflow:hidden}',
  '#digest{height:' + R.digest + 'px;flex:0 0 ' + R.digest + 'px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(8,' + DLINE + 'px);grid-auto-flow:column;column-gap:18px;row-gap:0;padding:4px 12px;box-sizing:border-box;overflow:hidden}',
  '.di{font-size:17px;line-height:' + DLINE + 'px;height:' + DLINE + 'px;overflow:hidden;white-space:nowrap}',
  '.dn{display:inline-block;width:20px;text-align:right;font-size:12.5px;color:#8a7f6c;margin-right:4px;letter-spacing:0}',
  '.dt{display:inline-block;max-width:calc(100% - 26px);overflow:hidden;vertical-align:top}',
  '.dc{font-weight:700}',
  '.bottom{height:' + R.bottom + 'px;flex:0 0 ' + R.bottom + 'px;display:flex;gap:10px;padding:3px 12px 0;box-sizing:border-box;border-top:.9px solid #1c1a17;overflow:hidden}',
  '#mapbox{width:424px;flex:0 0 424px;overflow:hidden}',
  '.maplab{font-size:6.6px;letter-spacing:1.1px;font-weight:700;color:#7a2b1e;line-height:9px}',
  '.maplab span{color:#6a6052;font-weight:400;letter-spacing:.5px}',
  '#mapbox svg{width:424px;height:110px;display:block}',
  '.dcbox{flex:1 1 0;min-width:0;overflow:hidden;border-left:.5px solid #cfc3a9;padding-left:8px}',
  '.dctitle{font-size:6.9px;letter-spacing:1.6px;font-weight:700;color:#7a2b1e;line-height:9px}',
  '.dc1{font-size:7.3px;margin-top:2px;line-height:8.6px;white-space:nowrap;overflow:hidden}',
  '.dc1 span{margin-right:6px}',
  '.dc1 i{display:inline-block;width:4px;height:4px;margin-right:2px;vertical-align:1px}',
  '.dc2{font-size:7.5px;line-height:9.1px;margin-top:3px;color:#332d22}',
  '.dc2 b{color:#7a2b1e;letter-spacing:.6px}',
  '.dc3{font-size:6.9px;line-height:8.4px;margin-top:3px;color:#3f382c}',
  '.dc3 b{color:#7a2b1e;letter-spacing:.5px}',
  '.foot{height:' + R.foot + 'px;flex:0 0 ' + R.foot + 'px;display:flex;align-items:center;padding:0 12px;box-sizing:border-box;font-size:6.8px;letter-spacing:.55px;color:#4b4335;border-top:.9px solid #1c1a17;white-space:nowrap;overflow:hidden}',
].join('');
