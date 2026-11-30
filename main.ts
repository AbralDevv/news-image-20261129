import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PICTURED, BRIEF, tally } from './stories.ts';

const T = tally();
const buf = readFileSync('entry.png');
const sig = buf.subarray(0, 8).toString('hex');
const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
const depth = buf[24], ctype = buf[25];
const ok = sig === '89504e470d0a1a0a' && w === 1024 && h === 1024 && ctype === 2;
console.log('PNG', w + 'x' + h, 'colour_type=' + ctype + (ctype === 2 ? ' (RGB truecolour)' : ' (NOT RGB)'), 'bytes=' + buf.length, ok ? 'OK' : 'FAIL');
console.log('stories', T.stories, '| pictured', T.pictured, '| brief', T.brief, '| pins', T.pins, '| regions', Object.keys(T.regions).length, '| scenes', PICTURED.length);
console.log('badges', JSON.stringify(T.badges));
console.log('regions', JSON.stringify(T.regions));
const sha = createHash('sha256').update(buf).digest('hex');
console.log('sha256', sha);
const dir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
try { mkdirSync(dir, { recursive: true }); copyFileSync('entry.png', dir + '/entry.png'); console.log('copied to', dir + '/entry.png'); }
catch (e) { console.log('copy skipped:', String(e).slice(0, 90)); }
if (!ok) process.exit(1);
writeFileSync('audit.txt', [w + 'x' + h, 'type=' + ctype, 'bytes=' + buf.length, sha, JSON.stringify(T)].join('\n'), 'utf8');
