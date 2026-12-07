# STACKATLAS 2.0
## MASTER PRODUCT & DEVELOPMENT PROMPT
### The Complete Interactive Technology Ecosystem

**Product:** StackAtlas  
**Version:** 2.0  
**Category:** Technology Encyclopedia / Developer Knowledge Platform / Interactive Architecture Explorer

**Tagline:** Understand Everything. Connect Anything. Build Anything.

---

# 1. PRODUCT VISION

Build StackAtlas, a comprehensive interactive knowledge platform mapping the entire world of software engineering, computing, infrastructure, and technology.

StackAtlas is intended to become a visual encyclopedia of how modern computing works.

The platform should explain every major technology category, show how technologies relate to one another, and allow users to construct and visualize complete software architectures.

It should combine the best aspects of:

- Wikipedia's breadth of knowledge.
- Obsidian's interconnected knowledge graph.
- GitHub's developer-oriented interface.
- Architecture diagramming tools.
- Interactive educational platforms.
- Infrastructure visualization tools.
- Technology comparison directories.

The defining concept is that **no technology exists in isolation**.

A programming language connects to compilers, runtimes, libraries, frameworks, package managers, build systems, operating systems, and deployment infrastructure.

A database connects to drivers, ORMs, application frameworks, caching systems, replication mechanisms, storage infrastructure, and monitoring.

A Linux distribution connects to kernels, package managers, init systems, filesystems, networking, containers, virtualization, and deployment platforms.

StackAtlas should make all of these relationships explorable.

The platform must be designed to support thousands of technology entries and tens of thousands of relationships.

---

# 2. TECHNOLOGY STACK

Use a modern, performant, component-oriented architecture.

## Primary Frontend

- SvelteKit.
- Svelte 5.
- TypeScript.
- Vite.
- Tailwind CSS 4.
- Bits UI.
- Lucide Svelte.

Use Svelte 5 runes for reactive state management.

Use SvelteKit file-based routing and server-side rendering for encyclopedia content.

Do not use Next.js, React, Nuxt, or Vue.

## Visualization

Use specialized visualization libraries according to their strengths.

PRIMARY GRAPH ENGINE:
- Cytoscape.js.

ADDITIONAL VISUALIZATION:
- D3.js.
- Layered SVG diagrams.
- Dagre for directed graph layouts.
- ELK.js for complex architecture layouts.

Use Cytoscape.js for:
- Technology relationships.
- Ecosystem maps.
- Dependency exploration.
- Interactive technology graphs.

Use D3.js for:
- Historical timelines.
- Statistical visualizations.
- Ecosystem growth.
- Language family trees.
- Network topology visualizations.

Use ELK.js for:
- Software architecture diagrams.
- Layered infrastructure diagrams.
- Automatic component arrangement.

Use SVG for exportable architecture diagrams.

Avoid implementing multiple overlapping graph engines for the same task.

## Backend

- SvelteKit server routes.
- TypeScript.
- Node.js LTS.
- PostgreSQL.
- Drizzle ORM.
- Zod validation.

## Search

Initially:
- PostgreSQL full-text search.
- PostgreSQL trigram search.

Future:
- Meilisearch or Typesense.

## Authentication

- Better Auth or Auth.js.
- PostgreSQL-backed sessions.

## Content

- MDsveX for educational articles.
- Structured PostgreSQL content for encyclopedia entries.
- Zod schemas for content validation.

## Infrastructure

- Docker.
- Docker Compose.
- Caddy or Nginx.
- Debian or Ubuntu Server.
- GitHub Actions.
- Cloudflare CDN.

## Testing

- Vitest.
- Playwright.
- Testing Library for Svelte.
- ESLint.
- Prettier.

---

# 3. BRAND AND DESIGN SYSTEM

Create a sophisticated developer-oriented visual identity.

The interface should resemble an advanced engineering knowledge tool.

Design inspiration:
- Linear.
- Raycast.
- GitHub.
- Obsidian.
- Grafana.
- Vercel.
- Technical architecture diagrams.
- Modern scientific visualization software.

## Color palette

Background:
#090D13

Secondary background:
#0E141D

