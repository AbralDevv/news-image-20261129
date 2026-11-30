import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { buildPage } from './render-page.ts';
const CH = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const dir = process.cwd();
const page = buildPage();
writeFileSync(dir + '/page.html', page);
for (const s of ['READ THIS FIRST', 'JUDGE']) console.log('meta "' + s + '" count = ' + (page.split(s).length - 1));
const common = ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--disable-lcd-text', '--window-size=1024,1024'];
execFileSync(CH, [...common, '--screenshot=' + dir + '/entry-raw.png', 'file://' + dir + '/page.html'], { stdio: 'ignore' });
const dom = execFileSync(CH, [...common, '--dump-dom', 'file://' + dir + '/page.html'], { encoding: 'utf8', maxBuffer: 1 << 28 });
writeFileSync(dir + '/dom.html', dom);
const m = /MEASURE(.*?)END/s.exec(dom);
if (!m) { console.log('NO MEASURE'); process.exit(1); }
writeFileSync(dir + '/measure.json', m[1]);
const d = JSON.parse(m[1]);
console.log('scroll', d.scroll);
console.log('sections:', Object.entries(d.sec).map(([k, v]: any) => k + '@' + v[2] + '+' + Math.round(v[1])).join(' '));
const area = (h: any) => h.box[0] * h.box[1];
console.log('heroes:', d.hero.map((h: any) => '#' + h.id + ' ' + Math.round(h.box[0]) + 'x' + Math.round(h.box[1]) + ' area' + Math.round(area(h)) + ' hl' + h.hlLines + 'L [' + h.fills + ']').join(' | '));
console.log('spain area ratio:', d.hero.slice(1).map((h: any) => (area(d.hero[0]) / area(h)).toFixed(2)).join(' '));
console.log('grid:', d.grid.map((g: any) => '#' + g.id + ' ' + g.hlLines + 'L [' + g.fills + '] b' + g.bodyLines + 'L').join(' | '));
console.log('featLines', d.featLines, 'digestOverflow', d.dig.filter((x: any) => x.over > 0).map((x: any) => x.id).join(',') || 'none');
console.log('map', d.map[1], 'date', d.date[0], 'footerBottom', Math.round(d.foot[2] + d.foot[1]));
if (!existsSync(dir + '/entry-raw.png')) { console.log('NO PNG'); process.exit(1); }
execFileSync('python3', [dir + '/quant.py', dir + '/entry-raw.png', dir + '/entry.png', '6'], { stdio: 'inherit' });
console.log('final png bytes', readFileSync(dir + '/entry.png').length);
