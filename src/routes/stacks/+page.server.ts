import { allStacks, nameOf } from '$lib/server/data';
export const load = () => ({ stacks: allStacks.map((s) => ({ slug: s.slug, name: s.name, kind: s.kind, era: s.era, summary: s.summary, layers: s.layers.map((l) => l.layer), parts: s.components.slice(0, 6).map((c) => nameOf(c.technology)) })) });
