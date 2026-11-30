import { PICTURED, BRIEF, HEROES, GRID, REGION_ORDER, REGION_NAME, REGION_COLOR, BADGE_COLOR, tally } from './stories.ts';
import { heroScene } from './scenes-hero.ts';
import { gridScene } from './scenes.ts';
import { chartSeats, chartTaiwan } from './scenes-chart.ts';
import { mapSvg, pinPositions } from './worldmap.ts';

const T = tally();
const badgeOrder: Array<[string,string]> = [['CONFIRMED','#0b6b3a'],['OFFICIAL','#123f8f'],['REPORTED','#5c5c5c'],['CLAIM','#a32b1e'],['VOTING','#8a5a00']];
const badgeLine = badgeOrder.map(([b]) => (T.badges as any)[b] + ' ' + b).join(' · ');
const strip = REGION_ORDER.map((r) => [r, T.regions[r] || 0] as [string, number]).filter(([, c]) => c > 0);

const pill = (text: string, color: string) => '<span class="pill" style="background:' + color + '">' + text + '</span>';

type P = typeof PICTURED[0];

// per-headline type size / tracking, measured on this exact layout so every line fills its column
const HL: Record<number, [number, number]> = {
  1:[20.5,0.3], 2:[17,0.1], 3:[17.5,-0.2], 4:[15.5,0.1],
  5:[14.5,-0.3], 6:[15.5,-0.1], 7:[16.25,-0.4], 8:[17.5,-0.1], 9:[17.5,-0.4], 10:[17.5,0.3],
  11:[14,0.3], 12:[17.5,0.2], 13:[17.5,0.3], 14:[15.5,0.3], 15:[15.75,0.1]
};

function heroCard(p: P, i: number): string {
  const chart = p.chart === 'seats350' ? chartSeats() : p.chart === 'taiwan' ? chartTaiwan() : '';
  const labels = p.chart === 'drone'
    ? '<div class="clab"><span>140 DRONES · 101 DOWNED</span><span>27 SITES HIT</span></div>'
    : p.chart === 'mine'
      ? '<div class="clab"><span>IRGC: 2 TANKERS HIT</span><span>US: FABRICATION</span></div>'
      : '';
  const artH = i === 0 ? 128 : 102;
  const [fs, ls] = HL[p.n];
  return '<article class="hero h' + i + '">' +
    '<div class="art" style="height:' + artH + 'px">' + heroScene(p.scene) + '<span class="tag">' + p.label + '</span></div>' +
    '<div class="hmeta">' + pill(p.badge, (BADGE_COLOR as any)[p.badge]) + '<span class="hreg" style="color:' + (REGION_COLOR as any)[p.region] + '">' + REGION_NAME[p.region as keyof typeof REGION_NAME] + ' · ' + p.n + '</span></div>' +
    '<h2 class="hl" style="font-size:' + fs + 'px;letter-spacing:' + ls + 'px">' + p.hl + '</h2>' + chart + labels +
    '<p class="body">' + p.body + '</p>' +
    '<p class="why"><b>WHY IT MATTERS</b> ' + p.why + '</p>' +
    '<p class="src">' + p.src + '</p></article>';
}

function gridCard(p: P): string {
  const [fs, ls] = HL[p.n];
  return '<article class="card c' + p.n + '">' +
    '<div class="art" style="height:46px">' + gridScene(p.scene) + '<span class="tag">' + p.label + '</span></div>' +
    '<h3 class="ghl" style="font-size:' + fs + 'px;letter-spacing:' + ls + 'px">' + p.hl + '</h3>' +
    '<p class="gbody">' + p.body.split('. ')[0] + '.</p>' +
    '<div class="cmeta">' + pill(p.badge, (BADGE_COLOR as any)[p.badge]) + '<span class="gsrc">' + p.src + '</span></div></article>';
}

function digestItem(i: number): string {
  const b = BRIEF[i];
  if (!b) return '';
  return '<div class="ditem"><span class="dn" style="color:' + (REGION_COLOR as any)[b.region] + '">' + b.n + '</span>' +
    '<span class="dcity">' + b.city + '</span> ' + b.line + ' <span class="dsrc">' + b.src + '</span></div>';
}

const pins = PICTURED.map((p) => ({ n: p.n, lat: p.lat, lon: p.lon })).concat([{ n: 21, lat: 35.2, lon: 25.1 }, { n: 40, lat: 12.0, lon: 28.3 }]);

const half = Math.ceil(BRIEF.length / 2);
const digestCols = [BRIEF.slice(0, half), BRIEF.slice(half)].map((c) =>
  '<div class="dcol">' + c.map((b) => digestItem(BRIEF.indexOf(b))).join('') + '</div>');