Panels:
#141D28

Elevated surfaces:
#192331

Borders:
#283547

Primary text:
#E8EEF5

Secondary text:
#9BAABC

Muted text:
#65758A

Accent:
#67B5FF

Category colors:

- Programming languages: Purple.
- Frontend: Blue.
- Backend: Green.
- Databases: Orange.
- Infrastructure: Cyan.
- Networking: Teal.
- Security: Red.
- DevOps: Yellow.
- AI/ML: Magenta.
- Operating systems: Gray.
- Distributed systems: Violet.

Every category must have a consistent visual identity.

## Typography

- Geist Sans for UI.
- Geist Mono for technical labels and code.
- Large editorial headings for landing pages.
- Compact technical typography for graph labels.

## Interface philosophy

Build an information-dense but highly readable interface.

Use:
- Collapsible navigation.
- Search-first discovery.
- Floating contextual panels.
- Technical metadata.
- Graph visualizations.
- Interactive diagrams.
- Breadcrumbs.
- Keyboard shortcuts.

Avoid generic SaaS dashboard aesthetics.

The application should feel like a professional engineering instrument.

---

# 4. GLOBAL NAVIGATION

Build a persistent navigation system.

Primary navigation:

1. Explore.
2. Technology Map.
3. Technologies.
4. Stacks.
5. Architectures.
6. Stack Builder.
7. Learning.
8. Compare.

Secondary navigation:

- Programming Languages.
- Frontend.
- Backend.
- JavaScript Ecosystem.
- Databases.
- Linux.
- Web Servers.
- Networking.
- Containers.
- Cloud.
- DevOps.
- Security.
- Distributed Systems.
- AI Infrastructure.
- Blockchain.

Global search must be available everywhere.

Support keyboard shortcut:

CMD/CTRL + K.

The search overlay should allow users to find any technology, stack, architecture, or educational article.

---

# 5. HOMEPAGE

Route: /

The homepage should immediately communicate the scale of the platform.

Hero headline:

"Explore the Architecture of Technology."

Subheading:

"From programming languages and frameworks to operating systems, networks, and distributed infrastructure. Understand how everything connects."

Primary actions:

- Explore Technology Map.
- Discover Technology Stacks.

## Hero visualization

Display an animated technology ecosystem graph.

Show connected groups representing:

- Frontend.
- Backend.
- Databases.
- Infrastructure.
- Networking.
- Cloud.
- DevOps.

Users should be able to hover over nodes to reveal technology names.

Clicking a node opens its encyclopedia entry.

## Homepage sections

### Explore the Ecosystem

Large interactive category grid.

### Popular Technology Stacks

Show classic and modern stacks.

### Understand Infrastructure

Feature Linux, networking, web servers, containers, and cloud.

### Build Your Own Stack

Introduce the stack builder.

### Architecture of the Week

Highlight a complete architecture with an interactive diagram.

### Technology Comparisons

Examples:
- Go vs Rust.
- PostgreSQL vs MongoDB.
- React vs Svelte.
- Docker vs Podman.
- Nginx vs Caddy.

### Learning Paths

Provide structured educational pathways.

---

# 6. TECHNOLOGY MAP — THE SIGNATURE FEATURE

Route: /map

This must be the most developed feature of StackAtlas.

Build an interactive map representing the software ecosystem.

Each technology is a node.

Each relationship is a typed connection.

## Graph interaction

Users can:

- Zoom.
- Pan.
- Drag nodes.
- Select technologies.
- Expand connections.
- Collapse groups.
- Search.
- Filter categories.
- Highlight relationships.
- Isolate ecosystems.
- Switch layouts.
- Navigate to technology pages.
- Save graph views.

## Relationship types

Implement typed edges:

- DEPENDS_ON.
- BUILT_WITH.
- RUNS_ON.
- COMPILES_TO.
- TRANSPILES_TO.
- BUNDLES_WITH.
- ALTERNATIVE_TO.
- INTEGRATES_WITH.
- COMMUNICATES_WITH.
- DEPLOYS_TO.
- ORCHESTRATED_BY.
- STORES_DATA_IN.
- EXTENDS.
- IMPLEMENTS.
- INSPIRED_BY.
- MANAGED_BY.
- COMPATIBLE_WITH.

