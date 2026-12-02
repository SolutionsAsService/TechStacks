<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import TechCard from '$lib/components/TechCard.svelte';
  import { SECTION } from '$lib/design/sections';
  let { data } = $props();
  const s = $derived(SECTION[data.section as keyof typeof SECTION]);
  const groups = $derived.by(() => { const m = new Map<string, typeof data.items>(); for (const t of data.items) { const k = t.subcategory; m.set(k, [...(m.get(k) ?? []), t]); } return [...m.entries()]; });
</script>

<Seo title={s.label} description={s.blurb} path="/{data.section}" />
<PageHead eyebrow="{data.items.length} technologies" title={s.label} lede={s.blurb} crumbs={[{ href: '/', label: 'Home' }, { href: '/technologies', label: 'Technologies' }]} />
<main class="page py-8">
  {#each groups as [kind, list]}
    <section class="mb-10" aria-labelledby="g-{kind.replace(/\W+/g, '-')}">
      <h2 id="g-{kind.replace(/\W+/g, '-')}" class="text-xl mb-4 capitalize">{kind}<span class="ml-2 text-text2 text-base font-normal">{list.length}</span></h2>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{#each list as t (t.slug)}<TechCard {t} />{/each}</div>
    </section>
  {:else}
    <p class="text-text2">No entries in this section yet.</p>
  {/each}
</main>