const utcStrip = '02:06 LA M5.0 · 03:00 Taiwan final count · 07:30 Ukraine: 101 of 140 drones downed · 08:00 Spain polls open · 14:00 Davis Cup final · 15:47 Cygnus launch · 19:00 Spain polls close · 21:00 Victoria count';

function numsRow(): string {
  const cells: Array<[string,string]> = [
    ['186', 'seats for Spain’s right bloc (PP 132 + Vox 52 + UPN 2)'],
    ['140', 'drones in Ukraine night barrage (101 downed)'],
    ['11', 'miners killed in Balochistan'],
    ['M6.7', 'quake off Kamchatka (13:15 UTC Sat · 01:15 Sun local)']
  ];
  return '<div class="nums">' + cells.map(([n, l]) => '<div class="num"><b>' + n + '</b><span>' + l + '</span></div>').join('') + '</div>';
}

export function page(): string {
  return '<!doctype html><html><head><meta charset="utf-8"><style>' + css() + '</style></head><body><div id="sheet">' +
    '<div class="top"><span>THE WORLD IN ONE DAY — SUNDAY BROADSHEET</span><span>' + T.stories + ' DATED STORIES · 11 REGIONS · 15 SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</span></div>' +
    '<div class="mast"><div class="date">Sunday 29 November 2026</div>' +
    '<div class="deck">Spain’s right wins 186 seats as Sánchez concedes — Taiwan’s final count keeps Taipei blue — Iran claims two tankers mined off Hormuz</div></div>' +
    numsRow() +
    '<div class="heroes">' + HEROES.map((p, i) => heroCard(p, i)).join('') + '</div>' +
    '<div class="regions"><span class="rtitle">COUNTED FROM THIS PAGE</span>' +
      strip.map(([r, c]) => '<span class="rp"><b style="color:' + (REGION_COLOR as any)[r] + '">' + c + '</b> ' + REGION_NAME[r as keyof typeof REGION_NAME] + '</span>').join('') + '</div>' +
    '<div class="utc"><span class="ulab">SUNDAY IN UTC</span><span class="utext">' + utcStrip + '</span><span class="uend">STILL TO COME: Qatar Grand Prix tonight</span></div>' +
    '<div class="grid g1">' + GRID.slice(0, 6).map(gridCard).join('') + '</div>' +
    '<div class="grid g2">' + GRID.slice(6).map(gridCard).join('') + '</div>' +
    '<div class="dhead"><span>THE DAY IN BRIEF — ' + BRIEF.length + ' MORE STORIES, 16–46</span><span>region-coloured number · no per-line badge · legend below</span></div>' +
    '<div class="digest">' + digestCols.join('') + '</div>' +
    '<div class="bottom"><div class="mapbox"><div class="maplab">WHERE IT HAPPENED <span>' + pins.length + ' pins — stories 1–15 + Crete (21) + W. Kordofan (40)</span></div>' + mapSvg(pins, 130) + '</div>' +
    '<div class="dcbox"><div class="dctitle">HOW WE KNOW — DATE CHECK</div>' +
    '<div class="dc1"><b style="color:#0b6b3a">CONFIRMED</b> official count / several outlets · <b style="color:#123f8f">OFFICIAL</b> an authority’s word · <b style="color:#5c5c5c">REPORTED</b> named outlet / witnesses · <b style="color:#a32b1e">CLAIM</b> one side’s word, unverified</div>' +
    '<div class="dc2"><b>VOTING:</b> Switzerland’s vote was still open when this page was drawn — Spain’s result is counted above.</div>' +
    '<div class="dc3"><b>NOT TODAY — NOT SUNDAY NEWS:</b> Hormuz blasts Thu 26 Nov (today’s story is a NEW mine claim) · Russia’s 1,246-drone claim (unverified, one side’s word) · Macy’s parade Thu · COP31 22 Nov · Kuwait Thu · Brentford 4–0 Man Utd, played Sat 28 Nov · Honduras bus crash, Sat 28 Nov · Duterte ICC trial opens Mon 30 Nov</div></div></div>' +
    '<div class="foot">' + T.stories + ' STORIES · ' + badgeLine + ' · 15 PICTURED + ' + T.brief + ' IN BRIEF · ' + pins.length + ' MAP PINS · 11 REGIONS</div>' +
    '</div><pre id="measure" style="display:none"></pre><script>' + measureJs() + '</script></body></html>';
}

