<script lang="ts">
  import Seo from '$lib/components/Seo.svelte';
  import HeroGraph from '$lib/components/HeroGraph.svelte';
  import CatIcon from '$lib/components/CatIcon.svelte';
  import Diagram from '$lib/components/Diagram.svelte';
  import TechCard from '$lib/components/TechCard.svelte';
  import { CAT, colorOf } from '$lib/design/categories';
  import { CATEGORIES, type Category } from '$lib/data/registry';
  import { SECTION } from '$lib/design/sections';
  let { data } = $props();
  const c = $derived(data.counts);
  const doors = $derived([
    { href: '/map', label: 'Technology map', n: `${c.relationships} recorded links`, d: 'Typed, with evidence' },
    { href: '/technologies', label: 'Technologies', n: `${c.technologies} entries`, d: 'Sourced and dated' },
    { href: '/stacks', label: 'Stacks', n: `${c.stacks} stacks`, d: 'Classic and modern' },
    { href: '/architectures', label: 'Architectures', n: `${c.architectures} patterns`, d: 'Interactive diagrams' },
    { href: '/builder', label: 'Stack builder', n: 'Build your own', d: 'Compose and validate' },
    { href: '/compare', label: 'Compare', n: `${c.comparisons} comparisons`, d: 'Balanced, no winners' },
    { href: '/learn', label: 'Lessons', n: `${c.lessons} lessons`, d: 'Beginner to advanced' },
    { href: '/history', label: 'History', n: `${c.milestones} milestones`, d: 'Lineage over time' }
  ]);
  const arch = $derived(data.arch);
</script>

<Seo title="StackAtlas" description="StackAtlas is an interactive map of the technology ecosystem: sourced encyclopedia entries, typed relationships, stacks, architectures, a stack builder, comparisons and learning paths." path="/" />

<main>
  <section class="border-b hair" aria-labelledby="hero-h">
    <div class="page grid items-center gap-x-10 gap-y-5 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-10">
      <div>
        <p class="mono-label m-0 mb-3">{c.technologies} technologies · {c.relationships} recorded relationships</p>
        <h1 id="hero-h" class="text-[clamp(2.3rem,5.4vw,4.4rem)] leading-[1.02]">Explore the Architecture of Technology.</h1>
        <p class="mt-4 max-w-xl text-[clamp(1.02rem,1.5vw,1.2rem)] leading-snug text-text2">From programming languages and frameworks to operating systems, networks, and distributed infrastructure. See how they connect, and where each claim comes from. <a href="/about" class="text-accent underline underline-offset-4">How this was made and what it leaves out</a>.</p>
        <p class="mt-5 mb-0 flex flex-wrap gap-3"><a href="/map" class="btn btn-primary">Explore Technology Map</a><a href="/stacks" class="btn">Discover Technology Stacks</a></p>
      </div>
      <div>
        <div class="panel rounded-lg p-2"><HeroGraph hero={data.hero} perCat={data.perCat} /></div>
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

  <div class="page grid gap-20 py-16">
    <section aria-labelledby="eco">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">01</p><h2 id="eco" class="text-3xl">Explore the ecosystem</h2></div><a href="/technologies" class="btn">All technologies →</a></div>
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

    {#if data.stacks.length}
    <section aria-labelledby="stk">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">02</p><h2 id="stk" class="text-3xl">Popular technology stacks</h2></div><a href="/stacks" class="btn">All stacks →</a></div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {#each data.stacks as s}
          <a href="/stacks/{s.slug}" class="panel rounded-lg p-4 no-underline text-text"><span class="mono-label !text-[13px]">{s.kind}</span><span class="mt-1 block text-xl font-semibold">{s.name}</span><span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{s.summary}</span><span class="mt-3 block text-[13px] text-muted">{s.parts.join(' · ')}</span></a>
        {/each}
      </div>
    </section>
    {/if}

    <section aria-labelledby="inf">
      <div class="mb-6"><p class="mono-label m-0 mb-1">03</p><h2 id="inf" class="text-3xl">Understand infrastructure</h2><p class="mt-2 max-w-2xl text-text2">How software runs on real machines: the kernel, the network path, the proxy, the container, the cloud.</p></div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {#each data.infra as s}<a href="/{s}" class="panel rounded-lg p-4 no-underline text-text"><span class="font-semibold">{SECTION[s as keyof typeof SECTION].label}</span><span class="mt-2 block text-[0.9375rem] text-text2">{SECTION[s as keyof typeof SECTION].blurb}</span></a>{/each}
      </div>
      <p class="mt-4"><a href="/infrastructure" class="btn">Open the infrastructure explorer →</a></p>
    </section>

    <section aria-labelledby="bld" class="panel rounded-lg p-6 md:p-10">
      <p class="mono-label m-0 mb-1">04</p><h2 id="bld" class="text-3xl">Build your own stack</h2>
      <p class="mt-3 max-w-2xl text-text2">Choose a technology for each of 22 layers. The builder draws the architecture, warns where a chosen technology needs something you have not chosen, suggests complements from real relationships and explains why, and exports SVG or PNG.</p>
      <p class="mt-5 mb-0 flex flex-wrap gap-3"><a href="/builder" class="btn btn-primary">Open the stack builder</a><a href="/builder?preset=sveltekit-go" class="btn">Start from SvelteKit + Go</a></p>
    </section>

    {#if arch}
    <section aria-labelledby="aow">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">05</p><h2 id="aow" class="text-3xl">Featured architecture: {arch.name}</h2><p class="mt-2 max-w-2xl text-text2">{arch.summary}</p></div><a href="/architectures/{arch.slug}" class="btn">Read the full entry →</a></div>
      {#if arch.layout}<Diagram layout={arch.layout} nodes={arch.nodes} techNames={arch.names} techCats={arch.cats as Record<string, Category>} title={arch.name} />{/if}
    </section>
    {/if}

    {#if data.comparisons.length}
    <section aria-labelledby="cmp">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">06</p><h2 id="cmp" class="text-3xl">Technology comparisons</h2></div><a href="/compare" class="btn">All comparisons →</a></div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{#each data.comparisons as x}<a href="/compare/{x.slug}" class="panel rounded-lg p-4 no-underline text-text"><span class="font-semibold">{x.title}</span><span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{x.summary}</span></a>{/each}</div>
    </section>
    {/if}

    {#if data.lessons.length}
    <section aria-labelledby="lrn">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p class="mono-label m-0 mb-1">07</p><h2 id="lrn" class="text-3xl">Learning paths</h2></div><a href="/learn" class="btn">All lessons →</a></div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{#each data.lessons as l}<a href="/learn/{l.slug}" class="panel rounded-lg p-4 no-underline text-text"><span class="mono-label !text-[13px]">{l.level} · {l.minutes} min</span><span class="mt-1 block text-xl font-semibold">{l.title}</span><span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{l.summary}</span></a>{/each}</div>
    </section>
    {/if}

    {#if data.featured.length}
    <section aria-labelledby="ft"><div class="mb-6"><p class="mono-label m-0 mb-1">08</p><h2 id="ft" class="text-3xl">Start with a technology</h2></div><div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{#each data.featured as t}<TechCard {t} />{/each}</div></section>
    {/if}
  </div>
</main>
