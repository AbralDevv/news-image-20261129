import { HEROES, GRID, DIGEST, PINS, REGION_COLOR, BADGE_COLOR, counts, UTC_STRIP, type Region } from './stories.ts';
import { scene } from './scenes.ts';
import { worldMap, mapPins } from './map.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const badge = (b: string) => `<span class="bg" style="background:${(BADGE_COLOR as any)[b]}">${b}</span>`;

function chart(kind: 'spain' | 'taiwan'): string {
  const rows = kind === 'spain'
    ? [['PP', 31.5, '#1f4e8c'], ['PSOE', 29, '#a3182b'], ['Vox', 18, '#0f5c3a'], ['Others', 21.5, '#8a8158']]
    : [['KMT', 11, '#1f4e8c'], ['DPP', 10, '#0f5c3a'], ['IND', 1, '#8a8158']];
  const max = Math.max(...rows.map(r => r[1] as number));
  const note = kind === 'spain' ? '350-SEAT CONGRESS · 176 FOR A MAJORITY' : '22 LOCAL POSTS';
  return `<div class="chart">${rows.map(([l, v, c]) => `<div class="cr"><span class="cl">${l}</span><span class="cbar"><i style="width:${((v as number) / max * 100).toFixed(1)}%;background:${c}"></i></span><span class="cv">${kind === 'spain' ? v + '%' : v}</span></div>`).join('')}<div class="cnote">${note}</div></div>`;
}

const heroCard = (h: typeof HEROES[0]) => `<div class="hero" style="border-top:3px solid ${REGION_COLOR[h.region]}">
  <div class="art">${scene[h.scene]()}<span class="alab">${esc(h.label)}</span><span class="num">${h.n}</span></div>
  <div class="hl">${esc(h.headline)}</div>
  ${h.chart ? chart(h.chart) : ''}
  <div class="bd">${esc(h.body)}</div>
  <div class="why"><b>WHY IT MATTERS</b> ${esc(h.why)}</div>
  <div class="hfoot">${badge(h.badge)}<span class="src">${esc(h.source)}</span></div>
</div>`;

const gridCard = (g: typeof GRID[0]) => `<div class="gcard" style="border-top:2.5px solid ${REGION_COLOR[g.region]}">
  <div class="gart">${scene[g.scene]()}<span class="alab s">${esc(g.label)}</span><span class="num s">${g.n}</span></div>
  <div class="ghl">${esc(g.headline)}</div>
  <div class="gbd">${esc(g.body)}</div>
  <div class="gfoot">${badge(g.badge)}<span class="gsrc">${esc(g.source)}</span></div>
</div>`;

