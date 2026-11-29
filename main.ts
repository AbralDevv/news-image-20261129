import {readFileSync,writeFileSync,mkdirSync,statSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {heroes,grid,digest,TOTALS,regionCounts,badgeCounts,regionOrder} from './stories.ts';

const OUT=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const SRC='entry.png';

/* ---- PNG structural verification ---- */
const CRC=(()=>{const t=new Int32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c;}return t;})();
const crc32=(b:Buffer)=>{let c=~0;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&0xff]^(c>>>8);return (~c)>>>0;};

const buf=readFileSync(SRC);
const sig=Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]);
if(!buf.subarray(0,8).equals(sig))throw new Error('bad PNG signature');
let off=8;let ihdr:Buffer|null=null;const chunks:string[]=[];let idatBytes=0;
while(off<buf.length){
  const len=buf.readUInt32BE(off);
  const type=buf.toString('ascii',off+4,off+8);
  const data=buf.subarray(off+8,off+8+len);
  const crc=buf.readUInt32BE(off+8+len);
  if(crc32(buf.subarray(off+4,off+8+len))!==crc)throw new Error('CRC mismatch in chunk '+type);
  chunks.push(type+'('+len+')');
  if(type==='IHDR')ihdr=Buffer.from(data);
  if(type==='IDAT')idatBytes+=len;
  off+=12+len;
}
if(off!==buf.length)throw new Error('trailing bytes after IEND');
if(!ihdr)throw new Error('missing IHDR');
const W=ihdr.readUInt32BE(0),H=ihdr.readUInt32BE(4),depth=ihdr[8],ct=ihdr[9],comp=ihdr[10],filt=ihdr[11],inter=ihdr[12];
if(W!==1024||H!==1024)throw new Error('expected 1024x1024, got '+W+'x'+H);
if(depth!==8||ct!==2)throw new Error('expected 8-bit truecolour (colour_type 2), got depth='+depth+' colour_type='+ct);
if(comp!==0||filt!==0||inter!==0)throw new Error('unexpected compression/filter/interlace');
const ancillary=chunks.filter(c=>/^[a-z]/.test(c));
if(ancillary.length)throw new Error('unexpected ancillary chunks: '+ancillary.join(','));
if(!chunks.includes('IDAT('+idatBytes+')')||idatBytes===0)throw new Error('no IDAT');
if(chunks[chunks.length-1]!=='IEND(0)')throw new Error('IEND not last');

/* ---- copy to output dir ---- */
mkdirSync(OUT,{recursive:true});
const dest=join(OUT,'entry.png');
copyFileSync(SRC,dest);
const copied=readFileSync(dest);
if(!copied.equals(buf))throw new Error('copy mismatch');

/* ---- audit ---- */
const sha=createHash('sha256').update(buf).digest('hex');
const bc=badgeCounts();
const rc=regionCounts();
const regionSum=rc.reduce((a,r)=>a+r.count,0);
const pictured=heroes.length+grid.length;
if(regionSum!==TOTALS.stories)throw new Error('region strip sum '+regionSum+' != stories '+TOTALS.stories);
if(regionSum!==39)throw new Error('expected 39 stories');
if(heroes.length+grid.length!==13)throw new Error('expected 13 pictured scenes');
if(digest.length!==26)throw new Error('expected 26 brief items');
if(digest[digest.length-1].n!==39)throw new Error('last brief item must be 39');
if(bc.CONFIRMED+bc.OFFICIAL+bc.REPORTED+bc.CLAIM+bc.VOTING!==39)throw new Error('badge counts must total 39');
for(const s of [...heroes,...grid])if(!s.badge)throw new Error('pictured story without badge: '+s.id);
const ids=[...heroes,...grid,...digest.map(d=>d.n)];
if(new Set(ids).size!==ids.length)throw new Error('duplicate story ids');
if(new Set(ids).size!==39)throw new Error('expected ids 1..39');

console.log('AUDIT stories='+TOTALS.stories+' (3 heroes + 10 grid + 26 brief) regions='+TOTALS.regions+' '+regionOrder.map(r=>r+':'+rc.find(x=>x.region===r)!.count).join(' ')+' scenes='+TOTALS.scenes+' pins='+TOTALS.pins);
console.log('AUDIT badges CONFIRMED='+bc.CONFIRMED+' OFFICIAL='+bc.OFFICIAL+' REPORTED='+bc.REPORTED+' CLAIM='+bc.CLAIM+' VOTING='+bc.VOTING+' total='+(bc.CONFIRMED+bc.OFFICIAL+bc.REPORTED+bc.CLAIM+bc.VOTING)+' pictured='+pictured+' all-badged=true');
console.log('AUDIT png '+W+'x'+H+' depth='+depth+' colour_type='+ct+' interlace=0 chunks='+chunks.length+' idat_bytes='+idatBytes+' ancillary=0 crc=all-ok');
console.log('AUDIT bytes='+buf.length+' sha256='+sha);
console.log('AUDIT written='+dest+' verified=byte-identical');
