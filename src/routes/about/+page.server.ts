import { relationships, counts, technologies } from '$lib/server/data';
export const load = () => {
  const by = (f: (r: (typeof relationships)[number]) => string) => Object.entries(relationships.reduce<Record<string, number>>((a, r) => ((a[f(r)] = (a[f(r)] ?? 0) + 1), a), {})).sort((a, b) => b[1] - a[1]);
  return { counts: counts(), confidence: by((r) => r.confidence), requirement: by((r) => r.requirement), typesInUse: new Set(relationships.map((r) => r.type)).size, technologies: technologies.length };
};
