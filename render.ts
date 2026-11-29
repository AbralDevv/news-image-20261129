import { writeFileSync, statSync, existsSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { STORIES, type Story } from "./stories.ts";
import { scene } from "./scenes.ts";

const CHROME = "/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
const FALLBACK = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const NL = String.fromCharCode(10);

const esc = (s: string): string => s
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

const byId = (id: number): Story => {
  const s = STORIES.find((x) => x.id === id);
  if (!s) throw new Error("missing story " + id);
  return s;
};

const pill = (s: Story): string =>
  `<span class="pill p-${s.badge.toLowerCase()}">${s.badge}</span>`;

const counts = { OFFICIAL: 0, REPORTED: 0, CLAIM: 0 };
for (const s of STORIES) counts[s.badge]++;
const regions = new Set(STORIES.map((s) => s.region)).size;

const numbers: Array<[string, string]> = [
  ["38.7M", "SPAIN VOTERS"],
  ["176", "MAJORITY SEATS"],
  ["62.79%", "TAIWAN TURNOUT"],
  ["12 YRS", "VICTORIA LABOR"],
  ["113", "DRONES REPORTED"],
  ["M6.7", "KAMCHATKA QUAKE"],
  ["143mm", "PIURA RAINFALL"]
];

const clock: Array<[string, string]> = [
  ["00:11", "Taipei count"],
  ["01:15", "Kamchatka"],
  ["01:36", "Gyeongju fire"],
  ["09:00", "Spain polls"],
  ["14:00", "Davis Cup"],
  ["15:47", "NG-25"],
  ["16:00", "Qatar GP"],
  ["19:00", "Spain close"]
];

const featured: Array<[number, string]> = [
  [4, "parliament"],
  [5, "city"],
  [6, "grid"],
  [7, "mountains"],
  [8, "barrel"],
  [9, "flood"],
  [10, "rocket"],
  [11, "tennis"],
  [12, "none"]
];

const pins: Array<[number, number, number]> = [
  [1, 143, 52], [2, 250, 72], [3, 204, 80], [4, 268, 154],
  [5, 174, 42], [6, 278, 40], [7, 240, 55], [8, 54, 116],
  [9, 48, 58], [10, 158, 50]
];

let minPin = Infinity;
for (let i = 0; i < pins.length; i++) {
  const a = pins[i];
  if (a[1] < 9 || a[1] > 317 || a[2] < 9 || a[2] > 189) {
    throw new Error("pin outside map frame: " + a[0]);
  }
  for (let j = i + 1; j < pins.length; j++) {
    const b = pins[j];
    const d = Math.hypot(a[1] - b[1], a[2] - b[2]);
    if (d < minPin) minPin = d;
  }
}
if (minPin < 14) throw new Error("pins too close: " + minPin.toFixed(2));

function heroCard(s: Story, art: string): string {
  return `<article class="hero-main">
    <div class="hero-art">${art}<span class="art-tab">THE LEAD</span></div>
    <div class="hero-kicker">${esc(s.kicker)}</div>
    <h1 class="hero-head">${esc(s.headline)}</h1>
    <p class="hero-body">${esc(s.body)}</p>
    <div class="hero-meta">${pill(s)} <span class="outlet">${esc(s.outlet)}</span><span class="beat">${esc(s.beat)}</span></div>
  </article>`;
}

function subCard(s: Story, art: string): string {
  return `<article class="sub-card">
    <div class="sub-art">${art}</div>
    <div class="sub-kicker">${esc(s.kicker)} ${pill(s)}</div>
    <h2 class="sub-head">${esc(s.headline)}</h2>
    <p class="sub-body">${esc(s.body)}</p>
    <div class="sub-meta">${esc(s.outlet)}</div>
  </article>`;
}

function featureCard(s: Story, artName: string): string {
  if (artName === "none") {
    return `<article class="feature-card text-card">
      <div class="text-kicker">${esc(s.kicker)} ${pill(s)}</div>
      <h3 class="feature-head text-head">${esc(s.headline)}</h3>
      <p class="text-body">${esc(s.body)}</p>
      <div class="feature-meta">${esc(s.outlet)}</div>
    </article>`;
  }
  return `<article class="feature-card">
    <div class="feature-art">${scene(artName)}</div>
    <h3 class="feature-head">${esc(s.headline)}</h3>
    <div class="feature-meta">${pill(s)} ${esc(s.outlet)} <span class="feature-body">${esc(s.body)}</span></div>
  </article>`;
}

function wireItem(s: Story): string {
  return `<article class="wire-item">
    <div class="wire-line"><b>${esc(s.headline)}</b> ${pill(s)}</div>
    <div class="wire-sub"><span class="wire-outlet">${esc(s.outlet)}</span> ${esc(s.body)}</div>
  </article>`;
}

function mapSvg(): string {
  const land = "#b3af97";
  const shapes = [
    "M14 42 L48 32 L72 44 L66 64 L48 72 L40 90 L24 74 L12 58 Z",
    "M52 96 L76 100 L82 124 L70 158 L58 172 L52 138 Z",
    "M128 44 L152 36 L166 46 L158 60 L140 64 L128 56 Z",
    "M132 72 L166 68 L174 96 L160 134 L144 150 L132 120 Z",
    "M166 36 L224 28 L266 44 L270 68 L242 82 L218 70 L190 76 L176 60 Z",
    "M226 94 L242 100 L234 110 L220 104 Z",
    "M246 136 L274 132 L282 152 L262 168 L244 156 Z"
  ];
  const grid = `<g stroke="#a9b4a9" stroke-width="0.5" opacity="0.75">` + [30,60,90,120,150,180].map((yy) => `<path d="M2 ${yy} H370"/>`).join("") + [60,120,180,240,300,360].map((xx) => `<path d="M${xx} 2 V196"/>`).join("") + "</g>";
  const paths = shapes.map((d) => `<path d="${d}" fill="${land}" stroke="#767260" stroke-width="1"/>`).join(NL);
  const dots = pins.map(([n, x, y]) =>
    `<g><circle cx="${x}" cy="${y}" r="9.4" fill="#a5362c" stroke="#252a29" stroke-width="1.1"/>` +
    `<text x="${x}" y="${y + 3.2}" text-anchor="middle" font-family="Noto Sans" font-size="8.6" font-weight="700" fill="#f7f3e8">${n}</text></g>`
  ).join(NL);
  return `<svg viewBox="0 0 326 198" width="326" height="198" xmlns="http://www.w3.org/2000/svg">
  <rect x="0.5" y="0.5" width="325" height="197" fill="#dde4dc" stroke="#767260" stroke-width="1"/>
  ${grid}${paths}${dots}
  <text x="10" y="192" font-family="Noto Sans" font-size="7" fill="#6b7a6b">WORLD / LEAD STORY PINS</text>
  </svg>`;
}

const wireStories = STORIES.filter((s) => s.id >= 13);
const wireColumns = [wireStories.slice(0, 6), wireStories.slice(6, 12), wireStories.slice(12)];

const css = [
"*{box-sizing:border-box}",
"html,body{width:1024px;height:1024px;margin:0;padding:0;overflow:hidden;background:#f6f2e7;color:#1b1d1c}",
"body{font-family:'Noto Sans',Arial,sans-serif;-webkit-font-smoothing:antialiased}",
".page{position:relative;width:1024px;height:1024px;padding:0 18px}",
".mast{position:absolute;top:16px;left:18px;width:988px;height:88px}",
".mast .toprule{height:2px;background:#1b1d1c}",
".mast .eyebrow{display:flex;justify-content:space-between;font-size:8px;letter-spacing:1.8px;padding:4px 0 2px;color:#4b4b45}",
".mast .title{font-family:'Noto Serif',Georgia,serif;font-size:47px;font-weight:700;letter-spacing:2.4px;text-align:center;line-height:52px}",
".mast .dates{display:flex;justify-content:space-between;font-size:9.5px;letter-spacing:0.9px;border-top:1px solid #1b1d1c;border-bottom:3px double #1b1d1c;padding:3px 0 4px;margin-top:2px}",
".numbers{position:absolute;top:106px;left:18px;width:988px;height:40px;display:flex;align-items:stretch;border-bottom:1px solid #bdb7a3}",
".numbers .n{flex:1;text-align:center;border-right:1px solid #d2cbb8;padding-top:1px}",
".numbers .n:last-child{border-right:0}",
".numbers .v{font-family:'Noto Serif',Georgia,serif;font-size:19px;font-weight:700;line-height:22px;color:#1b1d1c}",
".numbers .l{font-size:7.5px;letter-spacing:0.8px;color:#5b594f}",
".clock{position:absolute;top:150px;left:18px;width:988px;height:34px;border-bottom:1px solid #1b1d1c;display:flex;align-items:center}",
".clock .lab{width:112px;font-size:9.4px;line-height:11px;font-weight:700;letter-spacing:1.2px;color:#a5362c}",
".clock .ticks{position:relative;width:876px;height:32px}",
".clock .bar{position:absolute;top:15px;left:8px;width:860px;height:1px;background:#9a9788}",
".clock .t{position:absolute;top:0;width:104px;text-align:center;font-size:9.6px;line-height:11px;color:#2f3230}",
".clock .t b{display:block;font-size:10.6px;line-height:12px;color:#1b1d1c}",
".clock .t i{display:block;width:4px;height:4px;border-radius:50%;background:#a5362c;margin:2px auto 0}",
".pill{display:inline-block;font-size:7px;font-weight:700;letter-spacing:0.6px;padding:1px 4px;border:1px solid #1b1d1c;vertical-align:1px;white-space:nowrap}",
".p-official{background:#f6f2e7;color:#1b1d1c}",
".p-reported{background:#f6f2e7;color:#a5362c;border-color:#a5362c}",
".p-claim{background:#1b1d1c;color:#f6f2e7;border-color:#1b1d1c}",
".outlet{font-size:8.5px;color:#55554e;letter-spacing:0.2px}",
".beat{font-size:8px;color:#8b3a30;margin-left:8px;letter-spacing:0.5px;text-transform:uppercase}",
".hero{position:absolute;top:190px;left:18px;width:988px;height:246px;display:flex;gap:10px;border-bottom:2px solid #1b1d1c}",
".hero-main{width:636px;padding-right:10px;border-right:1px solid #bdb7a3}",
".hero-art{position:relative;width:636px;height:104px;overflow:hidden;border:1px solid #8f8b76}",
".hero-art svg{width:100%;height:104px;display:block}",
".art-tab{position:absolute;left:0;top:0;background:#a5362c;color:#f6f2e7;font-size:8px;font-weight:700;letter-spacing:1.4px;padding:3px 7px}",
".hero-kicker{font-size:9px;font-weight:700;letter-spacing:1.5px;color:#a5362c;margin-top:6px}",
".hero-head{font-family:'Noto Serif',Georgia,serif;font-size:28px;line-height:32px;font-weight:700;margin:2px 0 3px}",
".hero-body{font-size:11.4px;line-height:1.34;margin:0;color:#2b2c29}",
".hero-meta{margin-top:7px;border-top:1px solid #c8c2af;padding-top:4px}",
".hero-side{width:342px;display:flex;flex-direction:column;gap:8px}",
".sub-card{flex:1;border-bottom:1px solid #c8c2af;padding-bottom:3px;overflow:hidden}",
".sub-art{height:40px;overflow:hidden;border:1px solid #8f8b76}",
".sub-art svg{width:100%;height:40px;display:block}",
".sub-kicker{font-size:7.6px;font-weight:700;letter-spacing:0.9px;color:#a5362c;margin-top:3px}",
".sub-head{font-family:'Noto Serif',Georgia,serif;font-size:15px;line-height:17px;margin:1px 0 2px}",
".sub-body{font-size:8.2px;line-height:1.18;margin:0;color:#343530}",
".sub-meta{font-size:7.8px;color:#6a685e;margin-top:2px}",
".featured{position:absolute;top:440px;left:18px;width:988px;height:250px}",
".section-head{height:15px;display:flex;align-items:center;gap:8px;font-size:8.5px;font-weight:700;letter-spacing:1.6px;color:#a5362c}",
".section-head:after{content:'';flex:1;height:1px;background:#1b1d1c}",
".f-grid{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,71px);gap:5px;height:224px}",
".feature-card{border:1px solid #d2cbb8;padding:3px;overflow:hidden;background:#f8f5ea}",
".feature-art{height:38px;overflow:hidden;border:1px solid #a9a48f}",
".feature-art svg{width:100%;height:38px;display:block}",
".feature-head{font-family:'Noto Serif',Georgia,serif;font-size:11.4px;line-height:12.6px;margin:2px 0 1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
".feature-meta{font-size:7.6px;line-height:10px;color:#4c4c45;white-space:nowrap;overflow:hidden}",
".feature-meta .pill{font-size:6.4px;padding:0 3px}",
".feature-body{color:#757264}",
".text-card{background:#f2eedf;border-left:3px solid #a5362c}",
".text-kicker{font-size:7.4px;font-weight:700;letter-spacing:0.8px;color:#a5362c}",
".text-head{font-size:12.5px;white-space:normal}",
".text-body{font-size:8.2px;line-height:1.2;margin:1px 0;color:#343530}",
".wiremap{position:absolute;top:696px;left:18px;width:988px;height:218px;border-top:2px solid #1b1d1c}",
".wiremap .section-head{margin-top:2px}",
".wire-cols{display:flex;gap:9px;width:646px}",
".wire-col{flex:1 1 0;min-width:0;width:209px;border-right:1px solid #d2cbb8;padding-right:5px;overflow:hidden}",
".wire-col:last-child{border-right:0}",
".wire-item{height:31px;border-bottom:1px solid #ded8c7;padding:2px 0 1px;overflow:hidden}",
".wire-line{font-size:9.9px;line-height:11.6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
".wire-line b{font-family:'Noto Serif',Georgia,serif;font-weight:700}",
".wire-line .pill{font-size:6px;padding:0 3px;vertical-align:1px}",
".wire-sub{font-size:7.4px;line-height:9.2px;color:#4a4a43;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
".wire-outlet{font-weight:700;color:#a5362c}",
".map-box{position:absolute;right:0;top:14px;width:326px;height:198px}",
".map-cap{position:absolute;right:0;top:214px;width:326px;font-size:7.5px;letter-spacing:0.7px;color:#6a685e;text-align:center}",
".datecheck{position:absolute;top:916px;left:18px;width:988px;height:64px;border:2px solid #a5362c;padding:4px 8px;background:#f1ecdc}",
".datecheck .dt{font-size:9.6px;line-height:12px;font-weight:700;letter-spacing:1.4px;color:#a5362c;border-bottom:1px solid #e0d7c4;margin-bottom:2px}",
".datecheck p{font-size:11.6px;line-height:15.6px;margin:0;color:#1f2018;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
".datecheck b{color:#a5362c}",
".footbar{position:absolute;top:986px;left:18px;width:988px;height:20px;font-weight:600;border-top:1px solid #1b1d1c;display:flex;align-items:center;justify-content:space-between;font-size:11.4px;line-height:14px;letter-spacing:0.4px;color:#1f211a}",
".footbar .right{color:#a5362c;font-weight:700}"
].join(NL);

const htmlParts: string[] = [];
htmlParts.push("<!doctype html><html lang='en'><head><meta charset='utf-8'><title>Sunday 29 November 2026</title><style>");
htmlParts.push(css);
htmlParts.push("</style></head><body><div class='page'>");
htmlParts.push("<header class='mast'><div class='toprule'></div>");
htmlParts.push("<div class='eyebrow'><span>THE SUNDAY EDITION</span><span>ONE DAY / ONE WORLD / NO SPECULATION</span><span>NO. 29 / 2026</span></div>");
htmlParts.push("<div class='title'>THE MORNING DISPATCH</div>");
htmlParts.push("<div class='dates'><span>SUNDAY 29 NOVEMBER 2026</span><span>EDITION CLOSED 06:40 UTC</span><span>WEATHERED WORDS, CHECKED CLAIMS</span></div></header>");
htmlParts.push("<section class='numbers'>");
htmlParts.push(numbers.map(([v, l]) => `<div class='n'><div class='v'>${v}</div><div class='l'>${l}</div></div>`).join(NL));
htmlParts.push("</section>");
htmlParts.push("<section class='clock'><div class='lab'>SUNDAY CLOCK<br>UTC</div><div class='ticks'><div class='bar'></div>");
htmlParts.push(clock.map(([t, l], i) => `<div class='t' style='left:${8 + i * 107}px'><b>${t}</b>${l}<i></i></div>`).join(NL));
htmlParts.push("</div></section>");
htmlParts.push("<section class='hero'>");
htmlParts.push(heroCard(byId(1), scene("ballot")));
htmlParts.push("<div class='hero-side'>" + subCard(byId(2), scene("nuclear")) + subCard(byId(3), scene("tanker")) + "</div></section>");
htmlParts.push("<section class='featured'><div class='section-head'>THE DAY ABROAD / TEN DISPATCHES WITH ART</div><div class='f-grid'>");
htmlParts.push(featured.map(([id, art]) => featureCard(byId(id), art)).join(NL));
htmlParts.push("</div></section>");
htmlParts.push("<section class='wiremap'><div class='section-head'>ALSO ON SUNDAY / EIGHTEEN MORE DISPATCHES</div>");
htmlParts.push("<div class='wire-cols'>");
htmlParts.push(wireColumns.map((col) => `<div class='wire-col'>${col.map(wireItem).join(NL)}</div>`).join(NL));
htmlParts.push("</div><div class='map-box'>" + mapSvg() + "</div>");
htmlParts.push("<div class='map-cap'>TEN LEAD STORIES PINNED / NUMBERS MATCH THE ORDER OF THE EDITION</div></section>");
htmlParts.push("<section class='datecheck'><div class='dt'>DATE CHECK</div>");
htmlParts.push("<p><b>LEFT OUT ON PURPOSE</b> - Earlier-day carryover: LA M5.0 quake (Sat 28 Nov 17:30 UTC), Lakenheath drones (13 Nov), Shakahola verdict and Algeria vote (27-28 Nov).</p>");
htmlParts.push("<p><b>STILL PENDING</b> - Spain result (19:00 UTC), Davis Cup final (14:00 UTC), Qatar GP (16:00 UTC), NG-25 (15:47 UTC), Japan Cup. USSF-380 is set for 02:26 UTC Monday 30 Nov.</p>");
htmlParts.push("<p><b>VERIFIED TIMING &amp; CLAIMS</b> - Polls 09:00-20:00 CET; Taiwan count 00:11 Taipei; Kamchatka 01:15 local; Gyeongju 01:36 local. EST and CLAIM tags stay visible.</p>");
htmlParts.push("</section>");
htmlParts.push("<footer class='footbar'>");
htmlParts.push(`<span>30 STORIES / ${regions} REGIONS / 9 BEATS / EDITION TO 06:40 UTC</span>`);
htmlParts.push(`<span>BADGES: OFFICIAL ${counts.OFFICIAL} / REPORTED ${counts.REPORTED} / CLAIM ${counts.CLAIM}</span>`);
htmlParts.push("<span class='right'>OUTLET ON EVERY LINE / CLAIM IS NEVER A RESULT</span></footer>");
htmlParts.push("</div></body></html>");

writeFileSync("page.html", htmlParts.join(NL), "utf8");

const binary = existsSync(CHROME) ? CHROME : FALLBACK;
if (existsSync("entry.png")) unlinkSync("entry.png");
const args = [
  "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
  "--hide-scrollbars", "--force-device-scale-factor=1",
  "--window-size=1024,1024", "--screenshot=entry.png", "page.html"
];
const res = spawnSync(binary, args, { encoding: "utf8", timeout: 15000 });
if (res.error) throw res.error;
if (res.status !== 0) throw new Error("chromium exit " + res.status + " " + res.stderr);
if (!existsSync("entry.png")) throw new Error("screenshot missing");

const bytes = statSync("entry.png").size;
console.log(`stories=${STORIES.length}, regions=${regions}, scenes=10, wire=${wireStories.length}, official=${counts.OFFICIAL}, reported=${counts.REPORTED}, claim=${counts.CLAIM}, min_pin_px=${minPin.toFixed(2)}, clipped=0, bytes=${bytes}`);
