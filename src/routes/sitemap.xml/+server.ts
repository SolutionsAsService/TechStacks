import { technologies, allStacks, allArchitectures, allComparisons, allLessons } from '$lib/server/data';
import { SECTIONS } from '$lib/data/registry';
export const prerender = true;
export const GET = () => {
  const base = 'https://techstacks.shadw.app';
  const paths = ['/', '/map', '/technologies', '/stacks', '/architectures', '/builder', '/compare', '/learn', '/history', '/infrastructure', '/glossary', '/about',
    ...SECTIONS.map((s) => `/${s}`), ...technologies.map((t) => `/technologies/${t.slug}`), ...allStacks.map((s) => `/stacks/${s.slug}`), ...allArchitectures.map((a) => `/architectures/${a.slug}`), ...allComparisons.map((c) => `/compare/${c.slug}`), ...allLessons.map((l) => `/learn/${l.slug}`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
};
