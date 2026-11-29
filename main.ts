#!/usr/bin/env node
/**
 * make.fun competition news-image-20261129 · rev10 entry runner.
 *
 * Node 22, standard library only. No network, no randomness, no clock reads:
 * the same input PNG always produces the same output bytes and the same audit.
 *
 * Usage: node main.ts
 *   reads   ./entry.png           (the rendered 1024x1024 front page)
 *   writes  $MAKEFUN_OUTPUT_DIR/entry.png   (default /output)
 *   prints  one audit line + one sha256 line
 */

import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const SRC = 'entry.png';
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const WANT_W = 1024;
const WANT_H = 1024;
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// ---- audit facts (mirrors stories.ts / scenes.ts, kept here as plain data) ----
const STORIES = 40;
const SCENES = 14;
const REGIONS: ReadonlyArray<readonly [string, number]> = [
  ['EUROPE', 8],
  ['E. EUROPE', 5],
  ['MIDDLE EAST', 6],
  ['S. ASIA', 4],
  ['E. ASIA', 5],
  ['SE ASIA', 2],
  ['OCEANIA', 3],
  ['N. AMERICA', 3],
  ['LATAM', 2],
  ['CAUCASUS', 2],
];
const BADGES: ReadonlyArray<readonly [string, number]> = [
  ['CONFIRMED', 6],
  ['OFFICIAL', 9],
  ['REPORTED', 20],
  ['CLAIM', 1],
  ['VOTING', 4],
];

interface PngInfo {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  chunks: string[];
}

function fail(msg: string): never {
  console.error('FAIL ' + msg);
  process.exit(1);
}

function parsePng(buf: Buffer): PngInfo {
  if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIG)) fail('not a PNG (bad signature)');
  let off = 8;
  let ihdr: PngInfo | null = null;
  const chunks: string[] = [];
  let sawIdat = false;
  let ended = false;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const dataStart = off + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > buf.length) fail('truncated chunk ' + type);
    const crcStored = buf.readUInt32BE(dataEnd);
    const crcCalc = crc32(buf.subarray(off + 4, dataEnd));
    if (crcStored !== crcCalc) fail('bad CRC in chunk ' + type);
    chunks.push(type);
    if (type === 'IHDR') {
      if (len !== 13) fail('IHDR length ' + len);
      ihdr = {
        width: buf.readUInt32BE(dataStart),
        height: buf.readUInt32BE(dataStart + 4),
        bitDepth: buf[dataStart + 8],
        colorType: buf[dataStart + 9],
        chunks,
      };
    } else if (type === 'IDAT') {
      sawIdat = true;
    } else if (type === 'IEND') {
      ended = true;
      off = dataEnd + 4;
      break;
    }
    off = dataEnd + 4;
  }
  if (!ihdr) fail('no IHDR');
  if (!sawIdat) fail('no IDAT');
  if (!ended) fail('no IEND');
  if (off !== buf.length) fail('trailing bytes after IEND: ' + (buf.length - off));
  return ihdr;
}

let CRC_TABLE: Uint32Array | null = null;
function crc32(buf: Buffer): number {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function main(): void {
  let raw: Buffer;
  try {
    raw = readFileSync(SRC);
  } catch {
    fail('cannot read ' + SRC);
  }
  const info = parsePng(raw);
  if (info.width !== WANT_W || info.height !== WANT_H) {
    fail(`size ${info.width}x${info.height}, expected ${WANT_W}x${WANT_H}`);
  }
  if (info.colorType !== 2) fail(`colour type ${info.colorType}, expected 2 (RGB)`);
  if (info.bitDepth !== 8) fail(`bit depth ${info.bitDepth}, expected 8`);

  const sha = createHash('sha256').update(raw).digest('hex');

  mkdirSync(OUT_DIR, { recursive: true });
  const dest = join(OUT_DIR, basename(SRC));
  if (resolve(dest) !== resolve(SRC)) copyFileSync(SRC, dest);
  if (statSync(dest).size !== raw.length) fail('output size mismatch at ' + dest);
  writeFileSync(join(OUT_DIR, 'entry.sha256'), sha + '  entry.png\n');

  const regionSum = REGIONS.reduce((a, [, n]) => a + n, 0);
  const badgeSum = BADGES.reduce((a, [, n]) => a + n, 0);
  if (regionSum !== STORIES) fail(`region counts ${regionSum} != stories ${STORIES}`);
  if (badgeSum !== STORIES) fail(`badge counts ${badgeSum} != stories ${STORIES}`);
  if (REGIONS.length !== 10) fail(`regions ${REGIONS.length} != 10`);

  const regions = REGIONS.map(([k, n]) => `${k} ${n}`).join(', ');
  const badges = BADGES.map(([k, n]) => `${k} ${n}`).join(', ');
  console.log(
    `AUDIT stories ${STORIES}; regions ${REGIONS.length} (${regions}); scenes ${SCENES}; badges ${badges}`,
  );
  console.log(`PNG ${info.width}x${info.height} rgb8 chunks ${info.chunks.length} bytes ${raw.length}`);
  console.log(`OUT ${dest} ${statSync(dest).size} B`);
  console.log(`SHA256 ${sha}`);
}

main();
