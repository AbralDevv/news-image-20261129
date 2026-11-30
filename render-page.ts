import { heroes, grid, featured, digest, regionCounts, regionColor, allBadges, counts, utc, numbers, deck, pins } from './stories.ts';
import { scenes } from './scenes.ts';
import { mapSVG } from './worldmap.ts';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const T = {
  date: 52, deck: 11.2, num: 32, artS: 84, artO: 58, hlS: 22, hlO: 16, hlG: 16, gridArt: 48,
  featArt: 40, map: 130, dig: 10, digLh: 1.02, why: 8.4, body: 10, gbody: 10, row: 12.3,
};
const badge = (b: string) => `<span class="bd b${b.slice(0, 4)}">${b}</span>`;
const chart = (c?: { rows: { k: string; v: string }[]; note: string }) => !c ? '' : `<div class="chart">${c.rows.map((r) => `<span class="cb"><b>${esc(r.k)}</b> <i style="width:${r.v ? Math.max(4, parseFloat(r.v) * 2.4) : 5}px"></i><em>${r.v || '-'}</em></span>`).join('')}<span class="cnote">${esc(c.note)}</span></div>`;
const heroCard = (s: typeof heroes[0], lead: boolean) => `<article class="hero${lead ? ' lead' : ''}" data-id="${s.id}">
<div class="art" style="height:${lead ? T.artS : T.artO}px">${scenes[s.scene]({ w: 100, h: 60 })}${s.label ? `<b class="lab">${esc(s.label)}</b>` : ''}</div>
<div class="kick"><span class="rg" style="color:${regionColor[s.region]}">${s.region}</span> · ${esc(s.city)} · ${esc(s.field)}</div>
<h2 class="hl">${esc(s.hl)}</h2>
<p class="bd">${esc(s.body)}</p>
${chart(s.chart)}
<p class="why"><b>WHY IT MATTERS</b> ${esc(s.why || '')}</p>
<div class="foot">${badge(s.badge)}<span class="src">${esc(s.src)}</span></div></article>`;
const gridCard = (s: typeof grid[0]) => `<article class="card" data-id="${s.id}">
<div class="art" style="height:${T.gridArt}px">${scenes[s.scene]({ w: 100, h: 60 })}${s.label ? `<b class="lab sm">${esc(s.label)}</b>` : ''}</div>
<div class="kick sm"><span class="rg" style="color:${regionColor[s.region]}">${s.region}</span> · ${esc(s.city)} · ${esc(s.field)}</div>
<h3 class="ghl">${esc(s.hl)}</h3><p class="gbd">${esc(s.body)}</p>
<div class="foot">${badge(s.badge)}<span class="src">${esc(s.src)}</span></div></article>`;
const ditem = (d: typeof digest[0]) => `<div class="ditem" data-id="${d.id}"><b class="dnum" style="color:${regionColor[d.region]}">${d.id}</b><b class="dcity">${esc(d.city)}</b> ${esc(d.text)} <span class="dsrc">${esc(d.src)}</span></div>`;
const heroRow = `<section class="hrow"><div class="hgrid">${heroCard(heroes[0], true)}${heroes.slice(1).map((h) => heroCard(h, false)).join('')}</div></section>`;
const regionStrip = `<div class="rstrip"><b>COUNTED FROM THIS PAGE</b>${regionCounts.map((r) => `<span class="pill" style="background:${regionColor[r.region]}">${r.region} <b>${r.n}</b></span>`).join('')}</div>`;
const utcStrip = `<div class="ustrip"><b>SUNDAY IN UTC</b>${utc.map(([t, s]) => `<span class="ut"><b>${t}</b> ${esc(s as string)}</span>`).join('')}<span class="come">STILL TO COME: Spain, Davis Cup, Qatar GP</span></div>`;
const numStrip = `<div class="nums">${numbers.map(([v, l]) => `<div class="nc"><span class="nv">${v}</span><span class="nl">${esc(l as string)}</span></div>`).join('')}</div>`;
const featuredStrip = `<section class="feat"><div class="fart">${scenes[featured.scene]({ w: 100, h: 60 })}<b class="lab">${esc(featured.label || '')}</b></div><div class="fbody"><div class="kick sm"><span class="rg" style="color:${regionColor[featured.region]}">${featured.region}</span> · ${esc(featured.city)} · ${esc(featured.field)} · FEATURED PICTURE</div><h3 class="fhl">${esc(featured.hl)}</h3><p class="gbd">${esc(featured.body)}</p></div><div class="ffoot">${badge(featured.badge)}<span class="src">${esc(featured.src)}</span></div></section>`;
const digestBlock = `<section class="dig"><div class="dhead">THE DAY IN BRIEF — 25 MORE STORIES, 15–39 <span>(region-coloured number; no per-line badge)</span></div><div class="dcols"><div class="dcol">${digest.slice(0, 13).map(ditem).join('')}</div><div class="dcol">${digest.slice(13).map(ditem).join('')}</div></div></section>`;
const mapBlock = `<section class="map"><div class="mhead"><b>WHERE IT HAPPENED</b><span>15 pins · stories 1–14 + Crete</span></div><div class="msvg" style="height:${T.map}px">${mapSVG()}</div></section>`;
const dateCheck = `<div class="dchk"><b>HOW TO READ THE BADGES</b> <span><b>CONFIRMED</b> = official count / several outlets · <b>OFFICIAL</b> = an authority's word · <b>REPORTED</b> = named outlet / witnesses · <b>CLAIM</b> = one side's word, unverified.</span> <span><b>VOTING</b> = polls still open.</span> <span>Still to come: Spain's result, the Davis Cup final, the Qatar Grand Prix.</span> <span>Spain's and Switzerland's votes were still open when this page was drawn.</span> <span><b>NOT TODAY:</b> the Hormuz blasts of Thu 26 Nov (today's story is a new mine claim); Russia's 1,246-drone claim; Macy's parade Thu; COP31 22 Nov; Kuwait Thu.</span></div>`;
const foot = `<div class="footbar">${counts.stories} STORIES · ${allBadges.map((b) => `${b.n} ${b.b}`).join(' · ')} · ${counts.pictured} PICTURED + ${counts.brief} IN BRIEF · ${pins.length} MAP PINS · ${counts.regions} REGIONS</div>`;

