import { heroData, counts, allStacks, allArchitectures, allComparisons, allLessons, layoutOf, technologies, brief, nameOf, regOf } from '$lib/server/data';
import { CATEGORIES } from '$lib/data/registry';
export const load = () => {
  const c = counts();
  const perCat = Object.fromEntries(CATEGORIES.map((k) => [k, technologies.filter((t) => t.category === k).length]));
  const arch = allArchitectures.find((a) => a.slug === 'microservices') ?? allArchitectures[0] ?? null;
  const names: Record<string, string> = {}; const cats: Record<string, string> = {};
  if (arch) for (const n of arch.diagram.nodes) for (const s of n.technologies) { names[s] = nameOf(s); cats[s] = regOf(s)?.category ?? 'devops'; }
  return {
    hero: heroData, counts: c, perCat,
    stacks: allStacks.slice(0, 8).map((s) => ({ slug: s.slug, name: s.name, summary: s.summary, kind: s.kind, parts: s.components.slice(0, 5).map((x) => nameOf(x.technology)) })),
    arch: arch ? { slug: arch.slug, name: arch.name, summary: arch.summary, nodes: arch.diagram.nodes, layout: layoutOf(`arch:${arch.slug}`), names, cats } : null,
    comparisons: allComparisons.slice(0, 5).map((x) => ({ slug: x.slug, title: x.title, summary: x.summary })),
    lessons: allLessons.sort((a, b) => a.order - b.order).slice(0, 6).map((l) => ({ slug: l.slug, title: l.title, level: l.level, summary: l.summary, minutes: l.minutes })),
    infra: ['operating-systems', 'networking', 'servers', 'containers', 'cloud'],
    featured: technologies.filter((t) => ['kubernetes', 'linux-kernel', 'nginx', 'docker', 'postgresql'].includes(t.slug)).map(brief)
  };
};