Relationships must include descriptions and evidence.

For example:

Next.js -> React:
BUILT_WITH / CORE FRAMEWORK RELATIONSHIP.

Next.js -> Node.js:
RUNS_ON / COMMON SERVER RUNTIME.

Next.js -> PostgreSQL:
INTEGRATES_WITH / OPTIONAL DATABASE.

Do not represent optional integrations as mandatory dependencies.

## Visualization modes

### Ecosystem Map

Show the complete ecosystem around a selected technology.

### Stack Map

Show technologies organized by application layer.

### Infrastructure Map

Show operating systems, servers, networking, cloud, and orchestration.

### Dependency Explorer

Show direct and indirect dependencies.

### Alternative Explorer

Show competing technologies and their tradeoffs.

### Historical Map

Show technology origins, evolution, and lineage.

### Knowledge Graph

Show relationships between every major concept.

## Graph performance

Never load the entire technology graph unnecessarily.

Implement:

- Neighborhood expansion.
- Progressive loading.
- Viewport-based rendering.
- Node clustering.
- Graph filtering.
- Cached graph queries.
- Configurable node limits.

The graph should remain responsive with large datasets.

---

# 7. COMPLETE TECHNOLOGY ENCYCLOPEDIA

Route: /technologies

Create a comprehensive searchable technology catalog.

Every technology gets an independent page.

Example:

/technologies/rust
/technologies/go
/technologies/svelte
/technologies/sveltekit
/technologies/postgresql
/technologies/docker
/technologies/nginx
/technologies/kubernetes

## Technology page template

Every entry must include:

1. Technology name.
2. Official logo.
3. Category.
4. Short description.
5. Detailed explanation.
6. Origin and history.
7. Core concepts.
8. Architecture.
9. How it works.
10. Common applications.
11. Advantages.
12. Limitations.
13. Ecosystem.
14. Alternatives.
15. Dependencies.
16. Integrations.
17. Compatible technologies.
18. Example code.
19. Configuration examples.
20. Learning resources.
21. Official documentation.
22. Related technologies.
23. Interactive relationship graph.

Include metadata:

- First release.
- Current maintenance status.
- License.
- Primary language.
- Official website.
- Official repository.
- Documentation.
- Deployment models.

For version-specific information, show the date or version to which the information applies.

Do not invent technical relationships.

---

# 8. COMPLETE TECHNOLOGY TAXONOMY

Create detailed encyclopedia sections for every major area.

## Programming Languages

Include:

JavaScript, TypeScript, Python, Go, Rust, C, C++, C#, Java, Kotlin, Swift, Dart, Ruby, PHP, Perl, Lua, Zig, Nim, Crystal, Elixir, Erlang, Haskell, Clojure, OCaml, Scala, F#, Julia, R, Solidity, Move.

Explain:
- Typing.
- Memory.
- Concurrency.
- Compilation.
- Runtime.
- Standard library.
- Ecosystem.
- Performance.
- Use cases.

## Frontend Ecosystem

Include:

React, Vue, Svelte, Angular, SolidJS, Qwik, Preact, Lit, HTMX, Alpine.js.

Meta-frameworks:

SvelteKit, Next.js, Nuxt, Astro, Remix, TanStack Start.

CSS:

Tailwind, UnoCSS, Bootstrap, Sass, Less, Panda CSS, CSS Modules.

Component systems:

Bits UI, shadcn/ui, Radix, Melt UI, DaisyUI, Material UI, Vuetify.

## JavaScript Tooling

Runtimes:
Node.js, Deno, Bun.

Package managers:
npm, pnpm, Yarn, Bun.

Bundlers:
Vite, Webpack, Rollup, esbuild, Rspack, Parcel, Turbopack.

Compilers:
TypeScript, SWC, Babel, OXC.

Monorepos:
Turborepo, Nx, Lerna, Rush, Moon.

Quality:
ESLint, Biome, Prettier.

Explain the differences between compilers, bundlers, transpilers, package managers, runtimes, and task runners.

## Backend Frameworks

