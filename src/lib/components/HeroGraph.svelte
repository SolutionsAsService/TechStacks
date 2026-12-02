<script lang="ts">
  // The landing figure: the most connected technologies of each category, clustered, with their real relationships.
  // Positions are fixed at build time (scripts/build-data.ts), so the figure is complete in server-rendered HTML; hovering or focusing a node names it.
  import { CAT, colorOf } from '$lib/design/categories';
  import type { Category } from '$lib/data/registry';
  type H = { w: number; h: number; centers: { category: string; x: number; y: number; r: number; count: number }[]; nodes: { slug: string; name: string; category: string; x: number; y: number }[]; edges: { s: string; t: string; type: string }[] };
  let { hero, perCat }: { hero: H; perCat: Record<string, number> } = $props();
  const byslug = $derived(new Map(hero.nodes.map((n) => [n.slug, n])));
  let active = $state<string | null>(null);
  const hot = $derived(new Set(active ? hero.edges.filter((e) => e.s === active || e.t === active).flatMap((e) => [e.s, e.t]) : []));
</script>

<svg viewBox="0 0 {hero.w} {hero.h + 34}" class="block h-auto w-full" role="group" aria-label="A map of {hero.nodes.length} technologies in {hero.centers.length} categories. Each name is a link to its entry." onpointerleave={() => (active = null)}>
  {#each hero.centers as c}
    <g aria-hidden="true"><circle cx={c.x} cy={c.y} r={c.r} fill={colorOf(c.category as Category)} opacity="0.055" /></g>
  {/each}
  {#each hero.edges as e, i}
    {@const a = byslug.get(e.s)} {@const b = byslug.get(e.t)}
    {#if a && b}<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={active && (e.s === active || e.t === active) ? 'var(--color-accent)' : 'var(--color-line)'} stroke-width={active && (e.s === active || e.t === active) ? 1.8 : 1} opacity={active && !(e.s === active || e.t === active) ? 0.25 : 0.9} class="edge" style="animation-delay: {(i % 9) * 0.35}s" />{/if}
  {/each}
  {#each hero.nodes as n}
    {@const dim = active && active !== n.slug && !hot.has(n.slug)}
    <circle cx={n.x} cy={n.y} r={active === n.slug ? 11 : 8} fill="var(--color-bg)" stroke={colorOf(n.category as Category)} stroke-width="2.6" opacity={dim ? 0.4 : 1} aria-hidden="true" />
    <!-- the link is only the hit area and the hover label; on a phone the SVG is scaled below a tap size, so the link is hidden there (.node-link) and the chips and doors below carry the navigation -->
    <a class="node-link" href="/technologies/{n.slug}" aria-label="{n.name}, {CAT[n.category as Category].short}" onpointerenter={() => (active = n.slug)} onfocus={() => (active = n.slug)} onblur={() => (active = null)}>
      <circle cx={n.x} cy={n.y} r="26" fill="transparent" />
      {#if active === n.slug || hot.has(n.slug)}<text x={n.x} y={n.y - 15} text-anchor="middle" font-size="14" font-weight="600" fill="var(--color-text)" paint-order="stroke" stroke="var(--color-bg)" stroke-width="4">{n.name}</text>{/if}
    </a>
  {/each}
  {#each hero.centers as c}
    <text x={c.x} y={c.y + c.r + 14} text-anchor="middle" font-size="14" font-weight="600" fill={colorOf(c.category as Category)} paint-order="stroke" stroke="var(--color-bg)" stroke-width="4" class="cat-label static-label" aria-hidden="true">{CAT[c.category as Category].short} · {perCat[c.category]}</text>
    <a class="node-link" href="/technologies?category={c.category}" aria-label="{CAT[c.category as Category].label}: {perCat[c.category]} technologies">
      <rect x={c.x - 60} y={c.y + c.r - 4} width="120" height="26" fill="transparent" />
    </a>
  {/each}
</svg>
<p class="mt-2 mb-0 text-[0.9375rem] text-muted">Illustration: {hero.nodes.length} of {Object.values(perCat).reduce((a, b) => a + b, 0)} technologies (the five most connected per category). Circle area is proportional to the category count; the chips below give the full counts.</p>

<style>
  @media (max-width: 767px) { .node-link { display: none; } }
  .edge { stroke-dasharray: 3 7; animation: flow 9s linear infinite; }
  @keyframes flow { to { stroke-dashoffset: -80; } }
</style>
