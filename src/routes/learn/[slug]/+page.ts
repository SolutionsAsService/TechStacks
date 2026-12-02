const mods = import.meta.glob('/src/content/learn/*.md');
export const load = async ({ params }: { params: { slug: string } }) => {
  const m = (await mods[`/src/content/learn/${params.slug}.md`]?.()) as { default: any } | undefined;
  return { Content: m?.default };
};