Node:
Express, Fastify, NestJS, Hono, Koa, Elysia.

Python:
Django, FastAPI, Flask, Litestar.

Go:
Gin, Echo, Chi, Fiber.

Rust:
Axum, Actix, Rocket.

Java:
Spring Boot, Quarkus, Micronaut.

PHP:
Laravel, Symfony.

Ruby:
Rails, Sinatra.

Elixir:
Phoenix.

.NET:
ASP.NET Core.

## Databases

Relational:
PostgreSQL, MySQL, MariaDB, SQLite, CockroachDB, YugabyteDB.

Document:
MongoDB, CouchDB.

Key-value:
Redis, Valkey, Dragonfly.

Wide-column:
Cassandra, ScyllaDB, HBase.

Graph:
Neo4j, ArangoDB, JanusGraph.

Time series:
InfluxDB, TimescaleDB, QuestDB.

Search:
Elasticsearch, OpenSearch, Meilisearch, Typesense.

Vector:
Qdrant, Milvus, Weaviate, Chroma, pgvector.

Object storage:
MinIO, Ceph, S3, Cloudflare R2.

## Web Servers

Nginx, Apache, Caddy, OpenResty, LiteSpeed, IIS, Envoy, Traefik.

Application servers:
Gunicorn, Uvicorn, uWSGI, Puma, Kestrel, Tomcat, Jetty.

API gateways:
Kong, Tyk, APISIX, KrakenD.

Explain:
- HTTP.
- HTTPS.
- TLS.
- Reverse proxy.
- Load balancing.
- Static serving.
- Connection pooling.
- TLS termination.

## Linux and Operating Systems

Include:

Debian, Ubuntu, Fedora, RHEL, Rocky Linux, AlmaLinux, Arch, NixOS, Alpine, openSUSE, FreeBSD, OpenBSD, Windows, macOS.

System components:

Linux kernel, systemd, OpenRC, GNU Coreutils, BusyBox, glibc, musl, Bash, Zsh, Fish, SELinux, AppArmor.

Explain:
- Kernel.
- User space.
- System calls.
- Filesystems.
- Processes.
- Memory.
- Permissions.
- Package management.
- Init systems.
- Networking.

Build interactive distribution family trees.

Distinguish distribution lineage from shared package ecosystems.

## Networking

TCP, UDP, QUIC, HTTP, HTTP/2, HTTP/3, DNS, TLS, SSH, WebSocket, WebRTC, gRPC, MQTT, AMQP, IPv4, IPv6, BGP, OSPF, WireGuard, IPsec.

Infrastructure:

Routers, switches, firewalls, load balancers, CDNs, DNS resolvers, internet exchanges, autonomous systems, data centers.

## Containers and Virtualization

Docker, Podman, containerd, CRI-O, Buildah, Kubernetes, K3s, OpenShift, Nomad, KVM, QEMU, Xen, Proxmox, Firecracker, Cloud Hypervisor, gVisor, Wasmtime.

Explain containers, virtual machines, microVMs, namespaces, cgroups, registries, orchestration, and sandboxing.

## Cloud and Infrastructure

AWS, Azure, Google Cloud, Oracle Cloud, Cloudflare, Hetzner, DigitalOcean, OVHcloud, Vercel, Netlify, Fly.io, Render, Railway.

Infrastructure as Code:

Terraform, OpenTofu, Pulumi, CloudFormation, Ansible, Chef, Puppet, Salt.

## DevOps

Git, GitHub, GitLab, Gitea, Forgejo, GitHub Actions, GitLab CI, Jenkins, Tekton, Argo CD, Flux CD, Harbor, JFrog, Nexus.

## Observability

Prometheus, Grafana, Loki, Tempo, Jaeger, OpenTelemetry, Fluent Bit, Vector, Sentry, VictoriaMetrics.

## Security

OAuth, OIDC, SAML, LDAP, Keycloak, Authentik, Zitadel, Vault, OpenBao, Infisical, Trivy, Semgrep, CodeQL, WireGuard, PKI, HSM, WAF.

## Distributed Systems

