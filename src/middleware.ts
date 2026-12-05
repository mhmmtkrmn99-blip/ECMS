import {defineMiddleware} from 'astro:middleware';
import {getSiteSettings} from 'emdash';
import {canPreviewDraft, previewHeaders} from './lib/draft-preview';
import {starterLanguage} from './lib/starter-language';

async function mapJson(response: Response, map: (data: any) => unknown) {
  const result = await response.json();
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  return Response.json({...result, data: map(result.data)}, {headers});
}

export const onRequest = defineMiddleware(async (context, next) => {
  const {pathname, searchParams} = context.url;
  if (/^\/_emdash\/api\/manifest\/?$/.test(pathname) && context.request.method === 'GET' && starterLanguage(context.cookies) === 'tr') {
    const response = await next();
    if (!response.ok) return response;
    return mapJson(response, data => {
      const posts = data?.collections?.posts;
      if (posts?.label === 'Posts') posts.label = 'Yazılar';
      if (posts?.labelSingular === 'Post') posts.labelSingular = 'Yazı';
      for (const [name, from, to] of [['title', 'Title', 'Başlık'], ['summary', 'Summary', 'Özet'], ['content', 'Content', 'İçerik']]) {
        const field = posts?.fields?.[name];
        if (field?.label === from) field.label = to;
      }
      return data;
    });
  }
  const setupStatus = /^\/_emdash\/api\/setup\/status\/?$/.test(pathname) && context.request.method === 'GET';
  const setupAccount = /^\/_emdash\/api\/setup\/admin\/?$/.test(pathname) && context.request.method === 'POST';
  const db = context.locals.emdash?.db;
  if (db && (setupStatus || setupAccount)) {
    const options = await db.selectFrom('options').select(['name', 'value'])
      .where('name', 'in', ['emdash:setup_state', 'emdash:setup_complete']).execute();
    const read = (name: string) => {
      const raw = options.find(option => option.name === name)?.value;
      try { return raw ? JSON.parse(raw) : null; } catch { return null; }
    };
    const state = read('emdash:setup_state');
    const complete = read('emdash:setup_complete');
    const siteReady = state?.step === 'site_complete' || state?.step === 'admin' || complete === true || complete === 'true';
    if (setupAccount && !siteReady) {
      const message = starterLanguage(context.cookies) === 'tr'
        ? 'Önce site kurulumunu onaylayın.'
        : 'Confirm site setup before creating an account.';
      return Response.json({error: {code: 'SETUP_SITE_REQUIRED', message}}, {
        status: 409, headers: {'Cache-Control': 'private, no-store'},
      });
    }
    if (setupStatus) {
      const response = await next();
      if (!response.ok) return response;
      return mapJson(response, data => ({...data, siteReady}));
    }
  }
  if (!pathname.startsWith('/_emdash/') && searchParams.has('_preview')) {
    if (!(await canPreviewDraft(context))) return new Response(null, {status: 403, headers: previewHeaders});
    const response = await next();
    for (const [name, value] of Object.entries(previewHeaders)) response.headers.set(name, value);
    return response;
  }

  if (/^\/sitemap(?:-[^/]+)?\.xml\/?$/.test(pathname) && context.locals.emdash?.db && (await getSiteSettings()).staging) {
    return new Response(null, {status: 404, headers: {'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex'}});
  }
  return next();
});
