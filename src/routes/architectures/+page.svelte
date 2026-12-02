<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  let { data } = $props();
</script>

<Seo title="Software architectures" description="Software architecture patterns with fully interactive diagrams: click a component to see its purpose, communication, data flows, failure modes and the technologies that implement it." path="/architectures" />
<PageHead eyebrow="{data.items.length} patterns" title="Software architectures" lede="Every pattern has an interactive diagram. Click a component to see what it does, how it talks to the others, how it fails and which technologies implement it." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-10"><div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {#each data.items as a}<a href="/architectures/{a.slug}" class="panel rounded-lg p-5 no-underline text-text"><span class="text-xl font-semibold">{a.name}</span><span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{a.summary}</span><span class="mt-3 block mono-label !text-[13px]">{a.parts} components</span></a>{/each}
  {#if !data.items.length}<p class="text-text2">Architecture entries are being added.</p>{/if}
</div></main>
