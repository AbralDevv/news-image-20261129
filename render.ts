import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { page } from './render-page.ts';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const out = process.argv[2] || 'entry.png';
const html = resolve('page.html');
writeFileSync(html, page(), 'utf8');
const abs = resolve(out);
const t0 = Date.now();
execFileSync(CHROME, ['--no-sandbox','--disable-gpu','--hide-scrollbars','--window-size=1024,1024',
  '--force-device-scale-factor=1','--disable-lcd-text','--screenshot=' + abs,'file://' + html], { stdio: 'inherit' });
console.log('rendered', abs, ((Date.now() - t0) / 1000).toFixed(1) + 's');