function measureJs(): string {
  return 'function linesOf(el){var rg=document.createRange();rg.selectNodeContents(el);var rs=[].slice.call(rg.getClientRects());var m={};rs.forEach(function(q){var k=Math.round(q.top);if(!m[k])m[k]=[q.left,q.right];else{m[k][0]=Math.min(m[k][0],q.left);m[k][1]=Math.max(m[k][1],q.right);}});var ks=Object.keys(m).map(Number).sort(function(a,b){return a-b});return ks.map(function(k){return m[k];});}' +
  'function fillOf(el){var ln=linesOf(el);if(!ln.length)return null;var left=el.getBoundingClientRect().left+parseFloat(getComputedStyle(el).paddingLeft||0);var w=el.clientWidth;return ln.map(function(a){return Math.round((a[1]-left)/w*1000)/10;});}' +
  'window.addEventListener("load",function(){setTimeout(function(){var o={sh:document.documentElement.scrollHeight,sec:[],digest:[],hl:[],ghl:[],heroes:[],cards:[],gbody:[],hbody:[],map:null,foot:null};' +
  'document.querySelectorAll("#sheet > div").forEach(function(e){var r=e.getBoundingClientRect();o.sec.push([e.className,Math.round(r.top),Math.round(r.height)]);});' +
  'document.querySelectorAll(".ditem").forEach(function(e){o.digest.push([Math.round(e.getBoundingClientRect().height),e.scrollWidth>e.clientWidth+1?1:0]);});' +
  'document.querySelectorAll(".hl").forEach(function(e){o.hl.push([Math.round(e.getBoundingClientRect().height),fillOf(e),e.clientWidth]);});' +
  'document.querySelectorAll(".ghl").forEach(function(e){o.ghl.push([Math.round(e.getBoundingClientRect().height),fillOf(e),e.clientWidth]);});' +
  'document.querySelectorAll(".gbody").forEach(function(e){var f=fillOf(e);o.gbody.push([Math.round(e.getBoundingClientRect().height),f?f.length:0,parseFloat(getComputedStyle(e).fontSize)]);});' +
  'document.querySelectorAll(".body").forEach(function(e){var f=fillOf(e);o.hbody.push([Math.round(e.getBoundingClientRect().height),f?f.length:0,parseFloat(getComputedStyle(e).fontSize)]);});' +
  'document.querySelectorAll(".hero").forEach(function(e){var r=e.getBoundingClientRect();o.heroes.push([Math.round(r.width),Math.round(r.height)]);});' +
  'document.querySelectorAll(".card").forEach(function(e){var r=e.getBoundingClientRect();o.cards.push([Math.round(r.width),Math.round(r.height)]);});' +
  'var m=document.querySelector(".mapbox svg").getBoundingClientRect();o.map=[Math.round(m.left),Math.round(m.top),Math.round(m.width),Math.round(m.height)];' +
  'var f=document.querySelector(".foot").getBoundingClientRect();o.foot=[Math.round(f.top),Math.round(f.height)];' +
  'document.getElementById("measure").textContent=JSON.stringify(o);},400);});';
}

