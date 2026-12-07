import { heroData, counts, allStacks, allArchitectures, allComparisons, allLessons, allInfraDiagrams, allGlossary, historyData, relationships, layoutOf, technologies, brief, nameOf, regOf } from '$lib/server/data';
import { CATEGORIES } from '$lib/data/registry';
export const load = () => {
  const c = counts();
  const perCat = Object.fromEntries(CATEGORIES.map((k) => [k, technologies.filter((t) => t.category === k).length]));
  const arch = allArchitectures.find((a) => a.slug === 'microservices') ?? allArchitectures[0] ?? null;
  const names: Record<string, string> = {}; const cats: Record<string, string> = {};
  if (arch) for (const n of arch.diagram.nodes) for (const s of n.technologies) { names[s] = nameOf(s); cats[s] = regOf(s)?.category ?? 'devops'; }
  // a few real edges, so the front page can show what "typed and evidenced" means rather than assert it
  const picks: [string, string, string][] = [
    ['typescript', 'javascript', 'TRANSPILES_TO'], ['nextjs', 'react', 'DEPENDS_ON'],
    ['typescript', 'nodejs', 'INTEGRATES_WITH'], ['python', 'ruby', 'ALTERNATIVE_TO'], ['ruby', 'c', 'BUILT_WITH']
  ];
  const edges = picks.map(([source, target, type]) => relationships.find((r) => r.source === source && r.target === target && r.type === type))
    .filter((r) => r !== undefined)
    .map((r) => ({ ...r, sourceName: nameOf(r.source), targetName: nameOf(r.target) }));
  const sample = technologies.find((t) => t.slug === 'postgresql') ?? technologies[0];
  const milestones = [...historyData.milestones].sort((a, b) => a.year - b.year);
  const history = Array.from({ length: 6 }, (_, i) => milestones[Math.round((i * (milestones.length - 1)) / 5)]).map((m) => ({ id: m.id, year: m.year, title: m.title }));
  return {
    hero: heroData, counts: c, perCat,
    index: technologies.map((t) => ({ slug: t.slug, name: t.name, category: t.category })).sort((a, b) => a.name.localeCompare(b.name)),
    stacks: allStacks.slice(0, 12).map((s) => ({ slug: s.slug, name: s.name, summary: s.summary, kind: s.kind, parts: s.components.slice(0, 5).map((x) => nameOf(x.technology)) })),
    arch: arch ? { slug: arch.slug, name: arch.name, summary: arch.summary, nodes: arch.diagram.nodes, layout: layoutOf(`arch:${arch.slug}`), names, cats } : null,
    comparisons: allComparisons.slice(0, 10).map((x) => ({ slug: x.slug, title: x.title, summary: x.summary })),
    lessons: allLessons.sort((a, b) => a.order - b.order).slice(0, 9).map((l) => ({ slug: l.slug, title: l.title, level: l.level, summary: l.summary, minutes: l.minutes })),
    infra: ['operating-systems', 'networking', 'servers', 'containers', 'cloud'],
    diagrams: allInfraDiagrams.map((d) => ({ slug: d.slug, name: d.name, summary: d.summary })),
    glossary: allGlossary.slice(0, 6).map((g) => ({ slug: g.slug, term: g.term, definition: g.definition })),
    history,
    edges,
    entry: { slug: sample.slug, name: sample.name, concepts: sample.core_concepts.slice(0, 3).map((x) => x.term), sources: sample.sources.length, uncertain: sample.uncertain.length },
    featured: technologies.filter((t) => ['kubernetes', 'linux-kernel', 'nginx', 'docker', 'postgresql'].includes(t.slug)).map(brief)
  };
};
