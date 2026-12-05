import {defineConfig} from 'astro/config';
import node from '@astrojs/node';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import emdash, {local} from 'emdash/astro';
import {sqlite} from 'emdash/db';
import {existsSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {guardDisabledRouteCache} from './scripts/emdash-cache.mjs';
import {deferEmDashPluginBlocks} from './scripts/defer-emdash-plugin-blocks.mjs';
import {starterAdminLocale} from './scripts/admin-locale.mjs';
import {starterSitemapCanonicals} from './scripts/starter-sitemap.mjs';
import {guidePlugin} from './src/admin/guide-plugin.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const site = new URL(process.env.EMDASH_SITE_URL || 'http://localhost:4321');
if (!['http:', 'https:'].includes(site.protocol) || site.pathname !== '/' || site.username || site.password || site.search || site.hash) {
  throw new Error('EMDASH_SITE_URL must be an HTTP or HTTPS site origin.');
}
const data = process.env.EMDASH_DATA_DIR || './data';
const database = join(data, 'emdash.db').replaceAll('\\', '/');
const uploads = join(data, 'uploads');
mkdirSync(uploads, {recursive: true});

export default defineConfig({
  site: site.origin,
  output: 'server',
  i18n: {defaultLocale: 'en', locales: ['en'], routing: {prefixDefaultLocale: false}},
  adapter: node({mode: 'standalone'}),
  integrations: [react(), emdash({
    plugins: [guidePlugin],
    database: sqlite({url: 'file:' + database}),
    storage: local({directory: uploads, baseUrl: '/_emdash/api/media/file'}),
    toolbar: 'server',
    admin: {siteName: 'ECMS', locales: ['en', 'tr']},
  })],
  vite: {plugins: [guardDisabledRouteCache(), deferEmDashPluginBlocks(), starterAdminLocale(), starterSitemapCanonicals(), tailwindcss()]},
});
