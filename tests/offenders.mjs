import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { serve } from './serve.mjs';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const { chromium } = pw;
await serve(4182);
const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 360, height: 800 } });
for (const u of process.argv.slice(2)) {
  await p.goto('http://localhost:4182' + u); await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const W = document.documentElement.clientWidth; const out = [];
    for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.right > W + 1 && r.width > 0) { let a = e, anc = false; while ((a = a.parentElement)) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { anc = true; break; } } if (!anc) out.push(e.tagName + '.' + (e.className.baseVal ?? e.className).toString().slice(0, 50) + ' ' + Math.round(r.right)); } }
    return out.slice(0, 6); });
  console.log(u, JSON.stringify(r));
}
await b.close(); process.exit(0);