Kafka, Redpanda, RabbitMQ, NATS, Pulsar, gRPC, Protobuf, etcd, Consul, ZooKeeper, Temporal, CRDTs, Raft, Paxos, Gossip protocols, event sourcing, CQRS.

## AI Infrastructure

PyTorch, TensorFlow, JAX, Keras, vLLM, SGLang, Ollama, Triton, Ray, MLflow, Kubeflow, Qdrant, FAISS, CUDA, ROCm, ONNX.

## Blockchain Infrastructure

Ethereum, Cosmos SDK, Substrate, Solana, Polkadot, CometBFT, Geth, Reth, Foundry, Hardhat, Solidity, Move, IPFS, libp2p, IBC.

---

# 9. CLASSIC TECHNOLOGY STACKS

Route: /stacks

Create a complete historical and modern stack encyclopedia.

Classic stacks:

- LAMP.
- LEMP.
- MEAN.
- MERN.
- MEVN.
- JAMstack.
- Ruby on Rails.
- Django.
- ASP.NET.
- Java Enterprise.
- .NET Enterprise.

Modern stacks:

- T3.
- SvelteKit.
- Modern Vue.
- Modern Go.
- Modern Rust.
- FastAPI.
- Cloud Native Java.
- Kubernetes Platform.
- GitOps.
- Self-hosted infrastructure.
- AI/ML infrastructure.

Each stack needs:

- Description.
- Architecture.
- Components.
- Technology relationships.
- Request lifecycle.
- Data flow.
- Deployment diagram.
- Advantages.
- Limitations.
- Alternatives.
- Appropriate use cases.

Create a visual stack diagram for every entry.

---

# 10. INTERACTIVE STACK BUILDER

Route: /builder

Build a complete architecture composition tool.

This should be one of the flagship features.

Users construct software stacks by selecting components.

## Available layers

1. Language.
2. Frontend framework.
3. Backend framework.
4. Runtime.
5. Compiler.
6. Bundler.
7. Package manager.
8. API protocol.
9. Database.
10. Cache.
11. Message broker.
12. Object storage.
13. Web server.
14. Reverse proxy.
15. Operating system.
16. Container runtime.
17. Orchestration.
18. CI/CD.
19. Cloud provider.
20. Monitoring.
21. Authentication.
22. Networking.

Users should be able to add, remove, replace, connect, and reposition components.

## Example architecture

Frontend:
SvelteKit + Svelte 5 + TypeScript.

Build:
Vite + pnpm.

Backend:
Go + Chi.

API:
REST + WebSocket.

Database:
PostgreSQL.

Cache:
Redis.

Messaging:
NATS.

Infrastructure:
Docker + Kubernetes.

Operating system:
Debian.

Reverse proxy:
Caddy.

Observability:
Prometheus + Grafana + OpenTelemetry.

The application should generate a complete architecture diagram.

## Builder capabilities

- Drag-and-drop components.
- Automatic graph layout.
- Component search.
- Relationship validation.
- Compatibility warnings.
- Architecture annotations.
- Layer grouping.
- Export SVG.
- Export PNG.
- Save projects.
- Share architecture URLs.
- Duplicate architectures.
- Compare architectures.

## Recommendation engine

Recommend complementary technologies.

When selecting SvelteKit, suggest:
- Svelte.
- TypeScript.
- Vite.
- Node.js.
- pnpm.
- PostgreSQL.
- Drizzle.
- Tailwind.

When selecting Go, suggest:
- Chi.
- Gin.
- Echo.
- PostgreSQL.
- Redis.
- NATS.
- Docker.

Recommendations must be context-sensitive.

Do not suggest every possible integration.

Explain why each technology is recommended.

---

# 11. ARCHITECTURE EXPLORER

Route: /architectures

Create a dedicated library of software architecture patterns.

Include:

- Monolith.
- Modular monolith.
- Microservices.
- Three-tier architecture.
- Client-server.
- Serverless.
- Event-driven.
- Peer-to-peer.
- Distributed systems.
- Hexagonal architecture.
- Clean architecture.
- CQRS.
- Event sourcing.
- Service mesh.
- Edge computing.
- Multi-region.
- High availability.

Every architecture should have a fully interactive diagram.

