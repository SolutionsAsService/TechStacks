import { technologies, brief, regOf } from '$lib/server/data';
import { SECTIONS, type Section } from '$lib/data/registry';
export const entries = () => SECTIONS.map((section) => ({ section }));
export const load = ({ params }: { params: { section: string } }) => {
  const section = params.section as Section;
  return { section, items: technologies.filter((t) => regOf(t.slug)?.sections.includes(section)).map(brief).sort((a, b) => a.subcategory.localeCompare(b.subcategory) || a.name.localeCompare(b.name)) };
};
