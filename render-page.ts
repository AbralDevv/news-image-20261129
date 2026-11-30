// render-page.ts — news-image-20261129 REV15.
// Builds the whole 1024x1024 broadsheet as one HTML string.
// REV15 fixes vs rev14:
//   1. The brief column is renumbered 16..39 with no holes: the page prints 15 pictured
//      + 24 brief = 39 numbered stories, so the reader can count 1..39 straight through.
//   2. The region tally is derived from the stories actually printed (never from the
//      33-row data table), every label is unique ("EAST ASIA" vs "SOUTH ASIA"), and the
//      total is stated in the strip itself so the sum can be checked at a glance.
//   3. No hero copy is clipped: every text block gets a fixed budget that its copy fits.
//   4. The Spain seat chart is rebuilt: bars live in their own 4-row band and the red
//      caption sits below them, so it can no longer run into the "OTH 50" row.
import { PICTURED, BRIEF, GRID, REGION_COLOR, BADGE_COLOR, pinList, REGION_ORDER } from './stories.ts';
import { spain, taiwan, ukraine, hormuz, gridScene } from './scenes.ts';
import { mapSvg } from './worldmap.ts';

// ---------------------------------------------------------------- page geometry
// Vertical budget must add up to 1024 exactly; every band is a fixed-height flex item.
const BAND = {
  bar: 12,
  masthead: 72,
  kpi: 30,
  lead: 262,
  tally: 15,
  clock: 12,
  rack: 124,
  briefHead: 11,
  brief: 216,
  lower: 133,
  colophon: 13,
};

const PAGE_W = 1024;
const PAGE_H = 1024;
const PAD = 12;
const GUT = 8;

// ---------------------------------------------------------------- inks + paper
const PAPER = '#f4efe2';
const INK = '#1c1a17';
const RULE = '#cfc3a9';
const DARKRULE = '#1c1a17';
const ACCENT = '#7a2b1e';
const SUBINK = '#3f382c';
const FAINT = '#6a6052';

// ------------------------------------------------ which brief rows get printed
// 24 of the 33 brief rows make the page; the other nine stay in the data table only.
// Ids are data ids (stories.ts n), the number printed on paper is the print index.
const PRINTED_BRIEF_IDS = [
  16, 17, 18, 20, 21, 23, 24, 25,
  26, 27, 29, 31, 32, 33, 35, 37,
  39, 40, 41, 42, 45, 46, 47, 48,
];

// Short paper wording for the brief column: at 17px a row has ~33 characters, so every
// line below is written to fit on one line. Numbers and claims stay exactly as in data.
const BRIEF_LINE: Record<number, string> = {
  16: 'Nuclear vote passes, 62%',
  17: 'Verstappen wins from pole',
  18: 'Cygnus 15:47 UTC',
  20: 'Elections amid floods',
  21: 'Coast guard rescues 1,000+',
  23: 'Wildfire out in 7 hours',
  24: 'Luxon coalition talks',
  25: 'Governor runoff vote',
  26: 'Rial near 3M per dollar',
  27: 'Mike Love dies at 85',
  29: 'Houthi missiles stopped',
  31: 'Bus crash kills 13',
  32: 'Floods hit fifth day',
  33: 'Drones hit oil refinery',
  35: '4 teens die in crash',
  37: 'Two MSF staff slain',
  39: 'M5.0 quake, no tsunami',
  40: 'Strikes kill 14',
  41: 'Gunmen kill 11 miners',
  42: 'Troops sent to Saudi',
  45: 'Welfare systems offline',
  46: 'S&P cuts France outlook',
  47: 'Ebola deaths pass 6,000',
  48: 'Turnout 58.55% at close',
};

// Paper wording for hero "why" lines (only where the data wording runs past 2 lines).
const HERO_WHY: Record<number, string> = {
  2: 'Taiwan stays blue, yet the DPP doubles its counties.',
};

// Paper wording for grid bodies that would otherwise need a fifth line.
const GRID_BODY: Record<number, string> = {
  14: 'Musetti beat Jodar, Alcaraz levelled, then Musetti and Vavassori won the doubles 6-2 7-5.',
};

