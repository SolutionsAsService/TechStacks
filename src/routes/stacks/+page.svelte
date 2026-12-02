<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  let { data } = $props();
  const groups = $derived([['Classic stacks', data.stacks.filter((s) => s.kind === 'classic')], ['Modern stacks', data.stacks.filter((s) => s.kind === 'modern')]] as const);
</script>

<Seo title="Technology stacks" description="Classic and modern technology stacks, each with its layers, components, request lifecycle, data flow and deployment diagram." path="/stacks" />
<PageHead eyebrow="{data.stacks.length} stacks" title="Technology stacks" lede="A stack is a set of technologies chosen to work together. Each entry shows the layers, the request path and the deployment." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-10">
  {#each groups as [label, list]}
    {#if list.length}
      <h2 class="text-2xl mb-4">{label}</h2>
      <div class="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {#each list as s}
          <a href="/stacks/{s.slug}" class="panel rounded-lg p-5 no-underline text-text">
            <span class="mono-label !text-[13px]">{s.era}</span><span class="mt-1 block text-2xl font-semibold">{s.name}</span>
            <span class="mt-2 block text-[0.9375rem] text-text2 line-clamp-3">{s.summary}</span>
            <span class="mt-4 flex flex-col gap-1" aria-label="Layers">{#each s.layers.slice(0, 5) as l, i}<span class="rounded border hair px-2 py-0.5 text-[13px] text-text2" style="margin-left: {i * 6}px">{l}</span>{/each}</span>
            <span class="mt-3 block text-[13px] text-muted">{s.parts.join(' · ')}</span>
          </a>
        {/each}
      </div>
    {/if}
  {/each}
  {#if !data.stacks.length}<p class="text-text2">Stack entries are being added.</p>{/if}
</main>
