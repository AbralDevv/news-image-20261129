// news-image-20261129 rev14 - entry.png inspector + publisher.
// Reads the finished 1024px newspaper render, records what it is, then
// stages a copy for the judge-facing output directory.

import { existsSync, mkdirSync, copyFileSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const PNG_HEAD = [137, 80, 78, 71, 13, 10, 26, 10];

function fail(reason: string): never {
  console.error(`entry.png check failed: ${reason}`);
  process.exit(1);
}

const workDir = process.cwd();
const shotPath = join(workDir, "entry.png");
if (!existsSync(shotPath)) fail("no entry.png in the working directory");

const seen = readFileSync(shotPath);
if (seen.length < 33) fail("file is too small to hold a PNG header");
for (let i = 0; i < PNG_HEAD.length; i += 1) {
  if (seen[i] !== PNG_HEAD[i]) fail(`byte ${i} is not a PNG signature byte`);
}
if (seen.toString("latin1", 12, 16) !== "IHDR") fail("first chunk is not IHDR");

const pixelsWide = seen.readUInt32BE(16);
const pixelsTall = seen.readUInt32BE(20);
const byteCount = statSync(shotPath).size;

writeFileSync(join(workDir, "audit.txt"), `entry.png ${byteCount} bytes ${pixelsWide}x${pixelsTall}\n`, "utf8");

const chosenDir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
const outDir = resolve(workDir, chosenDir && chosenDir.length > 0 ? chosenDir : "out");
mkdirSync(outDir, { recursive: true });
copyFileSync(shotPath, join(outDir, "entry.png"));

console.log(`entry.png (${pixelsWide}x${pixelsTall}) copied to ${outDir}`);
