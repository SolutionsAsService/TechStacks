import { allArchitectures } from '$lib/server/data';
export const load = () => ({ items: allArchitectures.map((a) => ({ slug: a.slug, name: a.name, summary: a.summary, parts: a.diagram.nodes.length })) });