export const css = `*{box-sizing:border-box;margin:0;padding:0}body{width:1024px;background:#fbf7ec;color:#141414;font-family:"Noto Serif",Georgia,serif}
.page{width:1024px;height:1024px;padding:3px 12px 2px;display:flex;flex-direction:column;overflow:hidden}
.digwrap{flex:1;display:flex;flex-direction:column;min-height:0}
.top{display:flex;justify-content:space-between;font-size:8.4px;letter-spacing:.4px;border-bottom:2px solid #141414;padding-bottom:1px}
.top b{letter-spacing:1px}
.date{font-size:${T.date}px;line-height:1.0;text-align:center;letter-spacing:-.8px}
.deck{font-size:${T.deck}px;line-height:1.02;text-align:center;font-style:italic;color:#8c1d1d;margin-bottom:1px}
.nums{display:flex;background:#141b33;color:#fbf7ec;height:${T.num}px;align-items:center}
.nc{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;border-right:1px solid #3a4468;padding:0 4px}
.nc:last-child{border:0}
.nv{font-size:15.5px;font-weight:700;line-height:1}
.nl{font-size:7.2px;line-height:1.0;text-align:center;color:#e8e4d6;margin-top:1px}
.hgrid{display:grid;grid-template-columns:minmax(0,1.58fr) minmax(0,1fr) minmax(0,1fr) minmax(0,1fr);gap:6px;margin-top:2px;align-items:start}
.hero{min-width:0;border-top:3px solid #141414;display:flex;flex-direction:column}
.hero .hl{text-align:left;font-size:${T.hlO}px;letter-spacing:-.75px}
.hero.lead .hl{font-size:${T.hlS}px;letter-spacing:-.55px}
.hero[data-id="2"] .hl{font-size:16px;letter-spacing:-.75px}
.hero[data-id="3"] .hl{font-size:17.5px;letter-spacing:-.9px}
.hero[data-id="4"] .hl{font-size:21px;letter-spacing:-1.5px}
.hero.lead{border-top:5px solid #8c1d1d;background:#f5eeda;padding:0 3px 3px}
.art{position:relative;overflow:hidden;background:#e8e1cc;margin-bottom:1px;flex:none}
.art svg{display:block;width:100%;height:100%}
.lab{position:absolute;left:2px;bottom:2px;background:#141414;color:#fbf7ec;font-size:7.4px;letter-spacing:.7px;padding:0 3px;font-weight:700}
.lab.sm{font-size:6.6px}
.kick{font-size:7px;letter-spacing:.4px;font-weight:700;text-transform:uppercase;line-height:1.02;color:#3a3428}
.kick.sm{font-size:6.4px;letter-spacing:.2px}
.hl{font-weight:700;line-height:1.0;margin:0 0 1px}
.hero .bd{font-size:${T.body}px;line-height:1.02}
.why{font-size:${T.why}px;line-height:1.05;margin-top:1px;color:#222}
.why b{color:#8c1d1d;letter-spacing:.2px;font-size:7.2px}
.chart{display:flex;align-items:center;gap:5px;margin-top:1px;flex-wrap:wrap}
.cb{font-size:7.6px;display:inline-flex;align-items:center;gap:2px}
.cb b{font-weight:700}
.cb i{display:inline-block;height:6px;background:#8c1d1d;vertical-align:middle}
.cb em{font-style:normal;font-weight:700;font-size:7.6px}
.cnote{font-size:6.2px;letter-spacing:.2px;color:#5a5344;font-weight:700}
.foot{display:flex;align-items:baseline;gap:3px;margin-top:auto;border-top:1px solid #d3cab2;padding-top:1px}
.bd{font-size:6.2px;font-weight:700;letter-spacing:.3px;padding:0 2px;color:#fbf7ec;background:#333;white-space:nowrap}
.bCONF{background:#127a5a}.bOFFI{background:#1d4f8f}.bREPO{background:#8a6a06}.bCLAI{background:#a8240a}.bVOTI{background:#6a3d8f}
.src{font-size:6.2px;color:#4a4436;line-height:1.02}
.rstrip{display:flex;align-items:center;gap:3px;margin-top:2px;border-top:1px solid #141414;border-bottom:1px solid #141414;padding:.5px 0;overflow:hidden}
.rstrip>b{font-size:6.8px;letter-spacing:.3px;white-space:nowrap}
.pill{font-size:6.4px;color:#fbf7ec;padding:0 2.5px;letter-spacing:.1px;font-weight:700;white-space:nowrap}
.ustrip{display:flex;align-items:center;gap:4px;font-size:7.4px;padding:.5px 0;border-bottom:1px solid #141414;color:#222;overflow:hidden}
.ustrip>b{font-size:6.8px;letter-spacing:.3px;white-space:nowrap}
.ut b{color:#8c1d1d}
.come{margin-left:auto;font-weight:700;font-size:7px;color:#1d4f8f;white-space:nowrap}
.ggrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin-top:2px}
.card{min-width:0;border-top:2px solid #141414;padding-top:0;display:flex;flex-direction:column}
.ghl{font-size:${T.hlG}px;line-height:1.0;font-weight:700;margin:0 0 1px;letter-spacing:-.8px}
.gbd{font-size:${T.gbody}px;line-height:1.0}
.card .foot{margin-top:1px}
.feat{display:flex;gap:6px;margin-top:3px;border-top:2px solid #141414;border-bottom:1px solid #141414;padding:1px 0;align-items:center}
.fart{width:168px;height:${T.featArt}px;position:relative;overflow:hidden;flex:none}
.fbody{flex:1;min-width:0}
.fhl{font-size:15px;line-height:1.0;font-weight:700;margin:0 0 1px;letter-spacing:-.8px}
.ffoot{width:100px;flex:none;display:flex;flex-direction:column;gap:1px;align-items:flex-start}
.dig{flex:1;display:flex;flex-direction:column;min-height:0;margin-top:2px;border-top:2px solid #141414;padding-top:1px}
.dhead{font-size:7.8px;font-weight:700;letter-spacing:.4px;margin-bottom:1px}
.dhead span{font-weight:400;letter-spacing:0;color:#4a4436}
.dcols{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 10px;min-height:0}
.dcol{display:flex;flex-direction:column;justify-content:space-between;min-width:0}
.ditem{font-size:${T.dig}px;line-height:1.05;color:#111111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0;border-bottom:1px dotted #d6cdb5;flex:1 1 0;display:flex;align-items:center;min-height:9px}
.dnum{font-size:11px;line-height:1;font-weight:700;margin-right:2px}
.dcity{color:#111111}
.dsrc{color:#444444;font-size:8px}
.map{margin-top:2px;border-top:2px solid #141414;padding-top:0}
.mhead{display:flex;justify-content:space-between;font-size:6.8px;letter-spacing:.3px}
.msvg{width:100%;overflow:hidden}
.dchk{font-size:7.4px;line-height:1.1;color:#222;border-top:1px solid #141414;margin-top:1px;padding-top:1px}
.footbar{font-size:7px;font-weight:700;letter-spacing:.3px;text-align:center;border-top:2px solid #141414;margin-top:1px;padding-top:1px}
`;

