// Validates data/**/*.json with the Zod schemas and writes everything the app reads:
//   src/lib/data/generated/*.json  (server-side page data)   static/data/*.json  (client graph, search index)
// Layouts (hero force layout, ELK layouts of every diagram) are computed here, at build time, so the pages render complete SVG without JavaScript.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { forceSimulation, forceLink, forceManyBody, forceCollide, forceX, forceY } from 'd3-force';
import ELK from 'elkjs/lib/elk.bundled.js';
import { z } from 'zod';
import { marked } from 'marked';
import { REGISTRY, CATEGORIES, LESSONS, STACK_SLUGS, ARCHITECTURE_SLUGS, INFRA_DIAGRAM_SLUGS, COMPARISON_SLUGS, type Category } from '../src/lib/data/registry';
import { technology, relationship, stack, architecture, infraDiagram, infraTopic, comparison, glossaryTerm, historyFile, lessonMeta, type Diagram } from '../src/lib/data/schema';

const readDir = (d: string) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.json')).sort() : []);
const readJson = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const out = 'src/lib/data/generated';
mkdirSync(out, { recursive: true }); mkdirSync('static/data', { recursive: true });
const warn: string[] = [];
const parseAll = <T extends z.ZodTypeAny>(dir: string, schema: T, label: string): z.infer<T>[] => {
  const rows: z.infer<T>[] = [];
  for (const f of readDir(dir)) for (const [i, r] of ((j) => (Array.isArray(j) ? j : [j]) as unknown[])(readJson(`${dir}/${f}`)).entries()) { const p = schema.safeParse(r); if (p.success) rows.push(p.data); else warn.push(`${label} ${f}[${i}]: ${p.error.issues[0].path.join('.')} ${p.error.issues[0].message}`); }
  return rows;
};

const techs = parseAll('data/technologies', technology, 'technology');
const rels = parseAll('data/relationships', relationship, 'relationship');
const slugs = new Set(techs.map((t) => t.slug));
const edges = rels.filter((r) => slugs.has(r.source) && slugs.has(r.target));
if (edges.length !== rels.length) warn.push(`${rels.length - edges.length} relationships point at technologies that have no record yet`);
const stacks = parseAll('data/stacks', stack, 'stack');
const archs = parseAll('data/architectures', architecture, 'architecture');
const infraDiagrams = parseAll('data/infrastructure/diagrams', infraDiagram, 'infrastructure diagram');
const infraTopics = parseAll('data/infrastructure/topics', infraTopic, 'infrastructure topic');
const comparisons = parseAll('data/comparisons', comparison, 'comparison');
const glossary = parseAll('data/glossary', glossaryTerm, 'glossary');
const history = existsSync('data/history.json') ? (() => { const p = historyFile.safeParse(readJson('data/history.json')); if (!p.success) { warn.push('history: ' + p.error.issues[0].path.join('.') + ' ' + p.error.issues[0].message); return null; } return p.data; })() : null;

// lessons: markdown with front matter in src/content/learn/*.md
const lessonFiles = existsSync('src/content/learn') ? readdirSync('src/content/learn').filter((f) => f.endsWith('.md')) : [];
const lessonHtml: Record<string, string> = {};
const lessons = lessonFiles.map((f) => {
  const raw = readFileSync(`src/content/learn/${f}`, 'utf8'); const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) { warn.push(`lesson ${f}: no front matter`); return null; }
  const fm: Record<string, unknown> = {}; let cur = '';
  for (const line of m[1].split('\n')) { const kv = line.match(/^([a-z_]+):\s*(.*)$/); if (kv) { cur = kv[1]; const v = kv[2].trim(); fm[cur] = v === '' ? [] : v.startsWith('[') || v.startsWith('{') || v.startsWith('"') || /^\d+$/.test(v) ? JSON.parse(v) : v; } else if (/^\s+-\s/.test(line) && Array.isArray(fm[cur])) { (fm[cur] as unknown[]).push(JSON.parse(line.replace(/^\s+-\s/, ''))); } }
  const p = lessonMeta.safeParse(fm); if (!p.success) { warn.push(`lesson ${f}: ${p.error.issues[0].path.join('.')} ${p.error.issues[0].message}`); return null; }
  const body = raw.slice(m[0].length); lessonHtml[p.data.slug] = marked.parse(body, { async: false }) as string;
  return { ...p.data, words: body.split(/\s+/).length };
}).filter(Boolean) as (z.infer<typeof lessonMeta> & { words: number })[];

