// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { workshops } from './src/data/workshops.ts';

// Draft workshops have a preview page, but stay out of the sitemap (and search engines).
const draftPaths = workshops.filter((w) => w.status === 'draft').map((w) => `/workshops/${w.slug}/`);

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.womeninexperimentation.com',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !draftPaths.some((path) => new URL(page).pathname === path),
    }),
  ],
  build: {
    format: 'directory',
  },
  // Keep quotes and apostrophes straight, as written (see CLAUDE.md).
  markdown: {
    smartypants: false,
  },
});
