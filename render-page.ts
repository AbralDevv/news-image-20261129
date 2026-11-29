import { STORIES, REGIONS, RCOL, PINS, regionCounts, badgeCounts, heroes, grid, digest, pictured } from './stories.ts';
import { SCENES } from './scenes.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const svg = (id: string) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${SCENES[id]('a')}</svg>`;
const chip = (b: string) => `<span class="badge bg-${b}">${b}</span>`;
const CC = ['#8c1d2b', '#c0392b', '#e0a13a', '#9a8f74'];

function chart(c: { rows: [string, number][]; note: string }) {
  if (c.rows.length > 3) {
    const tot = c.rows.reduce((a, r) => a + r[1], 0);
    return `<div class="chart"><div class="sbar">${c.rows.map((r, i) =>
      `<i style="width:${(r[1] / tot * 100).toFixed(2)}%;background:${CC[i % 4]}"></i>`).join('')}</div>` +
      `<div class="sleg">${c.rows.map((r, i) => `<span><u style="background:${CC[i % 4]}"></u>${esc(r[0])} ${r[1]}</span>`).join('')}</div>` +
      `<div class="cnote">${esc(c.note)}</div></div>`;
  }
  const max = Math.max(...c.rows.map(r => r[1]));
  return `<div class="chart">${c.rows.map(([k, v]) =>
    `<div class="crow"><i>${esc(k)}</i><u style="width:${(v / max) * 100}%"></u><em>${v}</em></div>`).join('')}<div class="cnote">${esc(c.note)}</div></div>`;
}

const heroCard = (s: any) => `<div class="hc"><div class="art">${svg(s.scene)}<span class="artlab">${esc(s.art)}</span></div>` +
  `<div class="hl">${esc(s.hl)}</div><div class="body">${esc(s.body)}</div>` +
  `<div class="why"><b>WHY IT MATTERS </b>${esc(s.why)}</div>` + (s.chart ? chart(s.chart) : '') +
  `<div class="foot">${chip(s.badge)}<span class="src">${esc(s.source)}</span></div></div>`;

const gridCard = (s: any) => `<div class="gc"><div class="art">${svg(s.scene)}<span class="artlab">${esc(s.art)}</span></div>` +
  `<div class="hl">${esc(s.hl)}</div><div class="body">${esc(s.body)}</div>` +
  `<div class="foot">${chip(s.badge)}<span class="src">${esc(s.source)}</span></div></div>`;

const dItem = (s: any) => `<div class="ditem"><span class="dn" style="color:${RCOL[s.region]}">${s.n}</span> <b>${esc(s.city)}</b> ${esc(s.short!)} <span class="ds">— ${esc(s.source)}</span></div>`;

