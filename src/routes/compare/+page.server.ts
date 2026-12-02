import { allComparisons, nameOf } from '$lib/server/data';
export const load = () => ({ items: allComparisons.map((c) => ({ slug: c.slug, title: c.title, summary: c.summary, items: c.items.map(nameOf) })) });
