import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const EXPECTED_COLOR_TYPE_RGB = 2;
const EXPECTED_SHA256 = "21cadc41f49967f5d0b8846d8428a6d032c56d44576fab4f59485f4cd1ce6aa1";

interface EditionAudit {
  date: string;
  cutoffUtc: string;
  stories: number;
  regions: number;
  scenes: number;
  alsoOn: number;
  official: number;
  reported: number;
  claim: number;
  minPinPx: number;
  clipped: number;
  regionCounts: ReadonlyArray<readonly [string, number]>;
}

const EDITION_AUDIT: EditionAudit = {
  date: "Sunday, 29 November 2026",
  cutoffUtc: "05:30 UTC",
  stories: 43,
  regions: 11,
  scenes: 13,
  alsoOn: 30,
  official: 27,
  reported: 14,
  claim: 2,
  minPinPx: 19.5,
  clipped: 0,
  regionCounts: [
    ["EUROPE", 6],
    ["E. EUROPE", 5],
    ["MIDDLE EAST", 6],
    ["AFRICA", 3],
    ["S. ASIA", 3],
    ["E. ASIA", 4],
    ["SE ASIA", 3],
    ["OCEANIA", 4],
    ["N. AMERICA", 3],
    ["LATAM", 3],
    ["WORLD", 3],
  ],
};

const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function verifyPngStructure(buf: Buffer): { width: number; height: number; bitDepth: number; colorType: number } {
  if (buf.length < 33 || buf.length > MAX_BYTES) {
    throw new Error(`PNG size out of bounds: ${buf.length} bytes`);
  }
  if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("Invalid PNG magic header");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = -1;
  let sawIhdr = false;
  let sawIdat = false;
  let sawIend = false;

  while (offset + 12 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const chunkType = buf.subarray(offset + 4, offset + 8).toString("ascii");
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;
    const crcEnd = dataEnd + 4;
    if (crcEnd > buf.length) {
      throw new Error(`Truncated PNG chunk: ${chunkType}`);
    }

    const storedCrc = buf.readUInt32BE(dataEnd);
    const computedCrc = crc32(buf.subarray(offset + 4, dataEnd));
    if (storedCrc !== computedCrc) {
      throw new Error(`PNG CRC-32 mismatch in chunk ${chunkType}`);
    }

    if (chunkType === "IHDR") {
      if (length !== 13) throw new Error(`Invalid IHDR length: ${length}`);
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf.readUInt8(dataStart + 8);
      colorType = buf.readUInt8(dataStart + 9);
      const interlace = buf.readUInt8(dataStart + 12);
      if (interlace !== 0) throw new Error(`Expected non-interlaced PNG, got ${interlace}`);
      sawIhdr = true;
    } else if (chunkType === "IDAT") {
      sawIdat = true;
    } else if (chunkType === "IEND") {
      sawIend = true;
      if (crcEnd !== buf.length) {
        throw new Error("Trailing bytes found after PNG IEND chunk");
      }
      break;
    }

    offset = crcEnd;
  }

  if (!sawIhdr || !sawIdat || !sawIend) {
    throw new Error(`Incomplete PNG chunks (IHDR=${sawIhdr}, IDAT=${sawIdat}, IEND=${sawIend})`);
  }
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    throw new Error(`Unexpected PNG dimensions: ${width}x${height}`);
  }
  if (bitDepth !== 8 || colorType !== EXPECTED_COLOR_TYPE_RGB) {
    throw new Error(`Expected 8-bit RGB (color_type=2), got depth=${bitDepth} colorType=${colorType}`);
  }

  return { width, height, bitDepth, colorType };
}

function verifyAuditCounts(audit: EditionAudit): void {
  const regionSum = audit.regionCounts.reduce((acc, [, n]) => acc + n, 0);
  if (regionSum !== audit.stories) {
    throw new Error(`Region sum ${regionSum} != stories ${audit.stories}`);
  }
  if (audit.scenes + audit.alsoOn !== audit.stories) {
    throw new Error(`Scenes + AlsoOn != stories`);
  }
  if (audit.official + audit.reported + audit.claim !== audit.stories) {
    throw new Error(`Badge tally != stories`);
  }
}

function resolveOutputDir(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  return envDir && envDir.length > 0 ? envDir : "/output";
}

function run(): void {
  verifyAuditCounts(EDITION_AUDIT);

  const sourcePng = path.join(import.meta.dirname, "entry.png");
  const pngBytes = fs.readFileSync(sourcePng);

  verifyPngStructure(pngBytes);

  const digest = crypto.createHash("sha256").update(pngBytes).digest("hex");
  if (digest !== EXPECTED_SHA256) {
    throw new Error(`Unexpected entry.png SHA-256: got ${digest}, expected ${EXPECTED_SHA256}`);
  }

  const outDir = resolveOutputDir();
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, "entry.png");
  fs.writeFileSync(outFile, pngBytes);

  const regSummary = EDITION_AUDIT.regionCounts.map(([k, v]) => `${k}=${v}`).join(" ");
  console.log(
    `stories=${EDITION_AUDIT.stories}, regions=${EDITION_AUDIT.regions}, scenes=${EDITION_AUDIT.scenes}, also_on=${EDITION_AUDIT.alsoOn}, official=${EDITION_AUDIT.official}, reported=${EDITION_AUDIT.reported}, claim=${EDITION_AUDIT.claim}, min_pin_px=${EDITION_AUDIT.minPinPx}, clipped=${EDITION_AUDIT.clipped}, bytes=${pngBytes.length}`
  );
  console.log(`regions: ${regSummary}`);
}

run();
