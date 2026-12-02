<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  let { data } = $props();
  let q = $state('');
  const shown = $derived(data.terms.filter((t) => !q.trim() || (t.term + ' ' + t.definition).toLowerCase().includes(q.trim().toLowerCase())));
  const letters = $derived([...new Set(shown.map((t) => t.term[0].toUpperCase()))]);
</script>

<Seo title="Glossary" description="A technical glossary: API, ABI, AST, bytecode, compiler, runtime, kernel, hypervisor, reverse proxy, sharding, consensus, idempotency, TLS, DNS, BGP, CRDT, CQRS and more, each linked to technologies and lessons." path="/glossary" />
<PageHead eyebrow="{data.terms.length} terms" title="Glossary" lede="Short, exact definitions, each linked to the technologies and lessons that use the idea." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-8">
  <label class="mb-5 block"><span class="mono-label block mb-1">Filter terms</span><input bind:value={q} type="search" placeholder="Search the glossary" class="min-h-[44px] w-80 max-w-full rounded-md border hair bg-panel px-3 text-text placeholder:text-muted" /></label>
  <nav aria-label="Jump to a letter" class="mb-8 flex flex-wrap gap-1">{#each letters as l}<a href="#letter-{l}" class="grid min-h-[44px] min-w-[44px] place-items-center rounded border hair no-underline text-text2">{l}</a>{/each}</nav>
  <dl class="m-0 grid max-w-4xl gap-0">
    {#each shown as t, i (t.slug)}
      {#if i === 0 || shown[i - 1].term[0].toUpperCase() !== t.term[0].toUpperCase()}<div id="letter-{t.term[0].toUpperCase()}" class="mono-label pt-8 pb-2 border-b hair">{t.term[0].toUpperCase()}</div>{/if}
      <div id={t.slug} class="py-4 border-b hair">
        <dt class="text-xl font-semibold">{t.term}</dt>
        <dd class="m-0 mt-1 leading-relaxed">{t.definition}{#if t.detail} <span class="text-text2">{t.detail}</span>{/if}</dd>
        <dd class="m-0 mt-2 flex flex-wrap gap-x-4 text-[0.9375rem]">
          {#each t.techNames as x}<a href="/technologies/{x.slug}" class="inline-flex min-h-[44px] items-center text-accent">{x.name}</a>{/each}
          {#each t.seeAlso as x}<a href="#{x.slug}" class="inline-flex min-h-[44px] items-center text-text2">see {x.term}</a>{/each}
          {#each t.lessonLinks as l}<a href="/learn/{l.slug}" class="inline-flex min-h-[44px] items-center text-accent">Lesson: {l.title}</a>{/each}
        </dd>
      </div>
    {/each}
  </dl>
  {#if !shown.length}<p class="text-text2">No terms match.</p>{/if}
</main>
