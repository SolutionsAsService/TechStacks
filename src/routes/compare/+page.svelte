<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  let { data } = $props();
</script>

<Seo title="Compare technologies" description="Balanced comparisons of technologies across purpose, architecture, language, performance considerations, complexity, ecosystem, deployment, scalability, maintenance, licensing and use cases." path="/compare" />
<PageHead eyebrow="{data.items.length} comparisons" title="Compare technologies" lede="Side by side, in the same eleven categories, without a winner: what each is for and when each is the better fit." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-10"><div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
  {#each data.items as c}<a href="/compare/{c.slug}" class="panel rounded-lg p-5 no-underline text-text"><span class="text-xl font-semibold">{c.title}</span><span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{c.summary}</span></a>{/each}
  {#if !data.items.length}<p class="text-text2">Comparisons are being added.</p>{/if}
</div></main>
