import type { Section } from '$lib/data/registry';
// route, label and blurb for each of the 15 secondary-navigation sections
export const SECTION: Record<Section, { label: string; blurb: string }> = {
  languages: { label: 'Programming languages', blurb: 'Typing, memory, concurrency, compilation and runtime for the languages the web and the cloud are written in.' },
  frontend: { label: 'Frontend', blurb: 'UI frameworks, meta-frameworks, styling and component systems.' },
  backend: { label: 'Backend', blurb: 'Server runtimes and application frameworks, by language.' },
  javascript: { label: 'JavaScript ecosystem', blurb: 'Runtimes, package managers, bundlers, compilers, monorepo and quality tools: and what separates each kind.' },
  databases: { label: 'Databases', blurb: 'Relational, document, key-value, wide-column, graph, time-series, search, vector and object storage.' },
  'operating-systems': { label: 'Linux and operating systems', blurb: 'Kernels, distributions, init systems, libc, shells and mandatory access control.' },
  servers: { label: 'Web servers', blurb: 'Web servers, reverse proxies, load balancers, application servers and gateways.' },
  networking: { label: 'Networking', blurb: 'Transport, application and routing protocols, and the infrastructure that carries them.' },
  containers: { label: 'Containers and virtualization', blurb: 'Container runtimes, orchestrators, hypervisors, microVMs and sandboxes.' },
  cloud: { label: 'Cloud', blurb: 'Cloud platforms and infrastructure as code.' },
  devops: { label: 'DevOps', blurb: 'Source control, CI/CD, registries, GitOps and observability.' },
  security: { label: 'Security', blurb: 'Authentication, authorization, secrets, transport security and scanning.' },
  'distributed-systems': { label: 'Distributed systems', blurb: 'Messaging, coordination, workflow engines and consensus.' },
  ai: { label: 'AI infrastructure', blurb: 'Training and serving frameworks, vector search, accelerators and model interchange.' },
  web3: { label: 'Blockchain infrastructure', blurb: 'Chains, clients, development frameworks and peer-to-peer plumbing.' }
};
export const PRIMARY = [
  { href: '/map', label: 'Technology map' }, { href: '/technologies', label: 'Technologies' }, { href: '/stacks', label: 'Stacks' }, { href: '/architectures', label: 'Architectures' },
  { href: '/builder', label: 'Stack builder' }, { href: '/learn', label: 'Learning' }, { href: '/compare', label: 'Compare' }
];
