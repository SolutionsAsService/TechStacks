<script lang="ts">
  import Seo from '$lib/components/Seo.svelte';
  import HeroGraph from '$lib/components/HeroGraph.svelte';
  import CatIcon from '$lib/components/CatIcon.svelte';
  import Diagram from '$lib/components/Diagram.svelte';
  import TechCard from '$lib/components/TechCard.svelte';
  import { CAT, colorOf } from '$lib/design/categories';
  import { CATEGORIES, type Category } from '$lib/data/registry';
  import { SECTION } from '$lib/design/sections';
  import { LAYERS } from '$lib/architecture/layers';
  let { data } = $props();
  const c = $derived(data.counts);
  const doors = $derived([
    { href: '/map', label: 'Technology map', n: `${c.relationships} evidenced links` },
    { href: '/technologies', label: 'Technologies', n: `${c.technologies} sourced entries` },
    { href: '/stacks', label: 'Stacks', n: `${c.stacks} classic and modern` },
    { href: '/architectures', label: 'Architectures', n: `${c.architectures} patterns` },
    { href: '/builder', label: 'Stack builder', n: `${LAYERS.length} layers` },
    { href: '/compare', label: 'Compare', n: `${c.comparisons} comparisons` },
    { href: '/learn', label: 'Lessons', n: `${c.lessons} lessons` },
    { href: '/history', label: 'History', n: `${c.milestones} milestones` }
  ]);
  const arch = $derived(data.arch);
  const labelOf = (t: string) => t.toLowerCase().replace(/_/g, ' ');
  let q = $state('');
  const groups = $derived(
    CATEGORIES.map((key) => ({
      key,
      items: data.index.filter((t) => t.category === key && (!q.trim() || t.name.toLowerCase().includes(q.trim().toLowerCase())))
    })).filter((g) => g.items.length)
  );
  const shown = $derived(groups.reduce((n, g) => n + g.items.length, 0));
  const facets = [
    { label: 'What it is', text: 'A one-sentence summary, a subcategory and a longer explanation of where the technology sits.' },
    { label: 'Where it came from', text: 'Origin and history, first release, maintenance status and the licence as written by the project.' },
    { label: 'How it works', text: 'Core concepts, architecture and mechanics, written as explanation rather than a feature list.' },
    { label: 'Where it fits', text: 'Applications, advantages and real limitations, kept balanced and specific.' },
    { label: 'Try it', text: 'A short code or command example, and a configuration example where the technology has one.' },
    { label: 'What is open', text: 'The sources that were read, the date they were read, and an explicit list of what could not be verified.' }
  ];
</script>

<Seo title="StackAtlas" description="A sourced map of the software technology ecosystem: dated encyclopedia entries, typed and evidenced relationships, stacks, architecture diagrams, a stack builder, comparisons, lessons, a glossary and a historical atlas." path="/" />

