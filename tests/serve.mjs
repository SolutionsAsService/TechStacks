// minimal static server for the generated site (cleanUrls, like the host)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root = join(process.cwd(), 'site');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.xml': 'application/xml', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
export function serve(port = 4180) {
  return new Promise((res) => {
    const s = createServer(async (rq, rs) => {
      let p = normalize(decodeURIComponent(new URL(rq.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
      const tries = [p, p + '.html', join(p, 'index.html'), p + '/_payload.json'];
      for (const t of tries) { try { const f = join(root, t); const st = await stat(f); if (st.isFile()) { const body = await readFile(f); if (rs.headersSent) return; rs.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream' }); rs.end(body); return; } } catch {} }
      try { if (rs.headersSent) return; const body = await readFile(join(root, '404.html')); rs.writeHead(404, { 'content-type': 'text/html' }); rs.end(body); } catch { if (!rs.headersSent) rs.writeHead(404); rs.end('404'); }
    }).listen(port, () => res(s));
  });
}
if (process.argv[1].endsWith('serve.mjs')) { await serve(Number(process.env.PORT ?? 4180)); console.log('serving site/ on', process.env.PORT ?? 4180); }