export function buildPage(): string {
  const c = counts();
  const regionOrder: Region[] = ['EUROPE','E. EUROPE','MIDDLE EAST','S. ASIA','E. ASIA','SE ASIA','OCEANIA','N. AMERICA','LATAM','CAUCASUS'];
  const pills = regionOrder.map(r => `<span class="pill"><b style="color:${REGION_COLOR[r]}">${r}</b> <i>${c.regions[r] || 0}</i></span>`).join('');
  const LEFT = DIGEST.slice(0, 13), RIGHT = DIGEST.slice(13);
  const ditem = (d: typeof DIGEST[0]) => `<div class="ditem"><span class="dn" style="color:${REGION_COLOR[d.region]}">${d.n}</span><span class="dc">${esc(d.city)}</span> ${esc(d.text)} <span class="ds">${esc(d.source)}</span></div>`;
  const MAPW = 600, MAPH = 132;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1024px;height:1024px;overflow:hidden;background:#efe9d8;font-family:'Noto Serif',Georgia,serif;color:#111111}
  .page{width:1024px;padding:6px 14px 0}
  .topbar{display:flex;justify-content:space-between;font-size:8.6px;letter-spacing:.5px;color:#3a3128;border-bottom:2px solid #141b33;padding-bottom:2px}
  .topbar b{font-weight:700}
  .date{font-size:42px;line-height:1.0;font-weight:700;letter-spacing:-.5px;padding:1px 0 0;color:#0d0d0d}
  .deck{font-style:italic;font-size:12.2px;line-height:1.18;color:#a3182b;padding:2px 0 3px;border-bottom:1px solid #b9ae8c}
  .nums{display:flex;background:#141b33;color:#fff;margin:3px 0 0;height:34px}
  .nc{flex:1;display:flex;align-items:center;gap:6px;padding:0 8px;border-right:1px solid #37406a}
  .nc:last-child{border-right:none}
  .nv{font-size:25px;font-weight:700;line-height:1;letter-spacing:-.5px;white-space:nowrap}
  .nl{font-size:8.4px;line-height:1.1;color:#dfe3ee}
  .heroes{display:flex;gap:7px;margin-top:3px}
  .hero{flex:1;background:#fdf8ea;border:1px solid #cfc5a6;border-top-width:3px;padding:0 0 2px;display:flex;flex-direction:column}
  .art{position:relative;height:66px;overflow:hidden}
  .art svg{display:block}
  .alab{position:absolute;left:4px;bottom:4px;background:#141b33;color:#fff;font-size:8px;font-weight:700;letter-spacing:.6px;padding:1.5px 4px}
  .alab.s{font-size:7.4px;padding:1px 3px}
  .num{position:absolute;right:4px;top:4px;width:17px;height:17px;border-radius:9px;background:#fdf8ea;color:#141b33;font-size:11px;font-weight:700;text-align:center;line-height:17px}
  .num.s{width:14px;height:14px;font-size:9px;line-height:14px}
  .hl{font-size:18.4px;line-height:1.0;font-weight:700;padding:2px 6px 0;letter-spacing:-.2px}
  .bd{font-size:10px;line-height:1.08;padding:2px 6px 0;color:#1a1a1a}
  .why{font-size:8.8px;line-height:1.04;padding:2px 6px 0;color:#2a1a1a;font-style:italic}
  .why b{font-style:normal;font-size:8.2px;letter-spacing:.4px;color:#a3182b}
  .hfoot{margin-top:auto;display:flex;align-items:center;gap:4px;padding:2px 6px 0;flex-wrap:wrap}
  .src{font-size:7.6px;line-height:1.1;color:#4a4238}
  .bg{font-size:7px;font-weight:700;letter-spacing:.4px;color:#fff;padding:1.5px 3.5px;white-space:nowrap}
  .chart{padding:3px 6px 0}
  .cr{display:flex;align-items:center;gap:3px;height:6.4px}
  .cl{font-size:7.4px;width:20px;color:#222;font-weight:700}
  .cbar{flex:1;height:6px;background:#e4dcc4;display:block}
  .cbar i{display:block;height:6px}
  .cv{font-size:7.4px;width:24px;text-align:right;font-weight:700}
  .cnote{font-size:6.6px;letter-spacing:.4px;color:#5a5348;padding-top:1px}
  .regions{display:flex;align-items:center;gap:5px;margin-top:2px;border-top:1px solid #141b33;border-bottom:1px solid #b9ae8c;padding:2px 0}
  .rtitle{font-size:7.8px;font-weight:700;letter-spacing:.7px;color:#141b33;white-space:nowrap}
  .pill{font-size:8.2px;white-space:nowrap;border:1px solid #cfc5a6;background:#fdf8ea;padding:0 3px;line-height:1.35}
  .pill b{font-weight:700}.pill i{font-style:normal;font-weight:700;color:#111}
  .utc{display:flex;align-items:center;gap:6px;font-size:8.3px;padding:2px 0;border-bottom:1px solid #b9ae8c;color:#1a1a1a}
  .utc b{letter-spacing:.6px;font-size:7.8px}
  .utc .sp{color:#a3182b;font-weight:700;white-space:nowrap;margin-left:auto}
  .grid{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:3px}
  .gcard{background:#fdf8ea;border:1px solid #cfc5a6;border-top-width:2.5px;padding:0 0 2px;display:flex;flex-direction:column}
  .gart{position:relative;height:34px;overflow:hidden}
  .ghl{font-size:16px;line-height:1.0;font-weight:700;padding:1px 4px 0;letter-spacing:-.35px}
  .gbd{font-size:9.2px;line-height:1.04;padding:1px 4px 0;color:#222}
  .gfoot{margin-top:auto;padding:2px 4px 0;display:flex;flex-direction:column;gap:1px}
  .gsrc{font-size:7px;line-height:1.05;color:#4a4238}
  .digest{margin-top:2px;border-top:2px solid #141b33}
  .dh{font-size:9.2px;font-weight:700;letter-spacing:.5px;padding:1px 0 1px;color:#141b33;border-bottom:1px solid #b9ae8c}
  .dcols{display:flex;gap:12px}
  .dcol{flex:1}
  .ditem{font-size:9.6px;line-height:0.94;padding:0 0;border-bottom:1px dotted #cdc3a4;color:#111111;white-space:nowrap;overflow:hidden;text-overflow:clip}
  .dn{font-weight:700;font-size:11px;margin-right:2px}
  .dc{font-weight:700;color:#111111}
  .ds{color:#444444;font-size:9px}
  .mapwrap{margin-top:2px;border-top:2px solid #141b33;padding-top:1px}
  .maplab{display:flex;justify-content:space-between;font-size:8.2px;font-weight:700;letter-spacing:.6px;color:#141b33;padding-bottom:1px}
  .maplab i{font-style:normal;font-weight:400;letter-spacing:0;color:#4a4238;font-size:7.6px}
  .mapsvg{position:relative}
  .mapsvg svg{display:block;width:100%}
  .datecheck{margin-top:2px;border-top:2px solid #141b33;padding-top:1px;font-size:8.2px;line-height:1.16;color:#1a1a1a}
  .datecheck b{letter-spacing:.5px}
  .lvl{font-weight:700}
  .foot{display:flex;justify-content:space-between;align-items:center;margin-top:2px;border-top:1px solid #141b33;padding-top:1px;font-size:8.2px;font-weight:700;letter-spacing:.4px;color:#141b33}
  </style></head><body><div class="page">
  <div class="topbar"><span><b>THE WORLD IN ONE DAY</b> — SUNDAY BROADSHEET</span><span>${c.total} DATED STORIES · ${Object.keys(c.regions).length} REGIONS · ${c.scenes} SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</span></div>
  <div class="date">Sunday 29 November 2026</div>
  <div class="deck">Spain votes in a snap election - Taiwan's final count keeps Taipei blue, doubles DPP map - Iran claims two tankers mined off Hormuz</div>
  <div class="nums">
    <div class="nc"><span class="nv">38.7M</span><span class="nl">Spanish voters<br>eligible today</span></div>
    <div class="nc"><span class="nv">162</span><span class="nl">drones counted in<br>Ukraine night barrage</span></div>
    <div class="nc"><span class="nv">176</span><span class="nl">seats for a majority<br>in Spain's 350-seat Congress</span></div>
    <div class="nc"><span class="nv">M6.7</span><span class="nl">quake off Kamchatka<br>(13:15 UTC Sat - 01:15 Sun local)</span></div>
  </div>
  <div class="heroes">${HEROES.map(heroCard).join('')}</div>
  <div class="regions"><span class="rtitle">COUNTED FROM THIS PAGE</span>${pills}</div>
  <div class="utc"><b>SUNDAY IN UTC</b>${UTC_STRIP.map(u => `<span>${u}</span>`).join('<span>·</span>')}<span class="sp">STILL TO COME: Spain, Davis Cup, Qatar GP</span></div>
  <div class="grid">${GRID.map(gridCard).join('')}</div>
  <div class="digest"><div class="dh">THE DAY IN BRIEF — ${DIGEST.length} MORE STORIES, 15–40 (region-coloured number; no per-line badge)</div>
    <div class="dcols"><div class="dcol">${LEFT.map(ditem).join('')}</div><div class="dcol">${RIGHT.map(ditem).join('')}</div></div></div>
  <div class="mapwrap"><div class="maplab"><span>WHERE IT HAPPENED</span><i>${PINS.length} pins - stories 1-14 + Crete</i></div>
    <div class="mapsvg"><svg viewBox="0 0 ${MAPW} ${MAPH}" width="996" height="${MAPH}" preserveAspectRatio="none"><rect width="${MAPW}" height="${MAPH}" fill="#efe9d8"/>${worldMap(MAPW, MAPH)}${mapPins(MAPW, MAPH, PINS)}</svg></div></div>
  <div class="datecheck"><b>DATE CHECK — </b>Legend: <span class="lvl">CONFIRMED</span> = official count / several outlets · <span class="lvl">OFFICIAL</span> = an authority's word · <span class="lvl">REPORTED</span> = named outlet / witnesses · <span class="lvl">CLAIM</span> = one side's word, unverified. <b>Still to come:</b> Spain's result, the Davis Cup final, the Qatar Grand Prix. <b>VOTING:</b> Spain's and Switzerland's votes were still open when this page was drawn. <b>Excluded as not Sunday news:</b> Hormuz blasts Thu 26 Nov (today's story is a NEW mine claim), Russia's 1,246-drone claim, Macy's parade Thu, COP31 22 Nov, Kuwait Thu.</div>
  <div class="foot"><span>${c.total} STORIES · ${c.badges.CONFIRMED || 0} CONFIRMED · ${c.badges.OFFICIAL || 0} OFFICIAL · ${c.badges.REPORTED || 0} REPORTED · ${c.badges.CLAIM || 0} CLAIM · ${c.badges.VOTING || 0} VOTING · ${c.pictured} PICTURED + ${c.digest} IN BRIEF · ${c.pins} MAP PINS · ${Object.keys(c.regions).length} REGIONS</span></div>
</div></body></html>`;
}
