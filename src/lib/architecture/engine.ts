// The architecture engine: validation, connections, recommendations, layout and export. Pure functions over the relationship graph.
import type { GraphData, GEdge } from '$lib/graphs/types';
import { LAYERS, layersOf, primaryLayer, LANE_ORDER } from './layers';
import { HEX } from '$lib/graphs/colors';

export interface Item { slug: string; x?: number; y?: number; layer?: string }
export interface Project { name: string; items: Item[]; links: { from: string; to: string; label?: string }[] }
export interface Warning { level: 'warning' | 'info'; slug: string; message: string; fix?: string }
export interface Rec { slug: string; score: number; reasons: { from: string; type: string; req: string; desc: string; evidence: string }[] }

const HARD = ['DEPENDS_ON', 'BUILT_WITH', 'RUNS_ON', 'COMPILES_TO', 'TRANSPILES_TO'];
const W_REQ: Record<string, number> = { required: 5, 'common-combination': 3, optional: 2, convention: 2, historical: 0, conceptual: 0 };
const name = (g: GraphData, s: string) => g.nodes.find((n) => n.slug === s)?.name ?? s;

export const has = (p: Project, slug: string) => p.items.some((i) => i.slug === slug);
export const withItem = (p: Project, slug: string): Project => (has(p, slug) ? p : { ...p, items: [...p.items, { slug, layer: primaryLayer(slug)?.id }] });
export const withoutItem = (p: Project, slug: string): Project => ({ ...p, items: p.items.filter((i) => i.slug !== slug), links: p.links.filter((l) => l.from !== slug && l.to !== slug) });
export const replaceItem = (p: Project, from: string, to: string): Project => (has(p, to) ? withoutItem(p, from) : { ...p, items: p.items.map((i) => (i.slug === from ? { slug: to, layer: primaryLayer(to)?.id } : i)), links: p.links.map((l) => ({ ...l, from: l.from === from ? to : l.from, to: l.to === from ? to : l.to })) });

/** what is wrong or missing, from the data only: a required dependency that is not chosen, or two alternatives chosen together */
export function validate(p: Project, g: GraphData): Warning[] {
  const out: Warning[] = [];
  const chosen = new Set(p.items.map((i) => i.slug));
  for (const e of g.edges) {
    if (chosen.has(e.s) && !chosen.has(e.t) && HARD.includes(e.type) && (e.req === 'required' || e.req === 'optional')) {
      out.push({ level: e.req === 'required' ? 'warning' : 'info', slug: e.s, message: `${name(g, e.s)} ${e.type.replace(/_/g, ' ').toLowerCase()} ${name(g, e.t)} (${e.req}): ${e.desc}`, fix: e.t });
    }
    if (e.type === 'ALTERNATIVE_TO' && chosen.has(e.s) && chosen.has(e.t)) out.push({ level: 'info', slug: e.s, message: `${name(g, e.s)} and ${name(g, e.t)} are alternatives; a stack usually needs only one of them.` });
  }
  // a "required" dependency that an alternative of the missing technology already satisfies is not reported twice
  return out.filter((w, i, a) => a.findIndex((x) => x.slug === w.slug && x.message === w.message) === i);
}

/** the relationships that exist between chosen technologies (never invented), for the auto-drawn connections */
export function connections(p: Project, g: GraphData): GEdge[] {
  const chosen = new Set(p.items.map((i) => i.slug));
  return g.edges.filter((e) => chosen.has(e.s) && chosen.has(e.t) && e.type !== 'ALTERNATIVE_TO' && e.type !== 'COMPATIBLE_WITH' && e.req !== 'historical' && e.req !== 'conceptual');
}

/** complements, context-sensitive: only technologies related to the current choice, ranked by how strongly and by how many choices point to them */
export function recommend(p: Project, g: GraphData, limit = 8): Rec[] {
  const chosen = new Set(p.items.map((i) => i.slug));
  const alts = new Set<string>();
  for (const e of g.edges) if (e.type === 'ALTERNATIVE_TO') { if (chosen.has(e.s)) alts.add(e.t); if (chosen.has(e.t)) alts.add(e.s); }
  const acc = new Map<string, Rec>();
  for (const e of g.edges) {
    if (['ALTERNATIVE_TO', 'INSPIRED_BY', 'COMPATIBLE_WITH'].includes(e.type) || e.req === 'historical' || e.req === 'conceptual') continue;
    for (const [a, b] of [[e.s, e.t], [e.t, e.s]] as const) {
      if (!chosen.has(a) || chosen.has(b) || alts.has(b)) continue;
      let w = W_REQ[e.req] ?? 1;
      if (e.s === a && HARD.includes(e.type)) w += 2; // a chosen technology needs this
      if (e.t === a && HARD.includes(e.type)) w -= 1; // this one merely builds on a chosen technology
      if (w <= 0) continue;
      const r = acc.get(b) ?? { slug: b, score: 0, reasons: [] };
      r.score += w; r.reasons.push({ from: a, type: e.type, req: e.req, desc: e.desc, evidence: e.ev }); acc.set(b, r);
    }
  }
  return [...acc.values()].sort((x, y) => y.score - x.score || x.slug.localeCompare(y.slug)).slice(0, limit);
}

