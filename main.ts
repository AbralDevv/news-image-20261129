import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { counts, regionCounts, allBadges, pins, all, digest } from './stories.ts';

const SRC = 'entry.png';
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const buf = readFileSync(SRC);
const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
if (!buf.subarray(0, 8).equals(SIG)) throw new Error('not a PNG');
let off = 8, w = 0, h = 0, bitDepth = 0, colorType = -1, chunks = 0, idat = 0;
while (off < buf.length) {
  const len = buf.readUInt32BE(off);
  const type = buf.subarray(off + 4, off + 8).toString('latin1');
  const data = buf.subarray(off + 8, off + 8 + len);
  if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; }
  if (type === 'IDAT') idat += len;
  chunks++;
  off += 12 + len;
  if (type === 'IEND') break;
}
const kb = buf.length / 1024;
const checks: [string, boolean][] = [
  ['1024x1024', w === 1024 && h === 1024],
  ['RGB truecolor (color_type=2, 8-bit)', colorType === 2 && bitDepth === 8],
  ['file 149-265 KB', kb >= 149 && kb <= 265],
  ['40 stories', counts.stories === 40],
  ['15 pictured scenes', counts.scenes === 15],
  ['25 in brief', counts.brief === 25],
  ['10 regions', counts.regions === 10],
  ['regions sum to 40', regionCounts.reduce((a, r) => a + r.n, 0) === 40],
  ['badges sum to 40', allBadges.reduce((a, b) => a + b.n, 0) === 40],
  ['15 map pins', pins.length === 15],
  ['ids 1..40 unique', new Set([...all.map((s) => s.id), ...digest.map((d) => d.id)]).size === 40],
];
for (const [n, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}`);
console.log(`AUDIT stories=${counts.stories} pictured=${counts.pictured} brief=${counts.brief} scenes=${counts.scenes} regions=${counts.regions} pins=${pins.length}`);
console.log('AUDIT badges ' + allBadges.map((b) => `${b.b}=${b.n}`).join(' '));
console.log('AUDIT regions ' + regionCounts.map((r) => `${r.region}=${r.n}`).join(' '));
console.log(`AUDIT png ${w}x${h} color_type=${colorType} depth=${bitDepth} chunks=${chunks} idat=${idat} bytes=${buf.length} (${kb.toFixed(1)} KB)`);
if (checks.some(([, ok]) => !ok)) throw new Error('audit gate failed');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'entry.png'), buf);
writeFileSync('entry-copy.png', buf);
console.log('wrote', join(out, 'entry.png'), existsSync(join(out, 'entry.png')));