<main>
  <section class="border-b hair" aria-labelledby="hero-h">
    <div class="page grid items-center gap-x-10 gap-y-5 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-10">
      <div>
        <p class="mono-label m-0 mb-3">{c.technologies} technologies · {c.relationships} recorded relationships</p>
        <h1 id="hero-h" class="text-[clamp(2.3rem,5.4vw,4.4rem)] leading-[1.02]">Every technology, <span class="text-accent">and every connection.</span></h1>
        <p class="mt-4 max-w-xl text-[clamp(1.02rem,1.5vw,1.2rem)] leading-snug text-text2">A sourced reference to {c.technologies} technologies and {c.relationships} evidenced links. Read what a thing is, how it works, and where each claim came from. <a href="/about" class="text-accent underline underline-offset-4">How this was made, and what it leaves out</a>.</p>
        <p class="mt-5 mb-0 flex flex-wrap gap-3"><a href="#index" class="btn btn-primary">Browse all {c.technologies} technologies</a><a href="/map" class="btn">Explore the map</a></p>
      </div>
      <div>
        <div class="panel rounded-lg p-2"><HeroGraph hero={data.hero} perCat={data.perCat} total={c.relationships} /></div>
        <ul class="m-0 mt-3 p-0 list-none grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4" aria-label="Categories">
          {#each CATEGORIES as k}
            <li><a href="/technologies?category={k}" class="flex min-h-[44px] items-center gap-2 rounded-md border hair bg-panel px-2.5 text-[0.9375rem] no-underline" style="color: {colorOf(k)}"><CatIcon category={k} size={15} /><span class="truncate">{CAT[k].short}</span><span class="ml-auto text-text2 text-[13px]">{data.perCat[k]}</span></a></li>
          {/each}
        </ul>
      </div>
    </div>
    <div class="border-t hair bg-bg2"><div class="page"><ul class="m-0 p-0 list-none grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8" aria-label="What the atlas holds">
      {#each doors as d}<li class="border-r hair last:border-r-0"><a href={d.href} class="flex min-h-[44px] flex-col justify-center px-3 py-3 no-underline text-text"><span class="font-semibold text-[0.9375rem]">{d.label}</span><span class="text-[13px] text-text2">{d.n}</span></a></li>{/each}
    </ul></div></div>
  </section>

  <section id="index" aria-labelledby="idx" class="border-b hair bg-bg2">
    <div class="page py-12 md:py-16">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p class="mono-label m-0 mb-2">The complete index</p><h2 id="idx" class="text-3xl md:text-4xl">All {c.technologies} technologies</h2>
          <p class="mt-3 mb-0 max-w-2xl text-text2">Every entry in the atlas, grouped by category and sorted by name. Filter to find one, or open any name to read its sourced record.</p></div>
        <a href="/technologies" class="btn">Open the full directory →</a>
      </div>
      <label class="block max-w-md"><span class="mono-label mb-1 block">Filter by name</span><input bind:value={q} type="search" placeholder="Try “database”, “rust” or “proxy”" class="min-h-[44px] w-full rounded-md border hair bg-panel px-3 text-text placeholder:text-muted" /></label>
      <p class="mt-3 mb-6 text-[0.9375rem] text-muted" aria-live="polite">Showing {shown} of {c.technologies} technologies{#if q.trim()} matching “{q.trim()}”{/if}.</p>
      {#if groups.length}
        <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {#each groups as g}
            <div class="panel rounded-lg p-4" style="border-top: 3px solid {colorOf(g.key)}">
              <h3 class="flex items-center gap-2 text-lg font-semibold" style="color: {colorOf(g.key)}"><CatIcon category={g.key} size={17} />{CAT[g.key].label}<span class="mono-label ml-auto !text-[13px] !text-text2">{g.items.length}</span></h3>
              <ul class="m-0 mt-3 p-0 list-none flex flex-wrap gap-1.5" aria-label={CAT[g.key].label}>
                {#each g.items as t}<li><a href="/technologies/{t.slug}" class="inline-flex min-h-[44px] items-center rounded-md border hair bg-bg px-2.5 text-[0.9375rem] no-underline text-text hover:border-accent">{t.name}</a></li>{/each}
              </ul>
            </div>
          {/each}
        </div>
      {:else}<p class="text-text2">No technology matches that filter. <button type="button" class="btn !min-h-[44px]" onclick={() => (q = '')}>Clear the filter</button></p>{/if}
    </div>
  </section>

  <div class="page grid gap-20 py-16">
    <div class="max-w-3xl"><p class="mono-label m-0 mb-2">A guided tour</p><h2 class="text-3xl">How to read the atlas</h2><p class="mt-3 mb-0 text-text2">The index above lists every entry. What follows explains how the atlas is put together: the shape of a record, the rules for a link, and the tools for exploring stacks, architectures, comparisons, lessons and history.</p></div>
    <section aria-labelledby="eco">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">01</p><h2 id="eco" class="text-3xl">Browse by category</h2></div><a href="/technologies" class="btn">All technologies →</a></div>
      <p class="mt-0 mb-6 max-w-3xl text-text2">{CATEGORIES.length} categories, from programming languages and frontend frameworks to operating systems, networks and distributed systems. Each one leads to a filtered list of sourced entries.</p>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {#each CATEGORIES as k}
          <a href="/technologies?category={k}" class="panel rounded-lg p-4 no-underline text-text" style="border-top: 3px solid {colorOf(k)}">
            <span class="flex items-center gap-2 font-semibold" style="color: {colorOf(k)}"><CatIcon category={k} size={18} />{CAT[k].label}</span>
            <span class="mt-2 block text-[0.9375rem] text-text2">{CAT[k].blurb}</span>
            <span class="mt-3 block mono-label !text-[13px]">{data.perCat[k]} technologies</span>
          </a>
        {/each}
      </div>
    </section>

    <section aria-labelledby="ent">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">02</p><h2 id="ent" class="text-3xl">What an entry tells you</h2></div><a href="/technologies/{data.entry.slug}" class="btn">Read the {data.entry.name} entry →</a></div>
      <p class="mt-0 mb-6 max-w-3xl text-text2">One shape for every entry, so you always know where to look. The {data.entry.name} entry, for example, explains {data.entry.concepts.join(', ')}, cites {data.entry.sources} fetched sources and records {data.entry.uncertain} points it could not verify.</p>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {#each facets as f}<div class="panel rounded-lg p-4"><span class="block font-semibold">{f.label}</span><span class="mt-2 block text-[0.9375rem] leading-snug text-text2">{f.text}</span></div>{/each}
      </div>
    </section>

    {#if data.edges.length}
    <section aria-labelledby="edg">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">03</p><h2 id="edg" class="text-3xl">Connections, typed and evidenced</h2></div><a href="/map" class="btn">Open the technology map →</a></div>
      <p class="mt-0 mb-6 max-w-3xl text-text2">Each link says what kind of relationship it is, whether it is required, and how confident the evidence is. An optional integration is never drawn as a dependency. Five real edges, as they appear in the map.</p>
      <div class="grid gap-3 sm:grid-cols-2">
        {#each data.edges as e}
          <div class="panel rounded-lg p-4">
            <span class="mono-label !text-[13px]">{labelOf(e.type)} · {e.requirement}</span>
            <span class="mt-1 block font-semibold"><a href="/technologies/{e.source}" class="text-accent inline-flex min-h-[44px] items-center">{e.sourceName}</a> <span class="text-text2">→</span> <a href="/technologies/{e.target}" class="text-accent inline-flex min-h-[44px] items-center">{e.targetName}</a></span>
            <span class="mt-2 block text-[0.9375rem] leading-snug text-text2">{e.description}</span>
            <span class="mt-3 block text-[13px] text-muted">Confidence: {e.confidence} · <a href={e.evidence} rel="noopener" class="text-accent inline-flex min-h-[44px] items-center">source</a></span>
          </div>
        {/each}
      </div>
    </section>
    {/if}

    {#if data.stacks.length}
    <section aria-labelledby="stk">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">04</p><h2 id="stk" class="text-3xl">Named technology stacks</h2></div><a href="/stacks" class="btn">All stacks →</a></div>
      <p class="mt-0 mb-6 max-w-3xl text-text2">Documented combinations of layers, components and data flows, classic and modern. The names are conventions, not a ranking of how widely they are used.</p>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {#each data.stacks as s}
          <a href="/stacks/{s.slug}" class="panel rounded-lg p-4 no-underline text-text"><span class="mono-label !text-[13px]">{s.kind}</span><span class="mt-1 block text-xl font-semibold">{s.name}</span><span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{s.summary}</span><span class="mt-3 block text-[13px] text-muted">{s.parts.join(' · ')}</span></a>
        {/each}
      </div>
    </section>
    {/if}

    <section aria-labelledby="inf">
      <div class="mb-6"><p class="mono-label m-0 mb-1">05</p><h2 id="inf" class="text-3xl">Understand infrastructure</h2><p class="mt-2 max-w-3xl text-text2">How software runs on real machines: the kernel, the network path, the proxy, the container, the cloud. The diagrams follow a request from the browser down to the hardware and out across regions.</p></div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {#each data.infra as s}<a href="/{s}" class="panel rounded-lg p-4 no-underline text-text"><span class="font-semibold">{SECTION[s as keyof typeof SECTION].label}</span><span class="mt-2 block text-[0.9375rem] text-text2">{SECTION[s as keyof typeof SECTION].blurb}</span></a>{/each}
      </div>
      {#if data.diagrams.length}<ul class="m-0 mt-5 p-0 list-none flex flex-wrap gap-2" aria-label="Infrastructure diagrams">{#each data.diagrams as d}<li><a href="/infrastructure" class="btn !px-3 !text-[0.9375rem]">{d.name}</a></li>{/each}</ul>{/if}
      <p class="mt-4 mb-0"><a href="/infrastructure" class="btn">Open the infrastructure explorer →</a></p>
    </section>

    <section aria-labelledby="bld" class="panel rounded-lg p-6 md:p-10">
      <p class="mono-label m-0 mb-1">06</p><h2 id="bld" class="text-3xl">Build your own stack</h2>
      <p class="mt-3 max-w-3xl text-text2">Fill {LAYERS.length} layers — language, framework, database, runtime, cloud, monitoring and more. The builder draws the result, flags missing requirements, suggests complements from evidenced relationships and explains why, then exports SVG or PNG.</p>
      <p class="mt-5 mb-0 flex flex-wrap gap-3"><a href="/builder" class="btn btn-primary">Open the stack builder</a><a href="/builder?preset=sveltekit-go" class="btn">Start from SvelteKit + Go</a></p>
    </section>

    {#if arch}
    <section aria-labelledby="aow">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">07</p><h2 id="aow" class="text-3xl">Featured architecture: {arch.name}</h2><p class="mt-2 max-w-3xl text-text2">{arch.summary} Each node in the full entry lists its responsibilities, how it talks to its neighbours and where it can fail.</p></div><a href="/architectures/{arch.slug}" class="btn">Read the full entry →</a></div>
      {#if arch.layout}<Diagram layout={arch.layout} nodes={arch.nodes} techNames={arch.names} techCats={arch.cats as Record<string, Category>} title={arch.name} />{/if}
    </section>
    {/if}

    {#if data.comparisons.length}
    <section aria-labelledby="cmp">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">08</p><h2 id="cmp" class="text-3xl">Technology comparisons</h2></div><a href="/compare" class="btn">All comparisons →</a></div>
      <p class="mt-0 mb-6 max-w-3xl text-text2">The same criteria for every pair, with no winner declared. Each comparison says what the technologies are for, where each is a better fit and what the comparison does not settle.</p>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{#each data.comparisons as x}<a href="/compare/{x.slug}" class="panel rounded-lg p-4 no-underline text-text"><span class="font-semibold">{x.title}</span><span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{x.summary}</span></a>{/each}</div>
    </section>
    {/if}

    {#if data.lessons.length}
    <section aria-labelledby="lrn">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">09</p><h2 id="lrn" class="text-3xl">Lessons, from fundamentals to internals</h2></div><a href="/learn" class="btn">All lessons →</a></div>
      <p class="mt-0 mb-6 max-w-3xl text-text2">Written explanations with a worked example, a diagram and links to the technologies involved. Start with how the web works or go straight to compiler architecture and database internals.</p>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{#each data.lessons as l}<a href="/learn/{l.slug}" class="panel rounded-lg p-4 no-underline text-text"><span class="mono-label !text-[13px]">{l.level} · {l.minutes} min</span><span class="mt-1 block text-xl font-semibold">{l.title}</span><span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{l.summary}</span></a>{/each}</div>
    </section>
    {/if}

    <section aria-labelledby="trms">
      <div class="mb-6"><p class="mono-label m-0 mb-1">10</p><h2 id="trms" class="text-3xl">Terms and milestones</h2><p class="mt-2 max-w-3xl text-text2">The vocabulary behind the entries, and a dated view of how the pieces arrived. Lineage edges say whether one thing influenced another, forked from it, or merely resembles it.</p></div>
      <div class="grid gap-8 lg:grid-cols-2">
        <div>
          <h3 class="text-xl mb-3">From the glossary</h3>
          <dl class="m-0 grid gap-3">{#each data.glossary as g}<div class="panel rounded-lg p-4"><dt class="font-semibold"><a href="/glossary#{g.slug}" class="text-accent inline-flex min-h-[44px] items-center">{g.term}</a></dt><dd class="m-0 mt-1 text-[0.9375rem] leading-snug text-text2 line-clamp-3">{g.definition}</dd></div>{/each}</dl>
          <p class="mt-4 mb-0"><a href="/glossary" class="btn">All {c.glossary} terms →</a></p>
        </div>
        <div>
          <h3 class="text-xl mb-3">From the historical atlas</h3>
          <ul class="m-0 p-0 list-none grid gap-2">{#each data.history as m}<li class="panel rounded-lg p-4"><span class="mono-label !text-[13px]">{m.year}</span><span class="mt-1 block font-semibold">{m.title}</span></li>{/each}</ul>
          <p class="mt-4 mb-0"><a href="/history" class="btn">All {c.milestones} milestones →</a></p>
        </div>
      </div>
    </section>

    {#if data.featured.length}
    <section aria-labelledby="ft"><div class="mb-6"><p class="mono-label m-0 mb-1">11</p><h2 id="ft" class="text-3xl">Start with a technology</h2><p class="mt-2 max-w-3xl text-text2">Five well-connected entries are a reasonable place to begin following the graph.</p></div><div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{#each data.featured as t}<TechCard {t} />{/each}</div></section>
    {/if}

    <section aria-labelledby="lim" class="panel rounded-lg p-6 md:p-10">
      <p class="mono-label m-0 mb-1">12</p><h2 id="lim" class="text-3xl">What this atlas does not claim</h2>
      <ul class="mt-4 mb-0 grid gap-3 sm:grid-cols-2 max-w-4xl text-text2">
        <li>No benchmarks, adoption figures or "who uses it" claims.</li>
        <li>No current version unless it was read from a registry or release page, with the date.</li>
        <li>No optional integration presented as a hard dependency.</li>
        <li>No logos: each technology is shown by a monogram in its category colour.</li>
      </ul>
      <p class="mt-5 mb-0"><a href="/about" class="btn">Read the full account of sources and limits →</a></p>
    </section>
  </div>
</main>