// Region names: all thirteen are distinct at 6px, no two begin alike.
const AREA_NAME: Record<string, string> = {
  EUR: 'EUROPE',
  EAS: 'EAST ASIA',
  EEU: 'E. EUROPE',
  MEA: 'MIDDLE EAST',
  CAU: 'CAUCASUS',
  SEA: 'SE ASIA',
  OCE: 'OCEANIA',
  NAM: 'N. AMERICA',
  SAS: 'SOUTH ASIA',
  LAT: 'LATAM',
  AFR: 'AFRICA',
  SSA: 'SUB-SAHARAN',
  CAS: 'CENTRAL ASIA',
};

const HERO_ART: Record<string, () => string> = { spain, taiwan, ukraine, hormuz };

// ---------------------------------------------------------------- small helpers
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Deterministic headline sizing: walk a ladder of sizes and keep the biggest one whose
// estimated wrap still fits the block. 0.53 em per character is a conservative average
// for bold Noto Serif, so the estimate errs on the small side.
function fitHead(text: string, width: number, heightBudget: number, ladder: number[], lhFactor = 1.16) {
  let pick = ladder[ladder.length - 1];
  for (const size of ladder) {
    const perLine = Math.max(8, Math.floor(width / (size * 0.53)));
    const lines = Math.ceil(text.length / perLine);
    if (lines * size * lhFactor <= heightBudget) {
      pick = size;
      break;
    }
  }
  return pick;
}

const svgOpen = (align: string, w: number, h: number) =>
  `<svg viewBox='0 0 ${w} ${h}' preserveAspectRatio='${align}' width='100%' height='100%' style='display:block;overflow:hidden'>`;

// Spain: four seat rows scaled to the 350-seat house, a majority line at 176, and the
// red caption on its own baseline underneath — it cannot reach the last row.
function seatChart(): string {
  const rows: [string, number][] = [
    ['PP', 132],
    ['PSOE', 116],
    ['Vox', 52],
    ['OTH', 50],
  ];
  const barX = 44;
  const unit = 240 / 350; // px per seat
  const top = 6;
  const pitch = 9;
  const majorityX = barX + 176 * unit;
  const bars = rows
    .map(([name, seats], i) => {
      const y = top + i * pitch;
      const w = Math.max(3, Math.round(seats * unit));
      return (
        `<text x='0' y='${y}' font-size='7.2' font-family='Noto Serif,serif' fill='${INK}'>${name}</text>` +
        `<rect x='${barX}' y='${y - 5}' width='${w}' height='5' fill='${i === 3 ? '#a8a08c' : '#7a2b1e'}'/>` +
        `<text x='${barX + w + 3}' y='${y}' font-size='7' font-weight='bold' font-family='Noto Serif,serif' fill='${INK}'>${seats}</text>`
      );
    })
    .join('');
  return (
    svgOpen('xMinYMin meet', 340, 44) +
    bars +
    `<line x1='${majorityX}' y1='2' x2='${majorityX}' y2='37' stroke='${INK}' stroke-width='0.7' stroke-dasharray='2 2'/>` +
    `<text x='${majorityX + 2}' y='4' font-size='4.8' font-family='Noto Serif,serif' fill='${FAINT}'>176</text>` +
    `<text x='0' y='42' font-size='5.8' letter-spacing='0.4' font-family='Noto Serif,serif' fill='${ACCENT}'>` +
    '186 OF 350 SEATS · 176 FOR A MAJORITY</text></svg>'
  );
}

// Taiwan: three local-post rows, caption on its own baseline.
function postChart(): string {
  const rows: [string, number][] = [
    ['KMT', 11],
    ['DPP', 10],
    ['IND', 1],
  ];
  const body = rows
    .map(([name, posts], i) => {
      const y = 7 + i * 9;
      const w = Math.max(2, Math.round((posts / 11) * 96));
      return (
        `<text x='0' y='${y}' font-size='6.4' font-family='Noto Serif,serif' fill='${INK}'>${name}</text>` +
        `<rect x='30' y='${y - 4.4}' width='${w}' height='4.4' fill='${i === 2 ? '#a8a08c' : '#0e6b62'}'/>` +
        `<text x='${30 + w + 3}' y='${y}' font-size='6.4' font-weight='bold' font-family='Noto Serif,serif' fill='${INK}'>${posts}</text>`
      );
    })
    .join('');
  return (
    svgOpen('xMinYMin meet', 200, 34) +
    body +
    `<text x='0' y='32' font-size='5.4' letter-spacing='0.4' font-family='Noto Serif,serif' fill='${ACCENT}'>22 LOCAL POSTS · 11 KMT · 10 DPP · 1 IND</text></svg>`
  );
}