Users should be able to click components to understand:

- Their purpose.
- Their responsibilities.
- Communication patterns.
- Data flows.
- Dependencies.
- Failure modes.
- Relevant technologies.

Provide example implementations using real technologies.

---

# 12. INFRASTRUCTURE EXPLORER

Route: /infrastructure

This section should explain how software actually runs on physical and virtual infrastructure.

Cover:

- CPU architecture.
- RAM.
- Storage.
- SSDs.
- NVMe.
- RAID.
- Servers.
- Rack infrastructure.
- Data centers.
- Networking hardware.
- Virtualization.
- Hypervisors.
- Linux.
- Containers.
- Firewalls.
- Load balancers.
- DNS.
- CDNs.
- Internet routing.

Build interactive diagrams illustrating:

Browser -> DNS -> CDN -> Load Balancer -> Reverse Proxy -> Application -> Database.

Also create:

- Physical server architecture.
- Virtualized server architecture.
- Kubernetes cluster architecture.
- Multi-region cloud architecture.
- High-availability architecture.

---

# 13. TECHNOLOGY COMPARISON ENGINE

Route: /compare

Allow users to compare two or more technologies.

Examples:

- Go vs Rust.
- Node.js vs Bun.
- PostgreSQL vs MongoDB.
- Redis vs Valkey.
- Docker vs Podman.
- Kubernetes vs Nomad.
- Nginx vs Caddy.
- SvelteKit vs Astro.
- Terraform vs OpenTofu.
- Kafka vs NATS.

Comparison categories:

- Purpose.
- Architecture.
- Language.
- Performance considerations.
- Complexity.
- Ecosystem.
- Deployment.
- Scalability.
- Maintenance.
- Licensing.
- Use cases.

Comparisons must be balanced and technically accurate.

Avoid simplistic winner declarations.

---

# 14. LEARNING CENTER

Route: /learn

Create structured learning pathways.

Beginner:
- How computers work.
- Programming fundamentals.
- How the web works.
- Introduction to Linux.
- Introduction to databases.

Intermediate:
- Frontend architecture.
- Backend architecture.
- APIs.
- Networking.
- Docker.
- SQL.
- Git.
- CI/CD.

Advanced:
- Distributed systems.
- Operating systems.
- Kubernetes.
- Networking protocols.
- Compiler architecture.
- Cloud infrastructure.
- Database internals.
- Security engineering.
- AI infrastructure.

Each lesson should contain:

- Written explanations.
- Technical diagrams.
- Code examples.
- Related technologies.
- Interactive demonstrations.
- Further reading.

Create cross-linked educational pathways.

---

# 15. HISTORICAL TECHNOLOGY ATLAS

Route: /history

Show how the technology ecosystem developed over time.

Create an interactive chronological timeline.

Major periods:

- Early computing.
- Mainframe era.
- Unix development.
- Personal computing.
- Client-server computing.
- Early web.
- Web 2.0.
- Cloud computing.
- Mobile computing.
- Containerization.
- Cloud-native infrastructure.
- AI infrastructure.

Track important milestones:

- UNIX.
- C.
- TCP/IP.
- Linux.
- Java.
- PHP.
- JavaScript.
- Python.
- PostgreSQL.
- Git.
- Node.js.
- Docker.
- Kubernetes.
- Rust.
- WebAssembly.
- Modern AI frameworks.

Show technological lineage and influence.

Distinguish direct historical influence from later conceptual similarity.

---

# 16. GLOSSARY

Route: /glossary

Create an extensive technical glossary.

Examples:

- API.
- ABI.
- AST.
- Bytecode.
- Compiler.
- Runtime.
- Bundler.
- Transpiler.
- Kernel.
- Hypervisor.
- Container.
- Reverse proxy.
- Load balancer.
- Sharding.
- Replication.
- Consensus.
- Idempotency.
- Serialization.
- RPC.
- TLS.
- DNS.
- BGP.
- CRDT.
- CQRS.

Every term should link to related technologies and educational articles.

---

# 17. KNOWLEDGE GRAPH AND DATA ARCHITECTURE

Use PostgreSQL as the authoritative content database.

