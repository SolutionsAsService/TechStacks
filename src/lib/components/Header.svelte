<script lang="ts">
  import { Search, Menu, PanelLeft } from '@lucide/svelte';
  import { PRIMARY } from '$lib/design/sections';
  import { page } from '$app/state';
  let { onsearch, onmenu }: { onsearch: () => void; onmenu: () => void } = $props();
  const here = (href: string) => page.url.pathname === href || page.url.pathname.startsWith(href + '/');
</script>

<header class="sticky top-0 z-40 border-b hair bg-bg/92 backdrop-blur-sm">
  <div class="page flex h-14 items-center gap-3">
    <button type="button" class="btn !px-2.5" onclick={onmenu} aria-label="Open the explore menu"><Menu size={18} aria-hidden="true" class="lg:hidden" /><PanelLeft size={18} aria-hidden="true" class="hidden lg:block" /><span class="hidden sm:inline">Explore</span></button>
    <a href="/" class="flex items-center gap-2 no-underline min-h-[44px]" aria-label="StackAtlas, home">
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><g stroke="var(--color-accent)" stroke-width="2" fill="none"><path d="M7 22 16 8l9 14M7 22h18" /></g><g fill="var(--color-text)"><circle cx="7" cy="22" r="2.6" /><circle cx="16" cy="8" r="2.6" /><circle cx="25" cy="22" r="2.6" /></g></svg>
      <span class="font-semibold tracking-tight text-[1.05rem]">StackAtlas</span>
    </a>
    <nav aria-label="Primary" class="ml-3 hidden xl:flex items-center">
      {#each PRIMARY as p}
        <a href={p.href} class="px-3 min-h-[44px] inline-flex items-center text-[0.9375rem] no-underline {here(p.href) ? 'text-text' : 'text-text2'} hover:text-text" aria-current={here(p.href) ? 'page' : undefined}>{p.label}</a>
      {/each}
    </nav>
    <div class="ml-auto flex items-center gap-2">
      <button type="button" class="btn gap-3 !px-3" onclick={onsearch} aria-label="Search (Ctrl or Command K)">
        <Search size={16} aria-hidden="true" /><span class="hidden sm:inline text-text2">Search</span><kbd class="hidden md:inline text-[13px] text-muted border hair rounded px-1.5">⌘K</kbd>
      </button>
    </div>
  </div>
</header>