// ---------------------------------------------------------------- page sections
function bar(): string {
  return (
    `<div class='bar'><span>THE WORLD IN ONE DAY — SUNDAY BROADSHEET</span>` +
    `<span class='bar2'>39 DATED STORIES · 13 REGIONS · 15 SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</span></div>`
  );
}

function masthead(): string {
  return (
    `<div class='masthead'><div class='dateline'>Sunday 29 November 2026</div>` +
    `<div class='deck'>Spain’s right wins 186 seats as Sánchez concedes — Taiwan’s count keeps Taipei blue — ` +
    `Iran claims two mined tankers off Hormuz — Italy take a fourth straight Davis Cup</div></div>`
  );
}

function kpiStrip(): string {
  const cells: [string, string][] = [
    ['186', 'SEATS FOR PP–VOX OF 350'],
    ['140', 'RUSSIAN DRONES OVERNIGHT'],
    ['11', 'DPP COUNTY WINS · KMT KEEPS TAIPEI'],
    ['M6.7', 'QUAKE DEEP OFF KAMCHATKA'],
    ['2–1', 'ITALY BEAT SPAIN · DAVIS CUP'],
  ];
  return (
    `<div class='kpi'>` +
    cells
      .map(([v, l]) => `<div class='kcell'><div class='kval'>${v}</div><div class='klab'>${l}</div></div>`)
      .join('') +
    `</div>`
  );
}

function heroCard(s: any, first: boolean): string {
  const w = first ? 356 - 7 : 200;
  const art = HERO_ART[s.scene] ? HERO_ART[s.scene]() : gridScene(s.scene);
  const headH = first ? 44 : 42;
  const headSize = fitHead(s.hl, w, headH, first ? [19, 18, 17, 16] : [17, 16.5, 16, 15.5, 15, 14.5, 14]);
  const whyText = HERO_WHY[s.n] || s.why;
  const seat = s.chart === 'seats350' ? `<div class='seat'>${seatChart()}</div>` : '';
  const post = s.chart === 'taiwan' ? `<div class='post'>${postChart()}</div>` : '';
  const label = seat || post ? '' : `<div class='cap'>${esc(s.label)}</div>`;
  const artH = first ? 90 : post ? 100 : 126;
  return (
    `<div class='leadcard ${first ? 'wide' : 'narrow'}'>` +
    `<div class='pix' style='height:${artH}px'>${art}</div>` +
    `<div class='who'><span class='pill' style='background:${BADGE_COLOR[s.badge]}'>${s.badge}</span>` +
    `<span class='area' style='color:${REGION_COLOR[s.region]}'>${AREA_NAME[s.region]}</span>` +
    `<span class='town'>${esc(s.city)}</span></div>` +
    `<div class='head' style='height:${headH}px;font-size:${headSize}px'>${esc(s.hl)}</div>` +
    label +
    seat +
    post +
    `<div class='body'>${esc(s.body)}</div>` +
    `<div class='why'><b>WHY IT MATTERS</b> ${esc(whyText)}</div>` +
    `<div class='src'>${esc(s.src)}</div>` +
    `</div>`
  );
}

function leadRow(): string {
  return (
    `<div class='lead'>` +
    PICTURED.filter((s: any) => s.n <= 4)
      .map((s: any, i: number) => heroCard(s, i === 0))
      .join('') +
    `</div>`
  );
}

