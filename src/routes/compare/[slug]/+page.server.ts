import { error } from '@sveltejs/kit';
import { allComparisons, nameOf, tech, brief, regOf } from '$lib/server/data';
export const entries = () => allComparisons.map((c) => ({ slug: c.slug }));
export const load = ({ params }: { params: { slug: string } }) => {
  const c = allComparisons.find((x) => x.slug === params.slug);
  if (!c) error(404, 'No such comparison');
  return { c, names: Object.fromEntries(c.items.map((s) => [s, nameOf(s)])), techs: c.items.map((s) => tech(s)).filter(Boolean).map((t) => ({ ...brief(t!), license: t!.meta.license, status: t!.meta.maintenance_status, first: t!.meta.first_release, lang: t!.meta.primary_language, cat: regOf(t!.slug)?.category })) };
};
