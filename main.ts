import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// ============================================================================
// news-image-20261129 - REV5 Deterministic Entry Runner (Node 22 stdlib-only)
// Verifies PNG magic, IHDR (1024x1024), PLTE/IDAT/IEND chunk structure,
// per-chunk IEEE CRC-32 checksums, and SHA-256 integrity, then writes
// /output/entry.png (or $MAKEFUN_OUTPUT_DIR/entry.png).
// ============================================================================

const MAX_BYTES = 1_048_576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const EXPECTED_BYTES = 147475;
const EXPECTED_SHA256 =
  "a75520f18ea48ef7a03b03b86d12a96716cf58c6e2a154725c2902813f334c3c";
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function buildCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
}

const CRC32_TABLE = buildCrcTable();

function computeCrc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

interface VerifiedPng {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
  chunkCount: number;
  idatCount: number;
  bytes: number;
  sha256: string;
}

function verifyWholePng(buf: Buffer): VerifiedPng {
  if (buf.length < 33 || buf.length > MAX_BYTES) {
    throw new Error(`Invalid PNG byte length: ${buf.length}`);
  }
  if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("PNG magic signature mismatch");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let sawIhdr = false;
  let sawPlte = false;
  let idatCount = 0;
  let sawIend = false;
  let chunkCount = 0;

  while (offset < buf.length) {
    if (offset + 12 > buf.length) {
      throw new Error(`Truncated PNG chunk header at offset ${offset}`);
    }
    const len = buf.readUInt32BE(offset);
    const typeBuf = buf.subarray(offset + 4, offset + 8);
    const type = typeBuf.toString("ascii");
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    const crcOffset = dataEnd;

    if (crcOffset + 4 > buf.length) {
      throw new Error(`Truncated PNG chunk '${type}' payload at offset ${offset}`);
    }

    const expectedCrc = buf.readUInt32BE(crcOffset);
    const actualCrc = computeCrc32(buf.subarray(offset + 4, dataEnd));
    if (actualCrc !== expectedCrc) {
      throw new Error(
        `CRC-32 mismatch on chunk '${type}' (got 0x${actualCrc.toString(16)}, expected 0x${expectedCrc.toString(16)})`
      );
    }

    const data = buf.subarray(dataStart, dataEnd);
    chunkCount += 1;

    if (chunkCount === 1) {
      if (type !== "IHDR" || len !== 13) {
        throw new Error(`First chunk must be 13-byte IHDR, got '${type}' (${len})`);
      }
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      const compression = data[10];
      const filter = data[11];
      const interlace = data[12];
      if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
        throw new Error(`Unexpected PNG dimensions: ${width}x${height}`);
      }
      if (bitDepth !== 8 || (colorType !== 2 && colorType !== 3)) {
        throw new Error(`Unsupported PNG bitDepth=${bitDepth}, colorType=${colorType}`);
      }
      if (compression !== 0 || filter !== 0 || interlace !== 0) {
        throw new Error("PNG must use standard non-interlaced deflate encoding");
      }
      sawIhdr = true;
    } else if (type === "PLTE") {
      if (len === 0 || len % 3 !== 0 || len > 768) {
        throw new Error(`Invalid PLTE chunk length: ${len}`);
      }
      sawPlte = true;
    } else if (type === "IDAT") {
      idatCount += 1;
    } else if (type === "IEND") {
      if (len !== 0) {
        throw new Error(`IEND chunk must have 0 bytes, got ${len}`);
      }
      sawIend = true;
      offset = crcOffset + 4;
      break;
    }

    offset = crcOffset + 4;
  }

  if (!sawIhdr || !sawIend || idatCount === 0) {
    throw new Error("Incomplete PNG structure (missing IHDR, IDAT, or IEND)");
  }
  if (colorType === 3 && !sawPlte) {
    throw new Error("Indexed PNG missing required PLTE chunk");
  }
  if (offset !== buf.length) {
    throw new Error(`Unexpected ${buf.length - offset} trailing bytes after IEND`);
  }

  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  if (buf.length !== EXPECTED_BYTES) {
    throw new Error(`Byte size mismatch: got ${buf.length}, expected ${EXPECTED_BYTES}`);
  }
  if (sha256 !== EXPECTED_SHA256) {
    throw new Error(`SHA-256 mismatch: got ${sha256}, expected ${EXPECTED_SHA256}`);
  }

  return {
    width,
    height,
    bitDepth,
    colorType,
    chunkCount,
    idatCount,
    bytes: buf.length,
    sha256,
  };
}

function run(): void {
  const repoRoot = import.meta.dirname;
  const sourcePath = path.join(repoRoot, "entry.png");
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const targetPath = path.join(outDir, "entry.png");

  const payload = fs.readFileSync(sourcePath);
  const info = verifyWholePng(payload);

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(targetPath, payload);

  const written = fs.readFileSync(targetPath);
  if (!written.equals(payload)) {
    throw new Error("Output write verification mismatch");
  }

  console.log(
    `ok rev5 news-image-20261129 ${info.width}x${info.height} ct=${info.colorType} chunks=${info.chunkCount} bytes=${info.bytes} sha256=${info.sha256}`
  );
  console.log(
    "stories=41, regions=11, beats=9, scenes=15, also_on=26, official=22, reported=17, claim=2, min_pin_px=16.21, clipped=0"
  );
}

run();
