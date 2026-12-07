<script lang="ts">
  // on a phone the drag-and-zoom charts are hidden (their marks are scaled below a tap size) and the lists below them open by default
  let narrow = $state(false);
  $effect(() => { const m = matchMedia('(max-width: 767px)'); const f = () => (narrow = m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); });
  import { scaleLinear } from 'd3-scale';
  import { onMount } from 'svelte';
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  let { data } = $props();
  const H = $derived(data.h);
  const W = 1500, LANES = 8, laneH = 44, top = 70, mH = top + (LANES + 1) * laneH + 40;
  const y0 = $derived(Math.min(...H.periods.map((p) => p.start), ...H.milestones.map((m) => m.year)));
  const y1 = $derived(Math.max(...H.periods.map((p) => p.end), ...H.milestones.map((m) => m.year)));
  const x = $derived(scaleLinear().domain([y0, y1]).range([20, W - 20]));
  const ticks = $derived(Array.from({ length: Math.floor((y1 - Math.ceil(y0 / 10) * 10) / 10) + 1 }, (_, i) => Math.ceil(y0 / 10) * 10 + i * 10));
  let kinds = $state<string[]>(['invention', 'release', 'standard', 'event']);
  let selected = $state<string | null>(null);
  let k = $state(1), tx = $state(0);
  let lane = $derived.by(() => {
    const ends: number[] = Array(LANES).fill(-1e9); const out = new Map<string, number>();
    for (const m of [...H.milestones].sort((a, b) => a.year - b.year)) { const px = x(m.year); let l = ends.findIndex((e) => px - e > 196); if (l < 0) { l = LANES; } else ends[l] = px; out.set(m.id, l); }
    return out;
  });
  const shown = $derived(H.milestones.filter((m) => kinds.includes(m.kind)));
  const sel = $derived(H.milestones.find((m) => m.id === selected) ?? null);
  const KIND_COLOR: Record<string, string> = { invention: '#67b5ff', release: '#7fe3a8', standard: '#fea633', event: '#e6abee' };
  const DOMAINS = [['linux', 'Linux and Unix'], ['languages', 'Programming languages'], ['web', 'The web'], ['databases', 'Databases'], ['containers', 'Containers']] as const;
  let dom = $state<(typeof DOMAINS)[number][0]>('linux');
  const lin = $derived(data.lineage[dom] as any);
  let hot = $state<string | null>(null);
  let host = $state<SVGSVGElement>();
  onMount(async () => {
    const [{ zoom }, { select }, { zoomIdentity }] = await Promise.all([import('d3-zoom'), import('d3-selection'), import('d3-zoom'), import('d3-transition')]);
    const z = zoom<SVGSVGElement, unknown>().scaleExtent([1, 8]).translateExtent([[0, 0], [W, mH]]).extent([[0, 0], [W, mH]]).on('zoom', (e) => { k = e.transform.k; tx = e.transform.x; });
    if (!host) return;
    select(host).call(z);
    (host as any).__z = { z, select, zoomIdentity };
  });
  function step(d: number) { const h = host as any; if (!h.__z) return; const { z, select } = h.__z; select(host).transition().duration(200).call(z.scaleBy, d); }
  function pan(d: number) { const h = host as any; if (!h.__z) return; const { z, select } = h.__z; select(host).transition().duration(200).call(z.translateBy, d, 0); }
  const dash = (kind: string) => (kind === 'direct-influence' ? '' : kind === 'fork-or-derivative' ? '8 4' : '2 5');
</script>

