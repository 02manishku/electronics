import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://garg-electronics.vercel.app',
  integrations: [sitemap({ filter: (page) => !/\/(visit|products\/(slim-panel-18w|neoun-rope-light-ip66-50m|mini-cob-spot-light-white))\/$/.test(page) })],
  redirects: {
    '/products/slim-panel-18w/': '/products/lakzen-panel-18w-round/',
    '/products/mini-cob-spot-light-white/': '/products/mini-cob-spot-light/',
    '/products/neoun-rope-light-ip66-50m/': '/products/nueon-rope-light-ip66-50m/',
  },
  build: { inlineStylesheets: 'auto' },
});
