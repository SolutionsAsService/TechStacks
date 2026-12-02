<script lang="ts">
  import { Dialog } from 'bits-ui';
  import { Search, X } from '@lucide/svelte';
  import { goto } from '$app/navigation';
  let { open = $bindable(false) }: { open: boolean } = $props();
  type Doc = { id: string; kind: string; title: string; text: string; href: string; category: string | null };
  let q = $state('');
  let hits = $state<Doc[]>([]);
  let active = $state(0);
  let ms: any = null;
  let loading = $state(false);
  async function ensure() {
    if (ms || loading) return;
    loading = true;
    const [{ default: MiniSearch }, docs] = await Promise.all([import('minisearch'), fetch('/data/search.json').then((r) => r.json() as Promise<Doc[]>)]);
    ms = new MiniSearch({ fields: ['title', 'text'], storeFields: ['kind', 'title', 'text', 'href', 'category'], searchOptions: { boost: { title: 5 }, prefix: true, fuzzy: 0.2 } });
    ms.addAll(docs);
    loading = false;
    run();
  }
  function run() { hits = ms && q.trim().length > 0 ? ms.search(q).slice(0, 12) : []; active = 0; }
  $effect(() => { if (open) ensure(); });
  $effect(() => { q; run(); });
  function key(e: KeyboardEvent) {
    if (e.key === 'ArrowDown') { active = Math.min(active + 1, hits.length - 1); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { active = Math.max(active - 1, 0); e.preventDefault(); }
    else if (e.key === 'Enter' && hits[active]) { go(hits[active].href); }
  }
  function go(href: string) { open = false; q = ''; goto(href); }
</script>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="fixed inset-0 z-50 bg-black/65" />
    <Dialog.Content class="fixed left-1/2 top-[8vh] z-50 w-[min(42rem,94vw)] -translate-x-1/2 panel rounded-lg shadow-2xl" aria-describedby={undefined}>
      <Dialog.Title class="sr-only">Search StackAtlas</Dialog.Title>
      <div class="flex items-center gap-3 border-b hair px-4">
        <Search size={18} aria-hidden="true" class="text-muted" />
        <input bind:value={q} onkeydown={key} placeholder="Search technologies, stacks, architectures, lessons…" class="h-14 w-full bg-transparent text-[1rem] outline-none placeholder:text-muted" aria-label="Search" role="combobox" aria-expanded={hits.length > 0} aria-controls="search-results" autocomplete="off" />
        <Dialog.Close class="btn !px-2.5 shrink-0" aria-label="Close search"><X size={18} aria-hidden="true" /></Dialog.Close>
      </div>
      <ul id="search-results" role="listbox" class="m-0 max-h-[60vh] overflow-y-auto p-2 list-none">
        {#each hits as h, i (h.id)}
          <li role="option" aria-selected={i === active}>
            <a href={h.href} class="flex min-h-[44px] flex-col justify-center rounded-md px-3 py-2 no-underline {i === active ? 'bg-elev' : ''}" onclick={(e) => { e.preventDefault(); go(h.href); }} onmouseenter={() => (active = i)}>
              <span class="flex items-baseline gap-2"><span class="font-medium">{h.title}</span><span class="mono-label !text-[13px]">{h.kind}</span></span>
              <span class="text-[0.9375rem] text-text2 line-clamp-1">{h.text}</span>
            </a>
          </li>
        {:else}
          <li class="px-3 py-6 text-text2 text-[0.9375rem]">{loading ? 'Loading the index…' : q.trim() ? 'Nothing matches. Try a technology, a protocol or a pattern.' : 'Type to search every technology, stack, architecture, comparison, lesson and glossary term.'}</li>
        {/each}
      </ul>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
