---
slug: "backend-architecture"
title: "Backend architecture"
level: "intermediate"
summary: "How server-side applications are organised: request handling, layers, persistence, background work, configuration and the usual steps from a single process to several."
minutes: 11
technologies: ["nodejs", "express", "django", "spring-boot", "postgresql", "redis"]
glossary: []
further_reading: [{"title":"MDN: Server-side website programming, first steps","url":"https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction"},{"title":"RFC 9110: HTTP Semantics","url":"https://www.rfc-editor.org/rfc/rfc9110"},{"title":"PostgreSQL tutorial: transactions","url":"https://www.postgresql.org/docs/current/tutorial-transactions.html"}]
order: 7
---

## What a backend does

A backend is the server-side part of an application. MDN's introduction to server-side programming describes the core pattern: a web server receives an HTTP request, server code decides what to do, often reads or writes a database, and returns a response such as HTML or JSON. The backend is where rules are enforced, because anything running in a browser can be modified by the user, so checks that matter must happen on the server.

## The request path through the code

```
HTTP request
   |
   v
[ Router ]        match method + path to a handler
   |
[ Middleware ]    logging, authentication, parsing, rate limits
   |
[ Handler / controller ]   validate input, call business logic
   |
[ Service / domain logic ] rules, workflows
   |
[ Data access ]   queries, transactions
   |
[ Database ]  ----> result back up the same chain ----> HTTP response
```

A minimal handler in Express, a Node.js framework:

```javascript
import express from "express";
const app = express();
app.use(express.json());

app.get("/users/:id", async (req, res) => {
  const user = await db.findUser(req.params.id); // db is your data layer
  if (!user) return res.status(404).json({ error: "not found" });
  res.json(user);
});

app.listen(3000);
```

The same shape appears in Django, Spring Boot, ASP.NET Core, Rails and others: routes, handlers, a data layer. Frameworks differ in how much they decide for you. Some are **batteries-included** (ORM, authentication, admin tooling, migrations), others are **minimal** and leave choices to you.

## Layers and separation

The reason to separate handlers from business rules and data access is that each changes for different reasons and can be tested apart. A widely used arrangement:

- **Presentation/API layer**: parsing, validation, status codes, serialization.
- **Domain/service layer**: the rules of the application, free of HTTP details.
- **Persistence layer**: queries and mapping rows to objects.

Do not over-apply this. A small application with three tables may not need five layers, and extra indirection has a cost. Add structure when code becomes hard to change, not before.

## Persistence

Most backends keep durable state in a database such as PostgreSQL and use **transactions** so that related changes succeed or fail together; the PostgreSQL tutorial describes this all-or-nothing behaviour. An **ORM** or query builder maps between rows and objects, but you should still look at the SQL it produces. A common problem is the "N+1 query": one query for a list, then one more per item. Fetching related rows together in one query avoids it.

A cache such as Redis can hold frequently read results to reduce database load. Caching trades freshness for speed and adds the problem of invalidation, so cache only what you have shown to be slow.

## Statelessness and sessions

If each request carries what is needed to handle it, or the state lives in a shared store, any server instance can answer any request. That makes it possible to run several copies behind a **load balancer** and to restart them freely. Avoid keeping user sessions only in one process's memory if you plan to run more than one instance. Store sessions in a shared database or cache, or use signed tokens, each with its own trade-offs.

## Background work

Not everything should happen inside the request. Sending email, resizing images or calling slow third parties belong in **background jobs** processed by workers from a queue, with the request returning once the job is recorded. Queues can be a database table, Redis or a message broker such as RabbitMQ or Kafka. Jobs should be **idempotent** (safe to run twice), because retries happen.

## Configuration and secrets

Keep configuration, such as database URLs, outside the code, commonly in environment variables, and keep secrets out of version control. The same build should run in development and production with different configuration.

## Concurrency models

Servers handle many requests at once, but not all in the same way. Node.js runs JavaScript on an event loop and relies on asynchronous I/O; Go uses lightweight goroutines; Java and Python commonly use threads or worker processes, and Python deployments often use a server such as Gunicorn or Uvicorn in front of the framework. Knowing your model tells you what blocks. A slow synchronous call in an event-loop server stalls other requests.

## Reliability and observability

- **Timeouts** on every outbound call, so a slow dependency does not exhaust your workers.
- **Health checks** so a load balancer can stop sending traffic to a broken instance.
- **Structured logs, metrics and traces** so you can answer what happened. OpenTelemetry is a project for this.
- **Graceful shutdown**: finish in-flight requests before exiting.

## From one process to many

A common path, though not a rule, is:

1. One application process and one database.
2. Several identical application instances behind a load balancer, with shared state in the database and cache.
3. Background workers and a queue for slow work.
4. Read replicas or caches for read-heavy load.
5. Splitting into separate services only when team or scaling pressure justifies the added operational cost.

The architectures section of this site describes monoliths, modular monoliths and microservices and their trade-offs.

## Security basics

Validate and parameterise: use parameterised queries, never string-built SQL. Authenticate who the caller is, authorise what they may do on every request, hash stored passwords with a purpose-built algorithm, and use TLS. The security lesson in this series goes further.

## Related technologies

Node.js with Express, Django and Spring Boot are examples of backend runtimes and frameworks; PostgreSQL is a common relational store and Redis a common cache. The backend group on this site lists others, including Go and Rust frameworks.

## Sources

- https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction
- https://www.rfc-editor.org/rfc/rfc9110
- https://www.postgresql.org/docs/current/tutorial-transactions.html
