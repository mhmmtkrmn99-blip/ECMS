/// <reference types="emdash/locals" />

import type {APIContext} from 'astro';
import {canActOnOwn} from '@emdash-cms/auth';
import {getRequestContext} from 'emdash/request-context';

export const previewHeaders = {
  'Cache-Control': 'private, no-store',
  'X-LiteSpeed-Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
  'Referrer-Policy': 'no-referrer',
};

export async function canPreviewDraft({locals, currentLocale}: APIContext) {
  const {user, emdash} = locals;
  const target = getRequestContext()?.preview;
  if (!user || !target || !emdash?.handleContentGet) return false;
  const result = await emdash.handleContentGet(target.collection, target.id, currentLocale);
  if (!result.success) return false;
  const entry = result.data.item;
  const owner = typeof entry.authorId === 'string' ? entry.authorId : '';
  return canActOnOwn(user, owner, 'content:edit_own', 'content:edit_any') ||
    (entry.status === 'draft' && canActOnOwn(user, owner, 'content:edit_own_drafts', 'content:edit_any'));
}
