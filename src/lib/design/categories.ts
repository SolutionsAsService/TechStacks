// The eleven categories: name, the colour variable (solved in scripts/palette.py) and an icon so meaning never rests on hue alone.
import type { Category } from '$lib/data/registry';
export const CAT: Record<Category, { label: string; short: string; var: string; icon: string; blurb: string }> = {
  languages: { label: 'Programming languages', short: 'Languages', var: '--cat-languages', icon: 'code', blurb: 'Notations for computation, with their compilers and runtimes.' },
  frontend: { label: 'Frontend', short: 'Frontend', var: '--cat-frontend', icon: 'layout', blurb: 'What runs in the browser: frameworks, styling, build pipelines.' },
  backend: { label: 'Backend', short: 'Backend', var: '--cat-backend', icon: 'server', blurb: 'Server-side runtimes and frameworks.' },
  databases: { label: 'Databases', short: 'Databases', var: '--cat-databases', icon: 'database', blurb: 'Where data lives: relational, document, key-value, search, vectors.' },
  infrastructure: { label: 'Infrastructure', short: 'Infrastructure', var: '--cat-infrastructure', icon: 'boxes', blurb: 'Containers, virtual machines, cloud platforms and the code that provisions them.' },
  networking: { label: 'Networking', short: 'Networking', var: '--cat-networking', icon: 'network', blurb: 'Protocols, proxies and servers that move bytes between machines.' },
  security: { label: 'Security', short: 'Security', var: '--cat-security', icon: 'shield', blurb: 'Identity, encryption, secrets and scanning.' },
  devops: { label: 'DevOps', short: 'DevOps', var: '--cat-devops', icon: 'git', blurb: 'Source control, delivery pipelines, observability and developer tooling.' },
  ai: { label: 'AI / ML', short: 'AI / ML', var: '--cat-ai', icon: 'brain', blurb: 'Training and serving frameworks, accelerators and model formats.' },
  os: { label: 'Operating systems', short: 'OS', var: '--cat-os', icon: 'cpu', blurb: 'Kernels, distributions and the system layer.' },
  distributed: { label: 'Distributed systems', short: 'Distributed', var: '--cat-distributed', icon: 'share', blurb: 'Messaging, coordination, workflow engines and chains.' }
};
export const colorOf = (c: Category) => `var(${CAT[c].var})`;
