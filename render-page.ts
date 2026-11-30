import { HEROES, GRID, DIGEST, REGIONS, RCOLOR, regionCounts, badgeCounts, TOTAL } from './stories.ts';
import { scene } from './scenes.ts';
import { worldMap } from './worldmap.ts';

// vertical budget knobs (measured, not guessed)
const K = { heroRow: 294, leadArt: 150, heroArt: 120, gridRow: 137, gridArt: 56, numH: 26, mapH: 130, digH: 10.8 };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const badge = (b: string) => `<span class="badge b${b.toLowerCase()}">${b}</span>`;
const art = (a: string, h: number, label: string) =>
  `<div class="art" style="height:${h}px">${scene(a, 100, h)}<span class="artlb">${label}</span></div>`;

function chart(h: (typeof HEROES)[number]) {
  if (h.n === 1) return `<div class="chart"><div class="ct">350-SEAT CONGRESS \u00b7 176 FOR A MAJORITY</div>${[['PP 31.5', 78, '#1b3d8f'], ['PSOE 29', 72, '#a5202b'], ['Vox 18', 44, '#8a6d00']].map(([l, p, c]) => `<div class="cr"><span class="cl">${l}</span><span class="cb" style="width:${p}px;background:${c}"></span></div>`).join('')}</div>`;
  if (h.n === 2) return `<div class="chart"><div class="ct">22 LOCAL POSTS</div>${[['KMT 11', 96, '#0b6b5d'], ['DPP 10', 87, '#1b3d8f'], ['+1 IND', 26, '#8a5a00']].map(([l, p, c]) => `<div class="cr"><span class="cl">${l}</span><span class="cb" style="width:${p}px;background:${c}"></span></div>`).join('')}</div>`;
  if (h.n === 3) return `<div class="chart"><div class="ct">UNVERIFIED CLAIM \u00b7 KHASAB WATERS</div><div class="crow"><span class="k1">IRGC: 2 tankers hit</span><span class="k2">US: fabrication</span></div></div>`;
  return `<div class="chart"><div class="ct">TBILISI \u00b7 RALLY FOR THE EU PATH</div><div class="cnote">The crowd fills the avenue below parliament; an EU flag leads the march.</div></div>`;
}

function heroCard(h: (typeof HEROES)[number]) {
  const lead = h.n === 1;
  return `<section class="hero${lead ? ' lead' : ''}" data-card="${h.n}">
  <div class="hcity"><span class="num" style="color:${RCOLOR[h.region]}">${h.n}</span> ${h.city}<span class="bwrap">${badge(h.badge)}</span></div>
  ${art(h.art, lead ? K.leadArt : K.heroArt, h.label)}
  <h2 class="hl"><span>${esc(h.hl[0])}</span><span>${esc(h.hl[1])}</span></h2>
  ${chart(h)}
  <p class="hb">${esc(h.body)}</p>
  <p class="why"><b>WHY IT MATTERS:</b> ${esc(h.why)}</p>
  <div class="src">${esc(h.src)}</div>
</section>`;
}

function gridCard(g: (typeof GRID)[number]) {
  return `<section class="gc" data-card="${g.n}">
  <div class="gcity"><span class="num" style="color:${RCOLOR[g.region]}">${g.n}</span> ${g.city}<span class="bwrap">${badge(g.badge)}</span></div>
  ${art(g.art, K.gridArt, g.label)}
  <h2 class="hl"><span>${esc(g.hl[0])}</span><span>${esc(g.hl[1])}</span></h2>
  <p class="gb">${esc(g.body)}</p>
  <div class="src">${esc(g.src)}</div>
</section>`;
}

const dItem = (d: (typeof DIGEST)[number]) =>
  `<div class="ditem"><span class="dn" style="color:${RCOLOR[d.region]}">${d.n}</span> <b>${esc(d.city)}</b> \u2014 ${esc(d.text)} <span class="ds">\u2014 ${esc(d.src)}</span></div>`;

