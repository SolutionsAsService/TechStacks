<script lang="ts">
  // The relationship neighbourhood of one technology as a plain SVG: every neighbour is a link; edge style says the kind and the strength.
  import { colorOf } from '$lib/design/categories';
  import type { Category } from '$lib/data/registry';
  type N = { slug: string; name: string; category: Category; type: string; out: boolean; requirement: string };
  let { center, name, category, neighbors }: { center: string; name: string; category: Category; neighbors: N[] } = $props();
  const uniq = $derived([...new Map(neighbors.map((n) => [n.slug, n])).values()].slice(0, 16));
  const W = 760, H = 430, cx = W / 2, cy = H / 2;
  const pts = $derived(uniq.map((n, i) => { const a = (i / Math.max(uniq.length, 1)) * Math.PI * 2 - Math.PI / 2; return { ...n, x: cx + Math.cos(a) * 285, y: cy + Math.sin(a) * 150 }; }));
  const dash = (r: string) => (r === 'required' ? '' : r === 'optional' ? '6 5' : r === 'common-combination' ? '2 5' : '1 4');
</script>

<svg viewBox="0 0 {W} {H}" class="block h-auto w-full" role="group" aria-label="Relationship graph of {name}: {uniq.length} connected technologies. Each name is a link.">
  {#each pts as n}
    <line x1={cx} y1={cy} x2={n.x} y2={n.y} stroke="var(--color-line)" stroke-width={n.requirement === 'required' ? 2.2 : 1.4} stroke-dasharray={dash(n.requirement)} />
    <text x={(cx + n.x) / 2} y={(cy + n.y) / 2 - 4} text-anchor="middle" font-size="11" fill="var(--color-muted)" font-family="var(--font-mono)">{n.type.replace(/_/g, ' ').toLowerCase()}{n.out ? ' →' : ' ←'}</text>
  {/each}
  <g><circle {cx} {cy} r="42" fill="var(--color-elev)" stroke={colorOf(category)} stroke-width="3" /><text x={cx} y={cy + 5} text-anchor="middle" font-size="14" font-weight="700" fill="var(--color-text)">{name.length > 12 ? name.slice(0, 11) + '…' : name}</text></g>
  {#each pts as n}
    <a href="/technologies/{n.slug}" aria-label="{n.name}, {n.type.replace(/_/g, ' ').toLowerCase()}">
      <rect x={n.x - 62} y={n.y - 20} width="124" height="40" rx="8" fill="var(--color-panel)" stroke={colorOf(n.category)} stroke-width="1.6" />
      <text x={n.x} y={n.y + 5} text-anchor="middle" font-size="13" font-weight="600" fill="var(--color-text)">{n.name.length > 15 ? n.name.slice(0, 14) + '…' : n.name}</text>
    </a>
  {/each}
</svg>
<p class="mono-label !text-[13px] !normal-case !tracking-normal mt-2 mb-0">Solid line: required · dashed: optional · dotted: common combination or convention · arrow shows the direction of the relationship from the left-hand technology.</p>
