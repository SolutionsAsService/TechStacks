import html from '$lib/data/generated/lesson-html.json';
import { error } from '@sveltejs/kit';
import { allLessons, allGlossary, nameOf, hasTech } from '$lib/server/data';
export const entries = () => allLessons.map((l) => ({ slug: l.slug }));
export const load = ({ params }: { params: { slug: string } }) => {
  const sorted = [...allLessons].sort((a, b) => a.order - b.order);
  const i = sorted.findIndex((l) => l.slug === params.slug);
  if (i < 0) error(404, 'No such lesson');
  const l = sorted[i];
  return {
    l, html: (html as Record<string, string>)[l.slug] ?? '', prev: i > 0 ? { slug: sorted[i - 1].slug, title: sorted[i - 1].title } : null, next: i < sorted.length - 1 ? { slug: sorted[i + 1].slug, title: sorted[i + 1].title } : null,
    techs: l.technologies.filter(hasTech).map((s) => ({ slug: s, name: nameOf(s) })),
    terms: l.glossary.map((g) => allGlossary.find((x) => x.slug === g)).filter(Boolean).map((g) => ({ slug: g!.slug, term: g!.term }))
  };
};
