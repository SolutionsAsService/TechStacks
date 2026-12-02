import { allInfraDiagrams, allInfraTopics, layoutOf, nameOf, regOf } from '$lib/server/data';
export const load = () => {
  const names: Record<string, string> = {}; const cats: Record<string, string> = {};
  const add = (t: string) => { names[t] = nameOf(t); cats[t] = regOf(t)?.category ?? 'devops'; };
  allInfraDiagrams.forEach((d) => d.diagram.nodes.forEach((n) => n.technologies.forEach(add)));
  allInfraTopics.forEach((t) => t.technologies.forEach(add));
  return { diagrams: allInfraDiagrams.map((d) => ({ slug: d.slug, name: d.name, summary: d.summary, description: d.description, nodes: d.diagram.nodes, layout: layoutOf(`infra:${d.slug}`), sources: d.sources })), topics: allInfraTopics, names, cats };
};
