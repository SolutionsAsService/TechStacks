// Pure functions that turn the full graph into the subgraph a mode shows. Progressive: nothing here loads more than `limit` nodes.
import type { GraphData, GNode, GEdge, Mode } from './types';
import type { Category, RelType } from '$lib/data/registry';

export const DEPENDENCY_TYPES: RelType[] = ['DEPENDS_ON', 'BUILT_WITH', 'RUNS_ON', 'COMPILES_TO', 'TRANSPILES_TO', 'BUNDLES_WITH'];
export const STACK_TYPES: RelType[] = ['BUILT_WITH', 'RUNS_ON', 'STORES_DATA_IN', 'DEPLOYS_TO', 'DEPENDS_ON', 'ORCHESTRATED_BY', 'MANAGED_BY'];
export const LINEAGE_TYPES: RelType[] = ['EXTENDS', 'INSPIRED_BY', 'COMPILES_TO', 'TRANSPILES_TO', 'IMPLEMENTS'];
export const INFRA_SECTIONS = ['operating-systems', 'servers', 'networking', 'containers', 'cloud'];

export interface Filters { categories: Category[]; types: RelType[]; limit: number }
export interface Sub { nodes: GNode[]; edges: GEdge[]; truncated: boolean }

export function index(g: GraphData) {
  const nodes = new Map(g.nodes.map((n) => [n.slug, n]));
  const adj = new Map<string, GEdge[]>();
  for (const e of g.edges) { (adj.get(e.s) ?? adj.set(e.s, []).get(e.s)!).push(e); (adj.get(e.t) ?? adj.set(e.t, []).get(e.t)!).push(e); }
  return { nodes, adj };
}
export const other = (e: GEdge, slug: string) => (e.s === slug ? e.t : e.s);

/** breadth-first neighbourhood: `depth` hops, optionally restricted to edge types and to a direction (out = along the edge) */
export function neighborhood(g: GraphData, seed: string, depth: number, types: RelType[] | null, direction: 'any' | 'out' = 'any'): Set<string> {
  const { adj } = index(g);
  const seen = new Set([seed]);
  let frontier = [seed];
  for (let d = 0; d < depth; d++) {
    const next: string[] = [];
    for (const n of frontier) for (const e of adj.get(n) ?? []) {
      if (types && !types.includes(e.type)) continue;
      if (direction === 'out' && e.s !== n) continue;
      const o = other(e, n);
      if (!seen.has(o)) { seen.add(o); next.push(o); }
    }
    frontier = next;
  }
  return seen;
}

export function subgraph(g: GraphData, mode: Mode, seeds: string[], depth: number, f: Filters): Sub {
  const { nodes } = index(g);
  let keep = new Set<string>();
  const seedList = seeds.filter((s) => nodes.has(s));
  const typeOk = (e: GEdge) => f.types.includes(e.type);
  switch (mode) {
    case 'ecosystem': for (const s of seedList) neighborhood(g, s, depth, f.types, 'any').forEach((x) => keep.add(x)); break;
    case 'stack': for (const s of seedList) neighborhood(g, s, depth, STACK_TYPES.filter((t) => f.types.includes(t)), 'any').forEach((x) => keep.add(x)); break;
    case 'dependency': for (const s of seedList) neighborhood(g, s, depth, DEPENDENCY_TYPES.filter((t) => f.types.includes(t)), 'out').forEach((x) => keep.add(x)); break;
    case 'alternative': for (const s of seedList) neighborhood(g, s, Math.max(1, depth - 1), ['ALTERNATIVE_TO'], 'any').forEach((x) => keep.add(x)); break;
    case 'infrastructure': g.nodes.filter((n) => n.sections.some((s) => INFRA_SECTIONS.includes(s))).forEach((n) => keep.add(n.slug)); seedList.forEach((s) => keep.add(s)); break;
    case 'historical': g.nodes.forEach((n) => keep.add(n.slug)); break;
    case 'knowledge': g.nodes.forEach((n) => keep.add(n.slug)); break;
  }
  let ns = [...keep].map((s) => nodes.get(s)!).filter((n) => f.categories.includes(n.category) || seedList.includes(n.slug));
  // keep the nodes closest to the seeds first when the cap bites (seeds, then by degree)
  ns.sort((a, b) => (seedList.includes(b.slug) ? 1 : 0) - (seedList.includes(a.slug) ? 1 : 0) || b.degree - a.degree || a.slug.localeCompare(b.slug));
  const truncated = ns.length > f.limit;
  ns = ns.slice(0, f.limit);
  const ids = new Set(ns.map((n) => n.slug));
  let es = g.edges.filter((e) => ids.has(e.s) && ids.has(e.t) && typeOk(e));
  if (mode === 'alternative') es = es.filter((e) => e.type === 'ALTERNATIVE_TO');
  if (mode === 'historical') es = es.filter((e) => LINEAGE_TYPES.includes(e.type));
  if (mode === 'dependency') es = es.filter((e) => DEPENDENCY_TYPES.includes(e.type));
  return { nodes: ns, edges: es, truncated };
}

/** the next ring of neighbours of a node that are not yet visible (progressive expansion) */
export function expansion(g: GraphData, slug: string, visible: Set<string>, f: Filters, max = 12): string[] {
  const { adj, nodes } = index(g);
  const out: { slug: string; score: number }[] = [];
  for (const e of adj.get(slug) ?? []) {
    if (!f.types.includes(e.type)) continue;
    const o = other(e, slug);
    if (visible.has(o) || !nodes.has(o)) continue;
    if (!f.categories.includes(nodes.get(o)!.category)) continue;
    out.push({ slug: o, score: nodes.get(o)!.degree });
  }
  return [...new Set(out.sort((a, b) => b.score - a.score).map((x) => x.slug))].slice(0, max);
}

/** direct dependencies and the extra ones reached through them (for highlighting direct versus indirect) */
export function directIndirect(g: GraphData, seed: string, depth: number, types: RelType[]) {
  const direct = neighborhood(g, seed, 1, types, 'out');
  const all = neighborhood(g, seed, depth, types, 'out');
  direct.delete(seed); all.delete(seed);
  return { direct, indirect: new Set([...all].filter((x) => !direct.has(x))) };
}

/** a year for the historical layout, from the first_release string */
export const yearOf = (n: GNode) => Number(n.first_release.slice(0, 4)) || 2000;
