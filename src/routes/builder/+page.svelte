<script lang="ts">
  import { onMount } from 'svelte';
  import { Download, Image, Link2, Copy, Save, Trash2, Wand2, Plus, X, GitCompare, Workflow } from '@lucide/svelte';
  import Seo from '$lib/components/Seo.svelte';
  import { LAYERS, layersOf } from '$lib/architecture/layers';
  import { validate, connections, recommend, laneLayout, exportSvg, encode, decode, compare, withItem, withoutItem, replaceItem, has, PRESETS, NODE_W, NODE_H, type Project } from '$lib/architecture/engine';
  import type { GraphData } from '$lib/graphs/types';
  import { HEX } from '$lib/graphs/colors';
  import { CAT } from '$lib/design/categories';

  let graph = $state<GraphData | null>(null);
  let project = $state<Project>({ name: 'My architecture', items: [], links: [] });
  let selected = $state<string | null>(null);
  let connectFrom = $state<string | null>(null);
  let q = $state('');
  let saved = $state<Project[]>([]);
  let cmpWith = $state<number>(-1);
  let msg = $state('');
  let stacksIdx: Record<string, { name: string; slugs: string[] }> = {};
  let svgEl = $state<SVGSVGElement>();
  let drag = $state<{ slug: string; dx: number; dy: number } | null>(null);

  const names = $derived(new Map(graph?.nodes.map((n) => [n.slug, n]) ?? []));
  const lay = $derived(laneLayout(project));
  const pos = $derived.by(() => { const m = new Map(lay.pos); for (const it of project.items) if (it.x !== undefined && it.y !== undefined) m.set(it.slug, { x: it.x, y: it.y }); return m; });
  const W = $derived(Math.max(lay.w, ...[...pos.values()].map((p) => p.x + NODE_W + 20)));
  const Hh = $derived(Math.max(lay.h, ...[...pos.values()].map((p) => p.y + NODE_H + 20)));
  const warns = $derived(graph ? validate(project, graph) : []);
  const recs = $derived(graph ? recommend(project, graph, 8) : []);
  const edges = $derived(graph ? connections(project, graph).filter((e) => pos.has(e.s) && pos.has(e.t)) : []);
  const filtered = $derived(LAYERS.map((l) => ({ ...l, techs: l.slugs.filter((s) => names.has(s) && (!q.trim() || names.get(s)!.name.toLowerCase().includes(q.trim().toLowerCase()))) })).filter((l) => l.techs.length));
  const cmp = $derived(cmpWith >= 0 && saved[cmpWith] ? compare(project, saved[cmpWith]) : null);
  const selNode = $derived(selected ? names.get(selected) : null);
  const alts = $derived(selected && graph ? graph.edges.filter((e) => e.type === 'ALTERNATIVE_TO' && (e.s === selected || e.t === selected)).map((e) => (e.s === selected ? e.t : e.s)).filter((s) => names.has(s)) : []);

  onMount(async () => {
    try { saved = JSON.parse(localStorage.getItem('stackatlas-projects') ?? '[]'); } catch { saved = []; }
    const [g, st] = await Promise.all([fetch('/data/graph.json').then((r) => r.json()), fetch('/data/stacks.json').then((r) => r.json())]);
    graph = g as GraphData; stacksIdx = st;
    const sp = new URLSearchParams(location.search);
    const shared = sp.get('p'); const preset = sp.get('preset'); const add = sp.get('add'); const stack = sp.get('stack');
    const known = new Set(g.nodes.map((n: { slug: string }) => n.slug));
    if (shared) { const d = decode(shared); if (d) project = { ...d, items: d.items.filter((i) => known.has(i.slug)) }; }
    else if (preset && PRESETS[preset]) project = { name: PRESETS[preset].name, items: PRESETS[preset].slugs.filter((s) => known.has(s)).map((slug) => ({ slug, layer: layersOf(slug)[0]?.id })), links: [] };
    else if (stack && stacksIdx[stack]) project = { name: stacksIdx[stack].name, items: stacksIdx[stack].slugs.filter((s) => known.has(s)).map((slug) => ({ slug, layer: layersOf(slug)[0]?.id })), links: [] };
    else if (add && known.has(add)) project = withItem(project, add);
  });

  const add = (s: string) => { project = withItem(project, s); selected = s; };
  const remove = (s: string) => { project = withoutItem(project, s); if (selected === s) selected = null; };
  function pt(e: PointerEvent) { const r = svgEl!.getScreenCTM()!.inverse(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(r); return { x: p.x, y: p.y }; }
  function down(e: PointerEvent, slug: string) {
    const p = pt(e); const cur = pos.get(slug)!; drag = { slug, dx: p.x - cur.x, dy: p.y - cur.y }; (e.currentTarget as Element).setPointerCapture(e.pointerId);
    if (connectFrom && connectFrom !== slug) { project = { ...project, links: [...project.links, { from: connectFrom, to: slug }] }; connectFrom = null; msg = 'Connection added.'; }
    selected = slug;
  }
  function move(e: PointerEvent) { if (!drag) return; const p = pt(e); const d = drag; project = { ...project, items: project.items.map((i) => (i.slug === d.slug ? { ...i, x: Math.max(0, p.x - d.dx), y: Math.max(0, p.y - d.dy) } : i)) }; }
  function up() { drag = null; }
  function key(e: KeyboardEvent, slug: string) {
    const step = e.shiftKey ? 30 : 10; const cur = pos.get(slug)!; let nx = cur.x, ny = cur.y;
    if (e.key === 'ArrowLeft') nx -= step; else if (e.key === 'ArrowRight') nx += step; else if (e.key === 'ArrowUp') ny -= step; else if (e.key === 'ArrowDown') ny += step;
    else if (e.key === 'Delete' || e.key === 'Backspace') { remove(slug); e.preventDefault(); return; } else if (e.key === 'Enter' || e.key === ' ') { selected = slug; e.preventDefault(); return; } else return;
    e.preventDefault(); project = { ...project, items: project.items.map((i) => (i.slug === slug ? { ...i, x: Math.max(0, nx), y: Math.max(0, ny) } : i)) };
  }
  const regroup = () => { project = { ...project, items: project.items.map(({ x, y, ...r }) => r) }; msg = 'Grouped by layer.'; };
  async function elkLayout() {
    if (!graph) return; msg = 'Laying out…';
    const { default: ELK } = await import('elkjs/lib/elk.bundled.js'); const elk = new ELK();
    const r: any = await elk.layout({ id: 'r', layoutOptions: { 'elk.algorithm': 'layered', 'elk.direction': 'DOWN', 'elk.spacing.nodeNode': '28', 'elk.layered.spacing.nodeNodeBetweenLayers': '56' }, children: project.items.map((i) => ({ id: i.slug, width: NODE_W, height: NODE_H })), edges: edges.map((e, i) => ({ id: 'e' + i, sources: [e.s], targets: [e.t] })) });
    const m = new Map<string, { x: number; y: number }>(r.children.map((c: any) => [c.id, { x: c.x + 20, y: c.y + 20 }]));
    project = { ...project, items: project.items.map((i) => ({ ...i, ...(m.get(i.slug) ?? {}) })) }; msg = 'Automatic layout applied (ELK).';
  }
  const svgString = () => exportSvg(project, graph!, pos, project.items.some((i) => i.x !== undefined) ? [] : lay.lanes, W, Hh);
  function download(name: string, href: string) { const a = document.createElement('a'); a.href = href; a.download = name; a.click(); }
  function exportSvgFile() { if (!graph) return; download('stackatlas-architecture.svg', URL.createObjectURL(new Blob([svgString()], { type: 'image/svg+xml' }))); }
  function exportPng() { if (!graph) return; const svg = svgString(); const img = new window.Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = W * 2; c.height = (Hh + 26) * 2; const x = c.getContext('2d')!; x.scale(2, 2); x.drawImage(img, 0, 0); download('stackatlas-architecture.png', c.toDataURL('image/png')); }; img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); }
  function persist() { localStorage.setItem('stackatlas-projects', JSON.stringify(saved)); }
  function save() { const i = saved.findIndex((p) => p.name === project.name); const copy = JSON.parse(JSON.stringify(project)); if (i >= 0) saved[i] = copy; else saved = [...saved, copy]; persist(); msg = `Saved “${project.name}” in this browser.`; }
  function dup() { const n = project.name + ' (copy)'; saved = [...saved, { ...JSON.parse(JSON.stringify(project)), name: n }]; persist(); msg = `Duplicated as “${n}”.`; }
  function loadP(i: number) { project = JSON.parse(JSON.stringify(saved[i])); selected = null; }
  function dropP(i: number) { saved = saved.filter((_, j) => j !== i); persist(); cmpWith = -1; }
  async function share() { const url = location.origin + '/builder?p=' + encode(project); history.replaceState(null, '', url); try { await navigator.clipboard.writeText(url); msg = 'Share link copied to the clipboard.'; } catch { msg = 'The address bar now holds the share link.'; } }
  const mid = (a: string, b: string) => { const A = pos.get(a)!, B = pos.get(b)!; const x1 = A.x + NODE_W / 2, y1 = A.y + NODE_H / 2, x2 = B.x + NODE_W / 2, y2 = B.y + NODE_H / 2; return `M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`; };
