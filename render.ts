import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pageHtml } from './render-page.ts';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const mode = process.argv[2] || 'shot';
const OUT = resolve(process.cwd(), 'entry.png');
const PAGE = resolve(process.cwd(), 'page.html');

// markers built at runtime so the literal never appears inside the script source
const MEASURE = `<script>
function lines(el){const cs=getComputedStyle(el);const lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.1;return Math.round(el.getBoundingClientRect().height/lh*10)/10;}
const rect=(sel)=>{const e=document.querySelector(sel);if(!e)return null;const r=e.getBoundingClientRect();return {h:+r.height.toFixed(1),top:+r.top.toFixed(1),bot:+r.bottom.toFixed(1),w:+r.width.toFixed(1)};};
const r2=(e)=>{const r=e.getBoundingClientRect();return {x:+r.left.toFixed(1),y:+r.top.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)};};
function textFill(el){const n=el.firstChild;if(!n)return 0;const rng=document.createRange();rng.selectNodeContents(el);const rs=[...rng.getClientRects()].filter(r=>r.width>1);if(!rs.length)return 0;return +(Math.max(...rs.map(r=>r.width))/el.getBoundingClientRect().width*100).toFixed(0);}
window.addEventListener('load',()=>{
 const hl=[...document.querySelectorAll('.hc .hl')].map((e,i)=>({i:i+1,lines:lines(e),h:+e.getBoundingClientRect().height.toFixed(1),fill:textFill(e),fs:getComputedStyle(e).fontSize,ff:getComputedStyle(e).fontFamily.split(',')[0]}));
 const gh=[...document.querySelectorAll('.gc .hl')].map((e,i)=>({i:i+5,lines:lines(e),h:+e.getBoundingClientRect().height.toFixed(1),fs:getComputedStyle(e).fontSize,fw:getComputedStyle(e).fontWeight,fill:textFill(e)}));
 const gb=[...document.querySelectorAll('.gc .body')].map((e,i)=>({i:i+5,lines:lines(e),fs:getComputedStyle(e).fontSize,over:e.scrollHeight-e.clientHeight,ch:e.clientHeight,sh:e.scrollHeight,mh:getComputedStyle(e).maxHeight,y:e.getBoundingClientRect().height}));
 const di=[...document.querySelectorAll('.ditem')].map((e,i)=>({n:e.querySelector('.dn').textContent,xo:e.scrollWidth-e.clientWidth,sw:e.scrollWidth,cw:e.clientWidth,over:e.scrollHeight-e.clientHeight,h:+e.getBoundingClientRect().height.toFixed(1),fs:getComputedStyle(e).fontSize,t:(e.textContent||'').slice(0,40)}));
 const arts={hero:[...document.querySelectorAll('.hc .art')].map(r2),grid:[...document.querySelectorAll('.gc .art')].map(r2)};
 const topEl=document.querySelector('.top').firstElementChild, topEl2=document.querySelector('.top').lastElementChild;
 const deck=document.querySelector('.deck');
 const overflow={topL:topEl.scrollWidth-topEl.clientWidth,topR:topEl2.scrollWidth-topEl2.clientWidth,deck:deck.scrollWidth-deck.clientWidth};
 const secs={};
 ['.top','.date','.deck','.strip','.heroes','.strip2','.utc','.grid','.dhead','.dcols','.map','.dc','.footer'].forEach(s=>secs[s]=rect(s));
 const res={scrollH:document.documentElement.scrollHeight,bodyH:document.body.scrollHeight,hl,gh,gb,di,arts,overflow,secs,
   map:{w:+document.querySelector('.map svg').getBoundingClientRect().width.toFixed(1),h:+document.querySelector('.map svg').getBoundingClientRect().height.toFixed(1)},
   dc:getComputedStyle(document.querySelector('.dc')).fontSize,dateFS:getComputedStyle(document.querySelector('.date')).fontSize,
   colors:[...document.querySelectorAll('.ditem')].slice(0,2).map(e=>({body:getComputedStyle(e).color,n:getComputedStyle(e.querySelector('.dn')).color,src:getComputedStyle(e.querySelector('.ds')).color,nfs:getComputedStyle(e.querySelector('.dn')).fontSize,nfw:getComputedStyle(e.querySelector('.dn')).fontWeight})),
   footerBottom:+document.querySelector('.footer').getBoundingClientRect().bottom.toFixed(1),
   statH:+document.querySelector('.strip').getBoundingClientRect().height.toFixed(1),
   heroArtH:+document.querySelector('.hc .art').getBoundingClientRect().height.toFixed(1),
   gridArtH:+document.querySelector('.gc .art').getBoundingClientRect().height.toFixed(1)};
 const p=document.createElement('pre');p.id='MZ';p.textContent='['+'MZ'+']'+JSON.stringify(res)+'['+'/MZ'+']';document.body.appendChild(p);
});
</script>`;

