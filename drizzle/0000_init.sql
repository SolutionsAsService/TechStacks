CREATE TYPE "public"."confidence" AS ENUM('verified', 'documented', 'common-practice', 'conceptual');--> statement-breakpoint
CREATE TYPE "public"."maintenance_status" AS ENUM('active', 'maintenance-mode', 'community-maintained', 'discontinued', 'standard-stable', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."relationship_type" AS ENUM('DEPENDS_ON', 'BUILT_WITH', 'RUNS_ON', 'COMPILES_TO', 'TRANSPILES_TO', 'BUNDLES_WITH', 'ALTERNATIVE_TO', 'INTEGRATES_WITH', 'COMMUNICATES_WITH', 'DEPLOYS_TO', 'ORCHESTRATED_BY', 'STORES_DATA_IN', 'EXTENDS', 'IMPLEMENTS', 'INSPIRED_BY', 'MANAGED_BY', 'COMPATIBLE_WITH');--> statement-breakpoint
CREATE TYPE "public"."requirement" AS ENUM('required', 'optional', 'common-combination', 'convention', 'historical', 'conceptual');--> statement-breakpoint
CREATE TABLE "architecture_components" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"architecture_id" uuid NOT NULL,
	"node_id" text NOT NULL,
	"label" text NOT NULL,
	"kind" text NOT NULL,
	"purpose" text NOT NULL,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "architecture_connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"architecture_id" uuid NOT NULL,
	"from_node" text NOT NULL,
	"to_node" text NOT NULL,
	"label" text NOT NULL,
	"protocol" text
);
--> statement-breakpoint
CREATE TABLE "architecture_technologies" (
	"architecture_id" uuid NOT NULL,
	"node_id" text NOT NULL,
	"technology_id" uuid NOT NULL,
	CONSTRAINT "architecture_technologies_architecture_id_node_id_technology_id_pk" PRIMARY KEY("architecture_id","node_id","technology_id")
);
--> statement-breakpoint
CREATE TABLE "architectures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"summary" text NOT NULL,
	"body" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "architectures_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"body" text NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "articles_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "comparisons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"as_of" date NOT NULL,
	"items" text[] NOT NULL,
	"body" jsonb NOT NULL,
	CONSTRAINT "comparisons_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "documentation_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technology_id" uuid,
	"owner_kind" text NOT NULL,
	"owner_slug" text NOT NULL,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"kind" text NOT NULL,
	"accessed" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "glossary_terms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"term" text NOT NULL,
	"definition" text NOT NULL,
	"detail" text DEFAULT '' NOT NULL,
	"technology_slugs" text[] DEFAULT '{}' NOT NULL,
	"see_also" text[] DEFAULT '{}' NOT NULL,
	"lesson_slugs" text[] DEFAULT '{}' NOT NULL,
	CONSTRAINT "glossary_terms_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "learning_paths" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"level" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "learning_paths_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "lessons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"path_id" uuid,
	"title" text NOT NULL,
	"level" text NOT NULL,
	"summary" text NOT NULL,
	"minutes" integer NOT NULL,
	"position" integer NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lessons_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "repositories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technology_id" uuid NOT NULL,
	"url" text NOT NULL,
	"host" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saved_graphs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"view" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saved_projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"project" jsonb NOT NULL,
	"share_token" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_projects_share_token_unique" UNIQUE("share_token")
);
--> statement-breakpoint
CREATE TABLE "stack_components" (
	"stack_id" uuid NOT NULL,
	"technology_id" uuid NOT NULL,
	"layer" text,
	"role" text NOT NULL,
	CONSTRAINT "stack_components_stack_id_technology_id_pk" PRIMARY KEY("stack_id","technology_id")
);
--> statement-breakpoint
CREATE TABLE "stacks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"era" text NOT NULL,
	"summary" text NOT NULL,
	"body" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stacks_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"label" text NOT NULL,
	CONSTRAINT "tags_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "technologies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"summary" text NOT NULL,
	"description" text NOT NULL,
	"category_id" uuid NOT NULL,
	"subcategory" text NOT NULL,
	"sections" text[] DEFAULT '{}' NOT NULL,
	"logo_url" text,
	"official_url" text NOT NULL,
	"documentation_url" text,
	"repository_url" text,
	"license" text NOT NULL,
	"primary_language" text,
	"release_date" text NOT NULL,
	"maintenance_status" "maintenance_status" NOT NULL,
	"as_of" date NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "technologies_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "technology_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"label" text NOT NULL,
	"color_var" text NOT NULL,
	CONSTRAINT "technology_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "technology_relationships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_technology_id" uuid NOT NULL,
	"target_technology_id" uuid NOT NULL,
	"relationship_type" "relationship_type" NOT NULL,
	"description" text NOT NULL,
	"required_or_optional" "requirement" NOT NULL,
	"evidence_source" text NOT NULL,
	"confidence" "confidence" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "technology_tags" (
	"technology_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	CONSTRAINT "technology_tags_technology_id_tag_id_pk" PRIMARY KEY("technology_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "technology_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technology_id" uuid NOT NULL,
	"version" text NOT NULL,
	"released_on" text NOT NULL,
	"note" text NOT NULL,
	"end_of_life" text,
	"breaking_changes" text,
	"compatibility" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "vendors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"url" text,
	CONSTRAINT "vendors_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "architecture_components" ADD CONSTRAINT "architecture_components_architecture_id_architectures_id_fk" FOREIGN KEY ("architecture_id") REFERENCES "public"."architectures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "architecture_connections" ADD CONSTRAINT "architecture_connections_architecture_id_architectures_id_fk" FOREIGN KEY ("architecture_id") REFERENCES "public"."architectures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "architecture_technologies" ADD CONSTRAINT "architecture_technologies_architecture_id_architectures_id_fk" FOREIGN KEY ("architecture_id") REFERENCES "public"."architectures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "architecture_technologies" ADD CONSTRAINT "architecture_technologies_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documentation_sources" ADD CONSTRAINT "documentation_sources_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_path_id_learning_paths_id_fk" FOREIGN KEY ("path_id") REFERENCES "public"."learning_paths"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repositories" ADD CONSTRAINT "repositories_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_graphs" ADD CONSTRAINT "saved_graphs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_projects" ADD CONSTRAINT "saved_projects_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stack_components" ADD CONSTRAINT "stack_components_stack_id_stacks_id_fk" FOREIGN KEY ("stack_id") REFERENCES "public"."stacks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stack_components" ADD CONSTRAINT "stack_components_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technologies" ADD CONSTRAINT "technologies_category_id_technology_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."technology_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technology_relationships" ADD CONSTRAINT "technology_relationships_source_technology_id_technologies_id_fk" FOREIGN KEY ("source_technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technology_relationships" ADD CONSTRAINT "technology_relationships_target_technology_id_technologies_id_fk" FOREIGN KEY ("target_technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technology_tags" ADD CONSTRAINT "technology_tags_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technology_tags" ADD CONSTRAINT "technology_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technology_versions" ADD CONSTRAINT "technology_versions_technology_id_technologies_id_fk" FOREIGN KEY ("technology_id") REFERENCES "public"."technologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "arch_node_unique" ON "architecture_components" USING btree ("architecture_id","node_id");--> statement-breakpoint
CREATE INDEX "technologies_category_idx" ON "technologies" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "rel_unique" ON "technology_relationships" USING btree ("source_technology_id","target_technology_id","relationship_type");--> statement-breakpoint
CREATE INDEX "rel_source_idx" ON "technology_relationships" USING btree ("source_technology_id");--> statement-breakpoint
CREATE INDEX "rel_target_idx" ON "technology_relationships" USING btree ("target_technology_id");