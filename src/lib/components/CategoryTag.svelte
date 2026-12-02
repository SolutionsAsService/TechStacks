<script lang="ts">
  import CatIcon from './CatIcon.svelte';
  import { CAT, colorOf } from '$lib/design/categories';
  import type { Category } from '$lib/data/registry';
  let { category, href = null }: { category: Category; href?: string | null } = $props();
</script>

<svelte:element this={href ? 'a' : 'span'} {href} class="inline-flex items-center gap-1.5 text-[13px] font-medium no-underline {href ? "min-h-[44px] min-w-[44px]" : ""}" style="color: {colorOf(category)}">
  <CatIcon {category} size={14} />{CAT[category].short}
</svelte:element>
