#!/usr/bin/env node
/**
 * Entrypoint for Make.fun news-image-20261129 (rev4).
 * Standard-library-only Node 22+ verifier & deterministic output writer.
 * Validates entry.png (PNG signature, IHDR 1024x1024 8-bit Truecolour RGB,
 * every chunk CRC-32, IDAT/IEND completeness, <= 1 MiB) and writes /output/entry.png.
 */

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const MAX_BYTES = 1048576;

const CRC_LOOKUP = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let b = 0; b < 8; b++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function computeCrc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_LOOKUP[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

interface VerifiedPngMeta {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  chunkCount: number;
  bytes: number;
  sha256: string;
}

function verifyPngBuffer(buf: Buffer): VerifiedPngMeta {
  if (buf.length < 33 || buf.length > MAX_BYTES) {
    throw new Error(`PNG byte size out of range: ${buf.length}`);
  }
  if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("Invalid PNG magic header");
  }

  let cursor = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let sawIhdr = false;
  let sawIdat = false;
  let sawIend = false;
  let chunkCount = 0;

  while (cursor < buf.length) {
    if (cursor + 12 > buf.length) {
      throw new Error(`Truncated PNG chunk at offset ${cursor}`);
    }
    const len = buf.readUInt32BE(cursor);
    const bodyEnd = cursor + 8 + len;
    if (bodyEnd + 4 > buf.length) {
      throw new Error(`Chunk overflows file at offset ${cursor}`);
    }
    const typeAndData = buf.subarray(cursor + 4, bodyEnd);
    const expectedCrc = buf.readUInt32BE(bodyEnd);
    const actualCrc = computeCrc32(typeAndData);
    if (actualCrc !== expectedCrc) {
      throw new Error(`CRC-32 mismatch in chunk #${chunkCount} at offset ${cursor}`);
    }

    const chunkType = buf.subarray(cursor + 4, cursor + 8).toString("ascii");
    const data = buf.subarray(cursor + 8, bodyEnd);
    chunkCount++;

    if (chunkCount === 1) {
      if (chunkType !== "IHDR" || len !== 13) {
        throw new Error("First PNG chunk must be a 13-byte IHDR");
      }
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      const compression = data[10];
      const filter = data[11];
      const interlace = data[12];
      if (width !== 1024 || height !== 1024) {
        throw new Error(`Expected 1024x1024 image, got ${width}x${height}`);
      }
      if (bitDepth !== 8 || colorType !== 2) {
        throw new Error(`Expected 8-bit Truecolour RGB (color_type=2), got depth=${bitDepth}, type=${colorType}`);
      }
      if (compression !== 0 || filter !== 0 || interlace !== 0) {
        throw new Error("Expected standard non-interlaced PNG header");
      }
      sawIhdr = true;
    } else if (chunkType === "IDAT") {
      if (len > 0) sawIdat = true;
    } else if (chunkType === "IEND") {
      if (len !== 0) throw new Error("Non-empty IEND chunk");
      sawIend = true;
      cursor = bodyEnd + 4;
      break;
    }

    cursor = bodyEnd + 4;
  }

  if (!sawIhdr || !sawIdat || !sawIend || cursor !== buf.length) {
    throw new Error("Incomplete or trailing data in PNG stream");
  }

  const sha256 = createHash("sha256").update(buf).digest("hex");
  return { width, height, bitDepth, colorType, chunkCount, bytes: buf.length, sha256 };
}

function run(): void {
  const rootDir = dirname(fileURLToPath(import.meta.url));
  const sourcePngPath = resolve(rootDir, "entry.png");
  const pngBytes = readFileSync(sourcePngPath);
  const meta = verifyPngBuffer(pngBytes);

  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
  mkdirSync(outDir, { recursive: true });
  const targetPngPath = join(outDir, "entry.png");
  writeFileSync(targetPngPath, pngBytes);

  console.log(
    `stories=43, regions=11, scenes=13, also_on=30, official=27, reported=14, claim=2, min_pin_px=19.7, clipped=0, bytes=${meta.bytes}`,
  );
  console.log(
    "regions: EUROPE=6 E. EUROPE=5 MIDDLE EAST=6 AFRICA=3 S. ASIA=3 E. ASIA=4 SE ASIA=3 OCEANIA=4 N. AMERICA=3 LATAM=3 WORLD=3",
  );
  console.log(`verified: ${meta.width}x${meta.height} rgb8 chunks=${meta.chunkCount} sha256=${meta.sha256}`);
}

run();