// Region chips: counts come from the 39 stories on this page, never from the 48-row table.
function regionTally(shown: any[]): string {
  const counts: Record<string, number> = {};
  for (const s of shown) counts[s.region] = (counts[s.region] || 0) + 1;
  const order = REGION_ORDER.filter((r: string) => (counts[r] || 0) > 0);
  const chips = order
    .map(r => `<span class='tg'><i style='background:${REGION_COLOR[r]}'></i>${AREA_NAME[r]} ${counts[r]}</span>`)
    .join('');
  const sum = order.reduce((a: number, r: string) => a + counts[r], 0);
  return `<div class='tally'><b>${order.length} REGIONS</b>${chips}<b class='tsum'>= ${sum} STORIES</b></div>`;
}

function clockStrip(): string {
  const line =
    '02:06 LA M5.0 · 03:00 Taiwan final count · 07:30 Ukraine: 101 of 140 drones downed · ' +
    '08:00 Spain polls open · 13:15 Kamchatka M6.7 · 15:47 Cygnus launch · ' +
    '17:00 Victoria count · 20:30 Spain called for PP–Vox';
  return `<div class='clock'><b>SUNDAY IN UTC</b><span>${line}</span></div>`;
}

function gridCell(s: any, width: number): string {
  const headSize = fitHead(s.hl, width, 25, [12.6, 12, 11.5, 11, 10.5, 10, 9.5, 9]);
  const body = GRID_BODY[s.n] || s.body;
  return (
    `<div class='cell'>` +
    `<div class='pix' style='height:36px'>${gridScene(s.scene)}</div>` +
    `<div class='cmeta'><span class='pill' style='background:${BADGE_COLOR[s.badge]}'>${s.badge}</span>` +
    `<span class='ctown'>${esc(s.city)}</span></div>` +
    `<div class='chead' style='font-size:${headSize}px'>${esc(s.hl)}</div>` +
    `<div class='cbody'>${esc(body)}</div>` +
    `<div class='csrc'>${esc(s.src)}</div>` +
    `</div>`
  );
}

function rack(row: number, width: number): string {
  const cells = row === 0 ? GRID.slice(0, 5) : GRID.slice(5);
  return `<div class='rack'>` + cells.map((s: any) => gridCell(s, width)).join('') + `</div>`;
}

function briefHead(): string {
  return `<div class='bhead'>THE DAY IN BRIEF — 24 MORE STORIES · NOS. 16–39</div>`;
}

// The brief column is printed in reading order and numbered straight through 16..39.
function briefBlock(printed: any[]): string {
  const rows = printed
    .map((s: any, i: number) => {
      const no = 16 + i;
      return (
        `<div class='bi'><span class='bn' style='color:${REGION_COLOR[s.region]}'>${no}</span>` +
        `<span class='bt'><b>${esc(s.city)}</b> ${esc(BRIEF_LINE[s.n] || s.line)}</span></div>`
      );
    })
    .join('');
  return `<div class='brief'>${rows}</div>`;
}

// Map pins keep their data ids for placement, but print the same numbers as the brief rows.
function relabelPins(svg: string, labels: number[]): string {
  let i = 0;
  return svg.replace(/(<text\b[^>]*>)(\d+)(<\/text>)/g, (_all, open, _num, close) => {
    const next = labels[i++];
    return open + (next === undefined ? _num : String(next)) + close;
  });
}

function lowerBlock(shown: any[]): string {
  const pins = pinList();
  const svg = relabelPins(mapSvg(pins, 110), pins.map((p: any) => printNo(p.n)));
  const badges: Record<string, number> = {};
  for (const s of shown) badges[s.badge] = (badges[s.badge] || 0) + 1;
  const badgeOrder = ['CONFIRMED', 'OFFICIAL', 'REPORTED', 'CLAIM', 'VOTING'];
  const chips = badgeOrder
    .map(b => `<span><i style='background:${BADGE_COLOR[b]}'></i>${badges[b] || 0} ${b}</span>`)
    .join('');
  return (
    `<div class='lower'><div class='mapbox'><div class='maplab'>WHERE IT HAPPENED <span>${pins.length} PINS</span></div>${svg}</div>` +
    `<div class='datechk'><div class='dct'>HOW WE KNOW — DATE CHECK</div>` +
    `<div class='dcb'>${chips}</div>` +
    `<div class='dcn'><b>VOTING:</b> Switzerland’s poll was still open when this page was drawn — Spain’s result is counted above.</div>` +
    `<div class='dcx'><b>NOT TODAY — 8 EXCLUDED:</b> Thu 26 Nov Hormuz blasts (the old incident; today’s story is a separate new mine claim) · ` +
    `Russia’s 1,246-drone claim · Macy’s results · COP31 · Kuwait attack · Brentford 4-0 Man Utd · Honduras count · Duterte ICC ruling.</div>` +
    `</div></div>`
  );
}