Do not introduce a graph database prematurely.

Represent relationships using normalized relational tables.

Core tables:

- technologies
- technology_categories
- technology_versions
- technology_relationships
- stacks
- stack_components
- architectures
- architecture_components
- architecture_connections
- learning_paths
- lessons
- glossary_terms
- comparisons
- articles
- vendors
- repositories
- documentation_sources
- tags
- users
- saved_projects
- saved_graphs

## Technology entity

Each technology should contain:

- id
- slug
- name
- summary
- description
- category_id
- logo_url
- official_url
- documentation_url
- repository_url
- license
- primary_language
- release_date
- maintenance_status
- metadata
- created_at
- updated_at

## Relationship entity

Each relationship should contain:

- id
- source_technology_id
- target_technology_id
- relationship_type
- description
- required_or_optional
- evidence_source
- confidence
- created_at

This makes it possible to distinguish verified dependencies from common integrations.

## Versioning

Technology information changes.

Support version-specific information.

Store:
- Version.
- Release date.
- End-of-life status.
- Breaking changes.
- Compatibility information.

Never present outdated compatibility information as current.

---

# 18. APPLICATION ARCHITECTURE

Use a modular SvelteKit architecture.

Suggested structure:

stackatlas/
│
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── navigation/
│   │   │   ├── technology/
│   │   │   ├── graphs/
│   │   │   ├── architecture/
│   │   │   ├── builder/
│   │   │   ├── comparison/
│   │   │   └── learning/
│   │   │
│   │   ├── graphs/
│   │   │   ├── cytoscape/
│   │   │   ├── layouts/
│   │   │   ├── adapters/
│   │   │   └── graph-types.ts
│   │   │
│   │   ├── architecture/
│   │   │   ├── engine/
│   │   │   ├── validation/
│   │   │   ├── recommendations/
│   │   │   └── export/
│   │   │
│   │   ├── server/
│   │   │   ├── db/
│   │   │   ├── repositories/
│   │   │   ├── services/
│   │   │   └── validators/
│   │   │
│   │   ├── stores/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── routes/
│   │   ├── +page.svelte
│   │   ├── map/
│   │   ├── technologies/
│   │   ├── languages/
│   │   ├── frontend/
│   │   ├── backend/
│   │   ├── databases/
│   │   ├── servers/
│   │   ├── operating-systems/
│   │   ├── networking/
│   │   ├── containers/
│   │   ├── cloud/
│   │   ├── devops/
│   │   ├── security/
│   │   ├── distributed-systems/
│   │   ├── ai/
│   │   ├── web3/
│   │   ├── stacks/
│   │   ├── architectures/
│   │   ├── infrastructure/
│   │   ├── builder/
│   │   ├── compare/
│   │   ├── history/
│   │   ├── learn/
│   │   └── glossary/
│   │
│   ├── app.css
│   └── app.html
│
├── drizzle/
├── static/
│   ├── logos/
│   ├── diagrams/
│   └── illustrations/
│
├── scripts/
│   ├── seed-technologies.ts
│   ├── validate-relationships.ts
│   └── import-logos.ts
│
├── tests/
│
├── drizzle.config.ts
├── svelte.config.js
├── vite.config.ts
├── tsconfig.json
└── package.json

---

# 19. PERFORMANCE AND RELIABILITY

Requirements:

- SvelteKit SSR for editorial pages.
- Client-side rendering for interactive graph components.
- Dynamic imports for visualization libraries.
- Lazy-load large graph datasets.
- Virtualize long technology lists.
- Cache frequently accessed graph neighborhoods.
- Use indexed PostgreSQL queries.
- Avoid unnecessary reactive updates.
- Keep graph state separate from encyclopedia content state.
- Optimize SVG exports.
- Implement mobile-friendly graph controls.
- Provide accessible non-graph navigation.

Graph rendering should not block normal page navigation.

All major pages must work without WebGL.

Use SVG and HTML-based alternatives where appropriate.

---

# 20. CONTENT ACCURACY AND SOURCE MANAGEMENT

StackAtlas is an educational reference platform.

Accuracy is more important than the number of entries.

