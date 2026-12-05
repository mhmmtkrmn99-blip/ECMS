import type {ContentBylineCredit, ContentSeo, SiteSettings} from 'emdash';
import {getSeoMeta} from 'emdash/seo';
import type {PostData} from './starter-posts';

export type StarterEntryData = PostData & {
  locale?: string;
  updatedAt?: Date;
  bylines?: ContentBylineCredit[];
  seo?: ContentSeo;
};

type Breadcrumb = {name: string; url: string};

function webUrl(value: string | null | undefined, base?: URL) {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value.trim(), base);
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) return url;
  } catch {
    return undefined;
  }
}

function isoDate(value?: Date) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function starterArticle(data: StarterEntryData, siteUrl: URL) {
  const published = isoDate(data.publishedAt);
  const updated = isoDate(data.updatedAt);
  const modified = published && updated && updated > published ? updated : undefined;
  const authors = (data.bylines ?? []).flatMap(({byline}) => {
    const name = byline.displayName.trim();
    return name ? [{name, url: webUrl(byline.websiteUrl)?.href}] : [];
  });
  const featured = typeof data.featured_image === 'string' ? data.featured_image : data.featured_image?.src;
  return {published, modified, authors, image: webUrl(featured, siteUrl)?.href, language: data.locale || undefined};
}

export function starterSiteUrl(site: Pick<Partial<SiteSettings>, 'url'>, configured: URL | undefined, request: URL) {
  return new URL('/', webUrl(site.url) ?? configured ?? request);
}

type StarterSeoInput = {
  site: Pick<Partial<SiteSettings>, 'seo'>;
  siteUrl: URL;
  siteTitle: string;
  path: string;
  heading: string;
  description?: string;
  language: string;
  breadcrumbs: Breadcrumb[];
  home: boolean;
  noindex: boolean;
  collection?: string;
  entry?: {data: StarterEntryData};
  article?: ReturnType<typeof starterArticle>;
};

export function starterSeo({site, siteUrl, siteTitle, path, heading, description, language, breadcrumbs, home, noindex, collection, entry, article}: StarterSeoInput) {
  const permalink = new URL(path, siteUrl);
  const separator = site.seo?.titleSeparator || ' | ';
  const defaultOgImage = webUrl(site.seo?.defaultOgImage?.url, siteUrl)?.href;
  const meta = entry && getSeoMeta(entry, {
    path, siteTitle, siteUrl: siteUrl.origin, titleSeparator: separator, defaultTitle: heading,
    defaultDescription: description, defaultOgImage: article?.image ?? defaultOgImage,
  });
  const blocked = noindex || Boolean(meta?.robots);
  const canonical = blocked ? undefined : webUrl(meta?.canonical, siteUrl) ?? permalink;
  if (canonical) canonical.hash = '';

  const title = meta?.title || (home ? siteTitle : `${heading}${separator}${siteTitle}`);
  const metaDescription = meta?.description || description;
  const image = webUrl(meta?.ogImage ?? defaultOgImage, siteUrl)?.href;
  const languageTag = article?.language || language;
  const graph: object[] = [];
  if (canonical?.href === permalink.href) {
    const websiteId = `${siteUrl.href}#website`;
    if (home) {
      graph.push({'@type': 'WebSite', '@id': websiteId, name: siteTitle, url: siteUrl.href, inLanguage: language});
    } else {
      graph.push({
        '@type': 'BreadcrumbList', '@id': `${canonical.href}#breadcrumb`,
        itemListElement: breadcrumbs.map(({name, url}, index) => ({
          '@type': 'ListItem', position: index + 1, name, item: new URL(url, siteUrl).href,
        })),
      });
    }
    if (article?.published && entry?.data.content) {
      graph.push({
        '@type': collection === 'posts' ? 'BlogPosting' : 'Article', '@id': `${canonical.href}#article`,
        mainEntityOfPage: {'@type': 'WebPage', '@id': canonical.href},
        url: canonical.href, headline: heading, description, inLanguage: languageTag,
        datePublished: article.published, dateModified: article.modified, image: article.image,
        author: article.authors.length ? article.authors.map(author => ({'@type': 'Person', ...author})) : undefined,
      });
    }
  }

  return {
    title, description: metaDescription, canonical, noindex: blocked,
    ogTitle: meta?.ogTitle || heading, image, language: languageTag,
    structuredData: graph.length ? {'@context': 'https://schema.org', '@graph': graph} : undefined,
  };
}
