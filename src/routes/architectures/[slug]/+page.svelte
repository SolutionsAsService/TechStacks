<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import Diagram from '$lib/components/Diagram.svelte';
  import type { Category } from '$lib/data/registry';
  let { data } = $props();
  const a = $derived(data.a);
</script>

<Seo title={a.name} description={a.summary} path="/architectures/{a.slug}" type="article" />
<PageHead eyebrow="Architecture pattern" title={a.name} lede={a.summary} crumbs={[{ href: '/', label: 'Home' }, { href: '/architectures', label: 'Architectures' }]} />
<main class="page py-10 grid gap-12">
  <section aria-labelledby="dg"><h2 id="dg" class="text-2xl mb-4">Interactive diagram</h2>
    {#if data.layout}<Diagram layout={data.layout} nodes={a.diagram.nodes} techNames={data.names} techCats={data.cats as Record<string, Category>} title={a.name} />{/if}</section>
  <section class="max-w-3xl"><h2 class="text-2xl mb-3">What it is</h2><p class="m-0 leading-relaxed">{a.description}</p></section>
  <section class="grid gap-8 md:grid-cols-2"><div><h2 class="text-2xl mb-3">When it fits</h2><ul class="m-0 pl-5 grid gap-1.5">{#each a.when_to_use as x}<li>{x}</li>{/each}</ul></div><div><h2 class="text-2xl mb-3">When to avoid it</h2><ul class="m-0 pl-5 grid gap-1.5">{#each a.when_to_avoid as x}<li>{x}</li>{/each}</ul></div></section>
  <section><h2 class="text-2xl mb-4">Example implementations</h2><div class="grid gap-3 md:grid-cols-2">{#each a.examples as e}<div class="panel rounded-lg p-4"><h3 class="text-lg m-0">{e.title}</h3><p class="mt-1 mb-3 text-text2 text-[0.9375rem]">{e.notes}</p><p class="m-0 flex flex-wrap gap-2">{#each e.technologies as t}<a href="/technologies/{t}" class="btn !min-h-[44px] !px-3 !text-[0.9375rem]">{data.names[t]}</a>{/each}</p></div>{/each}</div></section>
  {#if data.related.length}<section><h2 class="text-2xl mb-3">Related patterns</h2><p class="m-0 flex flex-wrap gap-3">{#each data.related as r}<a href="/architectures/{r.slug}" class="btn">{r.name}</a>{/each}</p></section>{/if}
  <section class="max-w-3xl"><h2 class="text-2xl mb-3">Sources and what is uncertain</h2>{#if a.uncertain.length}<ul class="m-0 mb-4 pl-5 text-text2">{#each a.uncertain as u}<li>{u}</li>{/each}</ul>{/if}<ol class="m-0 pl-5 grid gap-1">{#each a.sources as r}<li><a href={r.url} rel="noopener" class="text-accent">{r.title}</a> <span class="text-text2 text-[0.9375rem]">({r.kind}, accessed {r.accessed})</span></li>{/each}</ol></section>
</main>
