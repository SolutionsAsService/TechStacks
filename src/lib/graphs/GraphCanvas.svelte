<script lang="ts">
  // The Cytoscape.js view. Cytoscape and the dagre layout are imported lazily, so nothing here costs a normal page navigation.
  import { onMount } from 'svelte';
  import type { GNode, GEdge } from './types';
  import { HEX, EDGE_COLOR } from './colors';
  import { yearOf } from './query';
  let { nodes, edges, layout = 'cose', selected = null, direct = new Set<string>(), indirect = new Set<string>(), historical = false, onselect, onexpand, onready }: {
    nodes: GNode[]; edges: GEdge[]; layout?: string; selected?: string | null; direct?: Set<string>; indirect?: Set<string>; historical?: boolean;
    onselect: (slug: string | null) => void; onexpand: (slug: string) => void; onready?: (api: { png: () => string; fit: () => void }) => void;
  } = $props();
  let el: HTMLDivElement;
  let cy: any = null;
  let failed = $state(false);
  let ready = $state(false);

  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function els() {
    const ids = new Set(nodes.map((n) => n.slug));
    return [
      ...nodes.map((n) => ({ group: 'nodes' as const, data: { id: n.slug, label: n.name, color: HEX[n.category], deg: n.degree, cat: n.category, year: yearOf(n) } })),
      ...edges.filter((e) => ids.has(e.s) && ids.has(e.t)).map((e, i) => ({ group: 'edges' as const, data: { id: `e${i}-${e.s}-${e.t}-${e.type}`, source: e.s, target: e.t, type: e.type, color: EDGE_COLOR[e.type] ?? '#7f8ea3', req: e.req, label: e.type.replace(/_/g, ' ').toLowerCase() } }))
    ];
  }
  const style: any[] = [
    { selector: 'node', style: { 'background-color': 'data(color)', 'background-opacity': 0.16, 'border-width': 2, 'border-color': 'data(color)', label: 'data(label)', color: '#e8eef5', 'font-size': 12, 'font-family': 'Geist Variable, system-ui, sans-serif', 'text-valign': 'bottom', 'text-margin-y': 5, 'text-outline-color': '#090d13', 'text-outline-width': 3, width: 'mapData(deg, 0, 30, 18, 38)', height: 'mapData(deg, 0, 30, 18, 38)', 'min-zoomed-font-size': 8, 'text-wrap': 'ellipsis', 'text-max-width': 110 } },
    { selector: 'node:selected', style: { 'border-width': 4, 'border-color': '#ffffff', 'background-opacity': 0.4 } },
    { selector: 'node.direct', style: { 'border-width': 3.5, 'background-opacity': 0.34 } },
    { selector: 'node.indirect', style: { 'border-style': 'dashed', 'background-opacity': 0.1 } },
    { selector: 'node.dim', style: { opacity: 0.18 } },
    { selector: 'edge', style: { width: 1.6, 'line-color': 'data(color)', 'target-arrow-color': 'data(color)', 'target-arrow-shape': 'triangle', 'arrow-scale': 0.9, 'curve-style': 'bezier', opacity: 0.8 } },
    { selector: 'edge[req = "optional"]', style: { 'line-style': 'dashed' } },
    { selector: 'edge[req = "common-combination"], edge[req = "convention"]', style: { 'line-style': 'dotted' } },
    { selector: 'edge[req = "historical"], edge[req = "conceptual"]', style: { 'line-style': 'dotted', opacity: 0.55 } },
    { selector: 'edge[type = "ALTERNATIVE_TO"]', style: { 'target-arrow-shape': 'none', 'source-arrow-shape': 'none' } },
    { selector: 'edge.hl', style: { width: 3, opacity: 1 } },
    { selector: 'edge.show', style: { label: 'data(label)', color: '#e8eef5', 'font-size': 11, 'text-background-color': '#090d13', 'text-background-opacity': 0.95, 'text-background-padding': '3px', 'z-index': 99 } },
    { selector: 'edge.dim', style: { opacity: 0.08 } }
  ];
  function runLayout(name: string) {
    if (!cy) return;
    let opts: any;
    if (historical) {
      const cats = [...new Set(nodes.map((n) => n.category))]; const years = nodes.map(yearOf); const y0 = Math.min(...years), y1 = Math.max(...years);
      opts = { name: 'preset', positions: (n: any) => ({ x: ((n.data('year') - y0) / Math.max(1, y1 - y0)) * 1700, y: cats.indexOf(n.data('cat')) * 120 + ((n.data('year') * 7) % 60) }), fit: true, padding: 40 };
    } else if (name === 'dagre') opts = { name: 'dagre', rankDir: 'TB', nodeSep: 36, rankSep: 70, animate: !reduced, fit: true, padding: 30 };
    else if (name === 'concentric') opts = { name: 'concentric', concentric: (n: any) => n.data('deg'), levelWidth: () => 3, minNodeSpacing: 34, animate: !reduced, fit: true, padding: 30 };
    else if (name === 'breadthfirst') opts = { name: 'breadthfirst', directed: true, spacingFactor: 1.15, roots: selected ? [selected] : undefined, animate: !reduced, fit: true, padding: 30 };
    else if (name === 'circle') opts = { name: 'circle', animate: !reduced, fit: true, padding: 30 };
    else opts = { name: 'cose', animate: false, fit: true, padding: 50, nodeDimensionsIncludeLabels: true, nodeRepulsion: () => 60000, idealEdgeLength: () => 150, edgeElasticity: () => 80, gravity: 0.4, randomize: true, numIter: 1500 };
    const l = cy.layout(opts); l.one('layoutstop', () => { if (cy.zoom() > 1.15) { cy.zoom(1.15); cy.center(); } }); l.run();
  }
  function highlight() {
    if (!cy) return;
    cy.elements().removeClass('dim hl direct indirect');
    cy.nodes().forEach((n: any) => { if (direct.has(n.id())) n.addClass('direct'); if (indirect.has(n.id())) n.addClass('indirect'); });
    cy.nodes().unselect();
    if (selected && cy.getElementById(selected).nonempty()) {
      const n = cy.getElementById(selected); n.select();
      const hood = n.closedNeighborhood();
      cy.elements().not(hood).addClass('dim'); n.connectedEdges().addClass('hl');
    }
  }
  onMount(() => {
    let dead = false;
    (async () => {
      try {
        const [{ default: cytoscape }, { default: dagre }] = await Promise.all([import('cytoscape'), import('cytoscape-dagre')]);
        if (dead) return;
        cytoscape.use(dagre as any);
        cy = cytoscape({ container: el, elements: els(), style, minZoom: 0.15, maxZoom: 3, wheelSensitivity: 0.25, boxSelectionEnabled: false });
        cy.on('tap', 'node', (e: any) => onselect(e.target.id()));
        cy.on('dbltap', 'node', (e: any) => onexpand(e.target.id()));
        cy.on('tap', (e: any) => { if (e.target === cy) onselect(null); });
        cy.on('mouseover', 'edge', (e: any) => e.target.addClass('show')); cy.on('mouseout', 'edge', (e: any) => e.target.removeClass('show'));
        runLayout(layout); highlight(); ready = true;
        onready?.({ png: () => cy.png({ full: true, bg: '#090d13', scale: 2 }), fit: () => cy.fit(undefined, 30) });
      } catch { failed = true; }
    })();
    return () => { dead = true; cy?.destroy(); cy = null; };
  });
  // data or layout changes: update elements in place (nodes that stay keep their positions), then relayout
  let lastKey = '';
  $effect(() => {
    const key = nodes.map((n) => n.slug).join(',') + '|' + edges.length + '|' + layout + '|' + historical;
    if (!cy || key === lastKey) return;
    const keyNodes = lastKey.split('|')[0];
    lastKey = key;
    const nextIds = new Set(nodes.map((n) => n.slug));
    cy.batch(() => { cy.nodes().filter((n: any) => !nextIds.has(n.id())).remove(); cy.edges().remove(); const have = new Set(cy.nodes().map((n: any) => n.id())); const e = els(); cy.add(e.filter((x) => x.group === 'edges' || !have.has(x.data.id))); });
    if (keyNodes !== nodes.map((n) => n.slug).join(',') || true) runLayout(layout);
    highlight();
  });
  $effect(() => { selected; direct; indirect; highlight(); });
</script>

<div bind:this={el} class="h-full w-full" role="application" aria-label="Interactive technology graph. The list view below has the same content for keyboard and screen-reader use."></div>
{#if failed}<p class="absolute inset-0 m-0 grid place-items-center p-6 text-center bg-bg text-text2">The graph could not start in this browser. The list view has the same technologies and relationships.</p>{/if}
{#if !ready && !failed}<p class="absolute inset-0 m-0 grid place-items-center text-text2 pointer-events-none">Loading the graph…</p>{/if}
