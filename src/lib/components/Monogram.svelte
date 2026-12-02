<script lang="ts">
  // StackAtlas ships no trademarked logos: each technology gets a monogram in its category colour.
  import { colorOf } from '$lib/design/categories';
  import type { Category } from '$lib/data/registry';
  let { name, category, size = 40 }: { name: string; category: Category; size?: number } = $props();
  const letters = $derived(name.replace(/[^A-Za-z0-9+#]/g, ' ').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || name.slice(0, 2).toUpperCase());
</script>

<span class="inline-grid place-items-center shrink-0 font-mono font-semibold" aria-hidden="true" style="width:{size}px;height:{size}px;border:1.5px solid {colorOf(category)};color:{colorOf(category)};background:color-mix(in srgb, {colorOf(category)} 12%, var(--color-bg));font-size:{Math.round(size * 0.38)}px;border-radius:7px">{letters}</span>
