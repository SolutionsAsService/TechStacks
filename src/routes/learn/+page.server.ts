import { allLessons, nameOf } from '$lib/server/data';
import { LESSONS } from '$lib/data/registry';
export const load = () => ({ lessons: [...allLessons].sort((a, b) => a.order - b.order).map((l) => ({ slug: l.slug, title: l.title, level: l.level, summary: l.summary, minutes: l.minutes, techs: l.technologies.slice(0, 4).map(nameOf) })), planned: LESSONS.filter((l) => !allLessons.some((x) => x.slug === l.slug)).length });
