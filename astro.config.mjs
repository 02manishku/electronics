import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://gargelectricals.in',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
});
