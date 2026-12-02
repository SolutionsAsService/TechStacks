<script lang="ts">
  // An interactive architecture diagram: the ELK layout is computed at build time, so the SVG renders complete without JavaScript;
  // clicking (or pressing Enter on) a component opens its details. Edges are drawn as orthogonal routes with arrowheads.
  import { colorOf } from '$lib/design/categories';
  import type { Category } from '$lib/data/registry';
  type Node = { id: string; label: string; kind?: string; purpose?: string; responsibilities?: string[]; communication?: string; data_flow?: string; depends_on?: string[]; failure_modes?: string[]; technologies: string[] };
  type Laid = { w: number; h: number; nodes: { id: string; x: number; y: number; w: number; h: number }[]; edges: { id: string; from: string; to: string; label: string; points: [number, number][] }[] };
  let { layout, nodes, techNames, techCats, title, selected = $bindable(null) }: { layout: Laid; nodes: Node[]; techNames: Record<string, string>; techCats: Record<string, Category>; title: string; selected?: string | null } = $props();
  const byId = $derived(new Map(nodes.map((n) => [n.id, n])));
  const pos = $derived(new Map(layout.nodes.map((n) => [n.id, n])));
  const sel = $derived(selected ? byId.get(selected) ?? null : null);
  const stroke = (n: Node) => { const c = n.technologies.map((t) => techCats[t]).find(Boolean); return c ? colorOf(c) : 'var(--color-accent)'; };
  const linked = $derived(new Set(selected ? layout.edges.filter((e) => e.from === selected || e.to === selected).flatMap((e) => [e.from, e.to]) : []));
  const d = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const mid = (pts: [number, number][]) => pts[Math.floor(pts.length / 2)] ?? [0, 0];
  const wrap = (s: string, n = 22) => { const out: string[] = []; let cur = ''; for (const w of s.split(' ')) { if ((cur + ' ' + w).trim().length > n) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) out.push(cur); return out.slice(0, 3); };
  const uid = $props.id();
</script>

<div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
  <div class="panel overflow-x-auto rounded-lg p-2">
    <svg viewBox="0 0 {layout.w} {layout.h}" width={layout.w} class="block max-w-none lg:max-w-full h-auto" role="group" aria-label="{title}: a diagram of {nodes.length} components. Select a component for details.">
      <defs><marker id="arr-{uid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="var(--color-text2)" /></marker></defs>
      {#each layout.edges as e (e.id)}
        {@const hot = selected && (e.from === selected || e.to === selected)}
        <path d={d(e.points)} fill="none" stroke={hot ? 'var(--color-accent)' : 'var(--color-line)'} stroke-width={hot ? 2 : 1.4} marker-end="url(#arr-{uid})" opacity={selected && !hot ? 0.35 : 1} />
        {#if e.label && e.points.length}<text x={mid(e.points)[0] + 4} y={mid(e.points)[1] - 5} font-size="12" fill="var(--color-muted)" font-family="var(--font-mono)">{e.label.length > 22 ? e.label.slice(0, 21) + '…' : e.label}</text>{/if}
      {/each}
      {#each nodes as n (n.id)}
        {@const p = pos.get(n.id)}
        {#if p}
          <g transform="translate({p.x} {p.y})" role="button" tabindex="0" aria-pressed={selected === n.id} aria-label="{n.label}: {n.kind ?? 'component'}" class="cursor-pointer" onclick={() => (selected = selected === n.id ? null : n.id)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selected = selected === n.id ? null : n.id; } }} opacity={selected && selected !== n.id && !linked.has(n.id) ? 0.45 : 1}>
            <rect width={p.w} height={p.h} rx="6" fill={selected === n.id ? 'var(--color-elev)' : 'var(--color-panel)'} stroke={stroke(n)} stroke-width={selected === n.id ? 2.6 : 1.5} />
            {#each wrap(n.label) as line, i}<text x={p.w / 2} y={p.h / 2 + (i - (wrap(n.label).length - 1) / 2) * 15 + (n.kind ? -2 : 4)} text-anchor="middle" font-size="14" font-weight="600" fill="var(--color-text)">{line}</text>{/each}
            {#if n.kind}<text x={p.w / 2} y={p.h - 7} text-anchor="middle" font-size="12" fill="var(--color-muted)" font-family="var(--font-mono)">{n.kind.length > 24 ? n.kind.slice(0, 23) + '…' : n.kind}</text>{/if}
          </g>
        {/if}
      {/each}
    </svg>
  </div>
  <aside class="panel rounded-lg p-5 text-[0.9375rem]" aria-live="polite" aria-label="Component details">
    {#if sel}
      <h3 class="text-xl m-0">{sel.label}</h3>
      {#if sel.kind}<p class="mono-label mt-1 mb-3">{sel.kind}</p>{/if}
      {#if sel.purpose}<p class="m-0 mb-3 text-text">{sel.purpose}</p>{/if}
      {#if sel.responsibilities?.length}<p class="mono-label m-0 mb-1">Responsibilities</p><ul class="m-0 mb-3 pl-5 text-text2">{#each sel.responsibilities as r}<li>{r}</li>{/each}</ul>{/if}
      {#if sel.communication}<p class="mono-label m-0 mb-1">Communication</p><p class="m-0 mb-3 text-text2">{sel.communication}</p>{/if}
      {#if sel.data_flow}<p class="mono-label m-0 mb-1">Data flow</p><p class="m-0 mb-3 text-text2">{sel.data_flow}</p>{/if}
      {#if sel.depends_on?.length}<p class="mono-label m-0 mb-1">Depends on</p><p class="m-0 mb-3 text-text2">{sel.depends_on.map((x) => byId.get(x)?.label ?? x).join(', ')}</p>{/if}
      {#if sel.failure_modes?.length}<p class="mono-label m-0 mb-1">Failure modes</p><ul class="m-0 mb-3 pl-5 text-text2">{#each sel.failure_modes as f}<li>{f}</li>{/each}</ul>{/if}
      {#if sel.technologies.length}<p class="mono-label m-0 mb-1">Technologies</p><p class="m-0 flex flex-wrap gap-2">{#each sel.technologies as t}<a href="/technologies/{t}" class="btn !min-h-[44px] !px-3 !text-[0.9375rem]" style="border-color: {techCats[t] ? colorOf(techCats[t]) : ''}">{techNames[t] ?? t}</a>{/each}</p>{/if}
    {:else}
      <h3 class="text-xl m-0">Select a component</h3>
      <p class="mt-2 text-text2">Choose any box in the diagram to read its purpose, responsibilities, how it communicates, how it fails and which technologies implement it. Use Tab and Enter on a keyboard.</p>
      <ul class="m-0 mt-4 pl-0 list-none text-text2">
        {#each nodes as n}<li><button type="button" class="min-h-[44px] w-full text-left bg-transparent border-0 text-text2 hover:text-text cursor-pointer text-[0.9375rem]" onclick={() => (selected = n.id)}>{n.label}{#if n.kind}<span class="text-muted"> · {n.kind}</span>{/if}</button></li>{/each}
      </ul>
    {/if}
  </aside>
</div>
