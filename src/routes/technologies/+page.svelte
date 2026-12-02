<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import TechCard from '$lib/components/TechCard.svelte';
  import CatIcon from '$lib/components/CatIcon.svelte';
  import { CAT, colorOf } from '$lib/design/categories';
  import { CATEGORIES, type Category } from '$lib/data/registry';
  import { onMount } from 'svelte';
  let { data } = $props();
  let q = $state('');
  let cat = $state<Category | ''>('');
  const shown = $derived(data.items.filter((t) => (!cat || t.category === cat) && (!q.trim() || (t.name + ' ' + t.subcategory + ' ' + t.summary).toLowerCase().includes(q.trim().toLowerCase()))));
  onMount(() => { const c = new URLSearchParams(location.search).get('category'); if (c && (CATEGORIES as readonly string[]).includes(c)) cat = c as Category; });
  const counts = $derived(Object.fromEntries(CATEGORIES.map((c) => [c, data.items.filter((t) => t.category === c).length])));
</script>

<Seo title="Technologies" description="Every technology in the StackAtlas encyclopedia, filterable by category: languages, frameworks, databases, servers, operating systems, infrastructure, security, DevOps, AI and distributed systems." path="/technologies" />
<PageHead eyebrow="{data.items.length} technologies" title="Technologies" lede="Each entry is sourced, dated and connected to the others through typed relationships." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-8">
  <div class="flex flex-wrap items-end gap-4 mb-6">
    <label class="block"><span class="mono-label block mb-1">Filter</span><input bind:value={q} type="search" placeholder="Name, kind or keyword" class="min-h-[44px] w-72 max-w-full rounded-md border hair bg-panel px-3 text-text placeholder:text-muted" /></label>
    <p class="m-0 text-text2 text-[0.9375rem]" role="status">{shown.length} shown</p>
  </div>
  <div class="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter by category">
    <button type="button" class="btn" aria-pressed={cat === ''} class:!border-accent={cat === ''} onclick={() => (cat = '')}>All</button>
    {#each CATEGORIES as c}
      <button type="button" class="btn gap-2" aria-pressed={cat === c} style="border-color: {cat === c ? colorOf(c) : ''}; color: {colorOf(c)}" onclick={() => (cat = cat === c ? '' : c)}><CatIcon category={c} size={15} />{CAT[c].short}<span class="text-text2 text-[13px]">{counts[c]}</span></button>
    {/each}
  </div>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {#each shown as t (t.slug)}<TechCard {t} />{/each}
  </div>
  {#if !shown.length}<p class="text-text2">Nothing matches that filter.</p>{/if}
</main>
