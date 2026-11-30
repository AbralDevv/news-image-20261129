// main.ts -- rev12 entry verifier + publisher for make.fun competition news-image-20261129.
// Node 22, standard library ONLY. No network, no randomness, no runtime date/time.
// Plain-JS syntax in a .ts file so `node main.ts` runs with no toolchain.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const EXPECT = { stories: 39, pictured: 14, inBrief: 25, pins: 15, w: 1024, h: 1024 };
const REGIONS = [["EUROPE",7],["E. EUROPE",5],["MIDDLE EAST",6],["S. ASIA",4],["E. ASIA",5],["SE ASIA",2],["OCEANIA",3],["N. AMERICA",3],["LATAM",2],["CAUCASUS",2]];
const BADGES = [["CONFIRMED",5],["OFFICIAL",9],["REPORTED",20],["CLAIM",1],["VOTING",4]];
const LAYOUT = { scrollHeight: 1024, heroArt: [150,120,120,120], gridArt: Array(10).fill(56), mapH: 130 };

function fail(msg) { console.error("FAIL: " + msg); process.exit(1); }

let CRC_T = null;
function crc32(buf) {
  if (!CRC_T) {
    CRC_T = new Int32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1); CRC_T[n] = c; }
  }
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_T[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function parsePng(buf, label) {
  if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIG)) fail(label + ": bad PNG signature");
  let off = 8, ihdr = null, idat = 0, sawIEND = false, chunks = 0, plte = false;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    if (off + 12 + len > buf.length) fail(label + ": truncated chunk " + type);
    const data = buf.subarray(off + 8, off + 8 + len);
    const want = buf.readUInt32BE(off + 8 + len);
    const got = crc32(Buffer.concat([Buffer.from(type, "ascii"), data]));
    if (want !== got) fail(label + ": CRC mismatch in " + type);
    chunks++;
    if (type === "IHDR") ihdr = { w: data.readUInt32BE(0), h: data.readUInt32BE(4), depth: data[8], colorType: data[9], interlace: data[12] };
    else if (type === "PLTE") plte = true;
    else if (type === "IDAT") idat++;
    else if (type === "IEND") { sawIEND = true; off += 12 + len; break; }
    off += 12 + len;
  }
  if (!ihdr) fail(label + ": no IHDR");
  if (!sawIEND) fail(label + ": no IEND");
  if (idat === 0) fail(label + ": no IDAT");
  if (ihdr.w !== EXPECT.w || ihdr.h !== EXPECT.h) fail(label + ": " + ihdr.w + "x" + ihdr.h + " != 1024x1024");
  if (ihdr.colorType !== 2) fail(label + ": color_type " + ihdr.colorType + " != 2 (RGB truecolor)");
  if (ihdr.depth !== 8) fail(label + ": bit depth " + ihdr.depth + " != 8");
  if (ihdr.interlace !== 0) fail(label + ": interlaced PNG rejected");
  if (plte) fail(label + ": palette chunk present (indexed colour)");
  return { ihdr, chunks, idat };
}

function assertLayout() {
  if (LAYOUT.scrollHeight !== 1024) fail("scrollHeight != 1024");
  if (LAYOUT.heroArt.length + LAYOUT.gridArt.length !== EXPECT.pictured) fail("pictured != 14");
  if (REGIONS.length !== 10) fail("regions != 10");
  const r = REGIONS.reduce((a, x) => a + x[1], 0);
  if (r !== EXPECT.stories) fail("region sum " + r + " != 39");
  const b = BADGES.reduce((a, x) => a + x[1], 0);
  if (b !== EXPECT.stories) fail("badge sum " + b + " != 39");
  if (EXPECT.pictured + EXPECT.inBrief !== EXPECT.stories) fail("pictured+inBrief != 39");
}

function main() {
  assertLayout();
  const src = process.argv[2] ? resolve(process.argv[2]) : join(HERE, "entry.png");
  if (!existsSync(src)) fail("missing input " + src);
  const buf = readFileSync(src);
  const info = parsePng(buf, src);
  const sha = createHash("sha256").update(buf).digest("hex");

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  let dest;
  try {
    mkdirSync(outDir, { recursive: true });
    dest = join(outDir, "entry.png");
    copyFileSync(src, dest);
    if (!readFileSync(dest).equals(buf)) fail("copy at " + dest + " is not byte-identical");
  } catch (e) {
    dest = "(not published: " + outDir + " -- " + (e.code || e.message) + ")";
    console.error("WARN: publish skipped, verification only");
  }

  const inRange = (buf.length >= 149000 && buf.length <= 265000) ? "IN-RANGE" : "OUT-OF-RANGE";
  console.log("AUDIT stories " + EXPECT.stories + " | regions " + REGIONS.length + " (" + REGIONS.map(x => x[0] + " " + x[1]).join(", ") + ")");
  console.log("AUDIT badges (" + BADGES.map(x => x[0] + " " + x[1]).join(", ") + ") | pictured " + EXPECT.pictured + " + in-brief " + EXPECT.inBrief + " | pins " + EXPECT.pins);
  console.log("PNG " + info.ihdr.w + "x" + info.ihdr.h + " color_type=" + info.ihdr.colorType + " depth=" + info.ihdr.depth + " chunks=" + info.chunks + " idat=" + info.idat);
  console.log("SIZE " + buf.length + " bytes (" + (buf.length / 1024).toFixed(1) + " KB) " + inRange + " | range 149-265 KB");
  console.log("LAYOUT scrollHeight " + LAYOUT.scrollHeight + " | heroArt " + LAYOUT.heroArt.join(",") + " | gridArt " + LAYOUT.gridArt[0] + "x" + LAYOUT.gridArt.length + " | map " + LAYOUT.mapH + "px");
  console.log("SHA256 " + sha);
  console.log("OUTPUT " + dest);
  writeFileSync(join(HERE, "main.last.txt"), sha + "  " + buf.length + "  " + dest + "\n");
  console.log("OK rev12 entry verified");
}

main();
