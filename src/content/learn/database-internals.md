---
slug: "database-internals"
title: "Database internals"
level: "advanced"
summary: "What happens inside a database engine: the query pipeline, pages and B-trees, write-ahead logging, MVCC, transactions and isolation, and LSM trees as the alternative layout."
minutes: 14
technologies: ["postgresql", "sqlite", "mysql", "cassandra", "redis", "mongodb"]
glossary: []
further_reading: [{"title":"The Architecture of SQLite","url":"https://sqlite.org/arch.html"},{"title":"PostgreSQL docs: Write-Ahead Logging","url":"https://www.postgresql.org/docs/current/wal-intro.html"},{"title":"PostgreSQL docs: MVCC introduction","url":"https://www.postgresql.org/docs/current/mvcc-intro.html"}]
order: 20
---

## From SQL text to bytes on disk

A relational database is a stack of components. SQLite's architecture document is a clear, compact map, and the same shape appears in larger systems with more machinery added at each layer:

```text
 SQL text
   |  tokenizer + parser          -> parse tree
   |  planner / code generator    -> execution plan or bytecode program
   |  execution engine            -> reads and writes rows
   |  B-tree / access methods     -> tables and indexes as trees
   |  pager / buffer cache        -> fixed-size pages in memory
   |  OS interface / file system  -> files on disk
```

The SQLite document describes the tokenizer breaking SQL into tokens for the parser, the code generator turning the parse tree into bytecode, and a virtual machine that runs that bytecode. It also notes that each table and each index is stored in its own B-tree and that a pager provides the page cache and the transaction logic above the operating system interface. PostgreSQL has a different structure (a planner that chooses among plans using statistics, an executor of plan nodes) but the same layering idea.

Use `EXPLAIN` to see the plan your database chose:

```sql
EXPLAIN SELECT * FROM orders WHERE customer_id = 42;
```

## Pages and B-trees

Disks and memory are managed in fixed-size pages, commonly a few kilobytes. A database file is an array of pages. A B-tree (or its common variant, the B+tree) keeps keys sorted across pages in a shallow, wide tree, so finding a key takes a handful of page reads even for millions of rows. Range scans follow sorted order. An index is another B-tree mapping the indexed column's values to row locations or primary keys.

Costs follow from the structure. Each write to an indexed table updates every index; random inserts can split pages; a poorly chosen index is pure overhead. A query that can be answered from the index alone avoids touching the table.

## Durability: write-ahead logging

Writing every changed data page to disk at every commit would be slow, and crashing mid-write could corrupt a page. The standard answer is the write-ahead log. The PostgreSQL manual states the central rule: changes to data files must be written only after the WAL records describing them have been flushed to permanent storage. The consequence it gives is that data pages need not be flushed on every commit, because after a crash the log can be replayed to redo the changes.

So a commit means: append the change records to the sequential log, flush the log, then acknowledge. Data pages reach disk later, in the background. Sequential appends are cheap compared with random page writes. The log has further uses: replication (ship the log to replicas), point-in-time recovery (replay up to a chosen moment) and, in several systems, change data capture. SQLite also offers a WAL mode, mentioned in its architecture document.

The `fsync` call is what makes durability real. A system that relaxes flushing can acknowledge faster at the risk of losing recent commits after a power failure; some databases expose this as a setting, so read the defaults rather than assuming.

## Transactions and isolation

A transaction groups statements so they succeed or fail together (atomicity), preserve constraints (consistency), do not interfere with one another in surprising ways (isolation) and survive crashes (durability). Isolation is the subtle part. The SQL standard defines levels by the anomalies they allow, from read committed to serializable, and implementations differ in details, so check the documentation of the database you use.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
```

## MVCC: readers do not block writers

Multiversion concurrency control keeps several versions of a row so readers can use a consistent snapshot while writers create newer versions. The PostgreSQL documentation explains that each statement sees a snapshot of the data as it was some time ago regardless of concurrent changes, and states that reading never blocks writing and writing never blocks reading. Writers still conflict with other writers on the same row.

The cost is cleanup. Old versions accumulate until no transaction can see them, and then must be reclaimed. In PostgreSQL this is the job of vacuum, which is why a long-running open transaction can hold back cleanup and make tables bloat. Other engines keep old versions in separate undo storage; the trade-offs differ.

## Locking and deadlocks

Even with MVCC, systems take locks for schema changes and for conflicting writes. Two transactions waiting on each other form a deadlock; the database detects it and aborts one, and the application should be ready to retry. Keeping transactions short and touching rows in a consistent order reduces both.

## The other layout: LSM trees

B-trees update pages in place. Log-structured merge trees, used by systems in the Cassandra family and many key-value stores, instead buffer writes in memory, flush them as immutable sorted files and merge files in the background (compaction). Writes become sequential and fast; reads may check several files, so Bloom filters and caches help, and compaction consumes I/O. Neither layout is better in general; the workload decides. Check each product's documentation for which it uses and how it is tuned.

## Memory-first stores and documents

Redis keeps data in memory with optional persistence through snapshots or an append-only log, which is the write-ahead idea applied to a different goal. Document databases such as MongoDB store nested records and also rely on logs and indexes; their internals follow the same principles with different data models.

## Observing it yourself

```sql
-- PostgreSQL
SELECT pg_current_wal_lsn();             -- current WAL position
SELECT relname, n_dead_tup FROM pg_stat_user_tables;   -- row versions awaiting cleanup
```

```bash
sqlite3 app.db "PRAGMA journal_mode;"    # rollback journal or wal
```

## Related technologies

PostgreSQL and MySQL are client-server relational databases; SQLite is embedded in the application process. Cassandra is a distributed store with an LSM design. Redis and MongoDB represent in-memory and document models.

## Sources

- The Architecture of SQLite: https://sqlite.org/arch.html
- PostgreSQL documentation, Write-Ahead Logging: https://www.postgresql.org/docs/current/wal-intro.html
- PostgreSQL documentation, MVCC introduction: https://www.postgresql.org/docs/current/mvcc-intro.html
