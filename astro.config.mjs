// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

export default defineConfig({
  // Demo: GitHub Pages bajo /papelon por defecto; con dominio propio SITE_URL y BASE_PATH='/'.
  site: process.env.SITE_URL ?? 'https://missger.github.io',
  base: process.env.BASE_PATH ?? '/papelon',
  integrations: [preact()],
  build: { inlineStylesheets: 'always' },
  // esbuild: lightningcss rompe animation-timeline. assetsInlineLimit 0: sin data URI repetidos.
  vite: { build: { cssMinify: 'esbuild', assetsInlineLimit: 0 } },
});
