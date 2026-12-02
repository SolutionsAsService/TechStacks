<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import Monogram from '$lib/components/Monogram.svelte';
  let { data } = $props();
  const c = $derived(data.c);
</script>

<Seo title={c.title} description={c.summary} path="/compare/{c.slug}" type="article" />
<PageHead eyebrow="Comparison · as of {c.as_of}" title={c.title} lede={c.summary} crumbs={[{ href: '/', label: 'Home' }, { href: '/compare', label: 'Compare' }]} />
<main class="page py-10 grid grid-cols-[minmax(0,1fr)] gap-12">
  <section aria-labelledby="who"><h2 id="who" class="sr-only">The technologies</h2>
    <div class="cols grid gap-3" style="--n:{c.items.length}">{#each data.techs as t}<a href="/technologies/{t.slug}" class="panel flex items-center gap-3 rounded-lg p-4 no-underline text-text"><Monogram name={t.name} category={t.category} size={44} /><span><span class="block text-lg font-semibold">{t.name}</span><span class="block text-[13px] text-muted">{t.subcategory} · first release {t.first_release} · {t.license}</span></span></a>{/each}</div></section>
  <section aria-labelledby="tbl"><h2 id="tbl" class="text-2xl mb-4">Side by side</h2>
    <div class="panel overflow-x-auto rounded-lg">
      <table class="w-full min-w-[40rem] border-collapse text-left text-[0.9375rem]"><caption class="sr-only">{c.title}: comparison by criterion</caption>
        <thead><tr class="border-b hair"><th scope="col" class="p-3 mono-label">Criterion</th>{#each c.items as s}<th scope="col" class="p-3 font-semibold">{data.names[s]}</th>{/each}</tr></thead>
        <tbody>{#each c.rows as r}<tr class="border-b hair align-top"><th scope="row" class="p-3 font-medium text-text2 whitespace-nowrap">{r.criterion}</th>{#each c.items as s}<td class="p-3 leading-snug">{r.values[s]}</td>{/each}</tr>{/each}</tbody>
      </table></div></section>
  <section aria-labelledby="ch"><h2 id="ch" class="text-2xl mb-4">When each is the better fit</h2>
    <div class="cols grid gap-4" style="--n:{c.items.length}">{#each c.items as s}<div class="panel rounded-lg p-4"><h3 class="text-lg m-0 mb-2">{data.names[s]}</h3><ul class="m-0 pl-5 grid gap-1.5 text-text2">{#each c.choose[s] as x}<li>{x}</li>{/each}</ul></div>{/each}</div></section>
  <section class="max-w-3xl"><h2 class="text-2xl mb-3">A note on balance</h2><p class="m-0 leading-relaxed">{c.balance_note}</p>
    {#if c.uncertain.length}<h3 class="text-lg mt-6 mb-2">Not verified or contested</h3><ul class="m-0 pl-5 text-text2">{#each c.uncertain as u}<li>{u}</li>{/each}</ul>{/if}
    <h3 class="text-lg mt-6 mb-2">Sources</h3><ol class="m-0 pl-5 grid gap-1">{#each c.sources as r}<li><a href={r.url} rel="noopener" class="text-accent">{r.title}</a> <span class="text-text2 text-[0.9375rem]">({r.kind}, accessed {r.accessed})</span></li>{/each}</ol></section>
</main>

<style>
  .cols { grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 720px) { .cols { grid-template-columns: repeat(var(--n), minmax(0, 1fr)); } }
</style>
