import { describe, expect, it } from 'vitest';
import { validate, recommend, connections, withItem, replaceItem, encode, decode, compare, laneLayout } from '../../src/lib/architecture/engine';
import type { GraphData } from '../../src/lib/graphs/types';

const n = (slug: string, category: any = 'backend') => ({ slug, name: slug, category, subcategory: 'x', summary: 's', sections: ['backend'] as any, first_release: '2010', degree: 0 });
const e = (s: string, t: string, type: any, req: string, desc = 'because') => ({ s, t, type, req, conf: 'verified', desc, ev: 'https://example.com' });
const g: GraphData = { nodes: ['nextjs', 'react', 'nodejs', 'postgresql', 'bun', 'redis', 'valkey'].map((s) => n(s)), edges: [
  e('nextjs', 'react', 'BUILT_WITH', 'required'), e('nextjs', 'nodejs', 'RUNS_ON', 'optional'), e('nextjs', 'postgresql', 'INTEGRATES_WITH', 'optional'),
  e('bun', 'nodejs', 'ALTERNATIVE_TO', 'common-combination'), e('redis', 'valkey', 'ALTERNATIVE_TO', 'common-combination'), e('nextjs', 'redis', 'INTEGRATES_WITH', 'common-combination')] };
const base = { name: 't', items: [], links: [] };

describe('architecture engine', () => {
  it('warns about a missing required dependency and offers the fix', () => {
    const w = validate(withItem(base, 'nextjs'), g);
    expect(w.find((x) => x.fix === 'react')?.level).toBe('warning');
    expect(w.find((x) => x.fix === 'nodejs')?.level).toBe('info');
  });
  it('never treats an optional integration as a requirement', () => {
    const w = validate(withItem(base, 'nextjs'), g);
    expect(w.some((x) => x.fix === 'postgresql')).toBe(false);
  });
  it('is quiet when the requirement is chosen', () => {
    let p = withItem(withItem(withItem(base, 'nextjs'), 'react'), 'nodejs');
    expect(validate(p, g)).toEqual([]);
  });
  it('flags alternatives chosen together', () => {
    const p = withItem(withItem(base, 'redis'), 'valkey');
    expect(validate(p, g).some((x) => /alternatives/.test(x.message))).toBe(true);
  });
  it('recommends only related technologies, with reasons, and skips alternatives of what is chosen', () => {
    const r = recommend(withItem(base, 'nextjs'), g, 10);
    expect(r[0].slug).toBe('react'); expect(r[0].reasons[0].desc).toBe('because');
    expect(r.map((x) => x.slug)).not.toContain('bun');
    const r2 = recommend(withItem(withItem(base, 'nextjs'), 'redis'), g, 10);
    expect(r2.map((x) => x.slug)).not.toContain('valkey');
  });
  it('draws connections only where a relationship exists', () => {
    const p = withItem(withItem(withItem(base, 'nextjs'), 'react'), 'bun');
    expect(connections(p, g).map((x) => `${x.s}>${x.t}`)).toEqual(['nextjs>react']);
  });
  it('replaces an item and keeps its links', () => {
    const p = replaceItem({ ...withItem(withItem(base, 'redis'), 'nextjs'), links: [{ from: 'redis', to: 'nextjs' }] }, 'redis', 'valkey');
    expect(p.items.map((i) => i.slug)).toEqual(['valkey', 'nextjs']); expect(p.links[0].from).toBe('valkey');
  });
  it('round-trips a share link', () => {
    const p = { name: 'Ünï "x"', items: [{ slug: 'react', x: 10, y: 20, layer: 'frontend' }, { slug: 'nodejs' }], links: [{ from: 'react', to: 'nodejs', label: 'a b' }] };
    const d = decode(encode(p))!; expect(d.name).toBe(p.name); expect(d.items[0]).toMatchObject({ slug: 'react', x: 10, y: 20 }); expect(d.links).toEqual(p.links);
    expect(decode('not base64 !!')).toBeNull();
  });
  it('compares two architectures', () => {
    const a = withItem(withItem(base, 'react'), 'nodejs'), b = withItem(withItem(base, 'nodejs'), 'redis');
    expect(compare(a, b)).toEqual({ onlyA: ['react'], onlyB: ['redis'], both: ['nodejs'] });
  });
  it('lays items out in lanes without overlap', () => {
    const l = laneLayout(withItem(withItem(withItem(base, 'react'), 'postgresql'), 'redis'));
    const ps = [...l.pos.values()]; expect(new Set(ps.map((p) => p.x + ',' + p.y)).size).toBe(ps.length);
  });
});
