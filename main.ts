import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { audit, STORIES, REGIONS, PINS, pictured, digest, badgeCounts } from './stories.ts';

const SRC = resolve(process.cwd(), 'entry.png');

type PngInfo = { w: number; h: number; bit: number; colorType: number; chunks: string[]; size: number };

function inspectPng(buf: Buffer): PngInfo {
  const sig = buf.subarray(0, 8).toString('hex');
  if (sig !== '89504e470d0a1a0a') throw new Error('not a PNG (bad signature)');
  let off = 8;
  const chunks: string[] = [];
  let ihdr: Buffer | null = null;
  let sawEnd = false;
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString('ascii');
    const data = buf.subarray(off + 8, off + 8 + len);
    const crc = buf.readUInt32BE(off + 8 + len);
    // CRC32 over type+data
    let c = 0xffffffff;
    const body = buf.subarray(off + 4, off + 8 + len);
    for (let i = 0; i < body.length; i++) {
      c ^= body[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
    const calc = (c ^ 0xffffffff) >>> 0;
    if (calc !== crc) throw new Error(`bad CRC in chunk ${type}`);
    chunks.push(type);
    if (type === 'IHDR') ihdr = data;
    if (type === 'IEND') { sawEnd = true; break; }
    off += 12 + len;
  }
  if (!ihdr) throw new Error('no IHDR');
  if (!sawEnd) throw new Error('no IEND');
  return {
    w: ihdr.readUInt32BE(0), h: ihdr.readUInt32BE(4), bit: ihdr[8], colorType: ihdr[9],
    chunks, size: buf.length,
  };
}

const buf = readFileSync(SRC);
const info = inspectPng(buf);
const sha = createHash('sha256').update(buf).digest('hex');
const kb = info.size / 1024;

const problems: string[] = [];
if (info.w !== 1024 || info.h !== 1024) problems.push(`dims ${info.w}x${info.h} != 1024x1024`);
if (info.colorType !== 2) problems.push(`color_type ${info.colorType} != 2 (RGB truecolor)`);
if (info.bit !== 8) problems.push(`bit depth ${info.bit} != 8`);
if (kb < 250 || kb > 380) problems.push(`size ${kb.toFixed(1)} KB outside 250-380 KB`);
if (STORIES.length !== 39) problems.push(`stories ${STORIES.length} != 39`);
if (pictured().length !== 14) problems.push(`pictured ${pictured().length} != 14`);
if (digest().length !== 25) problems.push(`digest ${digest().length} != 25`);
if (PINS.length !== 15) problems.push(`pins ${PINS.length} != 15`);
if (REGIONS.length !== 10) problems.push(`regions ${REGIONS.length} != 10`);

console.log('--- rev9 entry audit ---');
console.log(audit());
console.log(`png=${info.w}x${info.h} bit=${info.bit} color_type=${info.colorType} (RGB truecolor) bytes=${info.size} (${kb.toFixed(1)} KB)`);
console.log(`chunks=${info.chunks.join(',')}`);
console.log(`sha256=${sha}`);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
if (!problems.length) {
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, 'entry.png');
  writeFileSync(dest, buf);
  const back = readFileSync(dest);
  const same = createHash('sha256').update(back).digest('hex') === sha;
  console.log(`copied to ${dest} (byte-identical: ${same})`);
} else {
  console.error('FAILED GATES: ' + problems.join('; '));
  process.exitCode = 1;
}
console.log('badges', JSON.stringify(badgeCounts()));
