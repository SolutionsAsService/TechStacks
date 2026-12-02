<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import Diagram from '$lib/components/Diagram.svelte';
  import { colorOf } from '$lib/design/categories';
  import type { Category } from '$lib/data/registry';
  let { data } = $props();
  const s = $derived(data.s);
  const cat = (t: string) => data.cats[t] as Category;
</script>

<Seo title={s.name} description={s.summary} path="/stacks/{s.slug}" type="article" />
<PageHead eyebrow="{s.kind} stack · {s.era}" title={s.name} lede={s.summary} crumbs={[{ href: '/', label: 'Home' }, { href: '/stacks', label: 'Stacks' }]} />
<main class="page py-10 grid gap-12">
  <section aria-labelledby="desc" class="max-w-3xl"><h2 id="desc" class="text-2xl mb-3">What this stack is</h2><p class="m-0 leading-relaxed">{s.description}</p><h3 class="text-lg mt-6 mb-2">Architecture</h3><p class="m-0 leading-relaxed text-text2">{s.architecture}</p></section>

  <section aria-labelledby="layers">
    <h2 id="layers" class="text-2xl mb-4">The stack, layer by layer</h2>
    <div class="grid gap-2" role="list">
      {#each s.layers as l}
        <div role="listitem" class="panel rounded-lg p-3 grid gap-3 sm:grid-cols-[11rem_1fr] items-center">
          <p class="m-0 mono-label !text-[0.9375rem]">{l.layer}</p>
          <p class="m-0 flex flex-wrap gap-2">
            {#each l.technologies as t}<a href="/technologies/{t}" class="btn !min-h-[44px]" style="border-color: {colorOf(cat(t))}">{data.names[t]}</a>{/each}
            {#each l.others as o}<span class="inline-flex min-h-[44px] items-center rounded-md border hair px-3 text-text2 text-[0.9375rem]">{o}</span>{/each}
          </p>
        </div>
      {/each}
    </div>
  </section>

  <section aria-labelledby="comp"><h2 id="comp" class="text-2xl mb-4">Components and their roles</h2>
    <ul class="m-0 p-0 list-none grid gap-2 md:grid-cols-2">{#each s.components as c}<li class="panel rounded-lg p-3"><a href="/technologies/{c.technology}" class="font-semibold no-underline" style="color: {colorOf(cat(c.technology))}">{data.names[c.technology]}</a><span class="block text-[0.9375rem] text-text2">{c.role}</span></li>{/each}</ul></section>

  <section aria-labelledby="life" class="grid gap-8 lg:grid-cols-2">
    <div><h2 id="life" class="text-2xl mb-4">Request lifecycle</h2><ol class="m-0 pl-0 list-none grid gap-2">{#each s.request_lifecycle as step, i}<li class="flex gap-3"><span class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[13px] font-mono" style="border-color: var(--color-accent); color: var(--color-accent)">{i + 1}</span><span class="text-text2">{step}</span></li>{/each}</ol></div>
    <div><h2 class="text-2xl mb-4">Data flow</h2><ol class="m-0 pl-0 list-none grid gap-2">{#each s.data_flow as step, i}<li class="flex gap-3"><span class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border hair text-[13px] font-mono text-text2">{i + 1}</span><span class="text-text2">{step}</span></li>{/each}</ol></div>
  </section>

  {#if data.layout}<section aria-labelledby="dep"><h2 id="dep" class="text-2xl mb-2">Deployment</h2><p class="mt-0 mb-4 max-w-3xl text-text2">{s.deployment.summary}</p>
    <Diagram layout={data.layout} nodes={s.deployment.nodes.map((n) => ({ id: n.id, label: n.label, technologies: n.technologies }))} techNames={data.names} techCats={data.cats as Record<string, Category>} title="{s.name} deployment" /></section>{/if}

  <section aria-labelledby="pc" class="grid gap-8 md:grid-cols-2">
    <div><h2 id="pc" class="text-2xl mb-3">Advantages</h2><ul class="m-0 pl-5 grid gap-1.5">{#each s.advantages as a}<li>{a}</li>{/each}</ul></div>
    <div><h2 class="text-2xl mb-3">Limitations</h2><ul class="m-0 pl-5 grid gap-1.5">{#each s.limitations as a}<li>{a}</li>{/each}</ul></div>
    <div><h2 class="text-2xl mb-3">Appropriate use cases</h2><ul class="m-0 pl-5 grid gap-1.5">{#each s.use_cases as a}<li>{a}</li>{/each}</ul></div>
    <div><h2 class="text-2xl mb-3">Alternatives</h2><ul class="m-0 pl-5 grid gap-1.5">{#each s.alternatives as a}<li>{a}</li>{/each}</ul>{#each data.others as o}<a href="/stacks/{o.slug}" class="inline-flex min-h-[44px] items-center text-accent mr-3">{o.name} →</a>{/each}</div>
  </section>

  <section aria-labelledby="src" class="max-w-3xl"><h2 id="src" class="text-2xl mb-3">Sources and what is uncertain</h2>
    {#if s.uncertain.length}<ul class="m-0 mb-4 pl-5 text-text2">{#each s.uncertain as u}<li>{u}</li>{/each}</ul>{/if}
    <ol class="m-0 pl-5 grid gap-1">{#each s.sources as r}<li><a href={r.url} rel="noopener" class="text-accent">{r.title}</a> <span class="text-text2 text-[0.9375rem]">({r.kind}, accessed {r.accessed})</span></li>{/each}</ol>
    <p class="mt-6"><a href="/builder?stack={s.slug}" class="btn btn-primary">Open this stack in the builder</a></p></section>
</main>