function css(): string {
  return [
    '@page{margin:0}*{box-sizing:border-box}',
    'html,body{margin:0;padding:0;background:#f4efe2}',
    '#sheet{width:1024px;height:1024px;overflow:hidden;background:#f4efe2;color:#14120e;font-family:"Noto Serif",serif;display:flex;flex-direction:column}',
    '.top{height:12px;flex:0 0 12px;background:#14120e;color:#f4efe2;font-size:7.4px;letter-spacing:.4px;display:flex;justify-content:space-between;align-items:center;padding:0 12px;text-transform:uppercase}',
    '.mast{height:72px;flex:0 0 72px;padding:0 14px;border-bottom:2px solid #14120e}',
    '.date{font-size:55px;line-height:1.0;font-weight:700;letter-spacing:-1.2px}',
    '.deck{font-size:10px;font-style:italic;color:#9a1c1c;line-height:1.1;margin-top:0px;white-space:nowrap;overflow:hidden}',
    '.nums{height:30px;flex:0 0 30px;background:#141b33;color:#fff;display:flex;align-items:center;padding:0 8px}',
    '.num{flex:1;display:flex;align-items:center;gap:5px;padding:0 6px;border-right:1px solid #3a4266}',
    '.num:last-child{border-right:0}',
    '.num b{font-size:19px;line-height:1;letter-spacing:-.5px}',
    '.num span{font-size:7.2px;line-height:1.03;color:#d8dcec}',
    '.heroes{height:262px;flex:0 0 262px;display:flex;gap:6px;padding:3px 8px 3px;border-bottom:2px solid #14120e;overflow:hidden}',
    '.hero{background:#fffdf7;border:1px solid #cfc7b2;display:flex;flex-direction:column;overflow:hidden;padding-bottom:2px}',
    '.h0{flex:0 0 356px}',
    '.h1,.h2,.h3{flex:1 1 0;min-width:0}',
    '.art{position:relative;overflow:hidden;flex:0 0 auto}',
    '.tag{position:absolute;left:3px;bottom:3px;background:#14120e;color:#fff;font-size:7.2px;letter-spacing:.5px;padding:0 3px}',
    '.hmeta{display:flex;align-items:center;gap:4px;padding:2px 5px 0}',
    '.pill{color:#fff;font-size:6.6px;letter-spacing:.4px;padding:1px 3px;font-weight:700}',
    '.hreg{font-size:7px;font-weight:700;letter-spacing:.3px}',
    '.hl{font-size:17px;line-height:1.02;margin:2px 5px 1px;font-weight:700;text-align:left;letter-spacing:0}',
    '.h0 .hl{margin:3px 6px 2px}',
    '.body{font-size:10px;line-height:1.06;margin:1px 5px 1px}',
    '.why{font-size:7.9px;line-height:1.1;margin:0 5px 1px;color:#2a2620;font-style:italic}',
    '.why b{font-style:normal;letter-spacing:.3px;color:#9a1c1c}',
    '.src{font-size:6.6px;color:#4a4438;margin:auto 5px 0;line-height:1.05}',
    '.clab{display:flex;flex-direction:column;gap:0;margin:0 5px 1px;font-size:7.2px;color:#7a1c1c;font-weight:700;letter-spacing:.3px}',
    '.regions{height:15px;flex:0 0 15px;display:flex;align-items:center;gap:6px;padding:0 9px;background:#ebe4d2;font-size:7.2px;border-bottom:1px solid #c9c0a8}',
    '.rtitle{font-weight:700;letter-spacing:.5px;color:#7a1c1c}',
    '.rp b{font-size:8.4px}',
    '.utc{height:13px;flex:0 0 13px;display:flex;align-items:center;gap:6px;padding:0 9px;background:#14120e;color:#f4efe2;font-size:6.9px;overflow:hidden}',
    '.ulab{font-weight:700;letter-spacing:.5px;flex:0 0 auto}',
    '.utext{flex:1;white-space:nowrap;overflow:hidden}',
    '.uend{font-style:italic;color:#e8c46a;flex:0 0 auto}',
    '.grid{display:flex;gap:5px;padding:3px 8px 0;flex:0 0 128px;height:128px;overflow:hidden}',
    '.card{flex:1 1 0;min-width:0;background:#fffdf7;border:1px solid #cfc7b2;display:flex;flex-direction:column;overflow:hidden;padding-bottom:1px}',
    '.ghl{font-size:16px;line-height:1.02;font-weight:700;margin:2px 3px 1px;letter-spacing:0}',
    '.gbody{font-size:10px;line-height:1.06;margin:0 3px 1px;color:#26221c}',
    '.cmeta{display:flex;align-items:center;gap:3px;margin:auto 3px 0}',
    '.gsrc{font-size:5.8px;color:#4a4438;line-height:1.0;overflow:hidden;white-space:nowrap}',
    '.dhead{height:11px;flex:0 0 11px;font-size:8.4px;font-weight:700;letter-spacing:.4px;padding:1px 9px 0;background:#14120e;color:#f4efe2;display:flex;justify-content:space-between}',
    '.dhead span{font-weight:400;font-style:italic;color:#c9c0a8;font-size:7px}',
    '.digest{flex:0 0 196px;height:196px;display:flex;gap:9px;padding:1px 9px 0;overflow:hidden}',
    '.dcol{flex:1 1 0;min-width:0;display:flex;flex-direction:column}',
    '.ditem{font-size:10px;line-height:1.2;height:12.2px;color:#111111;white-space:nowrap;overflow:hidden;border-bottom:1px dotted #d5ccb6}',
    '.dn{font-weight:700;font-size:10.5px;margin-right:2px}',
    '.dcity{font-weight:700;color:#111111}',
    '.dsrc{color:#444444;font-size:8.2px}',
    '.bottom{height:144px;flex:0 0 144px;display:flex;gap:8px;padding:2px 9px 0;border-top:2px solid #14120e}',
    '.mapbox{flex:0 0 424px;display:flex;flex-direction:column}',
    '.maplab{font-size:7px;font-weight:700;letter-spacing:.4px;margin-bottom:1px}',
    '.maplab span{font-weight:400;color:#4a4438}',
    '.dcbox{flex:1 1 0;min-width:0;display:flex;flex-direction:column}',
    '.dctitle{font-size:8.2px;font-weight:700;letter-spacing:.5px;color:#7a1c1c}',
    '.dc1{font-size:7.4px;line-height:1.13;color:#22201a}',
    '.dc2{font-size:7.4px;line-height:1.13;color:#22201a}',
    '.dc3{font-size:9.2px;line-height:1.16;color:#1a1814;background:#efe8d4;padding:1px 3px;margin-top:1px}',
    '.foot{height:13px;flex:0 0 13px;background:#14120e;color:#f4efe2;font-size:7px;letter-spacing:.3px;display:flex;align-items:center;padding:0 9px}'
  ].join('\n');
}

export { pinPositions };
