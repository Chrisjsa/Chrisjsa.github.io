// @ts-check
import { defineConfig } from 'astro/config';

// User site: served at the domain root, so no `base`.
export default defineConfig({
  site: 'https://chrisjsa.github.io',
  trailingSlash: 'always',
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
