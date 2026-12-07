<script lang="ts">
  import { onMount } from 'svelte';
  import { Download, Maximize, Plus, Minimize2, Save, Trash2, Focus, Search as SearchIcon } from '@lucide/svelte';
  import Seo from '$lib/components/Seo.svelte';
  import GraphCanvas from '$lib/graphs/GraphCanvas.svelte';
  import CatIcon from '$lib/components/CatIcon.svelte';
  import CategoryTag from '$lib/components/CategoryTag.svelte';
  import { CATEGORIES, REL_TYPES, type Category, type RelType } from '$lib/data/registry';
  import { CAT, colorOf } from '$lib/design/categories';
  import { MODES, type GraphData, type Mode, type GNode } from '$lib/graphs/types';
  import { subgraph, expansion, directIndirect, DEPENDENCY_TYPES, index, other } from '$lib/graphs/query';
  import { EDGE_COLOR } from '$lib/graphs/colors';

  let graph = $state<GraphData | null>(null);
  let mode = $state<Mode>('ecosystem');
  let seeds = $state<string[]>([]);
  let depth = $state(2);
  let layout = $state('cose');
  let limit = $state(60);
  let cats = $state<Category[]>([...CATEGORIES]);
  let types = $state<RelType[]>([...REL_TYPES]);
  let extra = $state<string[]>([]);
  let selected = $state<string | null>(null);
  let view = $state<'graph' | 'list'>('graph');
  let q = $state('');
  let saved = $state<{ name: string; mode: Mode; seeds: string[]; depth: number; layout: string; cats: Category[]; types: RelType[]; extra: string[] }[]>([]);
  let api: { png: () => string; fit: () => void } | null = null;
  let status = $state('');

  const idx = $derived(graph ? index(graph) : null);
  const filters = $derived({ categories: cats, types, limit });
  const base = $derived(graph && seeds.length ? subgraph(graph, mode, seeds, depth, filters) : { nodes: [] as GNode[], edges: [], truncated: false });
  const shown = $derived.by(() => {
    if (!graph || !idx) return { nodes: base.nodes, edges: base.edges };
    const have = new Set(base.nodes.map((n) => n.slug));
    const add = extra.filter((s) => !have.has(s) && idx.nodes.has(s)).map((s) => idx.nodes.get(s)!);
    const nodes = [...base.nodes, ...add]; const ids = new Set(nodes.map((n) => n.slug));
    return { nodes, edges: graph.edges.filter((e) => ids.has(e.s) && ids.has(e.t) && types.includes(e.type) && (mode !== 'alternative' || e.type === 'ALTERNATIVE_TO') && (mode !== 'historical' || ['EXTENDS', 'INSPIRED_BY', 'COMPILES_TO', 'TRANSPILES_TO', 'IMPLEMENTS'].includes(e.type))) };
  });
  const di = $derived(graph && mode === 'dependency' && seeds[0] ? directIndirect(graph, seeds[0], depth, types.filter((t) => DEPENDENCY_TYPES.includes(t))) : { direct: new Set<string>(), indirect: new Set<string>() });
  const sel = $derived(selected && idx ? idx.nodes.get(selected) ?? null : null);
  const selEdges = $derived(sel && idx ? (idx.adj.get(sel.slug) ?? []).map((e) => ({ e, o: idx.nodes.get(other(e, sel.slug)) })) : []);
  const suggestions = $derived(q.trim().length > 0 && graph ? graph.nodes.filter((n) => n.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8) : []);

  onMount(async () => {
    try { saved = JSON.parse(localStorage.getItem('stackatlas-views') ?? '[]'); } catch { saved = []; }
    graph = (await (await fetch('/data/graph.json')).json()) as GraphData;
    const sp = new URLSearchParams(location.search);
    const focus = sp.get('focus'); const m = sp.get('mode') as Mode | null;
    if (m && MODES.some((x) => x.id === m)) mode = m;
    const start = focus && graph.nodes.some((n) => n.slug === focus) ? focus : graph.nodes.some((n) => n.slug === 'sveltekit') ? 'sveltekit' : [...graph.nodes].sort((a, b) => b.degree - a.degree)[0]?.slug;
    if (start) { seeds = [start]; selected = start; }
    if (mode === 'historical' || mode === 'knowledge') layout = mode === 'historical' ? 'preset' : 'cose';
  });
  $effect(() => { if (mode === 'stack' || mode === 'dependency') layout = layout === 'cose' || layout === 'preset' ? 'dagre' : layout; else if (mode === 'historical') layout = 'preset'; else if (layout === 'preset') layout = 'cose'; });

  function select(s: string | null) { selected = s; }
  function expand(s: string) { if (!graph) return; const vis = new Set(shown.nodes.map((n) => n.slug)); const more = expansion(graph, s, vis, filters); if (!more.length) { status = 'Nothing further to expand from this technology with the current filters.'; return; } extra = [...new Set([...extra, ...more])]; status = `Added ${more.length} connected technologies.`; }
  function collapse(s: string) { if (!graph) return; const keep = new Set(seeds); const nb = new Set((idx!.adj.get(s) ?? []).map((e) => other(e, s))); const before = extra.length; extra = extra.filter((x) => !nb.has(x) || keep.has(x)); status = `Collapsed ${before - extra.length} technologies around ${idx!.nodes.get(s)?.name}.`; }
  function isolate(s: string) { seeds = [s]; extra = []; selected = s; status = 'Showing only this technology and its neighbourhood.'; }
  function addSeed(s: string) { if (!seeds.includes(s)) seeds = [...seeds, s]; selected = s; q = ''; }
  function reset() { extra = []; status = ''; }
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  function save() { const name = prompt('Name this view', seeds.map((s) => idx?.nodes.get(s)?.name).join(' + ') + ' · ' + mode); if (!name) return; saved = [...saved, { name, mode, seeds: [...seeds], depth, layout, cats: [...cats], types: [...types], extra: [...extra] }]; localStorage.setItem('stackatlas-views', JSON.stringify(saved)); status = `Saved “${name}”.`; }
  function load(i: number) { const v = saved[i]; mode = v.mode; seeds = v.seeds; depth = v.depth; layout = v.layout; cats = v.cats; types = v.types; extra = v.extra; selected = v.seeds[0] ?? null; }
  function drop(i: number) { saved = saved.filter((_, j) => j !== i); localStorage.setItem('stackatlas-views', JSON.stringify(saved)); }
  function png() { if (!api) return; const a = document.createElement('a'); a.href = api.png(); a.download = 'stackatlas-map.png'; a.click(); }
  const TYPE_GROUPS: [string, RelType[]][] = [['Dependency', ['DEPENDS_ON', 'BUILT_WITH', 'RUNS_ON', 'COMPILES_TO', 'TRANSPILES_TO', 'BUNDLES_WITH']], ['Integration', ['INTEGRATES_WITH', 'COMMUNICATES_WITH', 'STORES_DATA_IN', 'DEPLOYS_TO', 'ORCHESTRATED_BY', 'MANAGED_BY']], ['Similarity and lineage', ['ALTERNATIVE_TO', 'EXTENDS', 'IMPLEMENTS', 'INSPIRED_BY', 'COMPATIBLE_WITH']]];
