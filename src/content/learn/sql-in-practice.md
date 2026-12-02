---
slug: "sql-in-practice"
title: "SQL"
level: "intermediate"
summary: "Working SQL from the ground up: creating tables, inserting and selecting, filtering, joins, aggregation, transactions, indexes and common mistakes."
minutes: 12
technologies: ["postgresql", "sqlite", "mysql", "mariadb"]
glossary: []
further_reading: [{"title":"PostgreSQL tutorial: joins","url":"https://www.postgresql.org/docs/current/tutorial-join.html"},{"title":"PostgreSQL tutorial: transactions","url":"https://www.postgresql.org/docs/current/tutorial-transactions.html"},{"title":"SQLite: SELECT statement","url":"https://www.sqlite.org/lang_select.html"},{"title":"PostgreSQL tutorial: SELECT","url":"https://www.postgresql.org/docs/current/tutorial-select.html"}]
order: 11
---

## What SQL is

**SQL** (Structured Query Language) is the standard language for relational databases. You describe the result you want, and the database decides how to compute it. Every major relational system implements a large common core and adds its own extensions, so the examples below work on PostgreSQL and SQLite unless noted, and most of them on MySQL and MariaDB. Check your system's documentation for details such as date functions and auto-increment syntax, which differ.

To follow along without installing a server, use SQLite:

```bash
sqlite3 demo.db
```

## Defining tables

```sql
CREATE TABLE customers (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  placed_on   TEXT NOT NULL
);
```

Constraints (`NOT NULL`, `UNIQUE`, `CHECK`, `REFERENCES`) make the database refuse bad data, which is more reliable than hoping every application checks. Storing money as integer cents avoids floating-point rounding. Note that SQLite is lenient about column types compared with PostgreSQL; its documentation explains how it treats them.

## Inserting and changing data

```sql
INSERT INTO customers (name, email) VALUES ('Ada', 'ada@example.com'), ('Linus', 'linus@example.com');
INSERT INTO orders (customer_id, total_cents, placed_on)
VALUES (1, 2500, '2026-01-05'), (1, 850, '2026-01-09'), (2, 1200, '2026-01-10');

UPDATE orders SET total_cents = 900 WHERE id = 2;
DELETE FROM orders WHERE id = 3;
```

Always include a `WHERE` on `UPDATE` and `DELETE` unless you mean every row. A habit that helps: write it first as a `SELECT` with the same `WHERE`, check the rows, then change the verb. The names and addresses are invented examples.

## Selecting

The PostgreSQL tutorial introduces the basics and the SQLite page documents the full `SELECT` grammar.

```sql
SELECT id, total_cents
FROM orders
WHERE total_cents > 1000
ORDER BY placed_on DESC
LIMIT 10;
```

The clauses are written in this order but conceptually evaluated roughly as `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT`. That explains why a column alias defined in `SELECT` cannot be used in `WHERE` in standard SQL.

Filtering tools: comparison operators, `AND`/`OR`/`NOT`, `IN (...)`, `BETWEEN`, `LIKE 'A%'`, and `IS NULL`. **NULL** means unknown, not zero or empty: `x = NULL` is never true, so use `x IS NULL`. Comparisons with NULL yield unknown, which a `WHERE` treats as not matching.

## Joins

A **join** combines rows from tables on a condition, typically a foreign key.

```sql
SELECT c.name, o.id AS order_id, o.total_cents
FROM customers AS c
JOIN orders AS o ON o.customer_id = c.id
ORDER BY c.name, o.id;
```

An `INNER JOIN` (plain `JOIN`) keeps only matching pairs. A `LEFT JOIN` keeps every row from the left table and fills missing right-hand columns with NULL, which finds customers with no orders:

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

The PostgreSQL tutorial on joins walks through inner, outer and self joins. A missing or wrong `ON` condition produces a huge cross product, a classic cause of slow queries.

## Aggregation

Aggregate functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) collapse many rows into one per group.

```sql
SELECT c.name, COUNT(*) AS orders, SUM(o.total_cents) AS spent_cents
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
HAVING SUM(o.total_cents) > 1000;
```

`WHERE` filters rows before grouping; `HAVING` filters groups after. Every selected column must be grouped or aggregated; some systems are stricter about this than others.

## Subqueries and CTEs

A **common table expression** names an intermediate result and makes long queries readable:

```sql
WITH big AS (
  SELECT customer_id, SUM(total_cents) AS spent
  FROM orders GROUP BY customer_id
)
SELECT c.name, big.spent
FROM big JOIN customers c ON c.id = big.customer_id
WHERE big.spent > 1000;
```

## Transactions

Group related changes so they succeed or fail together; the PostgreSQL documentation describes the all-or-nothing behaviour.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;   -- or ROLLBACK;
```

## Indexes and plans

```sql
CREATE INDEX idx_orders_customer ON orders(customer_id);
EXPLAIN SELECT * FROM orders WHERE customer_id = 1;
```

`EXPLAIN` shows the plan the database chose (SQLite uses `EXPLAIN QUERY PLAN`). Index columns used in joins and frequent filters; do not index everything, since each index costs space and write time.

## Common mistakes

1. **String-building queries** from user input. Use **parameterised queries** through your driver, so input is data and never code. This prevents SQL injection.
2. `SELECT *` in application code: it breaks when columns change and fetches data you do not need.
3. Forgetting `ORDER BY` and assuming a stable order; without it, order is not guaranteed.
4. Treating NULL like a value.
5. The N+1 pattern: running one query per row of a result. Use a join.
6. Missing `WHERE` on updates and deletes.

## Related technologies

The examples run on PostgreSQL and SQLite, and mostly on MySQL and MariaDB. The introduction to databases lesson explains where each fits, and the database internals lesson covers plans and indexes in depth.

## Sources

- https://www.postgresql.org/docs/current/tutorial-select.html
- https://www.postgresql.org/docs/current/tutorial-join.html
- https://www.postgresql.org/docs/current/tutorial-transactions.html
- https://www.sqlite.org/lang_select.html
