import {heroes,grid,digest,regionColors,regionCounts,badgeCounts,TOTALS} from './stories.ts';
import {scene} from './scenes.ts';
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const BC:Record<string,string>={CONFIRMED:'#0f6b2a',OFFICIAL:'#1f4380',REPORTED:'#8a4b00',CLAIM:'#a01d1d',VOTING:'#5a1f7a'};
const badge=(b:string)=>'<span class="badge" style="background:'+BC[b]+'">'+b+'</span>';
const nums:[string,string][]=[['38.7M','Spanish voters eligible'],['162','drones counted in Ukraine night barrage'],['176','seats for a majority in Spain’s 350-seat Congress'],['M6.7','quake off Kamchatka (13:15 UTC Sat – 01:15 Sun local)']];
const charts:Record<string,string>={
 spain:'<div class="chart"><div class="cbar"><i style="width:31.5%;background:#1f3f8a"></i><i style="width:29%;background:#c9302c"></i><i style="width:18%;background:#2e7d32"></i><i style="width:21.5%;background:#8a8a8a"></i></div><div class="crow"><b>PP 31.5</b><b>PSOE 29</b><b>Vox 18</b><b>Others</b></div><div class="cnote">350-SEAT CONGRESS · 176 FOR A MAJORITY</div></div>',
 taiwan:'<div class="chart"><div class="cbar"><i style="width:50%;background:#0f6b5a"></i><i style="width:45.5%;background:#7fd8d3"></i><i style="width:4.5%;background:#d9a400"></i></div><div class="crow"><b>KMT 11</b><b>DPP 10</b><b>+1 INDEPENDENT</b></div><div class="cnote">22 LOCAL POSTS</div></div>',
 hormuz:'<div class="chart"><div class="crow two"><b>IRGC: 2 tankers hit</b><b>US: Fabrication</b></div><div class="cnote">UNVERIFIED CLAIM · KHASAB WATERS</div></div>'
};
const pins:[number,string,number,number][]=[[1,'Madrid',40.4,-3.7],[2,'Taipei',25.0,121.6],[3,'Hormuz',26.5,56.3],[4,'Moe Bye',19.8,97.1],[5,'Melbourne',-37.8,145.0],[6,'Kyiv',50.45,30.52],[7,'Jerusalem',31.77,35.21],[8,'Los Angeles',34.05,-118.24],[9,'Kunar',34.9,71.1],[10,'Piura',-5.19,-80.63],[11,'Bern',46.95,7.45],[12,'Kamchatka',53.0,158.6],[13,'Bologna',44.49,11.34],[14,'Tbilisi',41.7,44.8],[15,'Crete',35.2,25.1]];
export function mapSvg():string{
 const W=600,H=92;
 const px=(lon:number)=>((lon+180)/360)*(W-20)+10, py=(lat:number)=>((74-lat)/152)*(H-22)+11;
 const land:[number,number,number,number][]=[[-168,70,-100,52],[-100,62,-58,16],[-82,14,-34,-26],[-18,38,44,72],[40,72,180,58],[94,22,142,-10],[112,-8,155,-44],[42,-10,52,-26],[-20,14,52,-36],[62,26,92,8]];
 let out='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" style="display:block;width:100%;height:'+H+'px" xmlns="http://www.w3.org/2000/svg"><rect width="'+W+'" height="'+H+'" fill="#efe9d8"/>';
 out+='<g fill="#cfc6a9">'+land.map(b=>'<rect x="'+px(b[0]).toFixed(1)+'" y="'+py(b[1]).toFixed(1)+'" width="'+Math.abs(px(b[2])-px(b[0])).toFixed(1)+'" height="'+Math.abs(py(b[3])-py(b[1])).toFixed(1)+'" rx="4"/>').join('')+'</g>';
 out+='<g>'+pins.map(p=>{const x=px(p[3]),y=py(p[2]);return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="6" fill="#8a1c1c"/><text x="'+x.toFixed(1)+'" y="'+(y+2.5).toFixed(1)+'" font-family="Noto Serif,serif" font-size="7.5" font-weight="700" fill="#fff" text-anchor="middle">'+p[0]+'</text>';}).join('')+'</g></svg>';
 return out;
}
export function buildPage():string{
 const rc=regionCounts(), bc=badgeCounts();
 const heroHtml=heroes.map(s=>'<div class="hcard"><div class="art h">'+scene(s.scene)+'<span class="glabel">'+esc(s.label||'')+'</span></div><div class="hl">'+esc(s.headline)+'</div><div class="hb">'+esc(s.body)+'</div>'+(charts[s.scene]||'')+'<div class="why"><b>WHY IT MATTERS:</b> '+esc(s.why||'')+'</div><div class="hmeta">'+badge(s.badge)+'<span class="src">'+esc(s.source)+'</span></div></div>').join('');
 const panel='<div class="panel"><div class="ptitle">DAY IN NUMBERS</div>'+nums.map(n=>'<div class="stat"><div class="sn">'+n[0]+'</div><div class="sl">'+n[1]+'</div></div>').join('')+'</div>';
 const gridHtml=grid.map(s=>'<div class="gcard"><div class="art g">'+scene(s.scene)+'<span class="glabel">'+esc(s.label||'')+'</span></div><div class="gh">'+esc(s.headline)+'</div><div class="gb">'+esc(s.body)+'</div><div class="gmeta">'+badge(s.badge)+'<span class="gsrc">'+esc(s.source)+'</span></div></div>').join('');
 const digestHtml=digest.map(d=>'<div class="ditem"><span class="dn" style="color:'+regionColors[d.region]+'">'+d.n+'</span> <b>'+esc(d.city)+'</b> — '+esc(d.text)+' <span class="dsrc">– '+esc(d.source)+'</span></div>').join('');
 const css='*{box-sizing:border-box;margin:0;padding:0}body{width:1024px;height:1024px;overflow:hidden;background:#f4efe1;font-family:"Noto Serif",serif;color:#111}'
 +'.page{width:1024px;height:1024px;padding:4px 8px 4px;display:flex;flex-direction:column;gap:1px}'
 +'.top{display:flex;justify-content:space-between;font-size:8.5px;letter-spacing:.05em;border-bottom:1.5px solid #111;padding-bottom:1px;font-weight:700}'
 +'.dates{font-size:55px;line-height:.94;text-align:center;font-weight:700;letter-spacing:-.5px}'
 +'.deck{text-align:center;font-style:italic;color:#9a1010;font-size:10.8px;line-height:1.05}'
 +'.hrow{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}'
 +'.hcard{border:1px solid #c8bfa5;background:#fbf8ee;padding:2px 3px 3px;display:flex;flex-direction:column}'
 +'.art{overflow:hidden;border:1px solid #b8ae92;position:relative}.art svg{display:block;width:100%;height:100%}'
 +'.art.h{height:140px}.art.g{height:56px}'
 +'.hl{font-size:18.4px;line-height:1.02;font-weight:700;margin:2px 0 1px;letter-spacing:-.4px}'
 +'.hb{font-size:10.2px;line-height:1.1}'
 +'.chart{margin:1px 0;border-top:1px solid #999;padding-top:1px}'
 +'.cbar{display:flex;height:7px;background:#e6dfc9}.cbar i{height:7px}'
 +'.crow{display:flex;justify-content:space-between;font-size:8.6px;line-height:1.05;margin-top:1px}.crow.two{justify-content:space-around;font-size:9.6px}'
 +'.cnote{font-size:7.4px;line-height:1.05;letter-spacing:.03em;color:#222;margin-top:1px}'
 +'.why{font-size:9.6px;line-height:1.1;margin-top:1px;background:#f1e9d2;padding:1px 2px;border-left:3px solid #9a1010;max-height:22.5px;overflow:hidden}'
 +'.hmeta{margin-top:auto;padding-top:1px;display:flex;align-items:flex-end;gap:3px;flex-wrap:wrap}'
 +'.badge{color:#fff;font-size:7.4px;font-weight:700;letter-spacing:.05em;padding:1px 3px;border-radius:2px}'
 +'.src{font-size:7.4px;line-height:1.02;color:#333;flex:1}'
 +'.panel{background:#141b33;color:#fff;padding:4px 5px;display:flex;flex-direction:column;gap:1px}'
 +'.ptitle{font-size:9.8px;letter-spacing:.12em;border-bottom:1px solid #8e9ac4;padding-bottom:1px}'
 +'.stat{border-top:1px solid #3a4570;padding-top:1px}.sn{font-size:21px;font-weight:700;line-height:1.0}.sl{font-size:7.8px;line-height:1.06;color:#e8ebf7}'
 +'.rstrip{display:flex;align-items:center;gap:3px;border-top:1px solid #111;border-bottom:1px solid #111;padding:1px 0}'
 +'.rtitle{font-size:7.6px;font-weight:700;letter-spacing:.05em;width:79px;line-height:1.05}'
 +'.pill{font-size:8.4px;line-height:1.05;font-weight:700;color:#fff;padding:1px 3px;border-radius:2px;white-space:nowrap}.pill b{font-size:9.6px}'
 +'.utc{display:flex;gap:5px;align-items:center;font-size:8.6px;line-height:1.05;background:#1b1b1b;color:#f6f0dc;padding:1px 4px}'
 +'.utc .t{font-weight:700;letter-spacing:.05em;color:#f2c14a;white-space:nowrap}'
 +'.grow{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}'
 +'.gcard{border:1px solid #c8bfa5;background:#fbf8ee;padding:2px 3px 2px;display:flex;flex-direction:column}'
 +'.glabel{position:absolute;left:2px;bottom:2px;background:#111;color:#fff;font-size:8.2px;line-height:1.1;font-weight:700;padding:0 2px}'
 +'.gh{font-size:16px;line-height:1.09;font-weight:700;letter-spacing:-.5px;margin:1px 0 1px}'
 +'.gb{font-size:10px;line-height:1.07;color:#111}'
 +'.gmeta{margin-top:auto;padding-top:0;display:flex;align-items:center;gap:2px}.gsrc{font-size:7.1px;line-height:1.02;color:#333;flex:1}'
 +'.dbwrap{border-top:2px solid #111;padding-top:1px}'
 +'.dhead{font-size:9px;line-height:1.05;font-weight:700;letter-spacing:.08em;padding-bottom:1px;border-bottom:1px solid #bbb}'
 +'.db{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}'
 +'.ditem{font-size:10px;line-height:1.05;color:#111;padding:0;border-bottom:1px dotted #cbc3aa;min-width:0}'
 +'.dn{font-weight:700;font-size:11px}.ditem b{color:#000}.dsrc{color:#444}'
 +'.bottom{display:grid;grid-template-columns:396px 1fr;gap:8px;margin-top:auto;border-top:2px solid #111;padding-top:1px}'
 +'.mhead{display:flex;justify-content:space-between;font-size:8.1px;line-height:1.05;font-weight:700;letter-spacing:.05em;padding-bottom:1px}'
 +'.dcheck{font-size:8.2px;line-height:1.15}'
 +'.foot{font-size:8.2px;line-height:1.1;border-top:2px solid #111;margin-top:1px;padding-top:2px;font-weight:700;letter-spacing:.02em}';
 const html='<!doctype html><html><head><meta charset="utf-8"><style>'+css+'</style></head><body><div class="page">'
 +'<div class="top"><span>THE WORLD IN ONE DAY – SUNDAY BROADSHEET</span><span>'+TOTALS.stories+' DATED STORIES · '+TOTALS.regions+' REGIONS · '+TOTALS.scenes+' SCENES · ALL FROM SUNDAY 29 NOVEMBER 2026</span></div>'
 +'<div class="dates">Sunday 29 November 2026</div>'
 +'<div class="deck">Spain votes in a snap election – Taiwan’s final count keeps Taipei blue, doubles DPP map – Iran claims two tankers mined off Hormuz</div>'
 +'<div class="hrow">'+heroHtml+panel+'</div>'
 +'<div class="rstrip"><div class="rtitle">COUNTED FROM THIS PAGE</div>'+rc.map(r=>'<span class="pill" style="background:'+regionColors[r.region]+'">'+r.region+' <b>'+r.count+'</b></span>').join('')+'</div>'
 +'<div class="utc"><span class="t">SUNDAY IN UTC</span><span>02:06 LA M5.0 · 03:00 Taiwan count · 08:00 Spain polls open · 14:00 Davis Cup · 15:47 Cygnus · 19:00 Spain polls close</span><span class="t" style="margin-left:auto">STILL TO COME: Spain, Davis Cup, Qatar GP</span></div>'
 +'<div class="grow">'+gridHtml+'</div>'
 +'<div class="dbwrap"><div class="dhead">THE DAY IN BRIEF — 26 MORE STORIES, 14–39 (region-coloured number; no per-line badge)</div><div class="db">'+digestHtml+'</div></div>'
 +'<div class="bottom"><div><div class="mhead"><span>WHERE IT HAPPENED</span><span>15 pins – stories 1–13 + Tbilisi, Crete</span></div>'+mapSvg()+'</div>'
 +'<div class="dcheck"><b>DATE CHECK:</b> <b>CONFIRMED</b> = official count / several outlets · <b>OFFICIAL</b> = an authority’s word · <b>REPORTED</b> = named outlet / witnesses · <b>CLAIM</b> = one side’s word, unverified. Still to come: Spain’s result, the Davis Cup final, the Qatar Grand Prix. VOTING: Spain’s and Switzerland’s votes were still open when this page was drawn. Other days’ news, not today: Hormuz blasts Thu 26 Nov (today is a NEW mine claim), Russia’s 1,246-drone claim, Macy’s parade Thu, COP31 22 Nov, Kuwait Thu.</div></div>'
 +'<div class="foot">'+TOTALS.stories+' STORIES · '+bc.CONFIRMED+' CONFIRMED · '+bc.OFFICIAL+' OFFICIAL · '+bc.REPORTED+' REPORTED · '+bc.CLAIM+' CLAIM · '+bc.VOTING+' VOTING · 13 PICTURED + 26 IN BRIEF · 15 MAP PINS · 10 REGIONS</div>'
 +'</div></body></html>';
 return html;
}
