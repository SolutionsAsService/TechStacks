<script lang="ts">
  import Seo from '$lib/components/Seo.svelte';
  import Monogram from '$lib/components/Monogram.svelte';
  import CategoryTag from '$lib/components/CategoryTag.svelte';
  import EgoGraph from '$lib/components/EgoGraph.svelte';
  import TechCard from '$lib/components/TechCard.svelte';
  import { SECTION } from '$lib/design/sections';
  import { colorOf } from '$lib/design/categories';
  let { data } = $props();
  const t = $derived(data.t);
  const STATUS: Record<string, string> = { active: 'Actively maintained', 'maintenance-mode': 'Maintenance mode', 'community-maintained': 'Community-maintained', discontinued: 'Discontinued', 'standard-stable': 'Stable standard', unknown: 'Status not verified' };
  const REQ: Record<string, string> = { required: 'required', optional: 'optional', 'common-combination': 'common combination', convention: 'community convention', historical: 'historical', conceptual: 'conceptual' };
  const typeLabel = (x: string) => x.replace(/_/g, ' ').toLowerCase();
  const relationGroups = $derived([
    { label: 'Depends on, built with, runs on', rows: data.dependencies },
    { label: 'Used by', rows: data.usedBy },
    { label: 'Integrations', rows: data.integrations },
    { label: 'Compatible with and lineage', rows: data.compatible }
  ]);
  const toc = [['what', 'What it is'], ['history', 'Origin and history'], ['concepts', 'Core concepts'], ['architecture', 'Architecture'], ['works', 'How it works'], ['use', 'Applications'], ['tradeoffs', 'Advantages and limitations'], ['ecosystem', 'Ecosystem'], ['relations', 'Relationships'], ['code', 'Example code'], ['learn', 'Learning and documentation'], ['sources', 'Sources']];
</script>

<Seo title={t.name} description={t.summary} path="/technologies/{t.slug}" type="article" jsonld={{ '@type': 'TechArticle', about: { '@type': 'SoftwareApplication', name: t.name, url: t.meta.official_url, license: t.meta.license, ...(t.meta.repository_url ? { codeRepository: t.meta.repository_url } : {}) } }} />

