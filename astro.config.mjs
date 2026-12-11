import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://garg-electronics.vercel.app',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
});
