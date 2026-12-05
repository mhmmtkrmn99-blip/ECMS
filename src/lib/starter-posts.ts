import {getCollectionInfo, getEmDashCollection} from 'emdash';
import type {ComponentProps} from 'astro/types';
import type {Image, PortableText} from 'emdash/ui';

export type PostData = {
  id: string;
  slug?: string;
  title?: string;
  summary?: string;
  content?: ComponentProps<typeof PortableText>['value'];
  publishedAt?: Date;
  featured_image?: ComponentProps<typeof Image>['image'];
  terms?: {category?: {slug: string; label: string}[]};
};

type PostFilter = NonNullable<Parameters<typeof getEmDashCollection>[1]>;

export function starterContentPath(collection: string, pattern: string | null | undefined, entry: {id: string; data: PostData}) {
  const {id, data} = entry;
  const slug = data.slug || id;
  const date = data.publishedAt && new Date(data.publishedAt);
  const parts = date && Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 19).split(/[-T:]/) : [];
  const tokens = ['year', 'month', 'day', 'hour', 'minute', 'second'];
  const path = (pattern ?? `/${collection}/{slug}`)
    .replaceAll('{slug}', encodeURIComponent(slug))
    .replaceAll('{id}', encodeURIComponent(data.id || id))
    .replace(/\{(year|month|day|hour|minute|second)\}/g, (token, name) => parts[tokens.indexOf(name)] ?? token);
  return `/${path}`.replace(/\/{2,}/g, '/').replace(/\/$/, '') || '/';
}

export async function listPosts(filter: PostFilter = {}) {
  const [collection, result] = await Promise.all([
    getCollectionInfo('posts'),
    getEmDashCollection<'posts', PostData>('posts', {orderBy: {published_at: 'desc'}, ...filter}),
  ]);
  const items = result.entries.map((entry) => ({
    ...entry.data,
    slug: entry.data.slug || entry.id,
    url: starterContentPath('posts', collection?.urlPattern, entry),
  }));
  return {items, nextCursor: result.nextCursor};
}
