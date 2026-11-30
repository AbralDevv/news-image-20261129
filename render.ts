import { writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { pageHtml } from './render-page.ts';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const htmlPath = process.cwd() + '/page.html';
writeFileSync(htmlPath, pageHtml());
const out = process.cwd() + '/entry.png';
const args = ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1024,1024', '--force-device-scale-factor=1', '--disable-lcd-text', '--virtual-time-budget=4000', `--screenshot=${out}`, 'file://' + htmlPath];
import { openSync } from 'node:fs';
const fd = openSync(process.cwd() + '/render.log', 'w');
const p = spawn(CHROME, args, { detached: true, stdio: ['ignore', fd, fd] });
p.unref();
console.log('page.html written; chromium pid', p.pid);