// ---------- map ----------
const MW = 996, MH = 131;
const X = (lon: number) => ((lon + 180) / 360) * MW;
const Y = (lat: number) => ((90 - lat) / 180) * MH;
const LAND: [number, number, number, number][] = [
  [-180, -60, 180, -90], [-168, 72, -52, 15], [-52, 83, -20, 60], [-82, 12, -35, -55],
  [-18, 37, 51, -35], [-10, 71, 40, 36], [-8, 59, 2, 50], [-24, 66, -13, 63],
  [-11, 58, -5, 51], [130, 34, 142, 31], [128, 45, 146, 33], [95, 6, 141, -10],
  [166, -34, 179, -47], [43, -12, 50, -25], [35, 33, 60, 13], [-6, 36, 36, 30],
  [-98, 30, -78, 15], [-120, 60, -75, 30], [26, 78, 180, 8], [68, 32, 90, 7],
];
const OFF: Record<number, [number, number]> = { 1: [-20, -16], 12: [-23, -22], 14: [-10, -9], 7: [-10, -19], 8: [-5, -15], 4: [12, -17], 15: [-11, 2] };
const mapSvg = () => {
  const land = LAND.map(([a, b, c, d]) => {
    const x = X(Math.min(a, c)), y = Y(Math.max(b, d));
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(X(Math.max(a, c)) - x).toFixed(1)}" height="${(Y(Math.min(b, d)) - y).toFixed(1)}" fill="#a8996a"/>`;
  }).join('');
  const pins = PINS.map(([n, name, lat, lon]) => {
    const x = X(lon), y = Y(lat);
    const [dx, dy] = OFF[n] || [0, 0];
    const cx = x + dx, cy = y + dy;
    const lead = (dx || dy) ? `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#7a1f1f" stroke-width="1"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.7" fill="#7a1f1f"/>` : '';
    return `${lead}<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.6" fill="#8c1d2b" stroke="#fff" stroke-width="1.2"/>` +
      `<text x="${cx.toFixed(1)}" y="${(cy + 3).toFixed(1)}" font-size="8.6" font-weight="700" fill="#fff" text-anchor="middle" font-family="Noto Serif,serif">${n}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${MW} ${MH}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect width="${MW}" height="${MH}" fill="#efe9d8"/>${land}` +
    `<rect x="0.5" y="0.5" width="${MW - 1}" height="${MH - 1}" fill="none" stroke="#8c7f5a"/>${pins}` +
    `<text x="6" y="11" font-size="9" font-weight="700" fill="#6d5f3a" font-family="Noto Serif,serif">WHERE IT HAPPENED · 15 PINS — STORIES 1–14 + CRETE</text></svg>`;
};

const UTC = ['02:06 LA M5.0', '03:00 Taiwan count', '08:00 Spain polls open', '14:00 Davis Cup', '15:47 Cygnus', '19:00 Spain polls close'];

export const pageHtml = (): string => {
  const b = badgeCounts();
  const rc = regionCounts();
  const total = STORIES.length;
  const footer = `${total} STORIES · ${b.CONFIRMED} CONFIRMED · ${b.OFFICIAL} OFFICIAL · ${b.REPORTED} REPORTED · ${b.CLAIM} CLAIM · ${b.VOTING} VOTING · ${pictured().length} PICTURED + ${digest().length} IN BRIEF · ${PINS.length} MAP PINS · ${REGIONS.length} REGIONS`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>The World in One Day — Sunday 29 November 2026</title><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1024px;overflow:hidden;background:#f6f1e4;color:#1a1a1a;font-family:'Noto Serif',serif}
.page{padding:3px 14px 0}
.top{display:flex;justify-content:space-between;font-size:8.4px;letter-spacing:.5px;text-transform:uppercase;color:#2b2b2b;border-bottom:1.3px solid #1a1a1a;padding-bottom:1px}
.date{font-size:52px;line-height:.93;font-weight:700;letter-spacing:-.7px}
.deck{font-size:11px;line-height:1.04;font-style:italic;color:#8c1d2b;white-space:nowrap}
.strip{display:flex;height:32px;background:#141b33;color:#fff;margin-top:2px}
.stat{flex:1;display:flex;align-items:center;gap:6px;padding:0 8px;border-right:1px solid #3a4568}
.stat:last-child{border:0}
.stat b{font-size:17.6px;font-weight:700;line-height:1;letter-spacing:-.5px;white-space:nowrap}
.stat span{font-size:8.3px;line-height:1.08;color:#e4e8f4}
.heroes{display:flex;gap:8px;margin-top:1px}
.hc{width:calc((100% - 24px)/4);display:flex;flex-direction:column;border-top:2.4px solid #1a1a1a;padding-top:2px}
.art{position:relative;height:128px;overflow:hidden;background:#ddd}
.art svg{display:block;width:100%;height:100%}
.artlab{position:absolute;left:3px;bottom:3px;background:rgba(10,10,10,.82);color:#fff;font-size:7.2px;font-weight:700;letter-spacing:.45px;padding:1px 3.4px}
.hl{font-size:18.4px;line-height:1.02;font-weight:700;letter-spacing:-.2px;margin-top:2px;font-family:'Noto Serif Condensed','Noto Serif',serif}
.body{font-size:10px;line-height:1.04;margin-top:1.5px}
.why{font-size:9px;line-height:1.02;margin-top:1.5px;padding-left:4px;border-left:2.2px solid #8c1d2b}
.why b{font-size:7.4px;letter-spacing:.3px}
.chart{margin-top:1.5px;border-top:1px solid #cfc6ae;padding-top:1.5px}
.sbar{display:flex;height:8px;border:1px solid #3a3a3a}
.sbar i{display:block;height:100%}
.sleg{display:flex;flex-wrap:nowrap;gap:0 5px;margin-top:1px;overflow:hidden}
.sleg span{font-size:7.2px;font-weight:700;white-space:nowrap}
.sleg u{display:inline-block;width:4.6px;height:4.6px;margin-right:1.6px;vertical-align:middle}
.crow{display:flex;align-items:center;gap:3px;height:8px}
.crow i{font-style:normal;font-size:8px;width:46px;text-align:right;font-weight:700}
.crow u{display:block;height:4.4px;background:#8c1d2b;text-decoration:none}
.crow em{font-size:7.6px;font-style:normal;font-weight:700}
.cnote{font-size:7px;letter-spacing:.2px;color:#3f3f3f;margin-top:.5px;white-space:nowrap}
.foot{display:flex;gap:4px;align-items:flex-start;margin-top:auto;padding-top:1.5px;border-top:1px solid #cfc6ae}
.badge{font-size:6.9px;font-weight:700;letter-spacing:.3px;padding:.5px 3px;color:#fff;background:#333;white-space:nowrap}
.bg-CONFIRMED{background:#0d6b58}.bg-OFFICIAL{background:#1d3f8c}.bg-REPORTED{background:#7a5230}.bg-CLAIM{background:#a8442a}.bg-VOTING{background:#8c1d2b}
.src{font-size:7.6px;line-height:1.02;color:#383838}
.strip2{display:flex;gap:6px;align-items:center;margin-top:1.5px;border-top:1.2px solid #1a1a1a;border-bottom:1.2px solid #1a1a1a;padding:1px 0}
.s2t{font-size:7.4px;font-weight:700;letter-spacing:.35px;color:#555;margin-right:2px}
.pill{font-size:8.6px;font-weight:700;white-space:nowrap}
.utc{display:flex;justify-content:space-between;align-items:center;font-size:8.5px;padding:0.5px 0;border-bottom:1px solid #cfc6ae}
.grid{display:flex;flex-wrap:wrap;gap:2px 5px;margin-top:0px}
.gc{width:calc((100% - 20px)/5);display:flex;flex-direction:column;border-top:2px solid #1a1a1a;padding-top:1px}
.gc .art{height:48px}
.gc .hl{font-size:16px;line-height:1.02;letter-spacing:-.3px;margin-top:0.5px}
.gc .body{font-size:10px;line-height:11.9px;height:36px;max-height:36px;overflow:hidden;margin-top:1px}
.dhead{font-size:10.6px;font-weight:700;letter-spacing:.4px;margin-top:0.5px;border-top:2.4px solid #1a1a1a;border-bottom:1.2px solid #1a1a1a;padding:.6px 0}
.dcols{column-count:2;column-gap:18px;column-rule:1px solid #d8cfb8}
.ditem{font-family:'Noto Serif Condensed','Noto Serif',serif;font-size:10px;line-height:1;white-space:nowrap;overflow:hidden;height:10.7px;color:#111}
.ditem b{font-weight:700;color:#111}
.dn{font-weight:700;font-size:11px;line-height:10px}
.ds{color:#444;font-size:9.4px}
.map{margin-top:1px;border-top:1.4px solid #1a1a1a;padding-top:2px}
.map svg{display:block;width:100%;height:${MH}px}
.dc{font-size:8px;line-height:1.0;margin-top:1px;border-top:1px solid #1a1a1a;padding-top:1.5px;column-count:2;column-gap:20px;text-align:left}
.footer{font-size:8.6px;font-weight:700;letter-spacing:.3px;margin-top:1px;border-top:2.4px solid #1a1a1a;padding-top:1px}
</style></head><body><div class="page">
<div class="top"><span>THE WORLD IN ONE DAY — SUNDAY BROADSHEET</span><span>${total} DATED STORIES · ${REGIONS.length} REGIONS · ${pictured().length} SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</span></div>
<div class="date">Sunday 29 November 2026</div>
<div class="deck">Spain votes in a snap election - Taiwan's final count keeps Taipei blue, doubles DPP map - Iran claims two tankers mined off Hormuz</div>
<div class="strip">
<div class="stat"><b>38.7M</b><span>Spanish voters eligible<br>for today's snap election</span></div>
<div class="stat"><b>162</b><span>drones in Ukraine's night<br>barrage; 141 downed</span></div>
<div class="stat"><b>176</b><span>seats for a majority in<br>Spain's 350-seat Congress</span></div>
<div class="stat"><b>M6.7</b><span>off Kamchatka — 13:15 UTC Sat,<br>01:15 Sun local; 188 km deep</span></div>
</div>
<div class="heroes">${heroes().map(heroCard).join('')}</div>
<div class="strip2"><span class="s2t">COUNTED FROM THIS PAGE</span>${rc.map(([r, c]) => `<span class="pill" style="color:${RCOL[r]}">${esc(r)} ${c}</span>`).join('')}<span class="s2t" style="margin-left:auto;margin-right:0">TOTAL ${rc.reduce((a, x) => a + x[1], 0)}</span></div>
<div class="utc"><span><b>SUNDAY IN UTC:</b> ${UTC.join(' · ')}</span><span><b>STILL TO COME:</b> Spain's result · Davis Cup · Qatar GP</span></div>
<div class="grid">${grid().map(gridCard).join('')}</div>
<div class="dhead">THE DAY IN BRIEF — ${digest().length} MORE STORIES, 15–39 (region-coloured number; no per-line badge)</div>
<div class="dcols">${digest().map(dItem).join('')}</div>
<div class="map">${mapSvg()}</div>
<div class="dc">
<div><b>DATE CHECK:</b> Everything here is dated Sunday 29 November 2026 as reported that day. Four levels: <b>CONFIRMED</b> = official count or several outlets; <b>OFFICIAL</b> = an authority's word; <b>REPORTED</b> = named outlet or witnesses; <b>CLAIM</b> = one side's word, unverified. <b>VOTING</b> = polls still open.</div>
<div><b>NOT TODAY (consensus traps):</b> Hormuz blasts Thu 26 Nov — today is a NEW mine claim; Russia's 1,246-drone claim; Macy's parade (Thu); COP31 (22 Nov); Kuwait (Thu). <b>Still to come:</b> Spain's result, the Davis Cup final, the Qatar GP. <b>VOTING:</b> Spain's and Switzerland's votes were still open. <b>Kamchatka:</b> 13:15 UTC Saturday = 01:15 Sunday local.</div>
</div>
<div class="footer">${footer}</div>
</div></body></html>`;
};
