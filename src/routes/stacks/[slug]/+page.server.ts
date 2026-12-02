import { error } from '@sveltejs/kit';
import { allStacks, layoutOf, nameOf, regOf, hasTech } from '$lib/server/data';
export const entries = () => allStacks.map((s) => ({ slug: s.slug }));
export const load = ({ params }: { params: { slug: string } }) => {
  const s = allStacks.find((x) => x.slug === params.slug);
  if (!s) error(404, 'No such stack');
  const names: Record<string, string> = {}; const cats: Record<string, string> = {};
  const all = new Set<string>([...s.components.map((c) => c.technology), ...s.layers.flatMap((l) => l.technologies), ...s.deployment.nodes.flatMap((n) => n.technologies)]);
  for (const t of all) { names[t] = nameOf(t); cats[t] = regOf(t)?.category ?? 'devops'; }
  return { s, layout: layoutOf(`stack:${s.slug}`), names, cats, linked: [...all].filter(hasTech), others: allStacks.filter((x) => s.alternatives.includes(x.slug) || s.alternatives.includes(x.name)).map((x) => ({ slug: x.slug, name: x.name })) };
};
