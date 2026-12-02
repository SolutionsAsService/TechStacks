// The authoritative content schema (PostgreSQL, Drizzle ORM). Relationships live in normalized relational tables, not a graph database.
// The deployed site is static (the same data is generated from data/*.json by scripts/build-data.ts); this schema is what a live
// deployment, an editorial tool or the saved-projects feature would run against. scripts/seed-sql.ts loads it from the same JSON.
import { pgTable, pgEnum, uuid, text, integer, boolean, timestamp, jsonb, date, index, uniqueIndex, primaryKey } from 'drizzle-orm/pg-core';

export const maintenanceStatus = pgEnum('maintenance_status', ['active', 'maintenance-mode', 'community-maintained', 'discontinued', 'standard-stable', 'unknown']);
export const relationshipType = pgEnum('relationship_type', ['DEPENDS_ON', 'BUILT_WITH', 'RUNS_ON', 'COMPILES_TO', 'TRANSPILES_TO', 'BUNDLES_WITH', 'ALTERNATIVE_TO', 'INTEGRATES_WITH', 'COMMUNICATES_WITH', 'DEPLOYS_TO', 'ORCHESTRATED_BY', 'STORES_DATA_IN', 'EXTENDS', 'IMPLEMENTS', 'INSPIRED_BY', 'MANAGED_BY', 'COMPATIBLE_WITH']);
export const requirement = pgEnum('requirement', ['required', 'optional', 'common-combination', 'convention', 'historical', 'conceptual']);
export const confidence = pgEnum('confidence', ['verified', 'documented', 'common-practice', 'conceptual']);

const stamps = { createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(), updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow() };

export const technologyCategories = pgTable('technology_categories', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), label: text('label').notNull(), colorVar: text('color_var').notNull() });

export const technologies = pgTable('technologies', {
  id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), name: text('name').notNull(), summary: text('summary').notNull(), description: text('description').notNull(),
  categoryId: uuid('category_id').notNull().references(() => technologyCategories.id), subcategory: text('subcategory').notNull(), sections: text('sections').array().notNull().default([]),
  logoUrl: text('logo_url'), officialUrl: text('official_url').notNull(), documentationUrl: text('documentation_url'), repositoryUrl: text('repository_url'),
  license: text('license').notNull(), primaryLanguage: text('primary_language'), releaseDate: text('release_date').notNull(), maintenanceStatus: maintenanceStatus('maintenance_status').notNull(),
  asOf: date('as_of').notNull(), metadata: jsonb('metadata').notNull().default({}), ...stamps
}, (t) => [index('technologies_category_idx').on(t.categoryId)]);

export const technologyVersions = pgTable('technology_versions', { id: uuid('id').primaryKey().defaultRandom(), technologyId: uuid('technology_id').notNull().references(() => technologies.id, { onDelete: 'cascade' }), version: text('version').notNull(), releasedOn: text('released_on').notNull(), note: text('note').notNull(), endOfLife: text('end_of_life'), breakingChanges: text('breaking_changes'), compatibility: jsonb('compatibility').notNull().default({}) });

export const technologyRelationships = pgTable('technology_relationships', {
  id: uuid('id').primaryKey().defaultRandom(), sourceTechnologyId: uuid('source_technology_id').notNull().references(() => technologies.id, { onDelete: 'cascade' }), targetTechnologyId: uuid('target_technology_id').notNull().references(() => technologies.id, { onDelete: 'cascade' }),
  relationshipType: relationshipType('relationship_type').notNull(), description: text('description').notNull(), requiredOrOptional: requirement('required_or_optional').notNull(), evidenceSource: text('evidence_source').notNull(), confidence: confidence('confidence').notNull(), createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, (t) => [uniqueIndex('rel_unique').on(t.sourceTechnologyId, t.targetTechnologyId, t.relationshipType), index('rel_source_idx').on(t.sourceTechnologyId), index('rel_target_idx').on(t.targetTechnologyId)]);

export const vendors = pgTable('vendors', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), name: text('name').notNull(), url: text('url') });
export const repositories = pgTable('repositories', { id: uuid('id').primaryKey().defaultRandom(), technologyId: uuid('technology_id').notNull().references(() => technologies.id, { onDelete: 'cascade' }), url: text('url').notNull(), host: text('host').notNull() });
export const documentationSources = pgTable('documentation_sources', { id: uuid('id').primaryKey().defaultRandom(), technologyId: uuid('technology_id').references(() => technologies.id, { onDelete: 'cascade' }), ownerKind: text('owner_kind').notNull(), ownerSlug: text('owner_slug').notNull(), title: text('title').notNull(), url: text('url').notNull(), kind: text('kind').notNull(), accessed: date('accessed').notNull() });

