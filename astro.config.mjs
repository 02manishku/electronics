import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://garg-electronics.vercel.app',
  integrations: [sitemap()],
  redirects: { '/products/slim-panel-18w/': '/products/lakzen-panel-18w-round/' },
  build: { inlineStylesheets: 'auto' },
});
