<script lang="ts">
  let { title, description, path, type = 'website', jsonld = null }: { title: string; description: string; path: string; type?: 'website' | 'article'; jsonld?: Record<string, unknown> | null } = $props();
  const url = $derived('https://techstacks.shadw.app' + path);
  const full = $derived(title === 'StackAtlas' ? 'StackAtlas: the architecture of technology' : `${title} · StackAtlas`);
  const ld = $derived(JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': type === 'article' ? 'TechArticle' : 'WebPage', name: title, description, url, isPartOf: { '@type': 'WebSite', name: 'StackAtlas', url: 'https://techstacks.shadw.app' }, ...(jsonld ?? {}) }] }));
</script>

<svelte:head>
  <title>{full}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:title" content={full} /><meta property="og:description" content={description} /><meta property="og:type" content={type} /><meta property="og:url" content={url} /><meta property="og:site_name" content="StackAtlas" />
  <meta property="og:image" content="https://techstacks.shadw.app/og.png" /><meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content="https://techstacks.shadw.app/og.png" />
  {@html `<script type="application/ld+json">${ld}</script>`}
</svelte:head>
