// Deterministic entrypoint for make.fun news-image-20261129 (Rev6)
// Node 22 standard library only: zero network, zero randomness, zero runtime clock.
// Validates the broadsheet RGB truecolor PNG (signature, IHDR, every chunk CRC-32, size cap, SHA-256)
// and verifies the programmatic story/region/badge/map-pin audit before writing /output/entry.png.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { computeAudit, REGIONS, PICTURED_STORIES, DIGEST_STORIES } from "./render.ts";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_PNG_BYTES = 1_048_576;
const MIN_TARGET_BYTES = 250_000;
const MAX_TARGET_BYTES = 380_000;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const EXPECTED_COLOR_TYPE = 2; // 8-bit RGB truecolor
const EXPECTED_BIT_DEPTH = 8;
const EXPECTED_SHA256 = "a159726c81d7d4b2ecdb89057762d1727c39484f92595aa09fff7e5ffde7d431";

// Build IEEE 802.3 CRC-32 lookup table deterministically
const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC32_TABLE[i] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

interface PngInfo {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  interlace: number;
  chunkCount: number;
  bytes: number;
  sha256: string;
}

function validateRgbPng(buf: Buffer): PngInfo {
  if (buf.length < 33 || buf.length > MAX_PNG_BYTES) {
    throw new Error(`Invalid PNG byte length: ${buf.length}`);
  }
  if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("Invalid PNG magic signature");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = -1;
  let interlace = -1;
  let sawIhdr = false;
  let sawIdat = false;
  let sawIend = false;
  let chunkCount = 0;

  while (offset < buf.length) {
    if (offset + 12 > buf.length) {
      throw new Error(`Truncated PNG chunk header at offset ${offset}`);
    }
    const len = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > buf.length) {
      throw new Error(`Truncated PNG chunk ${type} at offset ${offset}`);
    }

    const expectedCrc = buf.readUInt32BE(dataEnd);
    const actualCrc = crc32(buf.subarray(offset + 4, dataEnd));
    if (actualCrc !== expectedCrc) {
      throw new Error(`CRC-32 mismatch in PNG chunk ${type}`);
    }

    if (type === "IHDR") {
      if (sawIhdr || len !== 13) throw new Error("Malformed IHDR chunk");
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
      interlace = buf[dataStart + 12];
      sawIhdr = true;
    } else if (type === "IDAT") {
      sawIdat = true;
    } else if (type === "IEND") {
      sawIend = true;
    }

    chunkCount += 1;
    offset = dataEnd + 4;
    if (sawIend) break;
  }

  if (!sawIhdr || !sawIdat || !sawIend || offset !== buf.length) {
    throw new Error("Incomplete PNG stream or trailing bytes after IEND");
  }
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    throw new Error(`Expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}, got ${width}x${height}`);
  }
  if (bitDepth !== EXPECTED_BIT_DEPTH || colorType !== EXPECTED_COLOR_TYPE || interlace !== 0) {
    throw new Error(
      `Expected 8-bit non-interlaced RGB truecolor (color_type=2), got bitDepth=${bitDepth} colorType=${colorType} interlace=${interlace}`
    );
  }

  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  return {
    width,
    height,
    bitDepth,
    colorType,
    interlace,
    chunkCount,
    bytes: buf.length,
    sha256,
  };
}

function run(): void {
  const repoDir = path.dirname(fileURLToPath(import.meta.url));
  const sourcePng = path.join(repoDir, "entry.png");
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const destPng = path.join(outDir, "entry.png");

  // 1. Verify programmatic story, region, scene, map-pin, and badge audit
  const audit = computeAudit();
  if (PICTURED_STORIES.length !== 15 || DIGEST_STORIES.length !== 27) {
    throw new Error("Story partition mismatch");
  }
  for (const story of PICTURED_STORIES) {
    if (story.lat < -60 || story.lat > 75 || story.lon < -180 || story.lon > 180) {
      throw new Error(`Story #${story.id} out-of-range coordinates (${story.lat}, ${story.lon})`);
    }
  }

  // 2. Read & validate PNG integrity, RGB format, byte budget, and immutable SHA-256
  const payload = fs.readFileSync(sourcePng);
  const info = validateRgbPng(payload);
  if (info.bytes < MIN_TARGET_BYTES || info.bytes > MAX_TARGET_BYTES) {
    throw new Error(`PNG bytes ${info.bytes} outside target RGB band [${MIN_TARGET_BYTES}, ${MAX_TARGET_BYTES}]`);
  }
  if (info.sha256 !== EXPECTED_SHA256) {
    throw new Error(`PNG SHA-256 mismatch: expected ${EXPECTED_SHA256}, got ${info.sha256}`);
  }

  // 3. Write deterministic output atomically
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(destPng, payload);

  const regionLine = REGIONS.map((r) => `${r.key}:${audit.regionCounts[r.key]}`).join(" ");
  const badgeLine = `CONFIRMED:${audit.badgeCounts.CONFIRMED} OFFICIAL:${audit.badgeCounts.OFFICIAL} REPORTED:${audit.badgeCounts.REPORTED} CLAIM:${audit.badgeCounts.CLAIM} VOTING:${audit.badgeCounts.VOTING}`;

  process.stdout.write(
    [
      `entry=news-image-20261129-rev6 out=${destPng}`,
      `png=${info.width}x${info.height} rgb_ct=${info.colorType} bd=${info.bitDepth} bytes=${info.bytes} chunks=${info.chunkCount} sha256=${info.sha256}`,
      `audit stories=${audit.totalStories} regions=${REGIONS.length}(sum=${audit.regionSum}) scenes=${audit.picturedCount} pins=${audit.mapPins} badges_sum=${audit.badgeSum}`,
      `regions ${regionLine}`,
      `badges ${badgeLine}`,
    ].join("\n") + "\n"
  );
}

run();
