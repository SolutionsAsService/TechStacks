import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { serve } from './serve.mjs';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
await serve(4183);
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('http://localhost:4183' + (process.argv[2] || '/')); await p.waitForTimeout(500);
const r = await p.evaluate(() => { const o = {}; for (const e of document.querySelectorAll('a,button,input,select,summary,[role=button],[tabindex]')) { const r = e.getBoundingClientRect(); if (r.width && (r.height < 44 || r.width < 44)) { const k = e.tagName + '.' + (e.getAttribute('class') ?? '').toString().slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + (e.textContent ?? '').trim().slice(0, 20); o[k] = (o[k] || 0) + 1; } } return o; });
console.log(r); await b.close(); process.exit(0);
