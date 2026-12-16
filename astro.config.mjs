// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync, readFileSync } from 'node:fs';
import { workshops } from './src/data/workshops.ts';

// Draft workshops have a preview page, but stay out of the sitemap (and search engines).
const draftPaths = workshops.filter((w) => w.status === 'draft').map((w) => `/workshops/${w.slug}/`);

// Older speaker profiles (not updated since the 2025 refresh) also stay out of search engines.
const speakersFile = new URL('./src/data/speakers.json', import.meta.url);
const olderSpeakerPaths = existsSync(speakersFile)
  ? JSON.parse(readFileSync(speakersFile, 'utf8'))
      .filter((/** @type {{ older: boolean }} */ s) => s.older)
      .map((/** @type {{ slug: string }} */ s) => `/speakers/${s.slug}/`)
  : [];
const hiddenPaths = [...draftPaths, ...olderSpeakerPaths];

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.womeninexperimentation.com',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !hiddenPaths.includes(new URL(page).pathname),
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
