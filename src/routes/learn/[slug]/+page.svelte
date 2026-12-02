<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  let { data } = $props();
  const l = $derived(data.l);
  const Content = $derived(data.Content);
</script>

<Seo title={l.title} description={l.summary} path="/learn/{l.slug}" type="article" />
<PageHead eyebrow="{l.level} lesson · {l.minutes} min" title={l.title} lede={l.summary} crumbs={[{ href: '/', label: 'Home' }, { href: '/learn', label: 'Learning' }]} />
<div class="page grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
  <main class="min-w-0"><article class="prose-sa">{#if Content}<Content />{/if}</article>
    <section class="mt-12 max-w-3xl"><h2 class="text-2xl mb-3">Further reading</h2><ul class="m-0 pl-5 grid gap-1.5">{#each l.further_reading as r}<li><a href={r.url} rel="noopener" class="text-accent">{r.title}</a></li>{/each}</ul></section>
    <nav aria-label="Lesson navigation" class="mt-12 grid gap-3 border-t hair pt-6 sm:grid-cols-2">{#if data.prev}<a href="/learn/{data.prev.slug}" class="panel rounded-lg p-4 no-underline text-text"><span class="mono-label !text-[13px] block">Previous</span><span class="font-semibold">{data.prev.title}</span></a>{:else}<span></span>{/if}{#if data.next}<a href="/learn/{data.next.slug}" class="panel rounded-lg p-4 no-underline text-text sm:text-right"><span class="mono-label !text-[13px] block">Next</span><span class="font-semibold">{data.next.title}</span></a>{/if}</nav>
  </main>
  <aside class="grid content-start gap-4" aria-label="Related">
    {#if data.techs.length}<div class="panel rounded-lg p-4"><p class="mono-label m-0 mb-1">Technologies in this lesson</p><ul class="m-0 p-0 list-none">{#each data.techs as t}<li><a href="/technologies/{t.slug}" class="inline-flex min-h-[44px] items-center text-accent">{t.name}</a></li>{/each}</ul></div>{/if}
    {#if data.terms.length}<div class="panel rounded-lg p-4"><p class="mono-label m-0 mb-1">Glossary</p><ul class="m-0 p-0 list-none">{#each data.terms as t}<li><a href="/glossary#{t.slug}" class="inline-flex min-h-[44px] items-center text-accent">{t.term}</a></li>{/each}</ul></div>{/if}
  </aside>
</div>
