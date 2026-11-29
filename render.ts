import { writeFileSync, existsSync, unlinkSync, statSync, renameSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { buildPage } from './render-page.ts';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';

const html = buildPage();
writeFileSync('page.html', html);
console.log('page.html written', html.length, 'bytes');

if (process.argv.includes('--html-only')) process.exit(0);

const out = resolve('entry.png');
if (existsSync(out)) unlinkSync(out);
const args = ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--disable-lcd-text',
  '--window-size=1024,1024', '--force-device-scale-factor=1', `--screenshot=${out}`, 'file://' + resolve('page.html')];
const r = spawnSync(CHROME, args, { stdio: 'inherit', timeout: 90000 });
if (r.error) console.error('spawn error', r.error.message);
if (!existsSync(out)) { console.error('NO PNG PRODUCED'); process.exit(1); }
console.log('entry.png raw', statSync(out).size, 'bytes');
{
  const o = spawnSync('python3', ['pngopt.py', out, out + '.opt'], { stdio: 'inherit', timeout: 120000 });
  if (o.error) console.error('pngopt error', o.error.message);
  if (!existsSync(out + '.opt')) { console.error('PNGOPT FAILED'); process.exit(1); }
  renameSync(out + '.opt', out);
}
console.log('entry.png', statSync(out).size, 'bytes');
