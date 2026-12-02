import { error } from '@sveltejs/kit';
import { allArchitectures, layoutOf, nameOf, regOf } from '$lib/server/data';
export const entries = () => allArchitectures.map((a) => ({ slug: a.slug }));
export const load = ({ params }: { params: { slug: string } }) => {
  const a = allArchitectures.find((x) => x.slug === params.slug);
  if (!a) error(404, 'No such architecture');
  const names: Record<string, string> = {}; const cats: Record<string, string> = {};
  for (const n of a.diagram.nodes) for (const t of n.technologies) { names[t] = nameOf(t); cats[t] = regOf(t)?.category ?? 'devops'; }
  for (const e of a.examples) for (const t of e.technologies) { names[t] = nameOf(t); cats[t] = regOf(t)?.category ?? 'devops'; }
  return { a, layout: layoutOf(`arch:${a.slug}`), names, cats, related: allArchitectures.filter((x) => a.related.includes(x.slug)).map((x) => ({ slug: x.slug, name: x.name })) };
};