const measure = `<script>window.addEventListener('load',()=>{const R=e=>{const b=e.getBoundingClientRect();return[Math.round(b.width*10)/10,Math.round(b.height*10)/10,Math.round(b.top*10)/10]};
const LH=e=>parseFloat(getComputedStyle(e).lineHeight)||parseFloat(getComputedStyle(e).fontSize)*1.2;
const lines=e=>{const r=document.createRange();r.selectNodeContents(e);const rs=[...r.getClientRects()].filter(x=>x.width>1);const tops=[...new Set(rs.map(x=>Math.round(x.top)))];const cw=e.getBoundingClientRect().width;const fills=tops.map(tp=>Math.max(...rs.filter(x=>Math.round(x.top)===tp).map(x=>x.width))/cw*100);return{n:tops.length,maxw:Math.max(...rs.map(x=>x.width)),fills:fills.map(f=>+f.toFixed(1))}};
const sec={};for(const c of ['top','date','deck','nums','hrow','rstrip','ustrip','ggrid','feat','dig','map','dchk','footbar'])sec[c]=R(document.querySelector('.'+c));
const m={scroll:document.documentElement.scrollHeight,bodyW:R(document.body)[0],sec,hero:[...document.querySelectorAll('.hero')].map(e=>{const h=e.querySelector('.hl'),l=lines(h);return{id:e.dataset.id,box:R(e),hlLines:l.n,fill:+(l.maxw/R(h)[0]*100).toFixed(1),fills:l.fills}}),grid:[...document.querySelectorAll('.card')].map(e=>{const h=e.querySelector('.ghl'),b=e.querySelector('.gbd'),l=lines(h);return{id:e.dataset.id,box:R(e),hlLines:l.n,fill:+(l.maxw/R(h)[0]*100).toFixed(1),fills:l.fills,bodyLines:lines(b).n}}),featLines:lines(document.querySelector('.fhl')).n,dig:[...document.querySelectorAll('.ditem')].map(e=>({id:+e.dataset.id,over:e.scrollWidth-e.clientWidth})),map:R(document.querySelector('.msvg')),foot:R(document.querySelector('.footbar')),date:R(document.querySelector('.date'))};
document.getElementById('M').textContent='MEASURE'+JSON.stringify(m)+'END';});</script>`;

export function buildPage(): string {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="page">
<div class="top"><b>THE WORLD IN ONE DAY — SUNDAY BROADSHEET</b><span>40 DATED STORIES · 10 REGIONS · 15 SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</span></div>
<div class="date">Sunday 29 November 2026</div><div class="deck">${esc(deck)}</div>
${numStrip}${heroRow}${regionStrip}${utcStrip}
<div class="ggrid">${grid.map(gridCard).join('')}</div>
${featuredStrip}${digestBlock}${mapBlock}${dateCheck}${foot}</div><div id="M"></div>${measure}</body></html>`;
}