// ---- the graph (client), search index, listings -------------------------------------------------
const degree = new Map<string, number>(); edges.forEach((e) => { degree.set(e.source, (degree.get(e.source) ?? 0) + 1); degree.set(e.target, (degree.get(e.target) ?? 0) + 1); });
const reg = new Map(REGISTRY.map((r) => [r.slug, r]));
const graph = {
  nodes: techs.map((t) => ({ slug: t.slug, name: t.name, category: t.category, subcategory: t.subcategory, summary: t.summary, sections: reg.get(t.slug)!.sections, first_release: t.meta.first_release, degree: degree.get(t.slug) ?? 0 })),
  edges: edges.map((e) => ({ s: e.source, t: e.target, type: e.type, req: e.requirement, conf: e.confidence, desc: e.description, ev: e.evidence }))
};
writeFileSync('static/data/graph.json', JSON.stringify(graph));
const search = [
  ...techs.map((t) => ({ id: `t:${t.slug}`, kind: 'Technology', title: t.name, text: `${t.summary} ${t.subcategory}`, href: `/technologies/${t.slug}`, category: t.category })),
  ...stacks.map((s) => ({ id: `s:${s.slug}`, kind: 'Stack', title: s.name, text: s.summary, href: `/stacks/${s.slug}`, category: null })),
  ...archs.map((a) => ({ id: `a:${a.slug}`, kind: 'Architecture', title: a.name, text: a.summary, href: `/architectures/${a.slug}`, category: null })),
  ...comparisons.map((c) => ({ id: `c:${c.slug}`, kind: 'Comparison', title: c.title, text: c.summary, href: `/compare/${c.slug}`, category: null })),
  ...lessons.map((l) => ({ id: `l:${l.slug}`, kind: 'Lesson', title: l.title, text: l.summary, href: `/learn/${l.slug}`, category: null })),
  ...glossary.map((g) => ({ id: `g:${g.slug}`, kind: 'Glossary', title: g.term, text: g.definition, href: `/glossary#${g.slug}`, category: null }))
];
writeFileSync('static/data/search.json', JSON.stringify(search));
writeFileSync('static/data/stacks.json', JSON.stringify(Object.fromEntries(stacks.map((s) => [s.slug, { name: s.name, slugs: [...new Set([...s.components.map((c) => c.technology), ...s.layers.flatMap((l) => l.technologies)])] }]))));

// ---- hero layout: the most connected technologies of each category, clustered, positions fixed at build time --------
const W = 1000, H = 520;
const picks: string[] = [];
for (const c of CATEGORIES) { const inCat = graph.nodes.filter((n) => n.category === c).sort((a, b) => b.degree - a.degree || a.slug.localeCompare(b.slug)).slice(0, 8); inCat.forEach((n) => picks.push(n.slug)); }
const heroSet = new Set(picks);
type HN = { slug: string; name: string; category: Category; x: number; y: number; fx?: number; fy?: number; index?: number };
const centers = new Map<Category, [number, number]>();
CATEGORIES.forEach((c, i) => { const a = (i / CATEGORIES.length) * Math.PI * 2 - Math.PI / 2; centers.set(c, [W / 2 + Math.cos(a) * W * 0.36, H / 2 + Math.sin(a) * H * 0.36]); });
const hn: HN[] = graph.nodes.filter((n) => heroSet.has(n.slug)).map((n, i) => { const [cx, cy] = centers.get(n.category as Category)!; return { slug: n.slug, name: n.name, category: n.category as Category, x: cx + ((i * 37) % 17) - 8, y: cy + ((i * 53) % 13) - 6 }; });
const hl = edges.filter((e) => heroSet.has(e.source) && heroSet.has(e.target)).map((e) => ({ source: e.source, target: e.target, type: e.type }));
const sim = forceSimulation(hn as any).randomSource(() => 0.5).force('link', forceLink(hl as any).id((d: any) => d.slug).distance(70).strength(0.25)).force('charge', forceManyBody().strength(-120)).force('collide', forceCollide(24)).force('x', forceX((d: any) => centers.get(d.category)![0]).strength(0.16)).force('y', forceY((d: any) => centers.get(d.category)![1]).strength(0.16)).stop();
for (let i = 0; i < 400; i++) sim.tick();
// halo area follows the category's technology count (radius ~ sqrt), and every mark is held inside its own halo
const catCount = (c: Category) => graph.nodes.filter((n) => n.category === c).length;
const haloR = (c: Category) => Math.round(16 * Math.sqrt(catCount(c)));
const held = (n: HN) => { const [cx, cy] = centers.get(n.category)!; const r = haloR(n.category) - 9; const dx = n.x - cx, dy = n.y - cy, d = Math.hypot(dx, dy) || 1; const k = d > r ? r / d : 1; return { x: cx + dx * k, y: cy + dy * k }; };
// held marks are then pushed apart (same category, closer than 20px) and held again, so no mark hides another
const pts = hn.map((n) => ({ n, ...held(n) }));
for (let it = 0; it < 60; it++) { for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j]; if (a.n.category !== b.n.category) continue; let dx = b.x - a.x, dy = b.y - a.y; let d = Math.hypot(dx, dy); if (d >= 20) continue; if (d < 0.01) { dx = 1; dy = 0.3; d = 1.04; } const push = (20 - d) / 2; a.x -= (dx / d) * push; a.y -= (dy / d) * push; b.x += (dx / d) * push; b.y += (dy / d) * push; } for (const p of pts) { const q = held({ ...p.n, x: p.x, y: p.y }); p.x = q.x; p.y = q.y; } }
const placed = pts.map((p) => ({ slug: p.n.slug, name: p.n.name, category: p.n.category, x: Math.round(p.x), y: Math.round(p.y) }));
const hero = { w: W, h: H, centers: CATEGORIES.map((c) => ({ category: c, x: Math.round(centers.get(c)![0]), y: Math.round(centers.get(c)![1]), r: haloR(c), count: catCount(c) })), nodes: placed, edges: hl.map((l: any) => ({ s: l.source.slug ?? l.source, t: l.target.slug ?? l.target, type: l.type })) };

