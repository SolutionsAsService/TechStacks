import { technologies, brief } from '$lib/server/data';
export const load = () => ({ items: technologies.map(brief).sort((a, b) => a.name.localeCompare(b.name)) });
