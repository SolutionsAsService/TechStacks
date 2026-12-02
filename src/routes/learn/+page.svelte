<script lang="ts">
  import PageHead from '$lib/components/PageHead.svelte';
  import Seo from '$lib/components/Seo.svelte';
  let { data } = $props();
  const LV = [['beginner', 'Beginner', 'Start here: what a computer, a program, the web, Linux and a database are.'], ['intermediate', 'Intermediate', 'The parts of a working system: frontend, backend, APIs, networking, containers, SQL, Git and delivery.'], ['advanced', 'Advanced', 'How the systems underneath work: distribution, operating systems, orchestration, protocols, compilers, cloud, databases, security and AI infrastructure.']] as const;
</script>

<Seo title="Learning center" description="Structured learning pathways from how computers work to distributed systems, Kubernetes, compilers and AI infrastructure, each lesson cross-linked to the technology encyclopedia." path="/learn" />
<PageHead eyebrow="{data.lessons.length} lessons · three levels" title="Learning center" lede="Read in order or jump in. Each lesson links to the technologies and glossary terms it uses, and ends with further reading." crumbs={[{ href: '/', label: 'Home' }]} />
<main class="page py-10 grid gap-12">
  {#each LV as [id, label, blurb]}
    {@const list = data.lessons.filter((l) => l.level === id)}
    {#if list.length}
      <section aria-labelledby="lv-{id}"><h2 id="lv-{id}" class="text-3xl">{label}</h2><p class="mt-2 mb-5 max-w-3xl text-text2">{blurb}</p>
        <ol class="m-0 p-0 list-none grid gap-3 md:grid-cols-2">{#each list as l, i}<li><a href="/learn/{l.slug}" class="panel flex gap-4 rounded-lg p-4 no-underline text-text"><span class="mono-label !text-[13px] pt-1">{String(i + 1).padStart(2, '0')}</span><span><span class="block text-xl font-semibold">{l.title}</span><span class="mt-1 block text-[0.9375rem] text-text2">{l.summary}</span><span class="mt-2 block text-[13px] text-muted">{l.minutes} min{l.techs.length ? ' · ' + l.techs.join(' · ') : ''}</span></span></a></li>{/each}</ol></section>
    {/if}
  {/each}
  {#if !data.lessons.length}<p class="text-text2">Lessons are being added.</p>{/if}
</main>
