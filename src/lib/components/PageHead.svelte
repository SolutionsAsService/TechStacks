<script lang="ts">
  import type { Snippet } from 'svelte';
  let { eyebrow, title, lede, crumbs = [], children }: { eyebrow?: string; title: string; lede?: string; crumbs?: { href: string; label: string }[]; children?: Snippet } = $props();
</script>

<header class="border-b hair bg-bg2">
  <div class="page py-10 md:py-14">
    {#if crumbs.length}
      <nav aria-label="Breadcrumb" class="mb-4"><ol class="m-0 flex flex-wrap items-center gap-x-2 p-0 list-none mono-label">
        {#each crumbs as c, i}<li class="flex items-center gap-2"><a href={c.href} class="no-underline hover:text-text inline-flex min-h-[44px] items-center min-w-[44px]">{c.label}</a><span aria-hidden="true">/</span></li>{/each}
        <li aria-current="page" class="text-text2">{title}</li>
      </ol></nav>
    {/if}
    {#if eyebrow}<p class="mono-label m-0 mb-3">{eyebrow}</p>{/if}
    <h1 class="text-[clamp(2.2rem,5vw,3.8rem)]">{title}</h1>
    {#if lede}<p class="mt-4 max-w-3xl text-[1.1875rem] text-text2 leading-snug">{lede}</p>{/if}
    {@render children?.()}
  </div>
</header>