export const stacks = pgTable('stacks', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), name: text('name').notNull(), kind: text('kind').notNull(), era: text('era').notNull(), summary: text('summary').notNull(), body: jsonb('body').notNull(), ...stamps });
export const stackComponents = pgTable('stack_components', { stackId: uuid('stack_id').notNull().references(() => stacks.id, { onDelete: 'cascade' }), technologyId: uuid('technology_id').notNull().references(() => technologies.id), layer: text('layer'), role: text('role').notNull() }, (t) => [primaryKey({ columns: [t.stackId, t.technologyId] })]);

export const architectures = pgTable('architectures', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), name: text('name').notNull(), summary: text('summary').notNull(), body: jsonb('body').notNull(), ...stamps });
export const architectureComponents = pgTable('architecture_components', { id: uuid('id').primaryKey().defaultRandom(), architectureId: uuid('architecture_id').notNull().references(() => architectures.id, { onDelete: 'cascade' }), nodeId: text('node_id').notNull(), label: text('label').notNull(), kind: text('kind').notNull(), purpose: text('purpose').notNull(), details: jsonb('details').notNull().default({}) }, (t) => [uniqueIndex('arch_node_unique').on(t.architectureId, t.nodeId)]);
export const architectureConnections = pgTable('architecture_connections', { id: uuid('id').primaryKey().defaultRandom(), architectureId: uuid('architecture_id').notNull().references(() => architectures.id, { onDelete: 'cascade' }), fromNode: text('from_node').notNull(), toNode: text('to_node').notNull(), label: text('label').notNull(), protocol: text('protocol') });
export const architectureTechnologies = pgTable('architecture_technologies', { architectureId: uuid('architecture_id').notNull().references(() => architectures.id, { onDelete: 'cascade' }), nodeId: text('node_id').notNull(), technologyId: uuid('technology_id').notNull().references(() => technologies.id) }, (t) => [primaryKey({ columns: [t.architectureId, t.nodeId, t.technologyId] })]);

export const learningPaths = pgTable('learning_paths', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), title: text('title').notNull(), level: text('level').notNull(), position: integer('position').notNull() });
export const lessons = pgTable('lessons', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), pathId: uuid('path_id').references(() => learningPaths.id), title: text('title').notNull(), level: text('level').notNull(), summary: text('summary').notNull(), minutes: integer('minutes').notNull(), position: integer('position').notNull(), body: text('body').notNull(), ...stamps });
export const glossaryTerms = pgTable('glossary_terms', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), term: text('term').notNull(), definition: text('definition').notNull(), detail: text('detail').notNull().default(''), technologySlugs: text('technology_slugs').array().notNull().default([]), seeAlso: text('see_also').array().notNull().default([]), lessonSlugs: text('lesson_slugs').array().notNull().default([]) });
export const comparisons = pgTable('comparisons', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), title: text('title').notNull(), summary: text('summary').notNull(), asOf: date('as_of').notNull(), items: text('items').array().notNull(), body: jsonb('body').notNull() });
export const articles = pgTable('articles', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), title: text('title').notNull(), summary: text('summary').notNull(), body: text('body').notNull(), publishedAt: timestamp('published_at', { withTimezone: true }), ...stamps });
export const tags = pgTable('tags', { id: uuid('id').primaryKey().defaultRandom(), slug: text('slug').notNull().unique(), label: text('label').notNull() });
export const technologyTags = pgTable('technology_tags', { technologyId: uuid('technology_id').notNull().references(() => technologies.id, { onDelete: 'cascade' }), tagId: uuid('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }) }, (t) => [primaryKey({ columns: [t.technologyId, t.tagId] })]);

export const users = pgTable('users', { id: uuid('id').primaryKey().defaultRandom(), email: text('email').notNull().unique(), name: text('name'), createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow() });
export const savedProjects = pgTable('saved_projects', { id: uuid('id').primaryKey().defaultRandom(), userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }), name: text('name').notNull(), project: jsonb('project').notNull(), shareToken: text('share_token').unique(), ...stamps });
export const savedGraphs = pgTable('saved_graphs', { id: uuid('id').primaryKey().defaultRandom(), userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }), name: text('name').notNull(), view: jsonb('view').notNull(), ...stamps });
