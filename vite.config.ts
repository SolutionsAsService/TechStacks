import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      extensions: ['.svelte', '.md'],
      alias: { $lib: 'src/lib' },
      params: 'src/params.ts',
      preprocess: [vitePreprocess(), mdsvex({ extensions: ['.md'], smartypants: false })],
      // a plain static site on Shadw/Vercel: the generated folder is committed, so the host needs no build step
      adapter: adapter({ pages: 'site', assets: 'site', fallback: undefined, precompress: false, strict: true }),
      prerender: { handleHttpError: 'fail', handleMissingId: 'fail', handleUnseenRoutes: process.env.SA_LENIENT ? 'ignore' : 'fail', crawl: true }
    })
  ],
  build: { chunkSizeWarningLimit: 700 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' }
});