let html = pageHtml();
if (mode === 'measure') html = html.replace('</body>', MEASURE + '</body>');
writeFileSync(PAGE, html);

if (mode === 'measure') {
  const r = spawnSync(CHROME, ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1024,1024',
    '--force-device-scale-factor=1', '--virtual-time-budget=4000', '--run-all-compositor-stages-before-draw',
    '--dump-dom', 'file://' + PAGE], { encoding: 'utf8', timeout: 180000 });
  const s = r.stdout || '';
  const m = s.match(/\[MZ\]([\s\S]*?)\[\/MZ\]/);
  if (!m) { console.error('MEASURE FAILED status=' + r.status, (r.stderr || '').slice(0, 500)); process.exit(1); }
  const j = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
  writeFileSync(resolve(process.cwd(), 'measurements.json'), JSON.stringify(j, null, 1));
  console.log('scrollH', j.scrollH, 'footerBottom', j.footerBottom, 'mapH', j.map.h, 'dateFS', j.dateFS, 'dcFS', j.dc, 'statH', j.statH, 'heroArt', j.heroArtH, 'gridArt', j.gridArtH);
  console.log('SECTIONS', Object.entries(j.secs).map(([k, v]) => `${k}=${v.h}`).join(' '));
  console.log('OVERFLOW', JSON.stringify(j.overflow));
  console.log('HERO hl', j.hl.map((x) => `${x.i}:${x.lines}L ${x.h}px ${x.fs} fill${x.fill}%`).join(' | '));
  console.log('GRID hl', j.gh.map((x) => `${x.i}:${x.lines}L ${x.h}px ${x.fs}/${x.fw} fill${x.fill}%`).join(' | '));
  console.log('GRID body', j.gb.map((x) => `${x.i}:${x.lines}L ${x.fs} ch${x.ch} sh${x.sh} mh${x.mh} y${x.y}${x.over > 0 ? ' OVER+' + x.over : ''}`).join(' | '));
  console.log('DIGEST', j.di.map((x) => `${x.n}:${x.fs}ov${x.over}`).join(' '));
  console.log('DIGEST colors', JSON.stringify(j.colors[0]));
} else {
  const r = spawnSync(CHROME, ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--disable-lcd-text',
    '--window-size=1024,1024', '--force-device-scale-factor=1', '--virtual-time-budget=6000',
    '--run-all-compositor-stages-before-draw', '--screenshot=' + OUT, 'file://' + PAGE], { encoding: 'utf8', timeout: 180000 });
  console.log('chrome status', r.status, (r.stderr || '').split('\n').filter(l => l.includes('written')).join(' | '));
  const opt = spawnSync('python3', [resolve(process.cwd(), 'pngopt.py'), OUT, OUT], { encoding: 'utf8', timeout: 180000 });
  console.log('pngopt status', opt.status, (opt.stdout || '').trim(), (opt.stderr || '').trim().slice(0, 300));
  console.log('wrote', OUT);
}
