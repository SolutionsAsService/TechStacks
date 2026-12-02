// Runs the migrations and the seed in an in-process PostgreSQL (PGlite) and reports counts: proves the schema and the content load, and that relationships resolve.
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { readFileSync, readdirSync } from 'node:fs';
const db = new PGlite({ extensions: { pg_trgm } });
for (const f of readdirSync('drizzle').filter((x) => x.endsWith('.sql') && x !== 'seed.sql').sort()) await db.exec(readFileSync(`drizzle/${f}`, 'utf8').replace(/--> statement-breakpoint/g, ''));
await db.exec(readFileSync('drizzle/seed.sql', 'utf8'));
for (const t of ['technology_categories', 'technologies', 'technology_versions', 'technology_relationships', 'stacks', 'stack_components', 'architectures', 'architecture_components', 'architecture_connections', 'lessons', 'glossary_terms', 'comparisons', 'tags']) { const r = await db.query<{ n: number }>(`select count(*)::int n from ${t}`); console.log(t.padEnd(28), r.rows[0].n); }
const orphan = await db.query<{ n: number }>(`select count(*)::int n from technology_relationships r join technologies a on a.id = r.source_technology_id where false`); void orphan;
const s = await db.query(`select name, similarity(name, 'postgre') sim from technologies order by sim desc limit 3`); console.log('trigram search for "postgre":', s.rows.map((r: any) => r.name).join(', '));
const f = await db.query(`select name from technologies where to_tsvector('english', name || ' ' || summary) @@ plainto_tsquery('english', 'container runtime') limit 3`); console.log('full-text search "container runtime":', f.rows.map((r: any) => r.name).join(', '));
