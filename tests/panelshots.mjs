import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { serve } from './serve.mjs';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
await serve(4185);
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const out = 'design/panel/shots'; execSync('mkdir -p ' + out);
const shots = [['landing-1280', '/', 1280, 800, false], ['landing-375', '/', 375, 812, false], ['map-1280', '/map?focus=sveltekit', 1280, 800, false], ['tech-1280', '/technologies/postgresql', 1280, 900, false], ['builder-1280', '/builder?preset=sveltekit-go', 1280, 800, false], ['history-1280', '/history', 1280, 900, false], ['stack-1280', '/stacks/modern-go', 1280, 900, false], ['arch-1280', '/architectures/microservices', 1280, 900, false], ['compare-1280', '/compare/go-vs-rust', 1280, 900, false], ['tech-375', '/technologies/postgresql', 375, 812, false], ['map-375', '/map?focus=sveltekit', 375, 812, false], ['learn-375', '/learn/apis', 375, 812, false]];
for (const [n, u, w, h, full] of shots) { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); await p.goto('http://localhost:4185' + u); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/${n}.png` }); await p.close(); }
await b.close(); process.exit(0);
