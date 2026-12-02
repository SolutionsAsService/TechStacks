// route parameter matchers: SvelteKit 3 takes Standard Schema objects (zod implements it). Loaded with plain Node, so relative imports only.
import { z } from 'zod';
import { SECTIONS } from './lib/data/registry.ts';
export const params = { section: z.enum(SECTIONS) };