export const NODE_W = 156, NODE_H = 46;
/** grouped layout: one swim lane per layer (in LANE_ORDER), nodes flow left to right inside a lane */
export function laneLayout(p: Project): { pos: Map<string, { x: number; y: number }>; lanes: { id: string; label: string; y: number; h: number }[]; w: number; h: number } {
  const byLane = new Map<string, Item[]>();
  for (const it of p.items) { const l = it.layer && LANE_ORDER.includes(it.layer) ? it.layer : (layersOf(it.slug).map((x) => x.id).find((x) => LANE_ORDER.includes(x)) ?? 'language'); (byLane.get(l) ?? byLane.set(l, []).get(l)!).push(it); }
  const lanes: { id: string; label: string; y: number; h: number }[] = []; const pos = new Map<string, { x: number; y: number }>();
  let y = 16, w = 0;
  for (const id of LANE_ORDER) {
    const its = byLane.get(id); if (!its?.length) continue;
    its.forEach((it, i) => { pos.set(it.slug, { x: 150 + i * (NODE_W + 22), y: y + 14 }); w = Math.max(w, 150 + (i + 1) * (NODE_W + 22)); });
    lanes.push({ id, label: LAYERS.find((l) => l.id === id)?.label ?? id, y, h: NODE_H + 28 }); y += NODE_H + 38;
  }
  return { pos, lanes, w: Math.max(w + 10, 520), h: Math.max(y + 8, 160) };
}

/** a standalone SVG (literal colours, no CSS variables) for download */
export function exportSvg(p: Project, g: GraphData, pos: Map<string, { x: number; y: number }>, lanes: { id: string; label: string; y: number; h: number }[], w: number, h: number): string {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
  const edges = connections(p, g).filter((e) => pos.has(e.s) && pos.has(e.t));
  const link = (a: string, b: string, dash = '') => { const A = pos.get(a)!, B = pos.get(b)!; const x1 = A.x + NODE_W / 2, y1 = A.y + NODE_H / 2, x2 = B.x + NODE_W / 2, y2 = B.y + NODE_H / 2; return `<path d="M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="#67b5ff" stroke-width="1.6" ${dash ? `stroke-dasharray="${dash}"` : ''} marker-end="url(#a)" opacity="0.8"/>`; };
  const body = [
    `<rect width="${w}" height="${h + 26}" fill="#090d13"/>`,
    ...lanes.map((l) => `<rect x="8" y="${l.y}" width="${w - 16}" height="${l.h}" rx="6" fill="#0e141d" stroke="#283547"/><text x="18" y="${l.y + 24}" font-family="Geist, system-ui, sans-serif" font-size="12" fill="#9baabc">${esc(l.label)}</text>`),
    ...edges.map((e) => link(e.s, e.t, e.req === 'required' ? '' : '6 5')),
    ...p.links.filter((l) => pos.has(l.from) && pos.has(l.to)).map((l) => link(l.from, l.to, '2 4')),
    ...p.items.filter((i) => pos.has(i.slug)).map((i) => { const P = pos.get(i.slug)!; const n = g.nodes.find((x) => x.slug === i.slug); const c = n ? HEX[n.category] : '#67b5ff'; return `<g><rect x="${P.x}" y="${P.y}" width="${NODE_W}" height="${NODE_H}" rx="7" fill="#141d28" stroke="${c}" stroke-width="2"/><text x="${P.x + NODE_W / 2}" y="${P.y + NODE_H / 2 + 5}" text-anchor="middle" font-family="Geist, system-ui, sans-serif" font-size="14" font-weight="600" fill="#e8eef5">${esc(n?.name ?? i.slug)}</text></g>`; }),
    `<text x="12" y="${h + 16}" font-family="Geist, system-ui, sans-serif" font-size="11" fill="#7f8ea3">${esc(p.name)} · generated by StackAtlas · solid line: required relationship, dashed: optional or common combination, dotted: your own connection</text>`
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h + 26}" viewBox="0 0 ${w} ${h + 26}"><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#9baabc"/></marker></defs>${body}</svg>`;
}

export const encode = (p: Project) => btoa(unescape(encodeURIComponent(JSON.stringify({ n: p.name, i: p.items.map((i) => [i.slug, Math.round(i.x ?? -1), Math.round(i.y ?? -1), i.layer ?? '']), l: p.links.map((l) => [l.from, l.to, l.label ?? '']) })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function decode(s: string): Project | null {
  try {
    const j = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
    return { name: String(j.n ?? 'Shared architecture'), items: (j.i as [string, number, number, string][]).map(([slug, x, y, layer]) => ({ slug, ...(x >= 0 ? { x, y } : {}), ...(layer ? { layer } : {}) })), links: (j.l as [string, string, string][]).map(([from, to, label]) => ({ from, to, ...(label ? { label } : {}) })) };
  } catch { return null; }
}
/** compare two architectures: what is only in one, what is shared, grouped by layer */
export function compare(a: Project, b: Project) {
  const A = new Set(a.items.map((i) => i.slug)), B = new Set(b.items.map((i) => i.slug));
  return { onlyA: [...A].filter((x) => !B.has(x)), onlyB: [...B].filter((x) => !A.has(x)), both: [...A].filter((x) => B.has(x)) };
}
export const PRESETS: Record<string, { name: string; slugs: string[] }> = {
  'sveltekit-go': { name: 'SvelteKit + Go example', slugs: ['sveltekit', 'svelte', 'typescript', 'vite', 'pnpm', 'go', 'chi', 'postgresql', 'redis', 'nats', 'docker', 'kubernetes', 'debian', 'caddy', 'prometheus', 'grafana', 'opentelemetry', 'websocket', 'http'] },
  'lamp': { name: 'LAMP', slugs: ['linux-kernel', 'apache-http-server', 'mysql', 'php'] }
};
