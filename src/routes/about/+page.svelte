<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  let { data } = $props();
  const c = $derived(data.counts);
  const DEF: Record<string, string> = {
    verified: 'A source read for this record states the relationship itself (a manifest, a licence file, a specification or the project’s own documentation).',
    documented: 'A fetched page describes the relationship, but not as a statement about this exact pair (for example a general encyclopedia article).',
    'common-practice': 'Widely used together; the evidence shows the combination exists, not that either needs the other.',
    conceptual: 'A relationship of ideas or lineage, not of code. It is never drawn as a dependency.'
  };
</script>

<Seo title="About the data" description="How StackAtlas was made, what each confidence level means, and what it leaves out." path="/about" />
<PageHead eyebrow="About the data" title="How this was made, and what it leaves out" lede="StackAtlas is a curated reference, not a complete census. This page states its scope, who wrote it, how to read a claim, and what is known to be weak." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-10 grid grid-cols-[minmax(0,1fr)] gap-10">
  <article class="prose-sa">
    <h2>Scope</h2>
    <p>{data.technologies} technologies in 11 categories, {c.relationships} recorded relationships, {c.stacks} stacks, {c.architectures} architectures, {c.infra} infrastructure diagrams, {c.comparisons} comparisons, {c.glossary} glossary terms, {c.milestones} history milestones and {c.lessons} lessons. The original brief asked for hundreds of entries; this build keeps a smaller core. A relationship that is not here is <em>not recorded</em>, which is not the same as not existing.</p>
    <h2>Who wrote it</h2>
    <p>The text and data were written by AI model agents working from sources they fetched, and were then checked by schema validation (every field, every slug, every cross-reference) and by a design review of the site; the review records are in the project’s design folder on GitHub. The facts were not individually checked by a person. Each record lists what its author could not verify under “uncertain”, and every relationship and technology record carries a source link and the date it was read (glossary and infrastructure entries carry sources too, but with weaker checking, below). Treat any single fact as a lead to confirm in the linked source.</p>
    <h2>Confidence levels</h2>
    <p>The levels were assigned by the authoring agents from the sources they read; no person re-graded them, so the counts below are as graded by those agents, not an independent audit.</p>
    <dl class="m-0 grid gap-3">
      {#each data.confidence as [k, n]}<div class="panel rounded-lg p-4"><dt class="font-semibold">{k} <span class="text-text2 font-normal">· {n} relationships</span></dt><dd class="m-0 mt-1 text-text2">{DEF[k] ?? ''}</dd></div>{/each}
    </dl>
    <h2>Requirement levels</h2>
    <p>{data.requirement.map(([k, n]) => `${k} (${n})`).join(', ')}. “Required” means the source says one cannot work without the other. Optional links and common combinations are labelled as such and never presented as required. {data.typesInUse} relationship types are in use.</p>
    <h2>Known limits</h2>
    <ul>
      <li>Several first-release dates are the earliest registry tag or announcement found, which is a lower bound, not a verified first release. The record says so.</li>
      <li>Version numbers appear only where they were read from a registry or release page on the date shown; most records carry none.</li>
      <li>Glossary and infrastructure entries have no separate “uncertain” list; their sources were fetched but not read line by line against each definition.</li>
      <li>The landing graph shows five technologies per category as an illustration; the full set is on the map and the technologies page.</li>
      <li>On a phone, the landing graph, the history charts and the relationship graph on each technology page are hidden or decorative because their marks would be too small to tap; the same information is in the lists and chips.</li>
      <li>No logos are shown (they are trademarks); the coloured letters are plain identifiers and are not unique, so the name always appears beside them.</li>
      <li>Checks run: a strict static build, unit tests, a browser pass over every route, and the Mobile Floor and contrast measurements on a sample of pages. The sample, not every page, was measured.</li>
    </ul>
    <h2>Licences</h2>
    <p>Wikipedia text used as a source is CC BY-SA 4.0; this site paraphrases and links it and does not copy passages. Project names are trademarks of their owners.</p>
  </article>
</main>
