// The 22 builder layers and which technologies can fill each. A technology may serve several layers (Nginx is a web server and a reverse proxy).
export interface Layer { id: string; label: string; tier: 'client' | 'app' | 'data' | 'platform' | 'ops'; slugs: string[] }
export const LAYERS: Layer[] = [
  { id: 'language', label: 'Language', tier: 'app', slugs: ['javascript', 'typescript', 'python', 'go', 'rust', 'c', 'cpp', 'csharp', 'java', 'kotlin', 'swift', 'ruby', 'php', 'elixir', 'erlang', 'haskell', 'zig'] },
  { id: 'frontend', label: 'Frontend framework', tier: 'client', slugs: ['react', 'vue', 'svelte', 'angular', 'solidjs', 'preact', 'htmx', 'alpinejs', 'sveltekit', 'nextjs', 'nuxt', 'astro', 'remix', 'tailwindcss', 'sass', 'bootstrap', 'bits-ui', 'shadcn-ui', 'radix-ui'] },
  { id: 'backend', label: 'Backend framework', tier: 'app', slugs: ['express', 'fastify', 'nestjs', 'hono', 'django', 'fastapi', 'flask', 'gin', 'chi', 'axum', 'spring-boot', 'laravel', 'rails', 'phoenix', 'aspnet-core', 'drizzle-orm'] },
  { id: 'runtime', label: 'Runtime', tier: 'app', slugs: ['nodejs', 'deno', 'bun', 'wasmtime'] },
  { id: 'compiler', label: 'Compiler', tier: 'app', slugs: ['typescript', 'swc', 'babel'] },
  { id: 'bundler', label: 'Bundler', tier: 'app', slugs: ['vite', 'webpack', 'rollup', 'esbuild', 'turbopack'] },
  { id: 'package-manager', label: 'Package manager', tier: 'app', slugs: ['npm', 'pnpm', 'yarn', 'bun'] },
  { id: 'api', label: 'API protocol', tier: 'app', slugs: ['http', 'http2', 'http3', 'grpc', 'websocket', 'mqtt', 'quic', 'protobuf'] },
  { id: 'database', label: 'Database', tier: 'data', slugs: ['postgresql', 'mysql', 'mariadb', 'sqlite', 'cockroachdb', 'mongodb', 'cassandra', 'scylladb', 'neo4j', 'influxdb', 'timescaledb', 'elasticsearch', 'opensearch', 'meilisearch', 'qdrant', 'pgvector'] },
  { id: 'cache', label: 'Cache', tier: 'data', slugs: ['redis', 'valkey'] },
  { id: 'broker', label: 'Message broker', tier: 'data', slugs: ['kafka', 'redpanda', 'rabbitmq', 'nats', 'pulsar'] },
  { id: 'object-storage', label: 'Object storage', tier: 'data', slugs: ['minio'] },
  { id: 'web-server', label: 'Web server', tier: 'platform', slugs: ['nginx', 'apache-http-server', 'caddy', 'gunicorn', 'uvicorn'] },
  { id: 'proxy', label: 'Reverse proxy', tier: 'platform', slugs: ['nginx', 'caddy', 'traefik', 'envoy', 'haproxy', 'kong'] },
  { id: 'os', label: 'Operating system', tier: 'platform', slugs: ['debian', 'ubuntu', 'fedora', 'rocky-linux', 'arch-linux', 'nixos', 'alpine-linux', 'freebsd', 'windows', 'macos', 'linux-kernel', 'systemd'] },
  { id: 'container', label: 'Container runtime', tier: 'platform', slugs: ['docker', 'podman', 'containerd', 'gvisor', 'firecracker'] },
  { id: 'orchestration', label: 'Orchestration', tier: 'platform', slugs: ['kubernetes', 'k3s', 'nomad'] },
  { id: 'cicd', label: 'CI/CD', tier: 'ops', slugs: ['github-actions', 'jenkins', 'argo-cd', 'flux-cd', 'gitlab', 'forgejo', 'git', 'github'] },
  { id: 'cloud', label: 'Cloud provider', tier: 'ops', slugs: ['aws', 'azure', 'google-cloud', 'cloudflare', 'hetzner', 'vercel', 'terraform', 'opentofu', 'ansible'] },
  { id: 'monitoring', label: 'Monitoring', tier: 'ops', slugs: ['prometheus', 'grafana', 'loki', 'opentelemetry', 'jaeger', 'sentry'] },
  { id: 'auth', label: 'Authentication', tier: 'ops', slugs: ['oauth', 'oidc', 'keycloak', 'vault', 'openbao'] },
  { id: 'networking', label: 'Networking', tier: 'platform', slugs: ['tcp', 'udp', 'dns', 'tls', 'ssh', 'wireguard', 'bgp', 'ipv6'] }
];
export const layersOf = (slug: string) => LAYERS.filter((l) => l.slugs.includes(slug));
export const primaryLayer = (slug: string) => layersOf(slug)[0] ?? null;
/** top-to-bottom order of the swim lanes in the grouped layout */
export const LANE_ORDER = ['frontend', 'language', 'backend', 'runtime', 'compiler', 'bundler', 'package-manager', 'api', 'auth', 'database', 'cache', 'broker', 'object-storage', 'proxy', 'web-server', 'container', 'orchestration', 'os', 'networking', 'cloud', 'cicd', 'monitoring'];