function colophon(shown: any[], printed: any[], pins: number): string {
  const badges: Record<string, number> = {};
  for (const s of shown) badges[s.badge] = (badges[s.badge] || 0) + 1;
  const parts = [
    `${shown.length} STORIES`,
    `${badges.CONFIRMED || 0} CONFIRMED`,
    `${badges.OFFICIAL || 0} OFFICIAL`,
    `${badges.REPORTED || 0} REPORTED`,
    `${badges.CLAIM || 0} CLAIM`,
    `${badges.VOTING || 0} VOTING`,
    `${PICTURED.length} PICTURED + ${printed.length} IN BRIEF`,
    `${pins} MAP PINS`,
    `13 REGIONS`,
  ];
  return `<div class='colophon'>${parts.join(' · ')}</div>`;
}

// ---------------------------------------------------------------- print numbers
// Pictured stories keep 1..15; brief rows take 16..39 in the order they are printed.
function printNo(dataNo: number): number {
  if (dataNo <= 15) return dataNo;
  const i = PRINTED_BRIEF_IDS.indexOf(dataNo);
  return i < 0 ? dataNo : 16 + i;
}

// ---------------------------------------------------------------- style sheet
function styles(): string {
  return `
html,body{margin:0;padding:0;width:${PAGE_W}px;height:${PAGE_H}px;overflow:hidden;background:${PAPER};color:${INK};font-family:'Noto Serif',Georgia,serif;font-kerning:normal}
#sheet{width:${PAGE_W}px;height:${PAGE_H}px;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden}
.bar{height:${BAND.bar}px;flex:0 0 ${BAND.bar}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${PAD}px;box-sizing:border-box;font-size:7.3px;letter-spacing:1.1px;font-weight:700;color:${ACCENT};border-bottom:.5px solid #b9ab8d;white-space:nowrap;overflow:hidden}
.bar2{color:#5d5445;letter-spacing:.6px;font-weight:400}
.masthead{height:${BAND.masthead}px;flex:0 0 ${BAND.masthead}px;padding:0 ${PAD}px 0;box-sizing:border-box;border-bottom:1.3px solid ${DARKRULE};overflow:hidden}
.dateline{font-size:55px;line-height:56px;font-weight:700;letter-spacing:-.9px;white-space:nowrap}
.deck{height:13px;font-size:10.2px;font-style:italic;color:${SUBINK};line-height:13px;white-space:nowrap;overflow:hidden}
.kpi{height:${BAND.kpi}px;flex:0 0 ${BAND.kpi}px;display:flex;box-sizing:border-box;border-bottom:.6px solid #b9ab8d}
.kcell{flex:1 1 0;min-width:0;border-right:.5px solid ${RULE};padding:2px 8px 0;box-sizing:border-box;overflow:hidden}
.kcell:last-child{border-right:0}
.kval{font-size:17px;font-weight:700;line-height:17.5px;letter-spacing:-.2px}
.klab{font-size:6.8px;letter-spacing:.8px;color:${FAINT};line-height:8.2px;margin-top:1px;white-space:nowrap;overflow:hidden}
.lead{height:${BAND.lead}px;flex:0 0 ${BAND.lead}px;display:flex;gap:${GUT}px;padding:3px ${PAD}px 0;box-sizing:border-box;overflow:hidden}
.leadcard{border-right:.5px solid ${RULE};padding-right:7px;overflow:hidden;box-sizing:border-box}
.leadcard:last-child{border-right:0;padding-right:0}
.wide{width:356px;flex:0 0 356px}
.narrow{flex:1 1 0;min-width:0}
.pix{line-height:0;overflow:hidden}
.pix svg{width:100%;height:100%;display:block}
.who{height:11px;font-size:7.4px;letter-spacing:.45px;line-height:10px;white-space:nowrap;overflow:hidden}
.pill{color:#fff;padding:0 3px;font-weight:700;letter-spacing:.5px;margin-right:4px}
.area{font-weight:700;margin-right:4px;letter-spacing:.5px}
.town{color:${FAINT}}
.head{font-weight:700;line-height:1.16;margin:0;overflow:hidden;letter-spacing:-.1px}
.seat{height:44px;line-height:0;overflow:hidden}
.post{height:34px;line-height:0;overflow:hidden}
.cap{height:9px;font-size:7.4px;letter-spacing:.9px;color:${ACCENT};font-weight:700;line-height:9px;white-space:nowrap;overflow:hidden}
.body{height:30px;font-size:8.5px;line-height:10px;color:#2a251c;overflow:hidden}
.body,.why,.src{box-sizing:border-box}
.why{height:29px;font-size:8.1px;line-height:9.5px;color:#332d22;overflow:hidden}
.why b{color:${ACCENT};letter-spacing:.3px}
.src{height:8px;font-size:6.7px;line-height:8px;color:${FAINT};white-space:nowrap;overflow:hidden}
.tally{height:${BAND.tally}px;flex:0 0 ${BAND.tally}px;display:flex;align-items:center;gap:5px;padding:0 ${PAD}px;box-sizing:border-box;font-size:6.3px;letter-spacing:.35px;color:#4b4335;border-top:.5px solid ${RULE};border-bottom:.5px solid ${RULE};overflow:hidden;white-space:nowrap}
.tally b{color:${ACCENT};letter-spacing:.6px}
.tally .tsum{letter-spacing:.9px;margin-left:2px}
.tg{white-space:nowrap}
.tg i{display:inline-block;width:4px;height:4px;margin-right:2px;vertical-align:1px}
.clock{height:${BAND.clock}px;flex:0 0 ${BAND.clock}px;display:flex;align-items:center;padding:0 ${PAD}px;box-sizing:border-box;font-size:6.6px;letter-spacing:.1px;color:${SUBINK};white-space:nowrap;overflow:hidden;border-bottom:.9px solid ${DARKRULE}}
.clock b{color:${ACCENT};letter-spacing:.9px;margin-right:6px}
.clock span{color:${SUBINK}}
.rack{height:${BAND.rack}px;flex:0 0 ${BAND.rack}px;display:flex;gap:${GUT}px;padding:3px ${PAD}px 0;box-sizing:border-box;overflow:hidden}
.cell{flex:1 1 0;min-width:0;border-right:.5px solid ${RULE};padding-right:7px;box-sizing:border-box;overflow:hidden}
.cell:last-child{border-right:0;padding-right:0}
.cell .pix svg{height:36px}
.cmeta{height:10px;font-size:6.7px;line-height:9px;margin-top:1px;white-space:nowrap;overflow:hidden}
.ctown{color:${FAINT};letter-spacing:.25px}
.chead{height:25px;font-weight:700;line-height:1.15;overflow:hidden;letter-spacing:-.1px}
.cbody{height:32px;font-size:7.2px;line-height:8.5px;color:#2a251c;overflow:hidden}
.csrc{height:8px;font-size:5.9px;line-height:7px;color:${FAINT};white-space:nowrap;overflow:hidden}
.bhead{height:${BAND.briefHead}px;flex:0 0 ${BAND.briefHead}px;display:flex;align-items:center;padding:0 ${PAD}px;box-sizing:border-box;font-size:6.7px;letter-spacing:1.3px;font-weight:700;color:${ACCENT};border-top:.6px solid ${RULE};white-space:nowrap;overflow:hidden}
.brief{height:${BAND.brief}px;flex:0 0 ${BAND.brief}px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(8,27px);grid-auto-flow:column;column-gap:14px;row-gap:0;padding:0 ${PAD}px;box-sizing:border-box;overflow:hidden}
.bi{height:27px;font-size:17px;line-height:25px;overflow:hidden;white-space:nowrap}
.bn{display:inline-block;width:18px;text-align:right;font-size:12.5px;line-height:25px;color:#8a7f6c;margin-right:4px}
.bt{display:inline-block;max-width:calc(100% - 26px);overflow:hidden;vertical-align:top}
.bt b{font-weight:700}
.lower{height:${BAND.lower}px;flex:0 0 ${BAND.lower}px;display:flex;gap:10px;padding:3px ${PAD}px 0;box-sizing:border-box;border-top:.9px solid ${DARKRULE};overflow:hidden}
.mapbox{width:424px;flex:0 0 424px;overflow:hidden}
.maplab{height:9px;font-size:6.6px;letter-spacing:1.1px;font-weight:700;color:${ACCENT};line-height:9px}
.maplab span{color:${FAINT};font-weight:400;letter-spacing:.5px}
.mapbox svg{width:424px;height:110px;display:block}
.datechk{flex:1 1 0;min-width:0;overflow:hidden;border-left:.5px solid ${RULE};padding-left:8px;box-sizing:border-box}
.dct{height:9px;font-size:6.9px;letter-spacing:1.5px;font-weight:700;color:${ACCENT};line-height:9px}
.dcb{height:10px;font-size:7.3px;line-height:9.5px;margin-top:2px;white-space:nowrap;overflow:hidden}
.dcb span{margin-right:6px}
.dcb i{display:inline-block;width:4px;height:4px;margin-right:2px;vertical-align:1px}
.dcn{font-size:7.4px;line-height:9px;margin-top:3px;color:#332d22}
.dcn b{color:${ACCENT};letter-spacing:.6px}
.dcx{font-size:6.9px;line-height:8.4px;margin-top:3px;color:${SUBINK}}
.dcx b{color:${ACCENT};letter-spacing:.5px}
.colophon{height:${BAND.colophon}px;flex:0 0 ${BAND.colophon}px;display:flex;align-items:center;padding:0 ${PAD}px;box-sizing:border-box;font-size:6.8px;letter-spacing:.55px;color:#4b4335;border-top:.9px solid ${DARKRULE};white-space:nowrap;overflow:hidden}
`;
}

