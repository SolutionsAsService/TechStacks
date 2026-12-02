// Zod schemas for every content file. The seed and the validators parse with these; nothing reaches the app unvalidated.
import { z } from 'zod';
import { CATEGORIES, REL_TYPES } from './registry';

const date = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'YYYY, YYYY-MM or YYYY-MM-DD');
const url = z.string().url();
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
export const source = z.object({ title: z.string().min(3), url, kind: z.enum(['official', 'repository', 'specification', 'standard', 'paper', 'wikipedia', 'other']), accessed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });
export const link = z.object({ title: z.string().min(3), url });
const snippet = z.object({ language: z.string(), caption: z.string().min(8), code: z.string().min(10).max(1400) });
const configSnippet = z.object({ file: z.string(), language: z.string(), caption: z.string().min(8), code: z.string().min(5).max(1400) });
const list = (min: number, max: number) => z.array(z.string().min(6)).min(min).max(max);

export const technology = z.object({
  slug,
  name: z.string().min(1),
  summary: z.string().min(40).max(260),
  category: z.enum(CATEGORIES),
  subcategory: z.string().min(3),
  description: z.string().min(380),
  origin_history: z.string().min(160),
  core_concepts: z.array(z.object({ term: z.string().min(2), explanation: z.string().min(20) })).min(3).max(7),
  architecture: z.string().min(160),
  how_it_works: z.string().min(180),
  applications: list(2, 6),
  advantages: list(2, 6),
  limitations: list(2, 6),
  ecosystem: z.string().min(100),
  alternatives: z.array(slug).max(8),
  example_code: snippet,
  configuration_example: configSnippet.nullable(),
  learning_resources: z.array(link).min(1).max(6),
  meta: z.object({
    first_release: date,
    maintenance_status: z.enum(['active', 'maintenance-mode', 'community-maintained', 'discontinued', 'standard-stable', 'unknown']),
    license: z.string().min(2),
    primary_language: z.string().nullable(),
    official_url: url,
    documentation_url: url.nullable(),
    repository_url: url.nullable(),
    deployment_models: z.array(z.string()).min(1).max(6)
  }),
  versions: z.array(z.object({ version: z.string(), released: date, note: z.string().min(8) })).max(4),
  as_of: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sources: z.array(source).min(2),
  uncertain: z.array(z.string()).default([])
});
export type Technology = z.infer<typeof technology>;

export const REQUIREMENTS = ['required', 'optional', 'common-combination', 'convention', 'historical', 'conceptual'] as const;
export const relationship = z.object({
  source: slug, target: slug, type: z.enum(REL_TYPES),
  description: z.string().min(24).max(300),
  requirement: z.enum(REQUIREMENTS),
  evidence: url,
  confidence: z.enum(['verified', 'documented', 'common-practice', 'conceptual'])
});
export type Relationship = z.infer<typeof relationship>;

export const diagram = z.object({
  nodes: z.array(z.object({ id: slug, label: z.string().min(2), kind: z.string().min(2), purpose: z.string().min(30), responsibilities: list(2, 5), communication: z.string().min(20), data_flow: z.string().min(20), depends_on: z.array(slug), failure_modes: list(1, 4), technologies: z.array(slug) })).min(4).max(14),
  edges: z.array(z.object({ from: slug, to: slug, label: z.string().min(2), protocol: z.string().nullable() })).min(3)
});
export type Diagram = z.infer<typeof diagram>;

