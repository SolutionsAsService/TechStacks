<script lang="ts">
  import Monogram from './Monogram.svelte';
  import CategoryTag from './CategoryTag.svelte';
  import { colorOf } from '$lib/design/categories';
  import type { Category } from '$lib/data/registry';
  let { t }: { t: { slug: string; name: string; summary: string; category: Category; subcategory: string; first_release: string; status: string } } = $props();
</script>

<a href="/technologies/{t.slug}" class="tc group min-w-0 flex flex-col gap-3 panel rounded-lg p-4 no-underline text-text" style="--c: {colorOf(t.category)}">
  <span class="flex items-center gap-3"><Monogram name={t.name} category={t.category} size={38} /><span class="min-w-0"><span class="block font-semibold leading-tight truncate">{t.name}</span><span class="block text-[13px] text-muted truncate">{t.subcategory}</span></span></span>
  <span class="text-[0.9375rem] leading-snug text-text2 line-clamp-3">{t.summary}</span>
  <span class="mt-auto flex items-center justify-between gap-2"><CategoryTag category={t.category} /><span class="mono-label !text-[13px] !normal-case !tracking-normal">{t.first_release}</span></span>
</a>

<style>
  .tc { content-visibility: auto; contain-intrinsic-size: 190px; min-height: 44px; }
  @media (hover: hover) and (pointer: fine) { .tc:hover { border-color: var(--c); background: var(--color-elev); } }
</style>
