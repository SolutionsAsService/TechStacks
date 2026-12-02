---
slug: "introduction-to-databases"
title: "Introduction to databases"
level: "beginner"
summary: "Why applications use databases, the main families (relational, document, key-value, search), what transactions guarantee, and how to choose between them."
minutes: 10
technologies: ["postgresql", "sqlite", "mongodb", "redis", "mysql"]
glossary: []
further_reading: [{"title":"PostgreSQL tutorial: transactions","url":"https://www.postgresql.org/docs/current/tutorial-transactions.html"},{"title":"SQLite: appropriate uses","url":"https://www.sqlite.org/whentouse.html"},{"title":"PostgreSQL tutorial: joins","url":"https://www.postgresql.org/docs/current/tutorial-join.html"}]
order: 5
---

## Why not just files?

You could store application data in text files, but soon you want to find records quickly, change several at once without corrupting them, let many users work at the same time and recover after a crash. A **database management system** (DBMS) provides these things so that each application does not reinvent them.

## The relational model

The most widely taught model is **relational**: data lives in **tables** of rows and columns, tables relate through shared key values, and you query with **SQL**. PostgreSQL, MySQL and SQLite are relational systems.

```
customers                 orders
+----+-------+            +----+-------------+--------+
| id | name  |            | id | customer_id | total  |
+----+-------+            +----+-------------+--------+
| 1  | Ada   | <--------- | 10 | 1           | 25.00  |
| 2  | Linus |            | 11 | 1           | 8.50   |
+----+-------+            +----+-------------+--------+
         primary key              foreign key
```

A **primary key** identifies each row. A **foreign key** in `orders.customer_id` points at `customers.id`, and the database can enforce that every order refers to a real customer. Splitting data so each fact is stored once is called **normalization**; it avoids contradictory copies of the same fact, at the cost of needing joins to reassemble it. The PostgreSQL tutorial on joins shows the idea with a weather and cities example.

## Transactions

Often several changes belong together: debit one account and credit another. A **transaction** groups them. The PostgreSQL documentation describes a transaction as bundling steps into a single all-or-nothing operation, where intermediate states are not visible to other sessions.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
```

If something fails before `COMMIT`, `ROLLBACK` undoes the lot. The acronym **ACID** (atomicity, consistency, isolation, durability) summarises the properties that transactional databases aim to provide. Exact isolation behaviour varies between systems and settings, so read the documentation of the one you use.

## Indexes

Without help, finding rows means scanning the table. An **index** is an extra structure (often a B-tree) that lets the database find matching rows without a full scan.

```sql
CREATE INDEX idx_orders_customer ON orders (customer_id);
```

Indexes speed reads but cost space and slow writes, because each change must update them. Use `EXPLAIN` in your database to see whether a query uses one. The internals lesson later in the series says more.

## Families of databases

| Family | Data shape | Examples here | Typical use |
|---|---|---|---|
| Relational | Tables, SQL | PostgreSQL, MySQL, SQLite | Business data with relationships |
| Document | JSON-like documents | MongoDB | Nested, flexible records |
| Key-value / in-memory | Key to value | Redis | Caching, counters, queues |
| Search | Inverted index | Elasticsearch, Meilisearch | Full-text search |
| Time series | Timestamped points | InfluxDB, TimescaleDB | Metrics, sensor data |
| Graph | Nodes and edges | Neo4j | Highly connected data |
| Vector | Embeddings | pgvector, Qdrant | Similarity search |

The families overlap: PostgreSQL stores JSON and can be extended with pgvector, and Redis can persist data. The table shows a typical emphasis, not a rule. "NoSQL" is a loose label for systems that are not primarily relational; it does not mean they lack query languages.

## Embedded versus server databases

SQLite is a library that reads and writes a database file inside your application's process. The SQLite documentation contrasts it with client/server database engines and describes situations where each is appropriate. A server database such as PostgreSQL runs as a separate process that many clients connect to over the network, which suits many concurrent writers and central administration. Neither is a toy or a replacement for the other.

## Schemas and migrations

A **schema** describes tables, columns and constraints. Applications change, so schemas change; **migrations** are versioned scripts that move the schema forward in a repeatable way and are kept with the code. Changing a live schema safely, for example adding a column before code uses it, is a skill of its own.

## Choosing

Questions that help:

1. **What are the relationships?** Many cross-references favour relational.
2. **What must never be inconsistent?** Money and inventory call for transactions.
3. **How will it be read?** Lookup by key, ad hoc queries, text search and aggregations suit different engines.
4. **How big and how many writers?** One file with few writers may fit SQLite; heavy concurrency suggests a server.
5. **What can your team operate?** A database you can back up, monitor and restore beats an exotic one you cannot.

When unsure, a general-purpose relational database is a conservative starting point, and it is easier to add a specialised store later than to migrate away from the wrong one. This is a judgement, not a measured result.

## Backups

A database that cannot be restored is not a store of record. Take regular backups, store them elsewhere and **test restoring** them.

## Related technologies

PostgreSQL, MySQL and SQLite are relational; MongoDB is a document database; Redis is an in-memory data store. See the databases section for more, and the SQL lesson in this series for hands-on queries.

## Sources

- https://www.postgresql.org/docs/current/tutorial-transactions.html
- https://www.postgresql.org/docs/current/tutorial-join.html
- https://www.sqlite.org/whentouse.html