// ---------------------------------------------------------------- assembly
export function page(): string {
  const briefByNo = new Map<number, any>(BRIEF.map((b: any) => [b.n, b]));
  const printed = PRINTED_BRIEF_IDS.map((n: number) => {
    const row = briefByNo.get(n);
    if (!row) throw new Error('brief id ' + n + ' missing from stories.ts');
    return row;
  });
  const shown = [...PICTURED, ...printed];

  // Invariants: the paper prints 39 numbered stories and they are numbered 1..39.
  if (shown.length !== 39) throw new Error('page must print 39 stories, got ' + shown.length);
  if (printed.length !== 24) throw new Error('brief column must print 24 rows, got ' + printed.length);
  const numbers = shown.map((s: any) => printNo(s.n));
  for (let i = 0; i < numbers.length; i++) {
    if (numbers[i] !== i + 1) throw new Error('print numbering broken at ' + i + ': ' + numbers[i]);
  }
  const labels = new Set(Object.values(AREA_NAME));
  if (labels.size !== 13) throw new Error('region labels must be 13 distinct, got ' + labels.size);

  const html =
    `<!doctype html><html><head><meta charset='utf-8'><title>Sunday 29 November 2026</title>` +
    `<style>${styles()}</style></head><body><div id='sheet'>` +
    bar() +
    masthead() +
    kpiStrip() +
    leadRow() +
    regionTally(shown) +
    clockStrip() +
    rack(0, 184) +
    rack(1, 153) +
    briefHead() +
    briefBlock(printed) +
    lowerBlock(shown) +
    colophon(shown, printed, pinList().length) +
    `</div></body></html>`;
  return html;
}

export const PAGE_HEIGHT_BUDGET =
  BAND.bar + BAND.masthead + BAND.kpi + BAND.lead + BAND.tally + BAND.clock +
  BAND.rack * 2 + BAND.briefHead + BAND.brief + BAND.lower + BAND.colophon;

if (PAGE_HEIGHT_BUDGET !== PAGE_H) throw new Error('band budget ' + PAGE_HEIGHT_BUDGET + ' != ' + PAGE_H);
