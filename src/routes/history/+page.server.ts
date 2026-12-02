import dagre from 'dagre';
import { historyData, nameOf, hasTech } from '$lib/server/data';
type L = { domain: string; from: string; to: string; kind: string; note: string; evidence: string };
function layoutLineage(edges: L[]) {
  const g = new dagre.graphlib.Graph(); g.setGraph({ rankdir: 'LR', nodesep: 18, ranksep: 70, marginx: 16, marginy: 16 }); g.setDefaultEdgeLabel(() => ({}));
  const names = new Set<string>(); edges.forEach((e) => { names.add(e.from); names.add(e.to); });
  names.forEach((n) => g.setNode(n, { width: Math.max(86, n.length * 8 + 22), height: 34 }));
  edges.forEach((e) => g.setEdge(e.from, e.to));
  dagre.layout(g);
  const gr = g.graph() as { width: number; height: number };
  return { w: Math.ceil(gr.width), h: Math.ceil(gr.height), nodes: [...names].map((n) => { const p = g.node(n); return { id: n, x: Math.round(p.x - p.width / 2), y: Math.round(p.y - p.height / 2), w: p.width, h: p.height }; }), edges: edges.map((e) => { const pts = (g.edge(e.from, e.to) as any).points as { x: number; y: number }[]; return { ...e, points: pts.map((p) => [Math.round(p.x), Math.round(p.y)] as [number, number]) }; }) };
}
export const load = () => {
  const domains = ['linux', 'languages', 'web', 'databases', 'containers'] as const;
  const lineage = Object.fromEntries(domains.map((d) => { const es = historyData.lineage.filter((l) => l.domain === d); return [d, es.length ? layoutLineage(es) : null]; }));
  return { h: historyData, lineage, names: Object.fromEntries(historyData.milestones.filter((m) => m.technology).map((m) => [m.technology!, nameOf(m.technology!)])), linked: historyData.milestones.filter((m) => m.technology && hasTech(m.technology)).map((m) => m.technology!) };
};
