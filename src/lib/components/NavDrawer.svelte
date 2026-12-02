<script lang="ts">
  import { Dialog } from 'bits-ui';
  import { X } from '@lucide/svelte';
  import { PRIMARY, SECTION } from '$lib/design/sections';
  import { SECTIONS } from '$lib/data/registry';
  let { open = $bindable(false) }: { open: boolean } = $props();
  const EXTRA = [{ href: '/infrastructure', label: 'Infrastructure explorer' }, { href: '/history', label: 'Historical atlas' }, { href: '/glossary', label: 'Glossary' }];
</script>

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="fixed inset-0 z-50 bg-black/60" />
    <Dialog.Content class="fixed inset-y-0 left-0 z-50 w-[min(26rem,92vw)] overflow-y-auto border-r hair bg-bg2 p-5" aria-describedby={undefined}>
      <div class="flex items-center justify-between mb-4"><Dialog.Title class="text-lg font-semibold">Explore StackAtlas</Dialog.Title><Dialog.Close class="btn !px-2.5" aria-label="Close"><X size={18} aria-hidden="true" /></Dialog.Close></div>
      <p class="mono-label m-0 mb-1">Tools</p>
      <ul class="m-0 p-0 list-none mb-5">
        <li><a href="/" class="flex min-h-[44px] items-center no-underline text-text" onclick={() => (open = false)}>Home</a></li>
        {#each PRIMARY as p}<li><a href={p.href} class="flex min-h-[44px] items-center no-underline text-text" onclick={() => (open = false)}>{p.label}</a></li>{/each}
        {#each EXTRA as p}<li><a href={p.href} class="flex min-h-[44px] items-center no-underline text-text" onclick={() => (open = false)}>{p.label}</a></li>{/each}
      </ul>
      <p class="mono-label m-0 mb-1">Sections</p>
      <ul class="m-0 p-0 list-none">
        {#each SECTIONS as s}<li><a href="/{s}" class="flex min-h-[44px] items-center no-underline text-text2 hover:text-text" onclick={() => (open = false)}>{SECTION[s].label}</a></li>{/each}
      </ul>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>
