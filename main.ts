import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_ENTRY_BYTES = 1024 * 1024;
const MAX_DIMENSION = 1024;

function buildCrc32Table(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrc32Table();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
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
}

function verifyWholePng(data: Buffer): VerifiedPngMeta {
  if (data.length === 0 || data.length > MAX_ENTRY_BYTES) {
    throw new Error(`Invalid PNG byte length: ${data.length} (max ${MAX_ENTRY_BYTES})`);
  }
  if (data.length < 33 || !data.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("File does not start with a valid PNG signature");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let hasIhdr = false;
  let hasIdat = false;
  let hasIend = false;
  let chunkCount = 0;

  while (offset < data.length) {
    if (offset + 12 > data.length) {
      throw new Error(`Truncated PNG chunk header at offset ${offset}`);
    }
    const len = data.readUInt32BE(offset);
    const typeStart = offset + 4;
    const dataStart = offset + 8;
    const crcStart = dataStart + len;
    const nextOffset = crcStart + 4;

    if (nextOffset > data.length) {
      throw new Error(`Truncated PNG chunk payload at offset ${offset}`);
    }

    const type = data.subarray(typeStart, dataStart).toString("ascii");
    const expectedCrc = data.readUInt32BE(crcStart);
    const computedCrc = crc32(data.subarray(typeStart, crcStart));
    if (expectedCrc !== computedCrc) {
      throw new Error(
        `PNG CRC mismatch in chunk ${type}: expected 0x${expectedCrc.toString(16)}, got 0x${computedCrc.toString(16)}`
      );
    }

    if (chunkCount === 0) {
      if (type !== "IHDR" || len !== 13) {
        throw new Error(`First PNG chunk must be 13-byte IHDR, got ${type} (${len} bytes)`);
      }
      width = data.readUInt32BE(dataStart);
      height = data.readUInt32BE(dataStart + 4);
      bitDepth = data[dataStart + 8];
      colorType = data[dataStart + 9];
      if (width < 1 || width > MAX_DIMENSION || height < 1 || height > MAX_DIMENSION) {
        throw new Error(`Invalid PNG dimensions: ${width}x${height}`);
      }
      if (colorType !== 2 || bitDepth !== 8) {
        throw new Error(
          `Expected 8-bit RGB truecolor PNG (colorType=2, bitDepth=8), got colorType=${colorType}, bitDepth=${bitDepth}`
        );
      }
      hasIhdr = true;
    } else if (type === "IDAT") {
      hasIdat = true;
    } else if (type === "IEND") {
      if (len !== 0 || nextOffset !== data.length) {
        throw new Error("Malformed IEND chunk or trailing bytes after IEND");
      }
      hasIend = true;
    }

    chunkCount += 1;
    offset = nextOffset;
  }

  if (!hasIhdr || !hasIdat || !hasIend) {
    throw new Error(`Incomplete PNG structure: IHDR=${hasIhdr} IDAT=${hasIdat} IEND=${hasIend}`);
  }

  return { width, height, bitDepth, colorType, chunkCount, bytes: data.length };
}

function main(): void {
  const repoDir = path.dirname(fileURLToPath(import.meta.url));
  const sourcePath = path.join(repoDir, "entry.png");
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const destPath = path.join(outDir, "entry.png");

  const bytes = fs.readFileSync(sourcePath);
  const meta = verifyWholePng(bytes);
  const sha256 = crypto.createHash("sha256").update(bytes).digest("hex");

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(destPath, bytes);

  process.stdout.write(
    `wrote ${destPath} (${meta.bytes} bytes, ${meta.width}x${meta.height}, RGB8, ${meta.chunkCount} chunks, sha256=${sha256})\n`
  );
}

main();