// ---- ELK layouts of diagrams ---------------------------------------------------------------------
const elk = new ELK();
type Laid = { w: number; h: number; nodes: { id: string; x: number; y: number; w: number; h: number }[]; edges: { id: string; from: string; to: string; label: string; points: [number, number][] }[] };
async function layout(d: { nodes: { id: string; label: string }[]; edges: { from: string; to: string; label: string }[] }, dir: 'RIGHT' | 'DOWN' = 'RIGHT'): Promise<Laid> {
  const nodeW = 176, nodeH = 54;
  const g: any = { id: 'root', layoutOptions: { 'elk.algorithm': 'layered', 'elk.direction': dir, 'elk.spacing.nodeNode': '34', 'elk.layered.spacing.nodeNodeBetweenLayers': '64', 'elk.edgeRouting': 'ORTHOGONAL', 'elk.padding': '[top=20,left=20,bottom=20,right=20]' },
    children: d.nodes.map((n) => ({ id: n.id, width: nodeW, height: nodeH })), edges: d.edges.map((e, i) => ({ id: `e${i}`, sources: [e.from], targets: [e.to] })) };
  const r: any = await elk.layout(g);
  return {
    w: Math.ceil(r.width), h: Math.ceil(r.height),
    nodes: r.children.map((c: any) => ({ id: c.id, x: Math.round(c.x), y: Math.round(c.y), w: c.width, h: c.height })),
    edges: (r.edges ?? []).map((e: any, i: number) => { const sec = e.sections?.[0]; const pts: [number, number][] = sec ? [[sec.startPoint.x, sec.startPoint.y], ...(sec.bendPoints ?? []).map((b: any) => [b.x, b.y]), [sec.endPoint.x, sec.endPoint.y]].map(([x, y]: any) => [Math.round(x), Math.round(y)]) : []; return { id: `e${i}`, from: d.edges[i].from, to: d.edges[i].to, label: d.edges[i].label, points: pts }; })
  };
}
const layouts: Record<string, Laid> = {};
const safeEdges = (dg: Diagram) => dg.edges.filter((e) => dg.nodes.some((n) => n.id === e.from) && dg.nodes.some((n) => n.id === e.to));
for (const a of archs) layouts[`arch:${a.slug}`] = await layout({ nodes: a.diagram.nodes, edges: safeEdges(a.diagram) });
for (const d of infraDiagrams) layouts[`infra:${d.slug}`] = await layout({ nodes: d.diagram.nodes, edges: safeEdges(d.diagram) });
for (const s of stacks) layouts[`stack:${s.slug}`] = await layout({ nodes: s.deployment.nodes, edges: s.deployment.links.filter((l) => s.deployment.nodes.some((n) => n.id === l.from) && s.deployment.nodes.some((n) => n.id === l.to)) });

const w = (name: string, v: unknown) => writeFileSync(`${out}/${name}.json`, JSON.stringify(v));
w('technologies', techs); w('relationships', edges); w('stacks', stacks); w('architectures', archs); w('infra-diagrams', infraDiagrams); w('infra-topics', infraTopics); w('comparisons', comparisons); w('glossary', glossary); w('history', history ?? { periods: [], milestones: [], lineage: [] }); w('lessons', lessons); w('lesson-html', lessonHtml); w('hero', hero); w('layouts', layouts);
void [LESSONS, STACK_SLUGS, ARCHITECTURE_SLUGS, INFRA_DIAGRAM_SLUGS, COMPARISON_SLUGS];
console.log(`data: ${techs.length} technologies, ${edges.length} relationships, ${stacks.length} stacks, ${archs.length} architectures, ${infraDiagrams.length} infra diagrams (${infraTopics.length} topics), ${comparisons.length} comparisons, ${glossary.length} glossary terms, ${lessons.length} lessons, history ${history ? 'yes' : 'no'}`);
if (warn.length) console.log(warn.slice(0, 30).map((x) => 'warn: ' + x).join('\n'));
