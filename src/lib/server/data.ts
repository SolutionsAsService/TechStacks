// Server-side data access (prerender time). The generated JSON is produced by scripts/build-data.ts from data/**/*.json.
import techs from '$lib/data/generated/technologies.json';
import rels from '$lib/data/generated/relationships.json';
import stacks from '$lib/data/generated/stacks.json';
import archs from '$lib/data/generated/architectures.json';
import infraDiagrams from '$lib/data/generated/infra-diagrams.json';
import infraTopics from '$lib/data/generated/infra-topics.json';
import comparisons from '$lib/data/generated/comparisons.json';
import glossary from '$lib/data/generated/glossary.json';
import history from '$lib/data/generated/history.json';
import lessons from '$lib/data/generated/lessons.json';
import hero from '$lib/data/generated/hero.json';
import layouts from '$lib/data/generated/layouts.json';
import { REGISTRY } from '$lib/data/registry';
import type { Technology, Relationship, Stack, Architecture, InfraDiagram, InfraTopic, Comparison, GlossaryTerm, HistoryFile } from '$lib/data/schema';

export const technologies = techs as Technology[];
export const relationships = rels as Relationship[];
export const allStacks = stacks as Stack[];
export const allArchitectures = archs as Architecture[];
export const allInfraDiagrams = infraDiagrams as InfraDiagram[];
export const allInfraTopics = infraTopics as InfraTopic[];
// generated JSON has literal-typed keys and criteria, so the cast goes through unknown
export const allComparisons = comparisons as unknown as Comparison[];
export const allGlossary = glossary as GlossaryTerm[];
export const historyData = history as HistoryFile;
export const allLessons = lessons as { slug: string; title: string; level: 'beginner' | 'intermediate' | 'advanced'; summary: string; minutes: number; technologies: string[]; glossary: string[]; further_reading: { title: string; url: string }[]; order: number; words: number }[];
export const heroData = hero as { w: number; h: number; centers: { category: string; x: number; y: number; r: number; count: number }[]; nodes: { slug: string; name: string; category: string; x: number; y: number }[]; edges: { s: string; t: string; type: string }[] };
export const layoutOf = (key: string) => (layouts as unknown as Record<string, { w: number; h: number; nodes: { id: string; x: number; y: number; w: number; h: number }[]; edges: { id: string; from: string; to: string; label: string; points: [number, number][] }[] }>)[key] ?? null;

const bySlugMap = new Map(technologies.map((t) => [t.slug, t]));
export const tech = (slug: string) => bySlugMap.get(slug) ?? null;
export const regOf = (slug: string) => REGISTRY.find((r) => r.slug === slug);
export const nameOf = (slug: string) => regOf(slug)?.name ?? slug;
export const hasTech = (slug: string) => bySlugMap.has(slug);
/** a light record for lists and cards */
export const brief = (t: Technology) => ({ slug: t.slug, name: t.name, summary: t.summary, category: t.category, subcategory: t.subcategory, first_release: t.meta.first_release, status: t.meta.maintenance_status });
export const relationsOf = (slug: string) => relationships.filter((r) => r.source === slug || r.target === slug);
export const counts = () => ({ technologies: technologies.length, relationships: relationships.length, stacks: allStacks.length, architectures: allArchitectures.length, comparisons: allComparisons.length, lessons: allLessons.length, glossary: allGlossary.length, infra: allInfraDiagrams.length, milestones: historyData.milestones.length });