<Seo title="Historical atlas" description="An interactive timeline of computing from early machines to AI infrastructure, with the lineage of Linux distributions, languages, web technologies, databases and containers; direct influence is kept separate from conceptual similarity." path="/history" />
<PageHead eyebrow="{H.milestones.length} milestones · {H.periods.length} periods" title="Historical atlas" lede="How the ecosystem developed. Each milestone cites a source; lineage edges say whether one technology directly influenced another or merely resembles it." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-10 grid grid-cols-[minmax(0,1fr)] gap-14">
  {#if H.milestones.length}
  <section aria-labelledby="tl">
    <div class="mb-4 flex flex-wrap items-end justify-between gap-3"><h2 id="tl" class="text-3xl">Timeline</h2>
      <div class="hidden md:flex flex-wrap items-center gap-2" role="group" aria-label="Timeline controls">
        {#each Object.keys(KIND_COLOR) as kd}<button type="button" class="btn !text-[0.9375rem]" aria-pressed={kinds.includes(kd)} style="border-color: {kinds.includes(kd) ? KIND_COLOR[kd] : ''}" onclick={() => (kinds = kinds.includes(kd) ? kinds.filter((x) => x !== kd) : [...kinds, kd])}>{kd}</button>{/each}
        <button type="button" class="btn" onclick={() => step(1.5)} aria-label="Zoom in">+</button><button type="button" class="btn" onclick={() => step(1 / 1.5)} aria-label="Zoom out">−</button><button type="button" class="btn" onclick={() => pan(80)} aria-label="Pan earlier">←</button><button type="button" class="btn" onclick={() => pan(-80)} aria-label="Pan later">→</button>
      </div></div>
    <div class="panel overflow-hidden rounded-lg hidden md:block">
      <svg bind:this={host} viewBox="0 0 {W} {mH}" class="block h-auto w-full touch-pan-y" role="group" aria-label="Timeline of {H.milestones.length} milestones from {y0} to {y1}. Drag to pan, scroll to zoom, or use the buttons. The list below has the same milestones.">
        <g transform="translate({tx} 0) scale({k} 1)">
          {#each ticks as t}<line x1={x(t)} y1={mH - 30} x2={x(t)} y2={mH - 22} stroke="var(--color-text2)" stroke-width={1.5 / k} /><text x={x(t)} y={mH - 8} text-anchor="middle" font-size={13 / k} fill="var(--color-text2)" font-family="var(--font-mono)">{t}</text>{/each}
          {#each H.periods as p, i}
            <rect x={x(p.start)} y="0" width={Math.max(2, x(p.end) - x(p.start))} height={mH} fill={i % 2 ? 'var(--color-bg2)' : 'var(--color-panel)'} opacity="0.7" />
            <text x={x(p.start) + 6 / k} y={[18, 36, 54][i % 3]} font-size={13 / k} font-weight="600" fill="var(--color-text2)" transform="scale({1}, 1)" style="transform-box: fill-box">{p.label}</text>
          {/each}
          {#each shown as m (m.id)}
            {@const lx = x(m.year)} {@const ly = top + (lane.get(m.id) ?? 0) * laneH}
            <g role="button" tabindex="0" aria-label="{m.year}: {m.title}" aria-pressed={selected === m.id} class="cursor-pointer" onclick={() => (selected = selected === m.id ? null : m.id)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selected = selected === m.id ? null : m.id; } }}>
              <line x1={lx} y1="34" x2={lx} y2={ly} stroke={KIND_COLOR[m.kind]} stroke-width={1 / k} opacity="0.5" />
              <circle cx={lx} cy={ly} r={(selected === m.id ? 7 : 5) / Math.sqrt(k)} fill={KIND_COLOR[m.kind]} stroke="var(--color-bg)" stroke-width={2 / k} />
              {#if (lane.get(m.id) ?? 0) < LANES || selected === m.id}<text x={lx + 9 / k} y={ly - 1} font-size={13 / k} fill="var(--color-text)" font-weight="600">{m.title.length > 28 ? m.title.slice(0, 27) + '…' : m.title}</text>
              <text x={lx + 9 / k} y={ly + 14 / k} font-size={12 / k} fill="var(--color-muted)" font-family="var(--font-mono)">{m.year}</text>{/if}
            </g>
          {/each}
        </g>
      </svg>
    </div>
    <div class="mt-4 panel rounded-lg p-5 hidden md:block" aria-live="polite">
      {#if sel}<p class="mono-label m-0 mb-1">{sel.year} · {sel.kind}</p><h3 class="text-xl m-0">{sel.title}</h3><p class="mt-2 mb-3 max-w-3xl leading-relaxed text-text2">{sel.summary}</p><p class="m-0 flex flex-wrap items-center gap-4 text-[0.9375rem]"><a href={sel.source.url} rel="noopener" class="text-accent">{sel.source.title}</a>{#if sel.technology && data.linked.includes(sel.technology)}<a href="/technologies/{sel.technology}" class="btn">Open {data.names[sel.technology]} →</a>{/if}</p>
      {:else}<p class="m-0 text-text2">Select a milestone on the timeline to read what happened and where the claim comes from.</p>{/if}
    </div>
    <details class="mt-4" open={narrow}><summary class="cursor-pointer min-h-[44px] inline-flex items-center text-accent">Milestones as a list</summary>
      <ol class="mt-3 grid gap-2 pl-0 list-none">{#each [...H.milestones].sort((a, b) => a.year - b.year) as m}<li class="panel rounded-lg p-3"><span class="font-mono text-text2 mr-2">{m.year}</span><strong>{m.title}</strong> <span class="text-text2">{m.summary}</span> <a href={m.source.url} rel="noopener" class="text-accent">Source</a></li>{/each}</ol></details>
  </section>

  <section aria-labelledby="ln">
    <h2 id="ln" class="text-3xl mb-2">Lineage</h2>
    <p class="mt-0 mb-5 max-w-3xl text-text2">Solid lines are direct historical influence; dashed lines are forks or derivatives; dotted lines are conceptual similarity only, which is not the same thing as descent.</p>
    <div role="tablist" aria-label="Lineage domain" class="mb-4 flex flex-wrap gap-2">{#each DOMAINS as [id, label]}{#if data.lineage[id]}<button role="tab" type="button" class="btn" aria-selected={dom === id} class:!border-accent={dom === id} onclick={() => { dom = id; hot = null; }}>{label}</button>{/if}{/each}</div>
    {#if lin}
      <div class="panel overflow-x-auto rounded-lg p-2 hidden md:block">
        <svg viewBox="0 0 {lin.w} {lin.h}" width={lin.w} class="block max-w-none lg:max-w-full h-auto" role="group" aria-label="Lineage of {DOMAINS.find((d) => d[0] === dom)?.[1]}: {lin.nodes.length} items, {lin.edges.length} relationships. The list below has the same content.">
          <defs><marker id="la" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--color-text2)" /></marker></defs>
          {#each lin.edges as e}<path d={e.points.map((p: number[], i: number) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} fill="none" stroke={hot && (e.from === hot || e.to === hot) ? 'var(--color-accent)' : 'var(--color-line)'} stroke-width={hot && (e.from === hot || e.to === hot) ? 2.2 : 1.5} stroke-dasharray={dash(e.kind)} marker-end="url(#la)" opacity={hot && !(e.from === hot || e.to === hot) ? 0.25 : 1} />{/each}
          {#each lin.nodes as n}<g tabindex="0" role="button" aria-label={n.id} aria-pressed={hot === n.id} class="cursor-pointer" onclick={() => (hot = hot === n.id ? null : n.id)} onkeydown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hot = hot === n.id ? null : n.id; } }}><rect x={n.x} y={n.y} width={n.w} height={n.h} rx="6" fill="var(--color-panel)" stroke={hot === n.id ? 'var(--color-accent)' : 'var(--color-line)'} stroke-width="1.6" /><text x={n.x + n.w / 2} y={n.y + n.h / 2 + 5} text-anchor="middle" font-size="13" font-weight="600" fill="var(--color-text)">{n.id}</text></g>{/each}
        </svg>
      </div>
      <details class="mt-4" open={narrow}><summary class="cursor-pointer min-h-[44px] inline-flex items-center text-accent">Lineage as a list, with evidence</summary>
        <ul class="mt-3 grid gap-2 pl-0 list-none">{#each lin.edges as e}<li class="panel rounded-lg p-3 text-[0.9375rem]"><strong>{e.from}</strong> → <strong>{e.to}</strong> <span class="mono-label !text-[13px]">{e.kind.replace(/-/g, ' ')}</span><br /><span class="text-text2">{e.note}</span> <a href={e.evidence} rel="noopener" class="text-accent">Evidence</a></li>{/each}</ul></details>
    {/if}
  </section>
  {:else}<p class="text-text2">The historical atlas is being added.</p>{/if}
</main>
