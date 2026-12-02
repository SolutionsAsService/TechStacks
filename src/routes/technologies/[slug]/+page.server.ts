import { error } from '@sveltejs/kit';
import { technologies, tech, relationships, regOf, nameOf, brief, hasTech, allStacks, allComparisons, allGlossary, allLessons } from '$lib/server/data';
export const entries = () => technologies.map((t) => ({ slug: t.slug }));
const OUT_DEP = ['DEPENDS_ON', 'BUILT_WITH', 'RUNS_ON', 'COMPILES_TO', 'TRANSPILES_TO', 'BUNDLES_WITH'];
const INTEG = ['INTEGRATES_WITH', 'COMMUNICATES_WITH', 'STORES_DATA_IN', 'DEPLOYS_TO', 'ORCHESTRATED_BY', 'MANAGED_BY'];
const COMPAT = ['COMPATIBLE_WITH', 'IMPLEMENTS', 'EXTENDS', 'INSPIRED_BY'];
export const load = ({ params }: { params: { slug: string } }) => {
  const t = tech(params.slug);
  if (!t) error(404, 'No such technology');
  const rows = relationships.filter((r) => r.source === t.slug || r.target === t.slug).map((r) => {
    const out = r.source === t.slug; const other = out ? r.target : r.source;
    return { ...r, out, other, otherName: nameOf(other), otherCat: regOf(other)?.category ?? 'devops', linked: hasTech(other) };
  });
  const dependencies = rows.filter((r) => r.out && OUT_DEP.includes(r.type));
  const usedBy = rows.filter((r) => !r.out && OUT_DEP.includes(r.type));
  const integrations = rows.filter((r) => INTEG.includes(r.type));
  const compatible = rows.filter((r) => COMPAT.includes(r.type));
  const alternativesRel = rows.filter((r) => r.type === 'ALTERNATIVE_TO');
  const altSlugs = [...new Set([...t.alternatives, ...alternativesRel.map((r) => r.other)])].filter(hasTech);
  const alternatives = altSlugs.map((s) => brief(tech(s)!));
  const neighborSlugs = [...new Set(rows.map((r) => r.other))].filter(hasTech);
  const related = neighborSlugs.map((s) => brief(tech(s)!));
  const reg = regOf(t.slug)!;
  return {
    t, reg, dependencies, usedBy, integrations, compatible, alternatives, related,
    stacks: allStacks.filter((s) => s.components.some((c) => c.technology === t.slug)).map((s) => ({ slug: s.slug, name: s.name })),
    comparisons: allComparisons.filter((c) => c.items.includes(t.slug)).map((c) => ({ slug: c.slug, title: c.title })),
    terms: allGlossary.filter((g) => g.technologies.includes(t.slug)).map((g) => ({ slug: g.slug, term: g.term })),
    lessons: allLessons.filter((l) => l.technologies.includes(t.slug)).map((l) => ({ slug: l.slug, title: l.title })),
    ego: rows.filter((r) => r.linked).map((r) => ({ slug: r.other, name: r.otherName, category: r.otherCat, type: r.type, out: r.out, requirement: r.requirement }))
  };
};