</script>

<Seo title="Stack builder" description="Compose a software architecture from 22 layers: drag components, get compatibility warnings and context-sensitive recommendations drawn from evidenced relationships, then export SVG or PNG, save, share or compare." path="/builder" />

<main class="page py-6">
  <div class="mb-4 flex flex-wrap items-end justify-between gap-3">
    <div><p class="mono-label m-0 mb-1">Flagship tool</p><h1 class="text-[clamp(1.8rem,4vw,2.8rem)]">Stack builder</h1></div>
    <p class="m-0 max-w-xl text-text2 text-[0.9375rem]">Add technologies from the layers. Connections appear only where the data records a real relationship; warnings and recommendations come from the same data and say why.</p>
  </div>

  <div class="grid gap-4 xl:grid-cols-[18rem_minmax(0,1fr)_21rem]">
    <aside class="panel rounded-lg p-3 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto" aria-label="Component palette">
      <label class="block mb-3"><span class="mono-label block mb-1">Find a component</span><input bind:value={q} type="search" placeholder="Search all layers" class="min-h-[44px] w-full rounded-md border hair bg-bg px-3 text-[1rem] placeholder:text-muted" /></label>
      {#each filtered as l (l.id)}
        <details class="border-t hair" open={!!q.trim()}>
          <summary class="flex min-h-[44px] cursor-pointer items-center justify-between text-[0.9375rem] font-medium">{l.label}<span class="text-text2 text-[13px]">{l.techs.length}</span></summary>
          <ul class="m-0 mb-2 p-0 list-none">{#each l.techs as s}<li><button type="button" class="flex min-h-[44px] w-full items-center justify-between gap-2 rounded px-2 text-left text-[0.9375rem] bg-transparent border-0 text-text cursor-pointer hover:bg-elev" disabled={has(project, s)} onclick={() => add(s)} aria-label="Add {names.get(s)?.name}"><span class="flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-sm" style="background:{HEX[names.get(s)!.category]}" aria-hidden="true"></span>{names.get(s)?.name}</span>{#if has(project, s)}<span class="text-[13px] text-muted">added</span>{:else}<Plus size={15} aria-hidden="true" />{/if}</button></li>{/each}</ul>
        </details>
      {/each}
      {#if !graph}<p class="text-text2">Loading components…</p>{/if}
    </aside>

    <section class="min-w-0" aria-label="Canvas">
      <div class="mb-2 flex flex-wrap items-center gap-2">
        <input bind:value={project.name} aria-label="Architecture name" class="min-h-[44px] w-56 max-w-full rounded-md border hair bg-panel px-3 text-[1rem]" />
        <button type="button" class="btn" onclick={regroup}><Workflow size={16} aria-hidden="true" />Group by layer</button>
        <button type="button" class="btn" onclick={elkLayout} disabled={!project.items.length}><Wand2 size={16} aria-hidden="true" />Auto layout</button>
        <button type="button" class="btn" aria-pressed={!!connectFrom} onclick={() => (connectFrom = connectFrom ? null : selected)} disabled={!selected}><Link2 size={16} aria-hidden="true" />{connectFrom ? 'Pick the target…' : 'Connect from selected'}</button>
        <button type="button" class="btn" onclick={() => { project = { name: 'My architecture', items: [], links: [] }; selected = null; }}><Trash2 size={16} aria-hidden="true" />Clear</button>
      </div>
      <div class="panel overflow-auto rounded-lg" style="max-height: 72vh">
        {#if project.items.length}
          <svg bind:this={svgEl} viewBox="0 0 {W} {Hh}" width={W} height={Hh} class="block max-w-none touch-none" role="group" aria-label="Architecture canvas with {project.items.length} components. Select a component and use the arrow keys to move it, Delete to remove it." onpointermove={move} onpointerup={up}>
            <defs><marker id="b-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--color-text2)" /></marker></defs>
            {#if !project.items.some((i) => i.x !== undefined)}{#each lay.lanes as l}<g><rect x="8" y={l.y} width={W - 16} height={l.h} rx="6" fill="var(--color-bg2)" stroke="var(--color-line)" /><text x="18" y={l.y + 22} font-size="12" fill="var(--color-muted)">{l.label}</text></g>{/each}{/if}
            {#each edges as e}<path d={mid(e.s, e.t)} fill="none" stroke="var(--color-accent)" stroke-width="1.6" stroke-dasharray={e.req === 'required' ? '' : '6 5'} marker-end="url(#b-arr)" opacity={selected && selected !== e.s && selected !== e.t ? 0.25 : 0.85}><title>{names.get(e.s)?.name} {e.type.replace(/_/g, ' ').toLowerCase()} {names.get(e.t)?.name}: {e.desc}</title></path>{/each}
            {#each project.links.filter((l) => pos.has(l.from) && pos.has(l.to)) as l}<path d={mid(l.from, l.to)} fill="none" stroke="var(--color-text2)" stroke-width="1.6" stroke-dasharray="2 4" marker-end="url(#b-arr)"><title>Your connection</title></path>{/each}
            {#each project.items as it (it.slug)}
              {@const p = pos.get(it.slug)} {@const n = names.get(it.slug)}
              {#if p && n}
                <g transform="translate({p.x} {p.y})" role="button" tabindex="0" aria-label="{n.name}, {CAT[n.category].short}{selected === it.slug ? ', selected' : ''}" aria-pressed={selected === it.slug} class="cursor-grab" onpointerdown={(e) => down(e, it.slug)} onkeydown={(e) => key(e, it.slug)}>
                  <rect width={NODE_W} height={NODE_H} rx="7" fill={selected === it.slug ? 'var(--color-elev)' : 'var(--color-panel)'} stroke={HEX[n.category]} stroke-width={selected === it.slug ? 3 : 1.8} />
                  <text x={NODE_W / 2} y={NODE_H / 2 + 5} text-anchor="middle" font-size="14" font-weight="600" fill="var(--color-text)">{n.name.length > 19 ? n.name.slice(0, 18) + '…' : n.name}</text>
                </g>
              {/if}
            {/each}
          </svg>
        {:else}<p class="m-0 grid min-h-[22rem] place-items-center p-8 text-center text-text2">Add a technology from the palette, or start from <a href="/builder?preset=sveltekit-go" class="text-accent mx-1 tap">SvelteKit + Go</a> or <a href="/builder?preset=lamp" class="text-accent mx-1 tap">LAMP</a>.</p>{/if}
      </div>
      <div class="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" class="btn" onclick={exportSvgFile} disabled={!project.items.length}><Download size={16} aria-hidden="true" />Export SVG</button>
        <button type="button" class="btn" onclick={exportPng} disabled={!project.items.length}><Image size={16} aria-hidden="true" />Export PNG</button>
        <button type="button" class="btn" onclick={save}><Save size={16} aria-hidden="true" />Save</button>
        <button type="button" class="btn" onclick={dup}><Copy size={16} aria-hidden="true" />Duplicate</button>
        <button type="button" class="btn" onclick={share} disabled={!project.items.length}><Link2 size={16} aria-hidden="true" />Share link</button>
        <p class="m-0 ml-auto text-[0.9375rem] text-text2" role="status">{project.items.length} components · {edges.length} evidenced connections{msg ? ' · ' + msg : ''}</p>
      </div>
      <p class="mt-2 mb-0 text-[0.9375rem] text-muted">Solid line: a required relationship in the data. Dashed: optional or a common combination. Dotted: a connection you drew. The data decides the lines; the builder does not guess.</p>
    </section>

    <aside class="grid content-start gap-4 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto" aria-label="Inspector">
      {#if selNode}
        <div class="panel rounded-lg p-4 text-[0.9375rem]"><p class="mono-label m-0 mb-1">Selected</p><h2 class="text-xl m-0">{selNode.name}</h2><p class="mt-1 mb-3 text-text2">{selNode.summary}</p>
          <p class="m-0 mb-3 flex flex-wrap gap-2"><a href="/technologies/{selNode.slug}" class="btn !min-h-[44px]">Entry</a><button type="button" class="btn" onclick={() => selected && remove(selected)}><X size={15} aria-hidden="true" />Remove</button></p>
          {#if alts.length}<p class="mono-label m-0 mb-1">Replace with an alternative</p><p class="m-0 flex flex-wrap gap-2">{#each alts as a}<button type="button" class="btn !min-h-[44px] !px-3 !text-[0.9375rem]" onclick={() => { project = replaceItem(project, selNode.slug, a); selected = a; }}>{names.get(a)?.name}</button>{/each}</p>{/if}
        </div>
      {/if}
      <div class="panel rounded-lg p-4 text-[0.9375rem]" aria-live="polite"><p class="mono-label m-0 mb-2">Compatibility ({warns.length})</p>
        {#if warns.length}<ul class="m-0 p-0 list-none grid gap-2">{#each warns as w}<li class="rounded-md border hair p-2.5"><span class="font-medium {w.level === 'warning' ? 'text-[#fea633]' : 'text-text2'}">{w.level === 'warning' ? 'Missing requirement' : 'Note'}</span><span class="block text-text2">{w.message}</span>{#if w.fix && names.has(w.fix)}<button type="button" class="btn mt-1 !min-h-[44px]" onclick={() => add(w.fix!)}><Plus size={14} aria-hidden="true" />Add {names.get(w.fix)?.name}</button>{/if}</li>{/each}</ul>{:else}<p class="m-0 text-text2">{project.items.length ? 'No missing requirements or conflicting alternatives found in the data.' : 'Add components to check them.'}</p>{/if}</div>
      <div class="panel rounded-lg p-4 text-[0.9375rem]"><p class="mono-label m-0 mb-2">Recommended next</p>
        {#if recs.length}<ul class="m-0 p-0 list-none grid gap-2">{#each recs as r}<li class="rounded-md border hair p-2.5"><div class="flex items-center justify-between gap-2"><span class="font-semibold">{names.get(r.slug)?.name}</span><button type="button" class="btn !min-h-[44px]" onclick={() => add(r.slug)} aria-label="Add {names.get(r.slug)?.name}"><Plus size={14} aria-hidden="true" />Add</button></div>
          <p class="m-0 text-text2 text-[0.875rem]">Because {names.get(r.reasons[0].from)?.name} {r.reasons[0].type.replace(/_/g, ' ').toLowerCase()} / is {r.reasons[0].req === 'required' ? 'required by' : r.reasons[0].req.replace(/-/g, ' ') + ' with'} it: {r.reasons[0].desc}{#if r.reasons.length > 1} <span class="text-muted">(+{r.reasons.length - 1} more reason{r.reasons.length > 2 ? 's' : ''})</span>{/if}</p></li>{/each}</ul>
        {:else}<p class="m-0 text-text2">Recommendations appear once you have chosen something. Only technologies related to your choices are suggested.</p>{/if}</div>
      <div class="panel rounded-lg p-4 text-[0.9375rem]"><p class="mono-label m-0 mb-2">Saved in this browser ({saved.length})</p>
        {#if saved.length}<ul class="m-0 p-0 list-none">{#each saved as s, i}<li class="flex items-center justify-between gap-1"><button type="button" class="min-h-[44px] bg-transparent border-0 p-0 text-left text-accent cursor-pointer text-[0.9375rem]" onclick={() => loadP(i)}>{s.name} <span class="text-text2">({s.items.length})</span></button><span class="flex"><button type="button" class="min-h-[44px] min-w-[44px] bg-transparent border-0 text-text2 cursor-pointer" aria-pressed={cmpWith === i} aria-label="Compare the current architecture with {s.name}" onclick={() => (cmpWith = cmpWith === i ? -1 : i)}><GitCompare size={16} aria-hidden="true" /></button><button type="button" class="min-h-[44px] min-w-[44px] bg-transparent border-0 text-text2 cursor-pointer" aria-label="Delete {s.name}" onclick={() => dropP(i)}><Trash2 size={16} aria-hidden="true" /></button></span></li>{/each}</ul>{:else}<p class="m-0 text-text2">Nothing saved yet.</p>{/if}
        {#if cmp}<div class="mt-3 border-t hair pt-3"><p class="mono-label m-0 mb-1">Compared with {saved[cmpWith].name}</p><p class="m-0 text-[0.875rem]"><strong>Only here:</strong> {cmp.onlyA.map((s) => names.get(s)?.name).join(', ') || 'none'}<br /><strong>Only there:</strong> {cmp.onlyB.map((s) => names.get(s)?.name).join(', ') || 'none'}<br /><strong>In both:</strong> {cmp.both.map((s) => names.get(s)?.name).join(', ') || 'none'}</p></div>{/if}</div>
    </aside>
  </div>
</main>