export function pageHtml(): string {
  const rc = regionCounts(), bc = badgeCounts();
  const nums: [string, string][] = [['38.7M', 'Spanish voters eligible'], ['162', 'drones in Ukraine\u2019s night barrage'], ['176', 'seats for a majority in Spain\u2019s Congress'], ['M6.7', 'quake off Kamchatka (13:15 UTC Sat)']];
  const utc = ['02:06 LA M5.0', '03:00 Taiwan count', '08:00 Spain polls open', '14:00 Davis Cup', '15:47 Cygnus', '19:00 Spain polls close'];
  const d1 = DIGEST.slice(0, 13), d2 = DIGEST.slice(13);
  const footer = `${TOTAL} STORIES \u00b7 ${bc.CONFIRMED} CONFIRMED \u00b7 ${bc.OFFICIAL} OFFICIAL \u00b7 ${bc.REPORTED} REPORTED \u00b7 ${bc.CLAIM} CLAIM \u00b7 ${bc.VOTING} VOTING \u00b7 14 PICTURED + 25 IN BRIEF \u00b7 15 MAP PINS \u00b7 10 REGIONS`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1024px;height:1024px;background:#f7f2e6;color:#111;font-family:"Noto Serif",Georgia,serif;padding:4px 10px 2px;overflow:hidden}
.top{display:flex;justify-content:space-between;font-size:8.6px;letter-spacing:.6px;border-bottom:2px solid #111;padding-bottom:1px;font-weight:bold}
.date{font-size:54px;line-height:.9;letter-spacing:-1.3px;font-weight:bold;margin-top:0}
.deck{font-style:italic;color:#a5202b;font-size:11.4px;line-height:1.05;margin:0}
.nums{display:flex;background:#141b33;color:#fff;height:${K.numH}px;align-items:center}
.ncell{flex:1;text-align:center;border-right:1px solid #3b4468;padding:0 3px}
.ncell:last-child{border-right:0}
.nn{font-size:16px;font-weight:bold;line-height:1.0}
.nl{font-size:7.4px;line-height:1.04;color:#eae4d4}
.hrow{display:flex;gap:5px;margin-top:1px;height:${K.heroRow}px}
.hero{background:#fffdf7;border:1px solid #cfc6ae;border-top:3px solid #a5202b;padding:2px 4px 3px;flex:1;display:flex;flex-direction:column;overflow:hidden}
.hero>*,.gc>*{flex:0 0 auto}
.hero.lead{flex:0 0 360px;border-top-color:#8f1a20;background:#fffaf0;padding-bottom:1px}
.hero.lead .hl{margin:2px 0 1px}
.hcity{font-size:8.8px;line-height:1.0;font-weight:bold;letter-spacing:.6px;margin-bottom:1px;white-space:nowrap;overflow:hidden}
.num{font-size:11px}
.bwrap{float:right}
.art{position:relative;overflow:hidden;border:1px solid #2a2a2a;background:#ddd}
.art svg{display:block;width:100%;height:100%}
.artlb{position:absolute;left:0;bottom:0;background:#111;color:#fff;font-size:7px;font-weight:bold;letter-spacing:.4px;padding:0 3px}
.hl{text-align:left;font-weight:bold;letter-spacing:-.2px}
.hero .hl{font-size:16.2px;line-height:.98;margin:2px 0 2px;min-height:32px}
.hero.lead .hl{font-size:20.4px;line-height:.98;min-height:40px}
.hl span{display:block;width:max-content;white-space:nowrap}
.chart{margin:0 0 1px;border-top:1px solid #ded6bf;border-bottom:1px solid #ded6bf;padding:1px 0}
.ct{font-size:6.8px;letter-spacing:.3px;font-weight:bold;color:#444}
.cr{display:flex;align-items:center;gap:3px;height:6.4px}
.cl{font-size:7px;width:36px;font-weight:bold}
.cb{height:5px;display:block}
.crow{display:flex;gap:3px;font-size:7.4px;font-weight:bold;margin-top:1px}
.k1{background:#a5202b;color:#fff;padding:0 3px}
.k2{background:#141b33;color:#fff;padding:0 3px}
.cnote{font-size:7.6px;line-height:1.12;color:#333}
.hb{font-size:10px;line-height:1.05;margin-bottom:2px;max-height:34px;overflow:hidden}
.why{font-size:8.6px;line-height:1.08;background:#f0e9d6;padding:1px 3px;border-left:2px solid #a5202b;margin-bottom:2px;max-height:23px;overflow:hidden}
.badge{font-size:6.6px;font-weight:bold;letter-spacing:.3px;padding:0 3px;color:#fff;white-space:nowrap;vertical-align:1px}
.bconfirmed{background:#0b6b5d}.bofficial{background:#1b3d8f}.breported{background:#7a2f8f}.bclaim{background:#a5202b}.bvoting{background:#b06a00}
.hero.lead .src{font-size:6.2px;line-height:1.0}
.src{font-size:6.6px;line-height:1.1;color:#3a3a3a;margin-top:auto}
.rstrip{display:flex;align-items:center;gap:3px;margin-top:2px;border-top:1px solid #111;border-bottom:1px solid #111;padding:0;font-size:7.8px}
.rstrip b{font-size:7px;letter-spacing:.4px}
.pill{border:1px solid #888;padding:0 2px;font-size:7px;font-weight:bold;white-space:nowrap}
.utc{display:flex;justify-content:space-between;font-size:8.2px;font-weight:bold;background:#ece3cd;padding:1px 5px;margin-top:1px}
.utc i{font-style:normal;color:#a5202b}
.grid{display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:1fr 1fr;gap:4px;margin-top:2px;height:${K.gridRow * 2 + 4}px}
.gc{background:#fffdf7;border:1px solid #cfc6ae;padding:2px 3px 2px;display:flex;flex-direction:column;overflow:hidden}
.gcity{font-size:7.6px;line-height:1.0;font-weight:bold;letter-spacing:.3px;margin-bottom:1px;white-space:nowrap;overflow:hidden}
.gc .hl{font-size:16px;line-height:.98;letter-spacing:-.5px;margin:2px 0 1px;min-height:31px}
.gb{font-size:10px;line-height:1.05;max-height:21px;overflow:hidden;margin-bottom:1px}
.dhead{font-size:8.8px;font-weight:bold;letter-spacing:.4px;margin:1px 0 1px;border-bottom:2px solid #111;padding-bottom:1px}
.dcols{display:flex;gap:14px}
.dcol{flex:1}
.ditem{font-size:10.2px;line-height:${K.digH}px;height:${K.digH}px;color:#111;border-bottom:1px dotted #cdc4ac;white-space:nowrap;overflow:hidden}
.dn{font-weight:bold;font-size:11.2px}
.ds{color:#444}
.bottom{display:flex;gap:7px;margin-top:1px}
.mapw{flex:1}
.mapt{font-size:8px;font-weight:bold;letter-spacing:.4px;margin-bottom:1px}
.mapbox{height:${K.mapH}px;border:1px solid #8d9a7c;overflow:hidden}
.mapbox svg{display:block;width:100%;height:100%}
.dcheck{flex:0 0 400px;border:1px solid #111;padding:2px 5px;font-size:7.4px;line-height:1.14}
.dcheck h3{font-size:8.4px;letter-spacing:.4px;margin-bottom:1px}
.leg span{font-size:7px;margin-right:4px}
.excl{margin-top:2px;border-top:1px solid #111;padding-top:1px}
.excl .eh{font-size:9.4px;font-weight:bold;letter-spacing:.3px;color:#a5202b;margin-bottom:1px}
.excl ul{list-style:none}
.excl li{font-size:9.2px;line-height:1.16;padding-left:9px;text-indent:-9px;white-space:nowrap;overflow:hidden}
.excl li:before{content:"\u2022 ";color:#a5202b;font-weight:bold}
.foot{margin-top:1px;border-top:2px solid #111;padding-top:1px;font-size:7.6px;font-weight:bold;letter-spacing:.3px;display:flex;justify-content:space-between}
</style></head><body>
<div class="top"><span>THE WORLD IN ONE DAY \u2014 SUNDAY BROADSHEET</span><span>${TOTAL} DATED STORIES \u00b7 10 REGIONS \u00b7 14 SCENES \u00b7 ALL FROM SUNDAY 29 NOVEMBER 2026</span></div>
<div class="date">Sunday 29 November 2026</div>
<div class="deck">Spain votes in a snap election \u2014 Taiwan\u2019s final count keeps Taipei blue, doubles DPP map \u2014 Iran claims two tankers mined off Hormuz</div>
<div class="nums">${nums.map(([n, l]) => `<div class="ncell"><div class="nn">${n}</div><div class="nl">${l}</div></div>`).join('')}</div>
<div class="hrow">${HEROES.map(heroCard).join('')}</div>
<div class="rstrip"><b>COUNTED FROM THIS PAGE</b>${REGIONS.map(r => `<span class="pill" style="color:${RCOLOR[r]}">${r} ${rc[r]}</span>`).join('')}</div>
<div class="utc"><span>SUNDAY IN UTC: ${utc.join(' \u00b7 ')}</span><span><i>STILL TO COME:</i> Spain, Davis Cup, Qatar GP</span></div>
<div class="grid">${GRID.map(gridCard).join('')}</div>
<div class="dhead">THE DAY IN BRIEF \u2014 25 MORE STORIES, 15\u201339 (region-coloured number; no per-line badge)</div>
<div class="dcols"><div class="dcol">${d1.map(dItem).join('')}</div><div class="dcol">${d2.map(dItem).join('')}</div></div>
<div class="bottom">
 <div class="mapw"><div class="mapt">WHERE IT HAPPENED \u2014 15 pins, stories 1-14 + Crete</div><div class="mapbox">${worldMap()}</div></div>
 <div class="dcheck"><h3>DATE CHECK \u2014 WHAT THIS PAGE IS</h3>
  <div class="leg"><span><b>CONFIRMED</b> = official count</span><span><b>OFFICIAL</b> = authority\u2019s word</span><span><b>REPORTED</b> = named outlet</span><span><b>CLAIM</b> = one side, unverified</span><span><b>VOTING</b> = polls still open</span></div>
  <div>Still to come: Spain\u2019s result, the Davis Cup final, the Qatar Grand Prix. Spain\u2019s and Switzerland\u2019s votes were still open when this page was drawn.</div>
  <div class="excl"><div class="eh">NOT TODAY \u2014 NOT SUNDAY NEWS:</div><ul>
   <li>Hormuz blasts, Thu 26 Nov \u2014 today\u2019s story is a NEW mine claim</li>
   <li>Russia\u2019s 1,246-drone claim \u2014 earlier week, not this barrage</li>
   <li>Macy\u2019s parade \u2014 Thursday 26 Nov</li>
   <li>COP31 \u2014 opened 22 Nov, not Sunday</li>
   <li>Kuwait \u2014 Thursday 26 Nov</li>
   <li>Brentford 4\u20130 Man Utd \u2014 played Sat 28 Nov</li>
   <li>Honduras bus crash \u2014 Sat 28 Nov</li>
  </ul></div>
 </div>
</div>
<div class="foot"><span>${footer}</span><span>LEGEND: CONFIRMED / OFFICIAL / REPORTED / CLAIM / VOTING</span></div>
</body></html>`;
}