</script>

<Seo title="The connection map" description="An interactive map of how software technologies connect: typed relationships with evidence, progressive expansion, seven visualization modes and a list view for keyboard use." path="/map" />

<main class="page py-6">
  <div class="flex flex-wrap items-end justify-between gap-3 mb-4">
    <div><p class="mono-label m-0 mb-1">The connection map</p><h1 class="text-[clamp(1.8rem,4vw,2.8rem)]">How the technologies connect</h1></div>
    <p class="m-0 max-w-xl text-text2 text-[0.9375rem]">Every line is a typed, evidenced relationship. Pick a mode and a technology, then expand ring by ring; nothing is loaded until you ask.</p>
  </div>

  <div class="grid gap-4 xl:grid-cols-[19rem_minmax(0,1fr)_22rem]">
    <aside class="panel rounded-lg p-4 text-[0.9375rem] xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto" aria-label="Map controls">
      <label class="block mb-3"><span class="mono-label block mb-1">Mode</span>
        <select bind:value={mode} class="min-h-[44px] w-full rounded-md border hair bg-bg px-2 text-[1rem]">{#each MODES as m}<option value={m.id}>{m.label}</option>{/each}</select></label>
      <p class="mt-0 mb-4 text-text2 text-[0.875rem]">{MODES.find((m) => m.id === mode)?.blurb}</p>

      <div class="relative mb-3"><label class="block"><span class="mono-label block mb-1">Search and add</span>
        <span class="flex items-center gap-2 rounded-md border hair bg-bg px-2"><SearchIcon size={16} aria-hidden="true" class="text-muted" /><input bind:value={q} placeholder="Find a technology" class="min-h-[44px] w-full bg-transparent text-[1rem] outline-none placeholder:text-muted" /></span></label>
        {#if suggestions.length}<ul class="absolute z-20 mt-1 w-full m-0 p-1 list-none panel rounded-md shadow-xl">{#each suggestions as s}<li><button type="button" class="flex min-h-[44px] w-full items-center justify-between gap-2 rounded px-2 text-left hover:bg-elev cursor-pointer bg-transparent border-0 text-text text-[0.9375rem]" onclick={() => addSeed(s.slug)}>{s.name}<span style="color:{colorOf(s.category)}" class="text-[13px]">{CAT[s.category].short}</span></button></li>{/each}</ul>{/if}</div>
      <div class="flex flex-wrap gap-1.5 mb-4" aria-label="Seeds">{#each seeds as s}<span class="inline-flex items-center gap-1 rounded-full border hair pl-3 text-[0.875rem]">{idx?.nodes.get(s)?.name ?? s}<button type="button" class="min-h-[44px] min-w-[44px] bg-transparent border-0 text-text2 cursor-pointer" aria-label="Remove {s} from the map" onclick={() => (seeds = seeds.filter((x) => x !== s))}>×</button></span>{/each}</div>

      <div class="grid grid-cols-2 gap-3 mb-3">
        <label class="block"><span class="mono-label block mb-1">Depth {depth}</span><input type="range" min="1" max="3" bind:value={depth} class="w-full min-h-[44px] accent-[var(--color-accent)]" /></label>
        <label class="block"><span class="mono-label block mb-1">Node cap {limit}</span><input type="range" min="20" max="200" step="10" bind:value={limit} class="w-full min-h-[44px] accent-[var(--color-accent)]" /></label>
      </div>
      <label class="block mb-4"><span class="mono-label block mb-1">Layout</span>
        <select bind:value={layout} class="min-h-[44px] w-full rounded-md border hair bg-bg px-2 text-[1rem]" disabled={mode === 'historical'}>
          <option value="cose">Force (cose)</option><option value="dagre">Layered (dagre)</option><option value="concentric">Concentric by connections</option><option value="breadthfirst">Breadth-first from selection</option><option value="circle">Circle</option>{#if mode === 'historical'}<option value="preset">Timeline (by first release)</option>{/if}
        </select></label>

      <p class="mono-label m-0 mb-1">Categories</p>
      <div class="flex flex-wrap gap-1.5 mb-4" role="group" aria-label="Filter by category">
        {#each CATEGORIES as c}<button type="button" class="btn !min-h-[44px] !px-2.5 gap-1.5 !text-[0.875rem]" aria-pressed={cats.includes(c)} style="border-color:{cats.includes(c) ? colorOf(c) : ''}; color:{cats.includes(c) ? colorOf(c) : 'var(--color-muted)'}" onclick={() => (cats = toggle(cats, c))}><CatIcon category={c} size={14} />{CAT[c].short}</button>{/each}
      </div>
      <p class="mono-label m-0 mb-1">Relationship types</p>
      {#each TYPE_GROUPS as [g, list]}
        <div class="mb-2"><p class="m-0 text-[13px] text-muted">{g}</p><div class="flex flex-wrap gap-1.5" role="group" aria-label="{g} relationship types">{#each list as t}<button type="button" class="btn !min-h-[44px] !px-2.5 !text-[13px]" aria-pressed={types.includes(t)} style="border-color:{types.includes(t) ? EDGE_COLOR[t] : ''}" onclick={() => (types = toggle(types, t))}>{t.replace(/_/g, ' ').toLowerCase()}</button>{/each}</div></div>
      {/each}
      <p class="mt-3 mb-1 text-[0.9375rem] text-muted">Line style = strength: solid required, dashed optional, dotted common combination or convention.</p>
      <div class="flex flex-wrap gap-2 mt-4">
        <button type="button" class="btn" onclick={save}><Save size={16} aria-hidden="true" />Save view</button>
        <button type="button" class="btn" onclick={png}><Download size={16} aria-hidden="true" />PNG</button>
      </div>
      {#if saved.length}<p class="mono-label mt-4 mb-1">Saved views</p><ul class="m-0 p-0 list-none">{#each saved as v, i}<li class="flex items-center justify-between gap-1"><button type="button" class="min-h-[44px] text-left bg-transparent border-0 text-accent cursor-pointer text-[0.9375rem]" onclick={() => load(i)}>{v.name}</button><button type="button" class="min-h-[44px] min-w-[44px] bg-transparent border-0 text-text2 cursor-pointer" aria-label="Delete view {v.name}" onclick={() => drop(i)}><Trash2 size={16} aria-hidden="true" /></button></li>{/each}</ul>{/if}
    </aside>

    <section aria-label="Graph" class="min-w-0">
      <div class="mb-2 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="View" class="flex"><button role="tab" type="button" class="btn rounded-r-none" aria-selected={view === 'graph'} class:!border-accent={view === 'graph'} onclick={() => (view = 'graph')}>Graph</button><button role="tab" type="button" class="btn rounded-l-none" aria-selected={view === 'list'} class:!border-accent={view === 'list'} onclick={() => (view = 'list')}>List</button></div>
        <button type="button" class="btn" onclick={() => api?.fit()}><Maximize size={16} aria-hidden="true" />Fit</button>
        <button type="button" class="btn" onclick={reset} disabled={!extra.length}><Minimize2 size={16} aria-hidden="true" />Reset expansion</button>
        <p class="m-0 ml-auto text-[0.9375rem] text-text2" role="status">{shown.nodes.length} technologies · {shown.edges.length} relationships{base.truncated ? ' · capped' : ''}{status ? ' · ' + status : ''}</p>
      </div>
      {#if view === 'graph'}
        <div class="panel relative h-[min(72vh,46rem)] min-h-[26rem] overflow-hidden rounded-lg">
          {#if graph && shown.nodes.length}
            <GraphCanvas nodes={shown.nodes} edges={shown.edges} {layout} {selected} direct={di.direct} indirect={di.indirect} historical={mode === 'historical'} onselect={select} onexpand={expand} onready={(a) => (api = a)} />
          {:else}<p class="m-0 grid h-full place-items-center p-6 text-text2">{graph ? 'Choose a technology to start.' : 'Loading the technology graph…'}</p>{/if}
        </div>
      {:else}
        <div class="panel overflow-x-auto rounded-lg">
          <table class="w-full text-left text-[0.9375rem]"><caption class="sr-only">Technologies currently on the map and how they connect</caption>
            <thead><tr class="border-b hair"><th class="p-3 mono-label">Technology</th><th class="p-3 mono-label">Category</th><th class="p-3 mono-label">Connected to</th><th class="p-3"></th></tr></thead>
            <tbody>{#each shown.nodes as n (n.slug)}
              <tr class="border-b hair align-top"><td class="p-3"><button type="button" class="min-h-[44px] min-w-[44px] bg-transparent border-0 text-accent cursor-pointer text-left text-[1rem] font-semibold" onclick={() => select(n.slug)}>{n.name}</button></td><td class="p-3"><CategoryTag category={n.category} /></td>
                <td class="p-3 text-text2">{shown.edges.filter((e) => e.s === n.slug || e.t === n.slug).map((e) => `${e.s === n.slug ? '' : '← '}${e.type.replace(/_/g, ' ').toLowerCase()} ${idx?.nodes.get(e.s === n.slug ? e.t : e.s)?.name}`).join('; ') || 'no visible relationships'}</td>
                <td class="p-3"><button type="button" class="btn" onclick={() => expand(n.slug)}><Plus size={14} aria-hidden="true" />Expand</button></td></tr>
            {/each}</tbody></table>
        </div>
      {/if}
      <p class="mt-3 mb-0 text-[0.9375rem] text-muted">Edge colours: {#each [['DEPENDS_ON', 'dependency'], ['COMPILES_TO', 'compilation'], ['ALTERNATIVE_TO', 'alternative'], ['DEPLOYS_TO', 'deployment'], ['STORES_DATA_IN', 'storage'], ['EXTENDS', 'lineage'], ['INTEGRATES_WITH', 'integration']] as [t, l]}<span class="mr-3 inline-block"><span aria-hidden="true" style="color:{EDGE_COLOR[t]}">━</span> {l}</span>{/each}</p>
    </section>

    <aside class="panel rounded-lg p-4 text-[0.9375rem] xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto" aria-label="Selected technology" aria-live="polite">
      {#if sel}
        <p class="m-0 mb-1"><CategoryTag category={sel.category} /></p>
        <h2 class="text-2xl m-0">{sel.name}</h2>
        <p class="mt-1 mb-3 mono-label !normal-case !tracking-normal text-[13px]">{sel.subcategory} · first release {sel.first_release}</p>
        <p class="mt-0 mb-4 text-text2">{sel.summary}</p>
        <div class="grid gap-2 mb-4">
          <a href="/technologies/{sel.slug}" class="btn btn-primary">Open the encyclopedia entry</a>
          <button type="button" class="btn" onclick={() => expand(sel.slug)}><Plus size={16} aria-hidden="true" />Expand connections</button>
          <button type="button" class="btn" onclick={() => collapse(sel.slug)}><Minimize2 size={16} aria-hidden="true" />Collapse its additions</button>
          <button type="button" class="btn" onclick={() => isolate(sel.slug)}><Focus size={16} aria-hidden="true" />Isolate this ecosystem</button>
        </div>
        <p class="mono-label m-0 mb-1">Relationships ({selEdges.length})</p>
        <ul class="m-0 p-0 list-none grid gap-2">
          {#each selEdges as { e, o }}
            <li class="rounded-md border hair p-2.5">
              <p class="m-0 flex flex-wrap items-baseline gap-x-2"><span style="color:{EDGE_COLOR[e.type]}" class="text-[13px] font-mono">{e.s === sel.slug ? '→' : '←'} {e.type.replace(/_/g, ' ').toLowerCase()}</span><button type="button" class="min-h-[44px] min-w-[44px] bg-transparent border-0 p-0 font-semibold text-text cursor-pointer text-[0.9375rem]" onclick={() => o && select(o.slug)}>{o?.name}</button></p>
              <p class="m-0 text-[0.875rem] text-text2">{e.desc} <span class="text-muted">({e.req}, {e.conf})</span> <a href={e.ev} rel="noopener" class="text-accent tap">Evidence</a></p>
            </li>
          {/each}
        </ul>
      {:else}
        <h2 class="text-xl m-0">Nothing selected</h2><p class="mt-2 text-text2">Select a technology on the graph or in the list to read what it is and how it connects, with the evidence for each edge.</p>
      {/if}
    </aside>
  </div>
</main>
