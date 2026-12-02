<script lang="ts">
  import { Code, LayoutPanelTop, Server, Database, Boxes, Network, ShieldCheck, GitBranch, Brain, Cpu, Share2 } from '@lucide/svelte';
  import type { Category } from '$lib/data/registry';
  let { category, size = 16 }: { category: Category; size?: number } = $props();
  const icons = { languages: Code, frontend: LayoutPanelTop, backend: Server, databases: Database, infrastructure: Boxes, networking: Network, security: ShieldCheck, devops: GitBranch, ai: Brain, os: Cpu, distributed: Share2 } as const;
  const Icon = $derived(icons[category]);
</script>

<Icon {size} aria-hidden="true" />