Use authoritative sources:

- Official project documentation.
- Official repositories.
- Technical specifications.
- Standards organizations.
- Maintainer documentation.
- Original research papers.

Include source references for technical claims.

Provide source dates for version-sensitive information.

Distinguish:

- Official dependencies.
- Optional integrations.
- Common combinations.
- Community conventions.
- Historical relationships.
- Conceptual relationships.

Never fabricate:
- Software capabilities.
- Compatibility.
- Version information.
- Dependencies.
- Performance benchmarks.
- Licensing.
- Maintenance status.

Clearly identify community-maintained and discontinued projects.

---

# 21. INITIAL DATASET

The first release should contain:

- 100 programming languages and language-related technologies.
- 100 frontend and backend frameworks.
- 50 build tools and developer utilities.
- 50 databases and storage systems.
- 50 server and networking technologies.
- 50 operating systems and Linux distributions.
- 50 infrastructure technologies.
- 50 DevOps and security technologies.
- 30 distributed systems technologies.
- 30 AI and ML technologies.
- 25 blockchain technologies.
- 25 complete technology stacks.
- 20 software architecture patterns.
- 100 glossary terms.

These are content targets, not fabricated records.

Prioritize a smaller set of well-researched, interconnected entries over hundreds of superficial entries.

Seed the first release with carefully curated examples.

---

# 22. DEVELOPMENT PHASES

## PHASE 1 — FOUNDATION

- Initialize SvelteKit.
- Configure Svelte 5.
- Configure TypeScript.
- Configure Tailwind.
- Build design system.
- Create navigation.
- Create homepage.
- Establish database.
- Implement initial content schemas.

## PHASE 2 — ENCYCLOPEDIA

- Build technology catalog.
- Implement technology pages.
- Implement category pages.
- Create relational database structure.
- Populate initial dataset.
- Implement search.

## PHASE 3 — TECHNOLOGY GRAPH

- Integrate Cytoscape.js.
- Create graph data adapter.
- Implement graph rendering.
- Implement typed relationships.
- Add search and filters.
- Add progressive expansion.
- Add graph layouts.
- Implement contextual detail panels.

## PHASE 4 — STACKS AND ARCHITECTURES

- Build stack catalog.
- Implement architecture diagrams.
- Create reusable architecture components.
- Build classic stack entries.
- Implement interactive diagrams.

## PHASE 5 — STACK BUILDER

- Build drag-and-drop interface.
- Implement component selection.
- Implement architecture engine.
- Implement relationship validation.
- Implement recommendation engine.
- Add SVG and PNG exports.
- Implement saved architectures.

## PHASE 6 — LEARNING AND COMPARISON

- Build learning pathways.
- Create glossary.
- Implement comparison engine.
- Add historical timeline.
- Add infrastructure explorer.

## PHASE 7 — PRODUCTION

- Optimize performance.
- Implement SEO.
- Add accessibility.
- Implement tests.
- Configure deployment.
- Establish content maintenance workflows.
- Validate all navigation.
- Verify all graph relationships.

---

# 23. FINAL ACCEPTANCE CRITERIA

The completed application must:

1. Use SvelteKit and Svelte 5.
2. Use TypeScript throughout.
3. Use PostgreSQL as the primary content database.
4. Use Drizzle ORM.
5. Use Cytoscape.js for the technology graph.
6. Use D3.js for specialized visualizations.
7. Include an extensive technology encyclopedia.
8. Include classic and modern technology stacks.
9. Include an interactive stack builder.
10. Include architecture diagrams.
11. Include a comprehensive Linux and infrastructure section.
12. Include a global technology search.
13. Include typed technology relationships.
14. Include technology comparisons.
15. Include educational pathways.
16. Support responsive desktop and mobile experiences.
17. Provide exportable architecture diagrams.
18. Maintain accurate and verifiable content.

Do not create empty placeholder pages.

Do not substitute static screenshots for working graph visualizations.

Do not build a collection of disconnected technology cards.

Everything must connect through the underlying knowledge graph.

The application should be designed as a long-term expandable technology reference platform.

**STACKATLAS 2.0 — Explore the Architecture of Software.**