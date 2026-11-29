import {writeFileSync,readFileSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {deflateSync,inflateSync} from 'node:zlib';
import {buildPage} from './render-page.ts';

const SHELL='/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';

const html=buildPage();
writeFileSync('page.html',html,'utf8');
console.log('page.html bytes',Buffer.byteLength(html));

const url='file://'+resolve('page.html');
execFileSync(SHELL,[
  '--no-sandbox','--disable-gpu','--hide-scrollbars','--disable-lcd-text',
  '--force-color-profile=srgb',
  '--window-size=1024,1024','--force-device-scale-factor=1',
  '--screenshot=entry.png',url
],{stdio:['ignore','ignore','ignore'],timeout:60000});
console.log('raw entry.png bytes',statSync('entry.png').size);

/* ---- deterministic truecolour (RGB, colour_type 2) re-encode ----
   no ancillary chunks; five fixed filter strategies plus min-sum
   adaptive, deflate level 9 / memLevel 9; smallest result wins. */
const CRC=(()=>{const t=new Int32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c;}return t;})();
const crc32=(b:Buffer)=>{let c=~0;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&0xff]^(c>>>8);return (~c)>>>0;};
const chunk=(type:string,data:Buffer)=>{const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type,'ascii'),data]);const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(td));return Buffer.concat([len,td,crc]);};

const raw=readFileSync('entry.png');
if(raw.readUInt32BE(0)!==0x89504e47)throw new Error('not a png');
let off=8; let ihdr:Buffer|null=null; const idat:Buffer[]=[];
while(off<raw.length){
  const len=raw.readUInt32BE(off); const type=raw.toString('ascii',off+4,off+8);
  const data=raw.subarray(off+8,off+8+len);
  if(type==='IHDR')ihdr=Buffer.from(data);
  else if(type==='IDAT')idat.push(Buffer.from(data));
  off+=12+len;
}
if(!ihdr)throw new Error('no IHDR');
const W=ihdr.readUInt32BE(0),H=ihdr.readUInt32BE(4),depth=ihdr[8],ct=ihdr[9];
if(depth!==8||ct!==2)throw new Error('expected 8-bit RGB, got depth='+depth+' color_type='+ct);
const bpp=3,stride=W*bpp;
const inf=inflateSync(Buffer.concat(idat));
const px=Buffer.alloc(H*stride);
let p=0;
for(let y=0;y<H;y++){
  const f=inf[p++]; const rs=y*stride, pr=(y-1)*stride;
  for(let x=0;x<stride;x++){
    const rv=inf[p+x];
    const a=x>=bpp?px[rs+x-bpp]:0, b=y>0?px[pr+x]:0, c=(x>=bpp&&y>0)?px[pr+x-bpp]:0;
    let v=rv;
    if(f===1)v=rv+a; else if(f===2)v=rv+b; else if(f===3)v=rv+((a+b)>>1);
    else if(f===4){const pp=a+b-c,pa=Math.abs(pp-a),pb=Math.abs(pp-b),pc=Math.abs(pp-c);v=rv+(pa<=pb&&pa<=pc?a:pb<=pc?b:c);}
    else if(f!==0)throw new Error('bad filter '+f);
    px[rs+x]=v&0xff;
  }
  p+=stride;
}
const residual=(f:number,y:number,x:number)=>{ // filtered byte for pixel row y, offset x
  const rs=y*stride, pr=(y-1)*stride;
  const cur=px[rs+x];
  const a=x>=bpp?px[rs+x-bpp]:0, b=y>0?px[pr+x]:0, c=(x>=bpp&&y>0)?px[pr+x-bpp]:0;
  let v=cur;
  if(f===1)v=cur-a; else if(f===2)v=cur-b; else if(f===3)v=cur-((a+b)>>1);
  else if(f===4){const pp=a+b-c,pa=Math.abs(pp-a),pb=Math.abs(pp-b),pc=Math.abs(pp-c);v=cur-(pa<=pb&&pa<=pc?a:pb<=pc?b:c);}
  return v&0xff;
};
const uniform=(f:number)=>{const buf=Buffer.alloc(H*(stride+1));for(let y=0;y<H;y++){const o=y*(stride+1);buf[o]=f;for(let x=0;x<stride;x++)buf[o+1+x]=residual(f,y,x);}return buf;};
const adaptive=()=>{const buf=Buffer.alloc(H*(stride+1));for(let y=0;y<H;y++){let best=0,bs=Infinity,bb:Buffer|null=null;for(let f=0;f<5;f++){const b=Buffer.alloc(stride);let s=0;for(let x=0;x<stride;x++){const v=residual(f,y,x);b[x]=v;s+=v<128?v:256-v;}if(s<bs){bs=s;best=f;bb=b;}}const o=y*(stride+1);buf[o]=best;bb!.copy(buf,o+1);}return buf;};

const candidates:Buffer[]=[];
for(let f=0;f<5;f++)candidates.push(uniform(f));
candidates.push(adaptive());
let best:Buffer|null=null;
for(const c of candidates){const z=deflateSync(c,{level:9,memLevel:9});if(!best||z.length<best.length)best=z;}
const png=Buffer.concat([
  Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),
  chunk('IHDR',ihdr),
  chunk('IDAT',best!),
  chunk('IEND',Buffer.alloc(0))
]);
writeFileSync('entry.png',png);
console.log('entry.png bytes',statSync('entry.png').size);
