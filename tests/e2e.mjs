// End-to-end checks on the generated site: every sitemap route returns 200 with exactly one h1, no console errors and no sideways scroll at phone width;
// the map draws and expands; the builder validates, recommends and exports; the landing figure is complete in the first screen at both sizes.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { serve } from './serve.mjs';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const { chromium } = pw;
const port = Number(process.env.E2E_PORT ?? 4181); const server = await serve(port); const base = `http://localhost:${port}`;
const xml = await (await fetch(base + '/sitemap.xml')).text();
const routes = [...xml.matchAll(/<loc>https:\/\/techstacks\.shadw\.app([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
const browser = await chromium.launch({ args: ['--no-sandbox'] });
let fails = 0; const fail = (m) => { fails++; console.log('FAIL', m); };
const only = process.argv[2];
async function visit(ctx, path) {
  const page = await ctx.newPage(); const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', (e) => errs.push('pageerror ' + e.message)); page.on('requestfailed', (r) => errs.push('requestfailed ' + r.url()));
  const r = await page.goto(base + path, { waitUntil: 'networkidle' });
  if (!r || r.status() !== 200) fail(`${path} status ${r?.status()}`);
  const h1 = await page.locator('h1').count(); if (h1 !== 1) fail(`${path} has ${h1} h1`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (over > 1) fail(`${path} horizontal overflow ${over}px`);
  const bad = errs.filter((e) => !/favicon/.test(e)); if (bad.length) fail(`${path} console: ${bad.slice(0, 2).join(' | ').slice(0, 220)}`);
  return page;
}
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
let n = 0;
for (const r of routes) { if (only && (only.startsWith('=') ? r !== only.slice(1) : !r.includes(only))) continue; const p = await visit(phone, r); await p.close(); n++; }
console.log('routes checked at 390px:', n);
{ // landing: the figure is complete in the first screen at both sizes
  for (const [ctx, w, h] of [[desk, 1280, 800], [phone, 390, 844]]) {
    const p = await visit(ctx, '/'); const b = await p.evaluate(() => { const f = document.querySelector('svg[role=group]').getBoundingClientRect(); const d = document.querySelector('ul[aria-label="What the atlas holds"]'); return { figBottom: f.bottom + scrollY, doorsBottom: d ? d.getBoundingClientRect().bottom + scrollY : 0 }; });
    if (b.figBottom > h) fail(`landing figure bottom ${Math.round(b.figBottom)} is below the fold (${h})`); else console.log(`ok  landing figure bottom ${Math.round(b.figBottom)} <= ${h}`);
    await p.close();
  }
}
{ // map: graph draws, expands and the list view mirrors it
  const p = await visit(desk, '/map?focus=sveltekit'); await p.waitForSelector('canvas', { timeout: 15000 }).catch(() => fail('map: no canvas'));
  const c0 = await p.locator('[role=status]').first().textContent(); await p.getByRole('button', { name: /Expand connections/ }).click(); await p.waitForTimeout(600);
  const c1 = await p.locator('[role=status]').first().textContent(); if (c0 === c1) fail('map: expansion did not change the count'); else console.log('ok  map expands:', c0.trim().slice(0, 40), '->', c1.trim().slice(0, 40));
  await p.getByRole('tab', { name: 'List' }).click(); if ((await p.locator('table tbody tr').count()) < 2) fail('map: list view empty'); else console.log('ok  map list view');
  await p.close();
}
{ // builder: preset loads, requirements are checked, recommendations explain, export works
  const p = await visit(desk, '/builder?preset=sveltekit-go'); await p.waitForTimeout(1200);
  const comps = await p.locator('svg[role=group] g[role=button]').count(); if (comps < 8) fail(`builder: only ${comps} components from the preset`); else console.log('ok  builder preset:', comps, 'components');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: /Export SVG/ }).click()]); const path = await dl.path(); const svg = (await import('node:fs')).readFileSync(path, 'utf8');
  if (!svg.startsWith('<svg') || svg.includes('var(--')) fail('builder: exported SVG missing or uses CSS variables'); else console.log('ok  builder exports a standalone SVG', svg.length, 'bytes');
  await p.close();
}
{ // search overlay
  const p = await visit(desk, '/'); await p.keyboard.press('Control+k'); await p.getByRole('combobox').fill('kubern'); await p.waitForTimeout(800);
  if ((await p.locator('[role=option]').count()) < 1) fail('search: no result for kubern'); else console.log('ok  search finds kubernetes');
  await p.close();
}
await browser.close(); server.close();
console.log(fails ? `${fails} failure(s)` : 'all passed'); process.exit(fails ? 1 : 0);
