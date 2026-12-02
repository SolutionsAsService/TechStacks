<script lang="ts">
  import { SECTIONS } from '$lib/data/registry';
  import { SECTION } from '$lib/design/sections';
</script>

<footer class="mt-24 border-t hair bg-bg2">
  <div class="page grid gap-10 py-12 md:grid-cols-[1.2fr_2fr]">
    <div>
      <p class="font-semibold text-lg m-0">StackAtlas</p>
      <p class="mt-2 max-w-sm text-text2">A curated reference to software technologies and their recorded relationships. Its scope, and what it leaves out, are on <a href="/about" class="text-accent underline underline-offset-4">the About page</a>.</p>
      <p class="mt-4 max-w-md text-[0.9375rem] text-text2">An educational reference, written by AI agents from fetched sources (<a href="/about" class="text-accent">how, and what it leaves out</a>). Every relationship states how it is evidenced; an optional link is always labelled optional; version-sensitive facts carry the date they were read.</p>
    </div>
    <nav aria-label="Sections" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6">
      {#each SECTIONS as s}<a href="/{s}" class="flex min-h-[44px] items-center no-underline text-text2 hover:text-text">{SECTION[s].label}</a>{/each}
      <a href="/infrastructure" class="flex min-h-[44px] items-center no-underline text-text2 hover:text-text">Infrastructure explorer</a>
      <a href="/history" class="flex min-h-[44px] items-center no-underline text-text2 hover:text-text">Historical atlas</a>
      <a href="/glossary" class="flex min-h-[44px] items-center no-underline text-text2 hover:text-text">Glossary</a>
    </nav>
  </div>
</footer>
