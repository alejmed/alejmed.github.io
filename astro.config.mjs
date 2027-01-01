import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://alejmed.github.io',
  output: 'static',
  // Keep the spaces between elements. The default drops them, which joins words in the résumé PDF.
  compressHTML: true,
  // Each page is small, so sending its styles inside the HTML saves three blocking requests.
  build: { inlineStylesheets: 'always' },
});
