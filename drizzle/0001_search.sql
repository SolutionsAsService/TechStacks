-- Search (design master prompt, section 2): PostgreSQL full-text and trigram search. Meilisearch or Typesense can follow later.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS technologies_name_trgm ON technologies USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS technologies_fts ON technologies USING gin (to_tsvector('english', name || ' ' || summary || ' ' || subcategory));
CREATE INDEX IF NOT EXISTS glossary_fts ON glossary_terms USING gin (to_tsvector('english', term || ' ' || definition));
CREATE INDEX IF NOT EXISTS lessons_fts ON lessons USING gin (to_tsvector('english', title || ' ' || summary));
