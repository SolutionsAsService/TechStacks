<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import Diagram from '$lib/components/Diagram.svelte';
  import type { Category } from '$lib/data/registry';
  let { data } = $props();
  let active = $state(0);
  const dg = $derived(data.diagrams[active]);
</script>

<Seo title="Infrastructure explorer" description="How software actually runs: the request path from browser to database, physical and virtualized servers, Kubernetes clusters, multi-region cloud and high availability, with interactive diagrams." path="/infrastructure" />
<PageHead eyebrow="From the browser to the machine" title="Infrastructure explorer" lede="Software runs on real machines, behind real networks. These diagrams follow a request from a browser down to the hardware and out across regions." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-10 grid gap-14">
  {#if data.diagrams.length}
    <section aria-labelledby="dgs">
      <h2 id="dgs" class="sr-only">Diagrams</h2>
      <div role="tablist" aria-label="Infrastructure diagrams" class="mb-5 flex flex-wrap gap-2">
        {#each data.diagrams as d, i}<button role="tab" type="button" class="btn" aria-selected={active === i} class:!border-accent={active === i} onclick={() => (active = i)}>{d.name}</button>{/each}
      </div>
      {#key dg.slug}
        <div role="tabpanel" aria-label={dg.name}>
          <p class="mt-0 max-w-3xl text-text2">{dg.summary}</p>
          {#if dg.layout}<Diagram layout={dg.layout} nodes={dg.nodes} techNames={data.names} techCats={data.cats as Record<string, Category>} title={dg.name} />{/if}
          <p class="mt-6 max-w-3xl leading-relaxed">{dg.description}</p>
          <p class="mt-3 mb-0 text-[0.9375rem] text-text2">Sources: {#each dg.sources as s, i}<a href={s.url} rel="noopener" class="text-accent">{s.title}</a>{i < dg.sources.length - 1 ? ', ' : ''}{/each}</p>
        </div>
      {/key}
    </section>
  {/if}
  {#if data.topics.length}
    <section aria-labelledby="tp"><h2 id="tp" class="text-3xl mb-6">The layers underneath</h2>
      <div class="grid gap-4 md:grid-cols-2">
        {#each data.topics as t}
          <article id={t.slug} class="panel rounded-lg p-5"><h3 class="text-xl m-0">{t.name}</h3><p class="mt-1 mb-3 text-text2 text-[0.9375rem]">{t.summary}</p><p class="m-0 leading-relaxed">{t.explanation}</p>
            {#if t.technologies.length}<p class="mt-4 mb-0 flex flex-wrap gap-2">{#each t.technologies as x}<a href="/technologies/{x}" class="btn !min-h-[44px] !px-3 !text-[0.9375rem]">{data.names[x]}</a>{/each}</p>{/if}
            <p class="mt-3 mb-0 text-[13px] text-muted">Sources: {#each t.sources as s, i}<a href={s.url} rel="noopener" class="text-accent">{s.title}</a>{i < t.sources.length - 1 ? ', ' : ''}{/each}</p></article>
        {/each}
      </div>
    </section>
  {/if}
  {#if !data.diagrams.length && !data.topics.length}<p class="text-text2">Infrastructure content is being added.</p>{/if}
</main>
