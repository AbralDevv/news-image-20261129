import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const SRC = "entry.png";
const MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function fail(msg: string): never {
  console.error("FAIL " + msg);
  process.exit(1);
}

if (!existsSync(SRC)) fail("entry.png not found");
const png = readFileSync(SRC);
if (png.length < 57) fail("file too small");
if (!png.subarray(0, 8).equals(MAGIC)) fail("bad PNG magic");

let off = 8;
let first = true;
let idat = 0;
const chunks: string[] = [];
while (off < png.length) {
  if (off + 12 > png.length) fail("truncated chunk header at " + off);
  const len = png.readUInt32BE(off);
  const type = png.toString("ascii", off + 4, off + 8);
  const dataStart = off + 8;
  const dataEnd = dataStart + len;
  if (dataEnd + 4 > png.length) fail("chunk " + type + " overruns file");
  const declared = png.readUInt32BE(dataEnd);
  const actual = crc32(png.subarray(off + 4, dataEnd));
  if (declared !== actual) fail("CRC mismatch in " + type);
  chunks.push(type + ":" + len);
  if (first) {
    if (type !== "IHDR" || len !== 13) fail("first chunk is not IHDR(13)");
    const w = png.readUInt32BE(dataStart);
    const h = png.readUInt32BE(dataStart + 4);
    const depth = png[dataStart + 8];
    const colorType = png[dataStart + 9];
    const interlace = png[dataStart + 12];
    if (w !== 1024 || h !== 1024) fail("dimensions " + w + "x" + h + ", need 1024x1024");
    if (depth !== 8) fail("bit depth " + depth + ", need 8");
    if (colorType !== 2) fail("color type " + colorType + ", need 2 (RGB)");
    if (interlace !== 0) fail("interlaced PNG");
    first = false;
  } else if (type === "IDAT") {
    idat++;
  }
  off = dataEnd + 4;
  if (type === "IEND") break;
}
if (first) fail("no IHDR parsed");
if (idat === 0) fail("no IDAT data");
if (off !== png.length) fail("trailing bytes after IEND");

const sha = createHash("sha256").update(png).digest("hex");

const dirs = [process.env.MAKEFUN_OUTPUT_DIR, "/output"].filter(
  (d): d is string => typeof d === "string" && d.length > 0
);
let written = "";
for (const d of dirs) {
  try {
    mkdirSync(d, { recursive: true });
    copyFileSync(SRC, join(d, "entry.png"));
    written = join(d, "entry.png");
    break;
  } catch (e) {
    // try the next candidate directory
  }
}
if (!written) {
  writeFileSync("entry.png", png);
  written = "entry.png";
}

console.log("chunks=" + chunks.join(" "));
console.log("bytes=" + png.length + " sha256=" + sha + " out=" + written);
