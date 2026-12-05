const dataFile = /\/node_modules\/emdash\/dist\/seo-[^/]+\.mjs$/;
const childRoute = '/node_modules/emdash/dist/astro/routes/sitemap-_collection_.xml.mjs';

function replaceRequired(source, snippet, replacement) {
  if (source.indexOf(snippet) === -1 || source.indexOf(snippet) !== source.lastIndexOf(snippet)) {
    throw new Error('ECMS sitemap canonical integration could not recognize the pinned EmDash sitemap source.');
  }
  return source.replace(snippet, replacement);
}

// EmDash 1.7 builds child sitemaps from entry paths without consulting the editor's
// canonical override. Retain its route, cache behavior, pagination and locale links.
export function starterSitemapCanonicals() {
  return {
    name: 'ecms-native-sitemap-canonicals',
    enforce: 'pre',
    transform(source, id) {
      const pathname = id.split('?')[0].replaceAll('\\', '/');
      if (dataFile.test(pathname)) {
        const select = 's.seo_image, s.updated_at AS seo_updated_at,';
        const image = 'image: row.seo_image ?? null';
        const withColumn = replaceRequired(source, select, 's.seo_canonical, ' + select);
        return {code: replaceRequired(withColumn, image, 'canonical: row.seo_canonical ?? null,\n\t\t\t\t\t' + image), map: null};
      }
      if (pathname.endsWith(childRoute)) {
        const imageImport = 'import { t as buildSeoImageUrl }';
        const withResolver = replaceRequired(source, imageImport, 'import { n as resolveSeoCanonicalUrl, t as buildSeoImageUrl }');
        const setUrl = 'urlByEntry.set(entry.id, absolute);';
        const filter = `const override = entry.canonical?.trim();
      if (absolute && override) {
        try {
          const preferred = new URL(resolveSeoCanonicalUrl(override, new URL(siteUrl).origin), siteUrl);
          preferred.hash = "";
          if (["https:", "http:"].includes(preferred.protocol) && !preferred.username && !preferred.password && preferred.href !== new URL(absolute).href) {
            urlByEntry.set(entry.id, null);
            return null;
          }
        } catch {
          // A malformed override falls back to the published permalink.
        }
      }
      ${setUrl}`;
        return {code: replaceRequired(withResolver, setUrl, filter), map: null};
      }
    },
  };
}