<header class="border-b hair" style="background: linear-gradient(180deg, color-mix(in srgb, {colorOf(t.category)} 9%, var(--color-bg2)), var(--color-bg2) 70%)">
  <div class="page py-10">
    <nav aria-label="Breadcrumb" class="mb-5"><ol class="m-0 flex flex-wrap items-center gap-x-2 p-0 list-none mono-label"><li class="flex items-center gap-2"><a href="/technologies" class="no-underline inline-flex min-h-[44px] items-center min-w-[44px]">Technologies</a><span aria-hidden="true">/</span></li>{#each data.reg.sections.slice(0, 1) as s}<li class="flex items-center gap-2"><a href="/{s}" class="no-underline inline-flex min-h-[44px] items-center min-w-[44px]">{SECTION[s].label}</a><span aria-hidden="true">/</span></li>{/each}<li aria-current="page" class="text-text2">{t.name}</li></ol></nav>
    <div class="flex flex-wrap items-center gap-5">
      <Monogram name={t.name} category={t.category} size={72} />
      <div class="min-w-0"><h1 class="text-[clamp(2.2rem,5vw,3.6rem)]">{t.name}</h1><p class="mt-1 mb-0 flex flex-wrap items-center gap-x-4 gap-y-1"><CategoryTag category={t.category} href="/technologies" /><span class="mono-label !normal-case !tracking-normal text-[13px]">{t.subcategory}</span></p></div>
    </div>
    <p class="mt-5 max-w-3xl text-[1.1875rem] leading-snug text-text2">{t.summary}</p>
  </div>
</header>

<div class="page grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
  <main class="min-w-0 max-w-[52rem]">
    <section id="what" class="mb-10"><h2 class="text-2xl mb-3">What it is</h2><p class="m-0 text-[1.0625rem] leading-relaxed">{t.description}</p></section>
    <section id="history" class="mb-10"><h2 class="text-2xl mb-3">Origin and history</h2><p class="m-0 leading-relaxed">{t.origin_history}</p></section>
    <section id="concepts" class="mb-10"><h2 class="text-2xl mb-3">Core concepts</h2><dl class="m-0 grid gap-3">{#each t.core_concepts as c}<div class="panel rounded-lg p-4"><dt class="font-semibold">{c.term}</dt><dd class="m-0 mt-1 text-text2">{c.explanation}</dd></div>{/each}</dl></section>
    <section id="architecture" class="mb-10"><h2 class="text-2xl mb-3">Architecture</h2><p class="m-0 leading-relaxed">{t.architecture}</p></section>
    <section id="works" class="mb-10"><h2 class="text-2xl mb-3">How it works</h2><p class="m-0 leading-relaxed">{t.how_it_works}</p></section>
    <section id="use" class="mb-10"><h2 class="text-2xl mb-3">Common applications</h2><ul class="m-0 pl-5 grid gap-1.5">{#each t.applications as a}<li>{a}</li>{/each}</ul></section>
    <section id="tradeoffs" class="mb-10 grid gap-6 md:grid-cols-2">
      <div><h2 class="text-2xl mb-3">Advantages</h2><ul class="m-0 pl-5 grid gap-1.5">{#each t.advantages as a}<li>{a}</li>{/each}</ul></div>
      <div><h2 class="text-2xl mb-3">Limitations</h2><ul class="m-0 pl-5 grid gap-1.5">{#each t.limitations as a}<li>{a}</li>{/each}</ul></div>
    </section>
    <section id="ecosystem" class="mb-10"><h2 class="text-2xl mb-3">Ecosystem</h2><p class="m-0 leading-relaxed">{t.ecosystem}</p></section>

    <section id="relations" class="mb-10">
      <h2 class="text-2xl mb-2">Relationships</h2>
      <p class="mt-0 mb-5 text-text2 text-[0.9375rem]">Each edge states how it is evidenced. Optional links and common combinations are labelled as such, never presented as required.</p>
      {#if data.ego.length}<div class="panel rounded-lg p-3 mb-6 hidden md:block"><EgoGraph center={t.slug} name={t.name} category={t.category} neighbors={data.ego} /></div>{/if}
      {#each relationGroups as group}
        {#if group.rows.length}
          <h3 class="text-lg mt-6 mb-2">{group.label}</h3>
          <ul class="m-0 p-0 list-none grid gap-2">
            {#each group.rows as r}
              <li class="panel rounded-lg p-3">
                <p class="m-0 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {#if r.linked}<a href="/technologies/{r.other}" class="font-semibold no-underline tap" style="color: {colorOf(r.otherCat)}">{r.otherName}</a>{:else}<span class="font-semibold">{r.otherName}</span>{/if}
                  <span class="mono-label !text-[13px]">{r.out ? '' : 'is the '}{typeLabel(r.type)}{r.out ? '' : ' of this'}</span>
                  <span class="rounded border hair px-1.5 text-[13px] text-text2">{REQ[r.requirement]}</span>
                  <span class="text-[13px] text-muted">{r.confidence}</span>
                </p>
                <p class="m-0 mt-1 text-[0.9375rem] text-text2">{r.description} <a href={r.evidence} rel="noopener" class="text-accent tap">Evidence</a></p>
              </li>
            {/each}
          </ul>
        {/if}
      {/each}
      {#if data.alternatives.length}<h3 class="text-lg mt-6 mb-3">Alternatives</h3><div class="grid gap-3 sm:grid-cols-2">{#each data.alternatives as a}<TechCard t={a} />{/each}</div>{/if}
    </section>

    <section id="code" class="mb-10">
      <h2 class="text-2xl mb-3">Example code</h2>
      <p class="m-0 mb-2 text-text2 text-[0.9375rem]">{t.example_code.caption}</p>
      <pre class="panel overflow-x-auto rounded-lg p-4 text-[0.9rem] leading-relaxed" aria-label="{t.example_code.language} example"><code>{t.example_code.code}</code></pre>
      {#if t.configuration_example}
        <h3 class="text-lg mt-6 mb-2">Configuration</h3>
        <p class="m-0 mb-2 text-text2 text-[0.9375rem]"><code class="text-text">{t.configuration_example.file}</code>: {t.configuration_example.caption}</p>
        <pre class="panel overflow-x-auto rounded-lg p-4 text-[0.9rem] leading-relaxed" aria-label="{t.configuration_example.file}"><code>{t.configuration_example.code}</code></pre>
      {/if}
    </section>

    <section id="learn" class="mb-10">
      <h2 class="text-2xl mb-3">Learning and documentation</h2>
      <ul class="m-0 pl-5 grid gap-1.5">
        {#if t.meta.documentation_url}<li><a href={t.meta.documentation_url} rel="noopener" class="text-accent">Official documentation</a></li>{/if}
        {#each t.learning_resources as l}<li><a href={l.url} rel="noopener" class="text-accent">{l.title}</a></li>{/each}
        {#each data.lessons as l}<li><a href="/learn/{l.slug}" class="text-accent">StackAtlas lesson: {l.title}</a></li>{/each}
      </ul>
    </section>

    <section id="sources" class="mb-6">
      <h2 class="text-2xl mb-3">Sources and what is uncertain</h2>
      <p class="mt-0 text-text2 text-[0.9375rem]">Facts on this page were read on the dates shown; version-sensitive details are as of <time datetime={t.as_of}>{t.as_of}</time>.</p>
      {#if t.uncertain.length}<p class="mono-label m-0 mb-1">Not verified or contested</p><ul class="m-0 mb-4 pl-5 text-text2">{#each t.uncertain as u}<li>{u}</li>{/each}</ul>{/if}
      <ol class="m-0 pl-5 grid gap-1">{#each t.sources as s}<li><a href={s.url} rel="noopener" class="text-accent">{s.title}</a> <span class="text-text2 text-[0.9375rem]">({s.kind}, accessed {s.accessed})</span></li>{/each}</ol>
    </section>
  </main>

  <aside class="lg:sticky lg:top-20 lg:self-start grid gap-4" aria-label="Facts and navigation">
    <div class="panel rounded-lg p-4">
      <p class="mono-label m-0 mb-3">Facts</p>
      <dl class="m-0 grid gap-2.5 text-[0.9375rem]">
        <div><dt class="text-muted text-[13px]">First release</dt><dd class="m-0">{t.meta.first_release}</dd></div>
        <div><dt class="text-muted text-[13px]">Maintenance</dt><dd class="m-0">{STATUS[t.meta.maintenance_status]}</dd></div>
        <div><dt class="text-muted text-[13px]">License</dt><dd class="m-0">{t.meta.license}</dd></div>
        {#if t.meta.primary_language}<div><dt class="text-muted text-[13px]">Primary language</dt><dd class="m-0">{t.meta.primary_language}</dd></div>{/if}
        <div><dt class="text-muted text-[13px]">Deployment</dt><dd class="m-0">{t.meta.deployment_models.join(', ')}</dd></div>
        <div><dt class="text-muted text-[13px]">Links</dt><dd class="m-0 grid"><a href={t.meta.official_url} rel="noopener" class="text-accent min-h-[44px] inline-flex items-center">Official website</a>{#if t.meta.documentation_url}<a href={t.meta.documentation_url} rel="noopener" class="text-accent min-h-[44px] inline-flex items-center">Documentation</a>{/if}{#if t.meta.repository_url}<a href={t.meta.repository_url} rel="noopener" class="text-accent min-h-[44px] inline-flex items-center">Repository</a>{/if}</dd></div>
      </dl>
      {#if t.versions.length}
        <p class="mono-label mt-4 mb-1">Versions (as of {t.as_of})</p>
        <ul class="m-0 p-0 list-none text-[0.9375rem]">{#each t.versions as v}<li class="mb-1"><span class="font-mono">{v.version}</span> <span class="text-text2">{v.released}</span><br /><span class="text-text2 text-[0.875rem]">{v.note}</span></li>{/each}</ul>
      {/if}
    </div>
    <div class="panel rounded-lg p-4"><p class="mono-label m-0 mb-1">On this page</p><ul class="m-0 p-0 list-none">{#each toc as [id, label]}<li><a href="#{id}" class="inline-flex min-h-[44px] w-full items-center text-text2 no-underline hover:text-text text-[0.9375rem]">{label}</a></li>{/each}</ul></div>
    <div class="panel rounded-lg p-4 grid gap-1">
      <a href="/map?focus={t.slug}" class="btn btn-primary">Open in the technology map</a>
      <a href="/builder?add={t.slug}" class="btn mt-2">Add to the stack builder</a>
    </div>
    {#if data.stacks.length || data.comparisons.length || data.terms.length}
      <div class="panel rounded-lg p-4 text-[0.9375rem]">
        {#if data.stacks.length}<p class="mono-label m-0 mb-1">Appears in stacks</p><p class="m-0 mb-3 flex flex-wrap gap-x-3">{#each data.stacks as s}<a href="/stacks/{s.slug}" class="inline-flex min-h-[44px] items-center text-accent">{s.name}</a>{/each}</p>{/if}
        {#if data.comparisons.length}<p class="mono-label m-0 mb-1">Compared in</p><p class="m-0 mb-3 flex flex-wrap gap-x-3">{#each data.comparisons as c}<a href="/compare/{c.slug}" class="inline-flex min-h-[44px] items-center text-accent">{c.title}</a>{/each}</p>{/if}
        {#if data.terms.length}<p class="mono-label m-0 mb-1">Glossary</p><p class="m-0 flex flex-wrap gap-x-3">{#each data.terms as g}<a href="/glossary#{g.slug}" class="inline-flex min-h-[44px] items-center text-accent">{g.term}</a>{/each}</p>{/if}
      </div>
    {/if}
  </aside>
</div>
