import cats from '$lib/design/categories.json';
import type { Category } from '$lib/data/registry';
export const HEX = cats as Record<Category, string>;
// edge colours by relationship family (a legend is shown with the map; the line style also encodes strength)
export const EDGE_COLOR: Record<string, string> = {
  DEPENDS_ON: '#e8eef5', BUILT_WITH: '#e8eef5', RUNS_ON: '#9baabc', COMPILES_TO: '#67b5ff', TRANSPILES_TO: '#67b5ff', BUNDLES_WITH: '#67b5ff',
  ALTERNATIVE_TO: '#e76f6d', INTEGRATES_WITH: '#7f8ea3', COMMUNICATES_WITH: '#7f8ea3', DEPLOYS_TO: '#7fe3a8', ORCHESTRATED_BY: '#7fe3a8', STORES_DATA_IN: '#fea633',
  EXTENDS: '#c9a7ff', IMPLEMENTS: '#c9a7ff', INSPIRED_BY: '#c9a7ff', MANAGED_BY: '#7fe3a8', COMPATIBLE_WITH: '#7f8ea3'
};
