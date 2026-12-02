<script lang="ts">
  import '../app.css';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import NavDrawer from '$lib/components/NavDrawer.svelte';
  import SearchOverlay from '$lib/components/SearchOverlay.svelte';
  import { afterNavigate } from '$app/navigation';
  let { children } = $props();
  let searchOpen = $state(false);
  let menuOpen = $state(false);
  function onkey(e: KeyboardEvent) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchOpen = true; } }
  afterNavigate(() => { menuOpen = false; });
</script>

<svelte:window onkeydown={onkey} />
<a class="skip" href="#main">Skip to the content</a>
<Header onsearch={() => (searchOpen = true)} onmenu={() => (menuOpen = true)} />
<NavDrawer bind:open={menuOpen} />
<SearchOverlay bind:open={searchOpen} />
<div id="main" tabindex="-1">{@render children()}</div>
<Footer />
