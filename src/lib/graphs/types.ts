import type { Category, RelType, Section } from '$lib/data/registry';
export interface GNode { slug: string; name: string; category: Category; subcategory: string; summary: string; sections: Section[]; first_release: string; degree: number }
export interface GEdge { s: string; t: string; type: RelType; req: string; conf: string; desc: string; ev: string }
export interface GraphData { nodes: GNode[]; edges: GEdge[] }
export type Mode = 'ecosystem' | 'stack' | 'infrastructure' | 'dependency' | 'alternative' | 'historical' | 'knowledge';
export const MODES: { id: Mode; label: string; blurb: string }[] = [
  { id: 'ecosystem', label: 'Ecosystem map', blurb: 'Everything around the selected technology.' },
  { id: 'stack', label: 'Stack map', blurb: 'What a technology is built with, runs on, stores data in and deploys to, grouped by application layer.' },
  { id: 'infrastructure', label: 'Infrastructure map', blurb: 'Operating systems, servers, networking, cloud and orchestration.' },
  { id: 'dependency', label: 'Dependency explorer', blurb: 'Direct and indirect dependencies, following the direction of the edge.' },
  { id: 'alternative', label: 'Alternative explorer', blurb: 'Competing and substitutable technologies.' },
  { id: 'historical', label: 'Historical map', blurb: 'Technologies placed by first release, with lineage edges.' },
  { id: 'knowledge', label: 'Knowledge graph', blurb: 'Every relationship at once, limited to the node cap.' }
];
