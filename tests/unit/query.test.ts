import { describe, expect, it } from 'vitest';
import { neighborhood, subgraph, expansion, directIndirect } from '../../src/lib/graphs/query';
import type { GraphData } from '../../src/lib/graphs/types';
import { CATEGORIES, REL_TYPES } from '../../src/lib/data/registry';

const n = (slug: string, category: any = 'backend') => ({ slug, name: slug, category, subcategory: 'x', summary: 's', sections: ['backend'] as any, first_release: '2010', degree: 0 });
const e = (s: string, t: string, type: any, req = 'required') => ({ s, t, type, req, conf: 'verified', desc: 'd', ev: 'https://example.com' });
const g: GraphData = { nodes: [n('a'), n('b'), n('c'), n('d', 'databases'), n('x')], edges: [e('a', 'b', 'DEPENDS_ON'), e('b', 'c', 'RUNS_ON'), e('a', 'd', 'INTEGRATES_WITH', 'optional'), e('x', 'a', 'ALTERNATIVE_TO', 'common-combination')] };
g.nodes.forEach((x) => (x.degree = g.edges.filter((y) => y.s === x.slug || y.t === x.slug).length));
const F = { categories: [...CATEGORIES], types: [...REL_TYPES], limit: 50 };

describe('graph queries', () => {
  it('walks the neighbourhood by depth', () => {
    expect([...neighborhood(g, 'a', 1, null)].sort()).toEqual(['a', 'b', 'd', 'x']);
    expect([...neighborhood(g, 'a', 2, null)].sort()).toEqual(['a', 'b', 'c', 'd', 'x']);
  });
  it('dependency direction only follows the edge', () => {
    expect([...neighborhood(g, 'a', 3, ['DEPENDS_ON', 'RUNS_ON'], 'out')].sort()).toEqual(['a', 'b', 'c']);
    expect([...neighborhood(g, 'c', 3, ['DEPENDS_ON', 'RUNS_ON'], 'out')]).toEqual(['c']);
  });
  it('separates direct from indirect dependencies', () => {
    const r = directIndirect(g, 'a', 3, ['DEPENDS_ON', 'RUNS_ON']);
    expect([...r.direct]).toEqual(['b']); expect([...r.indirect]).toEqual(['c']);
  });
  it('never shows an integration as a dependency', () => {
    const s = subgraph(g, 'dependency', ['a'], 3, F);
    expect(s.edges.every((x) => x.type !== 'INTEGRATES_WITH')).toBe(true);
    expect(s.nodes.map((x) => x.slug)).not.toContain('d');
  });
  it('alternative mode keeps only alternative edges', () => {
    const s = subgraph(g, 'alternative', ['a'], 2, F);
    expect(s.edges.map((x) => x.type)).toEqual(['ALTERNATIVE_TO']);
  });
  it('respects the node cap and keeps the seed', () => {
    const s = subgraph(g, 'knowledge', ['c'], 1, { ...F, limit: 2 });
    expect(s.nodes.length).toBe(2); expect(s.truncated).toBe(true); expect(s.nodes.map((x) => x.slug)).toContain('c');
  });
  it('expands progressively to hidden neighbours only', () => {
    expect(expansion(g, 'a', new Set(['a', 'b']), F).sort()).toEqual(['d', 'x']);
    expect(expansion(g, 'a', new Set(['a']), { ...F, categories: ['backend'] }).sort()).toEqual(['b', 'x']);
  });
});