export const stack = z.object({
  slug, name: z.string(), kind: z.enum(['classic', 'modern']), era: z.string(), summary: z.string().min(40).max(260),
  description: z.string().min(300), architecture: z.string().min(160),
  layers: z.array(z.object({ layer: z.string(), technologies: z.array(slug).min(1), others: z.array(z.string()).default([]) })).min(3),
  components: z.array(z.object({ technology: slug, role: z.string().min(12) })).min(3),
  request_lifecycle: z.array(z.string().min(20)).min(4), data_flow: z.array(z.string().min(20)).min(3),
  deployment: z.object({ summary: z.string().min(40), nodes: z.array(z.object({ id: slug, label: z.string(), technologies: z.array(slug) })).min(3), links: z.array(z.object({ from: slug, to: slug, label: z.string() })).min(2) }),
  advantages: list(3, 6), limitations: list(3, 6), alternatives: z.array(z.string()).max(6), use_cases: list(3, 6),
  sources: z.array(source).min(2), uncertain: z.array(z.string()).default([])
});
export type Stack = z.infer<typeof stack>;

export const architecture = z.object({
  slug, name: z.string(), summary: z.string().min(40).max(260), description: z.string().min(300), when_to_use: list(2, 5), when_to_avoid: list(2, 5),
  diagram, examples: z.array(z.object({ title: z.string(), technologies: z.array(slug).min(2), notes: z.string().min(30) })).min(1).max(3),
  related: z.array(z.string()).max(6), sources: z.array(source).min(2), uncertain: z.array(z.string()).default([])
});
export type Architecture = z.infer<typeof architecture>;

export const infraDiagram = z.object({ slug, name: z.string(), summary: z.string().min(40).max(260), description: z.string().min(240), diagram, sources: z.array(source).min(2) });
export const infraTopic = z.object({ slug, name: z.string(), summary: z.string().min(40), explanation: z.string().min(240), connects_to: z.array(slug).max(6), technologies: z.array(slug).max(8), sources: z.array(source).min(1) });
export type InfraDiagram = z.infer<typeof infraDiagram>;
export type InfraTopic = z.infer<typeof infraTopic>;

export const COMPARISON_CRITERIA = ['Purpose', 'Architecture', 'Language', 'Performance considerations', 'Complexity', 'Ecosystem', 'Deployment', 'Scalability', 'Maintenance', 'Licensing', 'Use cases'] as const;
export const comparison = z.object({
  slug, title: z.string(), items: z.array(slug).min(2).max(3), summary: z.string().min(60).max(300), as_of: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  rows: z.array(z.object({ criterion: z.enum(COMPARISON_CRITERIA), values: z.record(slug, z.string().min(20)) })).length(COMPARISON_CRITERIA.length),
  choose: z.record(slug, list(2, 4)), balance_note: z.string().min(80), sources: z.array(source).min(2), uncertain: z.array(z.string()).default([])
});
export type Comparison = z.infer<typeof comparison>;

export const glossaryTerm = z.object({ slug, term: z.string(), definition: z.string().min(40).max(420), detail: z.string().min(0).max(900).default(''), technologies: z.array(slug).max(6), see_also: z.array(slug).max(5), lessons: z.array(slug).max(3), sources: z.array(source).min(1) });
export type GlossaryTerm = z.infer<typeof glossaryTerm>;

export const historyFile = z.object({
  periods: z.array(z.object({ id: slug, label: z.string(), start: z.number().int(), end: z.number().int(), summary: z.string().min(60) })).min(10),
  milestones: z.array(z.object({ id: slug, year: z.number().int(), title: z.string(), period: slug, technology: slug.nullable(), kind: z.enum(['invention', 'release', 'standard', 'event']), summary: z.string().min(60), source: source })).min(24),
  lineage: z.array(z.object({ domain: z.enum(['linux', 'languages', 'web', 'databases', 'containers']), from: z.string(), to: z.string(), kind: z.enum(['direct-influence', 'fork-or-derivative', 'conceptual-similarity']), note: z.string().min(20), evidence: url })).min(20)
});
export type HistoryFile = z.infer<typeof historyFile>;

export const lessonMeta = z.object({ slug, title: z.string(), level: z.enum(['beginner', 'intermediate', 'advanced']), summary: z.string().min(50).max(240), minutes: z.number().int().min(5).max(40), technologies: z.array(slug).max(10), glossary: z.array(slug).max(10), further_reading: z.array(link).min(2).max(6), order: z.number().int() });
